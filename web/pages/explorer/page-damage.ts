import type { Entry, definitions } from "./catalog";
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
