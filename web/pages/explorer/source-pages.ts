import type { Entry } from "./catalog";

export type Source = { page: Entry; summoned?: boolean; variants?: Source[] };

export function variantChoices(index: Map<string, Entry>, row: Entry) {
  const all = (index.get(row.family)?.members ?? []).flatMap(id => index.get(id) ?? []);
  const choices = all.filter(x => !x.container);
  return choices.length ? choices : all;
}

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
  return [...groups].flatMap(([key, variants]) => {
    if (variants.length === 1) return variants[0];
    const order = index.get(key)!.members;
    variants.sort(
      (a, b) =>
        b.page.v - a.page.v ||
        order.indexOf(a.page.id) - order.indexOf(b.page.id),
    );
    // A mixed family can open its spells from a container, but the spell
    // selector cannot navigate back to a container or between containers.
    const selectable = new Set(variantChoices(index, variants[0].page));
    const containers = variants.filter(x => !selectable.has(x.page));
    const choices = variants.filter(x => selectable.has(x.page));
    const primary = choices.shift() ?? containers.shift()!;
    const group = choices.length ? { ...primary, variants: [primary, ...choices] } : primary;
    return [group, ...containers];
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
