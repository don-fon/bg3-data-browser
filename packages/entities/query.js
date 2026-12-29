const selector = /^(?:引用方\.(\w+)\[([1-9]\d*)(?:,([1-9]\d*)=([^\]]+))?\]\.)?(\w+)(?:\[(字段|语句|[1-9]\d*(?:,[1-9]\d*)*)\])?\s*(==|!=|=)\s*/u;


// Keep grouping for the editor. Expand to search branches only at execution time.
export function parseTree(text) {
  const tokens = text.trim().split(/\s+(&&|\|\|)\s+/);
  let i = 0;
  function group(nested) {
    const alternatives = [];
    let terms = [];
    const join = (logic, children) => children.length === 1 ? children[0] : {logic, children};
    while (i < tokens.length) {
      let term = tokens[i].trim();
      if (term.startsWith("( ")) {
        tokens[i] = term.slice(2).trimStart();
        terms.push(group(true));
      } else {
        if (/\s+(?:&&|\|\|)$/.test(term)) throw Error("请补全组合条件");
        const end = term.match(/(?:\s+\))+$/);
        if (end) term = term.slice(0, end.index);
        const match = selector.exec(term);
        if (!match) throw Error("请填写字段名或函数名和匹配式");
        const [prefix, via,,,, field, part, op] = match;
        const value = term.slice(prefix.length);
        if (via && part) throw Error("引用方请指定 Stats 字段");
        if (!value) throw Error("请填写匹配式");
        if (op !== "==") {
          try { new RegExp(value); } catch { throw Error(field + " 的正则表达式无效"); }
        }
        terms.push({name: prefix.trimEnd().slice(0,-op.length).trimEnd(), op, value});
        i++;
        if (end) tokens.splice(i, 0, ...end[0].trim().split(/\s+/));
      }
      if (tokens[i] !== "&&") {
        alternatives.push(join("&&", terms));
        terms = [];
      }
      if (tokens[i] === ")" || i === tokens.length) break;
      i++;
    }
    if (nested !== (tokens[i] === ")")) throw Error("请补全分组括号");
    if (nested) i++;
    const node = join("||", alternatives);
    return node.logic ? node : {logic:"&&", children:[node]};
  }
  return group(false);
}

export function printTree(node) {
  if (!node.children) {
    if (!node.name.trim() && !node.value.trim()) return "";
    return node.name.trim() + " " + node.op + " " + node.value.trim();
  }
  return node.children.map(child => {
    const text = printTree(child);
    return text && child.children ? "( " + text + " )" : text;
  }).filter(Boolean).join(" " + node.logic + "\n");
}

export function parseQuery(text) {
  function expand(node) {
    if (!node.children) {
      const {name, op, value} = node;
      const [_, via, slot, filter, literal, field, part] = selector.exec(name + " " + op);
      return [[{field, op, value, part, via, slot, filter, literal}]];
    }
    if (node.logic === "||") return node.children.flatMap(expand);
    return node.children.reduce((left, child) => {
      const right = expand(child);
      if (left.length * right.length > 64) throw Error("组合过多，请精简查询式");
      return left.flatMap(a => right.map(b => a.concat(b)));
    }, [[]]);
  }
  return expand(parseTree(text));
}

export const localizedFields = ["DisplayName", "Description"];

// Use the same order in the exporter and worker input without another ID download.
export function templateIds(index) {
  return [...index.values()].filter(x => x.actor || x.surface || x.id.startsWith("template:"))
    .map(x => x.id).sort();
}

// Independent of the damage graph. Run the same predicates during build and in a worker.
// A function's predicates must match one occurrence, even inside a multi-call field.
export function evaluateQuery(branches, columns, calls, ids, audit = false, aliases = []) {
  const byId = new Map(ids.map((id,i) => [id,i]));
  const result = new Set(), proofs = new Set(), related = new Map();
  for (const branch of branches) {
    // Template rows own their localized fields but share the other Stats predicates.
    function includeTemplates(hits) {
      for (const [template, stats] of aliases) if (hits.has(stats)) hits.add(template);
      return hits;
    }
    const sets = [], functions = new Map(), matched = [];
    for (const {field, part, value, op, via, slot, filter, literal} of branch) {
      const re = op === "==" ? null : new RegExp(value);
      const test = text => re ? re.test(text) : text === value;
      if (part) {
        if (!functions.has(field)) functions.set(field, []);
        functions.get(field).push({part, test, op});
      } else {
        const hits = new Set();
        const localized = field === "DisplayName" || field === "Description";
        for (const [text, indexes, links, translation] of columns[field]) {
          if (localized) {
            if ((translation && test(translation)) || (op === "==" && text === value))
              for (const i of indexes) hits.add(i);
            continue;
          }
          if (!test(text)) continue;
          for (const i of indexes) hits.add(i);
          // The whole field determines membership. Attribute a link only to a
          // matching clause, so another effect in that field cannot claim it.
          if ((audit || links) && !via && op !== "!=") {
            for (const [j, clause] of text.split(";").entries())
              if ((audit || links[j]) && test(clause))
                matched.push([field, clause, null, indexes, j, links?.[j]]);
          }
        }
        if (via) {
          const targets = new Set();
          for (const [,,args,indexes] of calls[via]) {
            if (filter && args[filter-1] !== literal) continue;
            const dest = byId.get(args[slot-1]);
            if (dest !== undefined && indexes.some(i => hits.has(i))) targets.add(dest);
          }
          sets.push({hits: includeTemplates(targets), exclude: op === "!="});
        } else sets.push({hits: localized ? hits : includeTemplates(hits), exclude: op === "!="});
      }
    }
    for (const [fn, tests] of functions) {
      const hits = new Set();
      for (const row of calls[fn]) {
        const [name, clause, args, indexes] = row;
        if (!tests.every(({part,test,op}) => {
          const match = part.split(",").some(k =>
            test(k === "字段" ? name : k === "语句" ? clause : args[+k-1] ?? ""));
          return match !== (op === "!=");
        })) continue;
        for (const i of indexes) hits.add(i);
        matched.push(row);
      }
      sets.push({hits: includeTemplates(hits), exclude:false});
    }
    const candidates = sets.find(s => !s.exclude)?.hits ?? ids.keys();
    const pass = i => sets.every(({hits, exclude}) => hits.has(i) !== exclude);
    for (const i of candidates) if (pass(i)) result.add(ids[i]);
    for (const [name,,,indexes,ordinal,links] of matched) for (const i of indexes) {
      if (!pass(i)) continue;
      const ref = ids[i] + "/" + name + "#" + ordinal;
      proofs.add(ref);
      if (links?.[i]) for (const dest of links[i]) {
        if (!related.has(ids[i])) related.set(ids[i], new Set());
        related.get(ids[i]).add(dest);
      }
    }
  }
  return { result, related, proofs };
}
