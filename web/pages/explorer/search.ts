import { normalize, type Entry } from "./catalog";

const pinyin = new Intl.Collator("zh-CN-u-co-pinyin", { numeric: true });
const displayName = (x: Entry) => x.variant?.[1] || x.n;

export function searchEntries(index: Map<string, Entry>, query: string) {
  const term = normalize(query);
  const rank = new Map<Entry, number>();
  for (const x of index.values()) {
    if (!term) {
      if (!x.v || x.users) continue;
      rank.set(x, 0);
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
  const priority = (a: Entry, b: Entry) =>
    rank.get(a)! - rank.get(b)! || Number(!!b.v) - Number(!!a.v);

  // Pick the best matching variant before sorting by the displayed name.
  const grouped = new Map<string, Entry>();
  for (const x of rank.keys()) {
    const key = x.directoryKey;
    const previous = grouped.get(key);
    if (!previous || priority(x, previous) < 0 ||
        (x.id === x.family && priority(x, previous) === 0))
      grouped.set(key, x);
  }
  return [...grouped.values()].sort((a, b) =>
    priority(a, b) ||
    pinyin.compare(displayName(a), displayName(b)) ||
    pinyin.compare(a.code || a.id, b.code || b.id) ||
    pinyin.compare(a.id, b.id),
  );
}
