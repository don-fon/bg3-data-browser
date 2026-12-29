import { mkdirSync, writeFileSync } from "node:fs";
import { stats } from "../stats/local-stats.mjs";
import { getGraph, statusRiders, visibleEntry } from "../graph/rules.js";
import { createGraphFocus } from "../damage/graph-focus.js";
import { exampleRows, defaultExampleKeys, labelFor } from "../damage/examples.js";
import { linkable } from "../damage/graph-target.js";
import { rowQuery } from "../damage/row-query.js";
import { codeTranslation } from "./item-templates.mjs";
import { annotationText } from "./annotation.js";
import { evaluateQuery, parseQuery, localizedFields, templateIds } from "./query.js";

// Return the original argument text, including nested expressions and empty slots.
function argsOf(s, start) {
  const args = [];
  let depth = 0, quote = "";
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
    } else if (c === "'" || c === '"') quote = c;
    else if (c === "(") depth++;
    else if (c === ")" && depth) depth--;
    else if (!depth && (c === "," || c === ")")) {
      if (c === "," || args.length || i > start) args.push(s.slice(start,i).trim());
      if (c === ")") return args;
      start = i + 1;
    }
  }
  return args;
}

export function indexCalls(columns) {
  const calls = Object.create(null);
  for (const [field, values] of Object.entries(columns)) for (const [value, indexes] of values) {
    for (const [j, clause] of value.split(";").entries()) {
      for (const hit of clause.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) {
        const args = argsOf(clause, hit.index + hit[0].length);
        (calls[hit[1]] ??= []).push([field, clause, args, indexes, j]);
      }
    }
  }
  return calls;
}

// Verify the actual clause of each member, not just another hit on the same page.
// Related links annotate matches only. They never participate in selection.
function audit(index, honour, columns, calls, ids) {
  const modes = [true,false].map(h => createGraphFocus(getGraph(h), statusRiders(h)));
  const defaults = defaultExampleKeys(...modes.map(m => m.entries));
  const evidence = new Map(), expected = new Map(), links = new Map();
  const keyOf = (...parts) => JSON.stringify(parts);
  for (const page of index.values()) {
    if (page.statsId) continue;
    for (const link of page.graph) for (const t of link[5]) {
      if (!linkable(t.ref)) continue;
      const type = labelFor(new Set(t.channel.split(" ")), t.node, t.formula === "DealDamage(SWAP)");
      const row = keyOf(t.node,t.formula,type);
      if (!expected.has(row)) expected.set(row, new Set());
      expected.get(row).add(t.source);
      const key = keyOf(t.node,t.formula,type,link[0]);
      if (!evidence.has(key)) evidence.set(key,new Set());
      evidence.get(key).add(t.source + "/" + t.ref);
    }
  }
  const missing = [];
  for (const [node, formulas] of modes[honour ? 0 : 1].entries) for (const [formula, items] of formulas) {
    for (const {type,members} of exampleRows(node,formula,items,defaults)) {
      if (members.every(([key]) => defaults.has(key))) continue;
      const query = rowQuery(node,formula,type);
      const {result, proofs} = evaluateQuery(parseQuery(query), columns, calls, ids, true);
      const wanted = expected.get(keyOf(node,formula,type));
      // Presets may include other entries, but must cover every matching source.
      if (!wanted || [...wanted].some(id => !result.has(id)))
        throw Error("Search omits damage evidence " + [honour,node,formula,type,query]);
      for (const [key] of members) {
        const source = visibleEntry(key,honour);
        const dest = source.exampleId ?? source.id;
        const refs = [...(evidence.get(keyOf(node,formula,type,key)) ?? [])];
        if (!index.has(dest) || !refs.length || !refs.every(ref => proofs.has(ref))) missing.push([node,type,key,refs.find(ref => !proofs.has(ref))]);
        for (const ref of refs) {
          if (ref.startsWith(dest + "/")) continue;
          if (!links.has(ref)) links.set(ref,new Set());
          links.get(ref).add(dest);
        }
      }
    }
  }
  if (missing.length) throw Error("Missing query evidence " + JSON.stringify(missing));
  for (const [field, values] of Object.entries(columns)) {
    for (const row of values) for (const i of row[1]) {
      for (const j of row[0].split(";").keys()) {
        const targets = links.get(ids[i] + "/" + field + "#" + j);
        if (targets) ((row[2] ??= {})[j] ??= {})[i] = [...targets];
      }
    }
  }
  for (const fn of ["DealDamage","WeaponDamage","CharacterWeaponDamage","CharacterUnarmedDamage","EntityThrowDamage","DamageBonus","DamageTakenBonus"]) {
    for (const row of calls[fn] ?? []) for (const i of row[3]) {
      const targets = links.get(ids[i] + "/" + row[0] + "#" + row[4]);
      if (targets) (row[5] ??= {})[i] = [...targets];
    }
  }
}

export function writeSearch(mode, index, rows, itemHandles) {
  const honour = mode === "honour";
  const fields = new Map();
  for (const [i, [id]] of rows.entries()) {
    const entry = stats.get(id, { honour });
    if (!entry) continue;
    for (const name of entry.fieldNames()) {
      if (!fields.has(name)) fields.set(name, new Map());
      const values = fields.get(name), value = entry.raw(name);
      if (!values.has(value)) values.set(value, []);
      values.get(value).push(i);
    }
  }
  const ids = rows.map(row => row[0]);
  const columns = Object.fromEntries([...fields].map(([k,v]) => [k, [...v]]));
  const calls = indexCalls(columns);
  audit(index, honour, columns, calls, ids);
  // Add user-facing text only after indexing code. Prose must never create function calls.
  const layerTexts = new Map();
  for (const [offset, id] of templateIds(index).entries()) {
    const page = index.get(id);
    const layers = (page.actor ?? page.surface)?.layers;
    for (const name of localizedFields) {
      const tree = layers?.find(l => Object.hasOwn(l.tree.fields, name))?.tree;
      const value = tree?.fields[name]
        ?? itemHandles.get(id)?.[name] ?? (page.statsId && stats.get(page.statsId, { honour })?.raw(name));
      if (!value) continue;
      if (tree?.translations?.[name]) layerTexts.set(value, tree.translations[name]);
      const values = fields.get(name);
      if (!values.has(value)) values.set(value, []);
      values.get(value).push(ids.length + offset);
    }
  }
  for (const name of localizedFields) {
    columns[name] = Array.from(fields.get(name), ([raw, indexes]) =>
      [raw, indexes, null, annotationText(layerTexts.get(raw) || codeTranslation(raw.split(";")[0]))]);
  }
  // Keep the fields off the initial download. The manifest maps names to safe numeric filenames.
  const dir = "dist/bg3-assets/query";
  mkdirSync(dir, {recursive: true});
  function save(suffix, data) {
    const key = mode + "-" + suffix;
    writeFileSync(dir + "/" + key + ".js", "window.bg3Query[" + JSON.stringify(key) + "]=" + JSON.stringify(data) + ";");
  }
  const manifest = {};
  // Shard by size. A common function is downloaded without other large functions.
  const data = [...Object.entries(columns), ...Object.entries(calls).map(([name,v]) => [name+"()",v])];
  let shard = 0, size = 0, chunk = Object.create(null);
  for (const [key, values] of data.sort(([a],[b]) => a < b ? -1 : 1)) {
    const length = JSON.stringify(values).length;
    if (size && size + length > 200000) {
      save(shard++, chunk);
      size = 0;
      chunk = Object.create(null);
    }
    manifest[key] = shard;
    chunk[key] = values;
    size += length;
  }
  save(shard, chunk);
  save("fields", manifest);
}
