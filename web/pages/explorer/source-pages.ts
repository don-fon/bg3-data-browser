import type { Entry } from "./catalog";

export type Source = { page: Entry; summoned?: boolean; variants?: Source[] };

// Keep the detail view's order, intersected with the actual direct callers.
export function groupSources(
  index: Map<string, Entry>,
  sources: Source[],
): Source[] {
  const groups = new Map<string, Source[]>();
  for (const source of sources) {
    const { page } = source;
    const key = index.get(page.family)?.members.includes(page.id)
      ? page.family
      : page.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(source);
  }
  return [...groups].map(([key, variants]) => {
    if (variants.length === 1) return variants[0];
    const order = index.get(key)!.members;
    variants.sort(
      (a, b) =>
        b.page.v - a.page.v ||
        order.indexOf(a.page.id) - order.indexOf(b.page.id),
    );
    return { ...variants[0], variants };
  });
}

export function sourcePages(index: Map<string, Entry>, row: Entry) {
  if (row.operation)
    return groupSources(
      index,
      [...new Set(row.from)]
        .map((id) => ({ page: index.get(id)! }))
        .sort(
          (a, b) =>
            b.page.v - a.page.v || a.page.n.localeCompare(b.page.n, "zh-CN"),
        ),
    );
  // Paths run from the owner towards the selected definition, excluding it.
  // Only their last hop can identify an otherwise hidden direct helper.
  const helpers = new Set(row.references.map(([path]) => path.at(-1)));
  const summoned = new Set(
    row.references
      .filter(([path, summon]) => summon && path.length === 1)
      .map(([path]) => path[0]),
  );
  return groupSources(
    index,
    [...new Set(row.from)].flatMap((id) => {
      const page = index.get(id);
      if (
        !page ||
        id === row.id ||
        (row.v && !page.v && !page.summonEquipment && !helpers.has(id))
      )
        return [];
      return [{ page, summoned: summoned.has(id) }];
    }),
  );
}
