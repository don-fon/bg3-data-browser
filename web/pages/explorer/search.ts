import { normalize, type Entry } from "./catalog";
import { variantChoices } from "./source-pages";

const pinyin = new Intl.Collator("zh-CN-u-co-pinyin", { numeric: true });
const displayName = (x: Entry) => x.variant?.[1] || x.n;

export const matchLabels = ["完全匹配", "名称匹配", "代码名匹配", "描述及组合匹配"];

export function searchEntries(index: Map<string, Entry>, query: string, hits?: Set<string>, templatesMatched = false) {
  const term = normalize(query);
  const words = [...new Set(query.split(/\s+/u).map(normalize).filter(Boolean))];
  const rank = new Map<Entry, number>();
  for (const x of index.values()) {
    if (hits) {
      if (hits.has(x.id) || (!templatesMatched && x.statsId && hits.has(x.statsId))) rank.set(x, 0);
      continue;
    }
    if (!term) {
      if (!x.v || x.users) continue;
      rank.set(x, 0);
      continue;
    }
    if (term.includes("|") || !words.every(word => x.search.includes(word))) continue;
    const [zh, en] = x.search.split("|", 2);
    const names = x.users ? [] : [zh, en, normalize(displayName(x))].filter(Boolean);
    const codes = [normalize(x.id), normalize(x.code || "")];
    const containsAll = (field: string) => words.every(word => field.includes(word));
    if (codes.includes(term) || names.includes(term)) rank.set(x, 0);
    else if (names.some(name => name.startsWith(term))) rank.set(x, 1);
    else if (names.some(containsAll)) rank.set(x, 2);
    else if (codes.some(containsAll)) rank.set(x, 3);
    else rank.set(x, 4);
  }
  const priority = (a: Entry, b: Entry) =>
    rank.get(a)! - rank.get(b)! || Number(!!b.v) - Number(!!a.v);

  // Pick the best matching variant before sorting by the displayed name.
  const grouped = new Map<string, Entry>();
  const matches = new Map<Entry, { matchedIds: string[]; variantCount: number }>();
  for (const x of rank.keys()) {
    // Only collapse hits reachable from the same detail selector. Keep distinct
    // templates, classifications and non-selectable containers accessible.
    const choices = hits && index.get(x.family)?.members.length ? variantChoices(index, x) : [];
    const selectable = choices.includes(x);
    const key = !hits || selectable ? x.directoryKey : x.id;
    const previous = grouped.get(key);
    const best = !previous || priority(x, previous) < 0 ||
      (x.id === x.family && priority(x, previous) === 0) ? x : previous;
    grouped.set(key, best);
    if (selectable) {
      const group = (previous && matches.get(previous)) || { matchedIds: [], variantCount: choices.length };
      group.matchedIds.push(x.id);
      matches.set(best, group);
    }
  }
  return [...grouped.values()].sort((a, b) =>
    priority(a, b) ||
    pinyin.compare(displayName(a), displayName(b)) ||
    pinyin.compare(a.code || a.id, b.code || b.id) ||
    pinyin.compare(a.id, b.id),
  ).map(row => {
    const score = rank.get(row)!;
    const match = matches.get(row);
    return { row: match ? { ...row, ...match } : row, tier: score > 1 ? score - 1 : score };
  });
}
