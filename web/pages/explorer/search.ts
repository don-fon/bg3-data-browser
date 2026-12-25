import { normalize, type Entry } from "./catalog";

export function searchEntries(
  index: Map<string, Entry>,
  query: string,
  featured: string[],
) {
  const term = normalize(query);
  const rank = new Map<Entry, number>();
  for (const x of index.values()) {
    if (!term) {
      if (!x.v || x.users) continue;
      const priority = featured.indexOf(x.statsId || x.id);
      rank.set(
        x,
        priority >= 0 ? priority : x.graph.length && x.icon ? 100 : 200,
      );
      continue;
    }
    if (term.includes("|") || !x.search.includes(term)) continue;
    const fields = x.search.split("|", 3);
    rank.set(
      x,
      normalize(x.id) === term
        ? -1
        : fields.includes(term)
          ? 0
          : fields.some((s) => s.startsWith(term))
            ? 1
            : fields.some((s) => s.includes(term))
              ? 2
              : 3,
    );
  }
  const results = [...rank.keys()].sort(
    (a, b) =>
      rank.get(a)! - rank.get(b)! ||
      Number(!!b.v) - Number(!!a.v) ||
      (term ? a.n.length - b.n.length : 0),
  );
  const grouped = new Map<string, Entry>();
  for (const x of results) {
    const key = x.directoryKey;
    if (grouped.has(key)) continue;
    const main = index.get(x.family);
    // Browsing uses the base entry. A better variant match opens that exact definition.
    grouped.set(
      key,
      main?.directoryKey === key && (!term || rank.get(main) === rank.get(x))
        ? main
        : x,
    );
  }
  return [...grouped.values()];
}
