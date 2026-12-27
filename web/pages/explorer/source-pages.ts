import type { Entry } from "./catalog";

export function sourcePages(index: Map<string, Entry>, row: Entry) {
  if (row.operation) return [...new Set(row.from)]
    .map(id => ({ page: index.get(id)! }))
    .sort((a,b) => b.page.v - a.page.v || a.page.n.localeCompare(b.page.n, "zh-CN"));
  // Paths run from the owner towards the selected definition, excluding it.
  // Only their last hop can identify an otherwise hidden direct helper.
  const helpers = new Set(row.references.map(([path]) => path.at(-1)));
  const summoned = new Set(
    row.references
      .filter(([path, summon]) => summon && path.length === 1)
      .map(([path]) => path[0]),
  );
  return [...new Set(row.from)].flatMap((id) => {
    const page = index.get(id);
    if (!page || id === row.id || (row.v && !page.v && !page.summonEquipment && !helpers.has(id)))
      return [];
    return [{ page, summoned: summoned.has(id) }];
  });
}
