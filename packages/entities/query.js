const selector = /^(?:引用方\.(\w+)\[([1-9]\d*)(?:,([1-9]\d*)=([^\]]+))?\]\.)?(\w+)(?:\[(字段|语句|[1-9]\d*(?:,[1-9]\d*)*)\])?\s*(==|!=|=)\s*/u;


// Standalone parentheses group conditions. Parentheses within a regex stay literal syntax.
export function parseQuery(text) {
  const tokens = text.trim().split(/\s+(&&|\|\|)\s+/);
  const stack = [];
  let or = [], and = [[]];
  function combine(left, right) {
    if (left.length * right.length > 64) throw Error("组合过多，请精简查询式");
    return left.flatMap(a => right.map(b => a.concat(b)));
  }
  for (let i = 0; i < tokens.length; i += 2) {
    let term = tokens[i].trim();
    if (/\s+(?:&&|\|\|)$/.test(term)) throw Error("请补全组合条件");
    while (term.startsWith("( ")) {
      stack.push([or, and]);
      or = [];
      and = [[]];
      term = term.slice(2).trimStart();
    }
    let closing = 0;
    while (stack.length > closing && term.endsWith(" )")) {
      closing++;
      term = term.slice(0,-2).trimEnd();
    }
    const match = selector.exec(term);
    if (!match) throw Error("请填写字段名或函数名和匹配式");
    const [prefix, via, slot, filter, literal, field, part, op] = match;
    const value = term.slice(prefix.length);
    if (via && part) throw Error("引用方请指定 Stats 字段");
    if (!value) throw Error("请填写匹配式");
    if (op !== "==") {
      try { new RegExp(value); } catch { throw Error(field + " 的正则表达式无效"); }
    }
    and = combine(and, [[{ field, op, value, part, via, slot, filter, literal }]]);
    while (closing--) {
      const group = or.concat(and);
      const parent = stack.pop();
      or = parent[0];
      and = combine(parent[1], group);
    }
    if (tokens[i + 1] === "||") {
      or.push(...and);
      and = [[]];
    }
  }
  if (stack.length) throw Error("请补全分组括号");
  return or.concat(and);
}

// Independent of the damage graph. Run the same predicates during build and in a worker.
// A function's predicates must match one occurrence, even inside a multi-call field.
export function evaluateQuery(branches, columns, calls, ids, audit = false) {
  const byId = new Map(ids.map((id,i) => [id,i]));
  const result = new Set(), proofs = new Set(), related = new Map();
  for (const branch of branches) {
    const sets = [], functions = new Map(), matched = [];
    for (const {field, part, value, op, via, slot, filter, literal} of branch) {
      const re = op === "==" ? null : new RegExp(value);
      const test = text => re ? re.test(text) : text === value;
      if (part) {
        if (!functions.has(field)) functions.set(field, []);
        functions.get(field).push({part, test, op});
      } else {
        const hits = new Set();
        for (const [text, indexes, links] of columns[field]) {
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
          sets.push({hits: targets, exclude: op === "!="});
        } else sets.push({hits, exclude: op === "!="});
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
      sets.push({hits, exclude:false});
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
