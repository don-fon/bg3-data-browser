import { definitions, type Entry } from "./catalog";
import { parseCondition, translateCondition } from "../../../packages/damage/conditions.js";
import { damageDescendants } from "./derivation";
import { linkable } from "../../../packages/damage/graph-target.js";
import { scopedParts } from "../../../packages/damage/functor.js";
import { callerGroups, formatLink } from "./damage-links";

// Only the code table follows disclosure state. Definitions already resolve overrides.
export function directDamage(entry: Entry, blocks: Awaited<ReturnType<typeof definitions>>["blocks"]) {
  const matchedRefs = new Map<string, Map<string, string>>();
  for (const block of blocks)
    for (const field of block.fields) {
      const scoped = scopedParts(field.parts.map(p => p.text).join(";"));
      field.parts.forEach((part, i) => {
        for (const key of part.keys) {
          if (!matchedRefs.has(key)) matchedRefs.set(key, new Map());
          matchedRefs.get(key)!.set(field.name + "#" + i, scoped[i]);
        }
      });
    }
  return entry.graph.flatMap(link => formatLink(link, matchedRefs.get(link[0]), entry.tickType));
}

export function forwardedDamage(entry: Entry, index: Map<string, Entry>) {
  const callers = entry.citedBy.flatMap(id => index.get(id) ?? []);
  return callerGroups(entry, callers).flatMap(({ links, scope }) =>
    links.map(link => ({ ...link, scope })));
}

export async function derivedDamage(entry: Entry, index: Map<string, Entry>, honour: boolean) {
  const seen = new Set([entry.statsId || entry.id]);
  const pages = [];
  for (const page of damageDescendants(index, entry)) {
    // Surface pages already render immediate status effects with their tick notes.
    if (entry.surface && entry.g.includes(page.id)) continue;
    const id = page.statsId || page.id;
    if (seen.has(id) || !page.graph.some(link => link[2].some(linkable))) continue;
    seen.add(id);
    pages.push(page);
  }
  const groups = await Promise.all(pages.map(async page => {
    const { blocks } = await definitions(page, index, honour);
    const links = directDamage(page, blocks);
    // A passive can guard the entire StatsFunctors field outside its IF clauses.
    const guard = page.t === "被动" && blocks.flatMap(b => b.fields)
      .find(f => f.effective && f.name === "Conditions")?.parts.map(p => p.text).join(";");
    if (guard) {
      let text = guard;
      try { text = translateCondition(parseCondition(guard)); } catch { /* retain raw condition */ }
      for (const link of links) {
        if (!link.ref.startsWith("StatsFunctors#")) continue;
        link.condition = link.condition ? "（" + text + "） 且 （" + link.condition + "）" : text;
        link.raw = link.raw ? guard + "\n" + link.raw : guard;
      }
    }
    return { page, links };
  }));
  return groups.filter(group => group.links.length);
}
