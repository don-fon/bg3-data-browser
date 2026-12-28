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
    if (child && child.family !== row.family && (hidden || child.v || child.surfacePath || row.templateGrants.includes(id) && id.startsWith("template:")))
      result.push(child);
  }
  if (result.length < 2) return result;

  // Only reduce shortcuts between visible choices. Keep mutually linked
  // choices together so a cycle cannot remove every way into the group.
  const children = new Set(result);
  const downstream = new Map<Entry, Set<Entry>>();
  for (const start of result) {
    const seen = new Set([start]);
    for (const parent of seen) {
      for (const id of parent.g) {
        const child = index.get(id);
        if (child && children.has(child) && child.family !== parent.family)
          seen.add(child);
      }
    }
    downstream.set(start, seen);
  }
  return result.filter(
    (child) =>
      // A template may apply the same status independently of a thrown spell.
      row.templateGrants.includes(child.id) ||
      // A recast granting the same status does not replace the initial application.
      row.grants?.some(([id, , text]) => id === child.id && /\bApplyStatus\(/.test(text)) ||
      !result.some(
        (other) =>
          downstream.get(other)!.has(child) &&
          !downstream.get(child)!.has(other),
      ),
  );
}
