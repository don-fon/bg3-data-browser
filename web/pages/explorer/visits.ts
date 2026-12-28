export type Visit = { root: string; selected: string; graph?: string; offset?: number };
export type Navigation = "open" | "reset" | "variant" | "restore" | "restoreVisit";

// A visit stores the page as well as the selected effect so a shared status
// can reopen in the same item context. No recursive parent pointers.
export function navigate(
  previous: Visit[],
  at: number,
  visit: Visit,
  action: Navigation,
) {
  if (action === "reset" || !previous.length) return [visit];
  if (action === "restore")
    return previous.some((x) => x.selected === visit.selected)
      ? previous
      : [visit];
  const entries = previous.slice();
  if (action === "variant") {
    entries.splice(at, 1);
  }
  const existing = entries.findIndex((x) => x.selected === visit.selected);
  if (existing >= 0) entries[existing] = visit;
  else if (action === "variant") entries.splice(at, 0, visit);
  else return [...entries.slice(0, at + 1), visit];
  return entries.filter(
    (x, i) => entries.findIndex((y) => y.selected === x.selected) === i,
  );
}
