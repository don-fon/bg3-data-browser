import channels from "../../.stats-cache/graph-channels.json" with { type: "json" };
import mapping from "../../.stats-cache/graph-icons.json" with { type: "json" };
import riders from "../../data/graph/batch-riders.json" with { type: "json" };
import { getGraph as buildGraph } from "../damage/rules.js";

export function visibleEntry(key, honour) {
  return mapping[honour ? "honour" : "standard"][key];
}

export function getGraph(honour) {
  const graph = buildGraph(honour, (key) => visibleEntry(key, honour)?.placements);
  return { ...graph, channels: channels[honour ? "honour" : "standard"] };
}

export function statusRiders(honour) {
  return riders
    .filter(
      (r) =>
        r.node === "status" &&
        visibleEntry(r.key, honour)?.placements.some(
          (p) => p.node === "status",
        ),
    )
    .map((r) => ({
      ...r,
      label: visibleEntry(r.key, honour).label ?? r.label,
    }));
}
