import { linkable } from "../../../packages/damage/graph-target.js";
import type { Entry } from "./catalog";
import { graphGroup, spriteStyle } from "../../shared/display";

// Resolve only the exact proof recorded by the current rule's link.
function resolveHit(index: Map<string, Entry>, params: URLSearchParams) {
  const source = index.get(params.get("source") ?? "");
  const ref = params.get("ref");
  if (!source || !ref || !linkable(ref)) return [];
  const from = index.get(params.get("from") ?? "") ?? source;
  const entry = from.statsId === source.id ? from : source;
  const requested = params.get("key");
  for (const [key, , , destination, labels, targets] of source.graph) {
    if (key !== requested) continue;
    const i = targets.findIndex(t => t.source === source.id && t.ref === ref && t.node === params.get("node"));
    if (i < 0) continue;
    return [{
      key, target: targets[i], destination, ref,
      id: entry.id, name: entry.n || entry.id, damage: labels[i].filter(Boolean).join(" "),
      icon: spriteStyle(window.bg3Icons?.[entry.icon]),
    }];
  }
  return [];
}

export function graphSelection(index: Map<string, Entry>, mode: string, params: URLSearchParams) {
  const from = index.get(params.get("from") ?? "");
  const requests = [params];
  for (const raw of params.getAll("hit")) {
    try {
      const data = JSON.parse(raw);
      if (!Array.isArray(data) || data.length !== 4 || !data.every(v => typeof v === "string")) continue;
      const [source, ref, key, node] = data;
      requests.push(new URLSearchParams({ from: from?.id ?? "", source, ref, key, node }));
    } catch { continue; }
  }
  const hits = requests.flatMap(p => resolveHit(index, p));
  if (hits.length !== requests.length) return;
  const first = hits[0];
  const mixed = from && hits.some(h => h.id !== first.id);
  return {
    hits, query: graphGroup(mode, from?.id ?? first.id, hits).slice(1),
    id: mixed ? from.id : first.id, name: mixed ? from.n || from.id : first.name,
    damage: hits.length === 1 ? first.damage : "",
    destination: [...new Set(hits.map(h => h.destination))].join("、"),
    ref: hits.map(h => h.ref).join(", "),
  };
}
export type GraphSelection = NonNullable<ReturnType<typeof graphSelection>>;
