import type { Entry } from "./catalog";

// Only explicit outgoing grant edges belong here. Flattened owner paths
// serve search and attribution, never the current entry's child list.
export function directRelations(
  index: Map<string, Entry>,
  row: Entry,
  hidden: boolean,
) {
  const result: Entry[] = [];
  for (const id of new Set(row.g)) {
    const child = index.get(id);
    if (child && child.family !== row.family && (hidden || child.v))
      result.push(child);
  }
  return result;
}
