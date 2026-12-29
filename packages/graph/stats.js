import { isDamageClause } from "../references/index.js";
import details from "../../data/graph/entry-details.json" with { type: "json" };
import { createStats, entryId } from "../stats/store.js";

export const levelMaps = details.levelMaps;
export const stats = createStats(details.records);

export function graphEntries(key, source, honour, excluded = []) {
  const ids = new Set((details.primary[key] ?? []).map(entryId));
  const textIds = new Set(
    (details.localization[key] ?? details.primary[key] ?? []).map(entryId),
  );
  for (const id of excluded) {
    ids.delete(id);
    textIds.delete(id);
  }
  if (!textIds.size) for (const id of ids) textIds.add(id);
  const resolve = (ids) =>
    [...ids].map((id) => stats.get(id, { honour })).filter(Boolean);
  // An inaccessible base is not a selectable variant, but a visible child
  // may still execute a damage field inherited from that exact record.
  const active = excluded.length ? resolve(ids) : [];
  function keepStep(step) {
    if (!excluded.includes(entryId(step.path))) return true;
    return (
      step.stage === "damage" &&
      step.fields.some(
        ({ field, line }) =>
          line &&
          active.some((entry) => {
            const origin = entry.origin(field);
            return (
              origin?.path === step.path &&
              origin.line === line &&
              isDamageClause(field, origin.value)
            );
          }),
      )
    );
  }
  return {
    ids,
    textIds,
    textEntries: resolve(textIds),
    steps: details.traces[honour ? "honour" : "standard"][key].filter(keepStep),
  };
}
