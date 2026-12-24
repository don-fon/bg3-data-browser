import type { Entry } from "./catalog";

export function sourcePages(
  index: Map<string, Entry>,
  row: Entry,
  current: Entry,
  hidden: boolean,
) {
  const pages = new Map<string, { page: Entry; summoned: boolean }>();
  const visited = new Set<string>();
  // An actual grant from the displayed page is a valid source of a
  // selected effect. Merely hosting a nested entry is not sufficient.
  const direct = row.family !== current.family && current.g.includes(row.id);
  function add(id: string, summoned = false) {
    const entry = index.get(id);
    const key = id + "|" + summoned;
    if (!entry || visited.has(key)) return;
    visited.add(key);
    // An item-specific variant belongs to its actual owner, not to the generic spell.
    if (entry.owners.length) {
      for (const [owner] of entry.owners) add(owner, summoned);
      return;
    }
    if (entry.family !== id) {
      add(entry.family, summoned);
      return;
    }
    if (id === row.family || id === row.id) return;
    if (!direct && (id === current.id || id === current.family)) return;
    pages.set(id, {
      page: entry,
      summoned: summoned || !!pages.get(id)?.summoned,
    });
  }
  for (const id of row.from) {
    if (hidden || index.get(id)?.v) add(id);
  }
  for (const [path, summoned] of row.references) add(path[0], summoned);
  for (const [owner] of row.owners) add(owner);
  return [...pages.values()];
}
