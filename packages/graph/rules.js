import { visibleEntry } from "./overview.js";
export { getGraph, statusRiders, visibleEntry } from "./overview.js";
import { entryId } from "../stats/store.js";
import { graphEntries } from "./stats.js";
export function visiblePaths(key, paths, honour) {
  const entry = visibleEntry(key, honour);
  return entry ? paths.filter((p) => !entry.excluded.includes(entryId(p))) : [];
}

export function visibleGraphEntries(key, source, honour) {
  const entry = visibleEntry(key, honour);
  if (!entry) throw new Error("No playable damage source: " + key);
  return graphEntries(key, source, honour, entry.excluded);
}
