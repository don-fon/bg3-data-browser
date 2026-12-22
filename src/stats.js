import details from "./entry-details.json" with { type: "json" };
import { createStats, entryId } from "./stats-store.js";

export const levelMaps = details.levelMaps;
export const stats = createStats(details.records);

export function graphEntries(key, source, honour) {
  const ids = new Set((details.primary[key] ?? []).map(entryId));
  const textIds = new Set(
    (details.localization[key] ?? details.primary[key] ?? []).map(entryId),
  );
  const resolve = (ids) =>
    [...ids].map((id) => stats.get(id, { honour })).filter(Boolean);
  return {
    ids,
    textIds,
    textEntries: resolve(textIds),
    steps: details.traces[honour ? "honour" : "standard"][key],
  };
}
