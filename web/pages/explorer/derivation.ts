import type { Entry } from "./catalog";

// Only concrete grant edges can connect crumbs. Never use sibling variants,
// inheritance, search results or previous pages to fill a missing edge.
export function derivation(
  index: Map<string, Entry>,
  root: Entry,
  target: Entry,
) {
  if (root === target) return [];
  // Prefer a recorded route from this specific item or skill. Never splice
  // together intermediate nodes from alternative sources.
  for (const route of target.owners) {
    if (route[0] !== root.id) continue;
    const ids = [...route, target.id];
    if (new Set(ids).size !== ids.length) continue;
    if (route.every((id, i) => index.get(id)?.g.includes(ids[i + 1])))
      return ids.map((id) => index.get(id)!);
  }
  const queue: Entry[][] = [[root]];
  const visited = new Set([root.id]);
  for (const path of queue) {
    for (const id of path[path.length - 1].g) {
      if (visited.has(id)) continue;
      visited.add(id);
      const next = index.get(id);
      if (!next) continue;
      if (next === target) return [...path, next];
      queue.push([...path, next]);
    }
  }
  return [];
}
