import { normalize, type Entry } from "./catalog";
export function searchEntries(
  index: Map<string, Entry>,
  query: string,
  kind: string,
  hidden: boolean,
  featured: string[],
) {
  const term = normalize(query);
  const tokens = query.split(/\s+/).map(normalize).filter(Boolean);
  const selected = new Map<string, Entry>();
  const results: Entry[] = [];
  const rank = new Map<Entry, number>();
  const score = (text: string) => {
    if (!term) return 0;
    if (!text.includes(term)) return Infinity;
    const fields = text.split("|");
    return fields.includes(term)
      ? 0
      : fields.some((s) => s.startsWith(term))
        ? 1
        : 2;
  };
  for (const x of index.values()) {
    if (!hidden && (!x.v || x.owners.length)) continue;
    const ownType = kind === "全部" || x.t === kind;
    const children = term
      ? [...x.skills, ...x.statuses].filter(
          (child) => ownType || child.t === kind,
        )
      : [];
    const includeSkills = children.length > 0;
    if (!ownType && !includeSkills) continue;
    const words = tokens.filter(
      (t) => !x.path.includes(t) && !x.classes.includes(t),
    );
    const combined = words.length < tokens.length;
    let best = ownType ? score(x.search) : Infinity;
    if (ownType && combined && words.every((w) => x.search.includes(w)))
      best = Math.min(best, 2);
    if (includeSkills && words.length) {
      const needle = combined ? words.join("") : term;
      for (const skill of children) {
        const name = skill.search.split("|", 3);
        const match = name.includes(needle)
          ? 0
          : name.some((s) => s.startsWith(needle))
            ? 1
            : name.some((s) => s.includes(needle))
              ? 2
              : Infinity;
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
    if (grouped.has(x.family)) continue;
    const main = index.get(x.family) ?? x;
    const hit = selected.get(x.id);
    const direct = term && (normalize(x.id) === term || !!hit);
    const row =
      direct ||
      (!hidden && main.owners.length > 0) ||
      (kind !== "全部" && kind !== main.t)
        ? x
        : main;
    if (row !== x && term && score(x.search) < score(main.search))
      selected.set(row.id, x);
    grouped.set(x.family, row);
  }
  return { results: [...grouped.values()], selected };
}
