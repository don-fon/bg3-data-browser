import { normalize, type Entry } from "./catalog";
export function searchEntries(
  index: Map<string, Entry>,
  query: string,
  featured: string[],
) {
  const term = normalize(query);
  const selected = new Map<string, Entry>();
  const results: Entry[] = [];
  const rank = new Map<Entry, number>();
  const score = (text: string) => {
    if (!term) return 0;
    if (term.includes("|") || !text.includes(term)) return Infinity;
    const fields = text.split("|", 3);
    return fields.includes(term)
      ? 0
      : fields.some((s) => s.startsWith(term))
        ? 1
        : fields.some((s) => s.includes(term))
          ? 2
          : 3;
  };
  for (const x of index.values()) {
    if (!x.v && !term) continue;
    if (x.v && x.owners.length) continue;
    let best = score(x.search);
    if (term && x.v) {
      for (const skill of [...x.skills, ...x.statuses]) {
        if (!skill.v) continue;
        const match = score(skill.search);
        if (
          Number.isFinite(match) &&
          (match < best ||
            (match === 0 &&
              best === 0 &&
              !selected.has(x.id) &&
              skill.t === "技能" &&
              normalize(x.n) !== term))
        ) {
          selected.set(x.id, skill);
          best = match;
        }
      }
    }
    if (!Number.isFinite(best)) continue;
    results.push(x);
    rank.set(
      x,
      term
        ? best
        : featured.includes(x.id)
          ? featured.indexOf(x.id)
          : x.graph.length && x.icon
            ? 100
            : 200,
    );
  }
  results.sort(
    (a, b) =>
      rank.get(a)! - rank.get(b)! ||
      Number(!!b.v) - Number(!!a.v) ||
      (term ? a.n.length - b.n.length : 0),
  );
  const grouped = new Map<string, Entry>();
  for (const x of results) {
    // Keep internal definitions individually addressable, even in a visible family.
    if (!x.v) {
      grouped.set("hidden:" + x.id, x);
      continue;
    }
    if (grouped.has(x.family)) continue;
    const main = index.get(x.family) ?? x;
    const hit = selected.get(x.id);
    const direct = term && (normalize(x.id) === term || !!hit);
    const row = direct || !main.v || main.owners.length > 0 ? x : main;
    if (row !== x && term && score(x.search) < score(main.search))
      selected.set(row.id, x);
    grouped.set(x.family, row);
  }
  return { results: [...grouped.values()], selected };
}
