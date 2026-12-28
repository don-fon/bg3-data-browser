import type { Entry } from "./catalog";
import { graphGroup, spriteStyle } from "../../shared/display";

// Resolve against this mode's proof. One source can contribute several rolls
// with the same label, or change graph keys and partitions across modes.
function resolveHit(index: Map<string, Entry>, params: URLSearchParams) {
  const source = index.get(params.get("source") ?? "");
  const ref = params.get("ref");
  if (!source || !ref) return;
  const from = index.get(params.get("from") ?? "") ?? source;
  const matches = source.graph.flatMap(([key, , , destination, labels, targets]) =>
    targets.flatMap((target, i) => target.source === source.id && target.ref === ref
      ? [{ key, destination, target, damage: labels[i].filter(Boolean).join(" ") }] : []));
  const match = matches.find(m => m.key === params.get("key") && m.target.node === params.get("node"))
    ?? (matches.length === 1 ? matches[0] : undefined);
  if (!match) return;
  const { key, destination, target, damage } = match;
  const entry = from.statsId === source.id ? from : source;
  return {
    key, target,
    id: entry.id, name: entry.n || entry.id, damage, destination, ref,
    icon: spriteStyle(window.bg3Icons?.[entry.icon]),
  };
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
  const hits = requests.map(p => resolveHit(index, p)).filter(hit => hit !== undefined);
  if (!hits.length) return;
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
