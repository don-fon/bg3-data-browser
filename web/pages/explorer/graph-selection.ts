import { linkable } from "../../../packages/damage/graph-target.js";
import type { Entry } from "./catalog";
import { graphGroup, spriteStyle } from "../../shared/display";

// Resolve against this mode's proof. One source can contribute several rolls
// with the same label, or change graph keys and partitions across modes.
function resolveHit(index: Map<string, Entry>, params: URLSearchParams) {
  const source = index.get(params.get("source") ?? "");
  const ref = params.get("ref");
  if (!source || !ref || !linkable(ref)) return [];
  const from = index.get(params.get("from") ?? "") ?? source;
  const entry = from.statsId === source.id ? from : source;
  const requested = params.get("key");
  const proofs = source.graph.flatMap(([key, , , destination, labels, targets]) =>
    targets.flatMap((target, i) => target.source === source.id && linkable(target.ref)
      ? [{ key, destination, target, damage: labels[i].filter(Boolean).join(" ") }] : []));
  const exact = proofs.filter(m => m.target.ref === ref && m.key === requested);
  if (exact.length) {
    const hit = exact.find(m => m.target.node === params.get("node")) ?? exact[0];
    return [describe(hit)];
  }
  // An override may move a named effect to another field on this definition.
  // Do not mistake an unrelated effect at the old offset for it.
  const moved = proofs.filter(m => m.key === requested && !m.key.startsWith("node:"));
  if (moved.length && new Set(moved.map(m => m.target.node)).size === 1)
    return moved.map(describe);
  const samePosition = proofs.filter(m => m.target.ref === ref);
  if (samePosition.length !== 1) return [];
  const candidate = samePosition[0];
  const smite = /^DivineSmite(?:Low|High|Reaction)?$/;
  if (requested && !requested.startsWith("node:") && !candidate.key.startsWith("node:") &&
      !(smite.test(requested) && smite.test(candidate.key))) return [];
  return [describe(candidate)];

  function describe({ key, destination, target, damage }: typeof proofs[number]) {
    return {
      key, target,
      id: entry.id, name: entry.n || entry.id, damage, destination, ref: target.ref,
      icon: spriteStyle(window.bg3Icons?.[entry.icon]),
    };
  }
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
  const resolved = requests.map(p => resolveHit(index, p));
  const hits = [...new Map(resolved.flat().map(hit => [hit.target, hit])).values()];
  const missing = resolved.filter(group => !group.length).length;
  if (!hits.length) return;
  const first = hits[0];
  const mixed = from && hits.some(h => h.id !== first.id);
  return {
    hits, missing, query: graphGroup(mode, from?.id ?? first.id, hits).slice(1),
    id: mixed ? from.id : first.id, name: mixed ? from.n || from.id : first.name,
    damage: hits.length === 1 ? first.damage : "",
    destination: [...new Set(hits.map(h => h.destination))].join("、"),
    ref: hits.map(h => h.ref).join(", "),
  };
}
export type GraphSelection = NonNullable<ReturnType<typeof graphSelection>>;
