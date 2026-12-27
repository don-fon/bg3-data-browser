import type { Entry, TemplateNode } from "./catalog";
import { actions, ids } from "../../../packages/entities/surface-reactions.js";
import { actionId, surfaceCalls, surfaceResolver } from "../../../packages/entities/surface-calls.js";

export type Surface = {
  layers: { path: string; tree: TemplateNode }[];
  n: string; en: string; icon: string; desc: string;
};
export type SurfaceRefs = {
  operations?: { ref: string; target: string; text: string }[];
  creates: string[]; checks: string[]; via?: string[];
  evidence: { ref: string; text: string; target: string; check: boolean }[];
};
const resolvers = new WeakMap<Map<string, Entry>, (name: string) => string | undefined>();

function surfaceLayer(surface: Surface) {
  for (const { tree } of surface.layers) {
    const type = ids.indexOf(tree.fields.Name);
    if (type > 0) return type <= 38 ? "地面" : "云雾";
  }
  // Directory only. Unnumbered templates do not gain interaction rules.
  return surface.layers[0].tree.fields.Name.includes("Cloud") ? "云雾" : "地面";
}

export function addSurfacePages(entries: Map<string, Entry>, surfaces: Record<string, Surface>,
  refs: Record<string, SurfaceRefs>, normalize: (s: string) => string) {
  const operations = actions.slice(1).map(actionId);
  resolvers.set(entries, surfaceResolver([...Object.keys(surfaces), ...operations]));
  for (const [i, id] of operations.entries()) {
    if (entries.has(id)) throw Error("Ambiguous operation ID " + id);
    const operation = i + 1, code = actions[operation];
    entries.set(id, {
      id, operation, code, n: code, en: code, icon: "", uuid: "", t: "地表转化", paths: [["地表", "转化"]],
      desc: [], search: normalize([code, id, "SurfaceChange(" + code + ")"].join("|")),
      v: 1, b: -1, family: id, directoryKey: id, container: false,
      g: [], from: [], templateGrants: [], cites: [], citedBy: [],
      statements: [], graph: [], classes: [], owners: [], origin: null, references: [], variant: null, members: [],
    });
  }
  for (const [id, surface] of Object.entries(surfaces)) {
    if (entries.has(id)) throw Error("Ambiguous surface ID " + id);
    const { layers, n, en, icon } = surface;
    const uuid = layers[0].tree.fields.MapKey;
    const desc = surface.desc.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").trim();
    const statuses = layers.find(layer => layer.tree.children.length)?.tree.children ?? [];
    const g = new Set<string>(), removes = new Set<string>();
    for (const group of statuses) for (const { fields } of group.children) {
      if (entries.get(fields.StatusId)?.t !== "状态") continue;
      (fields.Remove === "true" ? removes : g).add(fields.StatusId);
    }
    entries.set(id, {
      id, code: id, n, en, icon, uuid, surface, t: "地表", paths: [["地表", surfaceLayer(surface)]],
      desc: desc ? [desc] : [], search: normalize([n, en, id, uuid, desc].join("|")),
      v: 0, b: -1, family: id, directoryKey: id, container: false,
      g: [...g], removes: [...removes], from: [], templateGrants: [], cites: [], citedBy: [],
      statements: [], graph: [], classes: [], owners: [], origin: null, references: [], variant: null, members: [],
    });
  }
  for (const [id, edge] of Object.entries(refs)) {
    const page = entries.get(id);
    if (!page) continue;
    page.surfaceRefs = edge;
    // Older attribution paths may have skipped the intervening surface.
    for (const status of edge.via ?? []) {
      page.g = page.g.filter(key => key !== status);
      const target = entries.get(status);
      if (target) target.from = target.from.filter(key => key !== id);
    }
    if (edge.evidence.length) {
      page.cites = [...new Set([...page.cites, ...edge.checks])];
      page.statements = page.statements.slice();
      for (const { ref, text, target, check } of edge.evidence)
        page.statements.push({ ref, text, targets: [target], checks: check ? [target] : [] });
    }
    if (edge.operations) {
      page.statements = page.statements.slice();
      for (const { target, text, ref } of edge.operations) {
        const op = entries.get(target);
        if (!op?.operation) continue;
        page.statements.push({ ref, text, targets: [target], checks: [] });
        if (!page.users) op.from.push(id);
      }
    }
    if (page.users) continue;
    for (const key of edge.creates) {
      const surface = entries.get(key)!;
      surface.from.push(id);
      if (page.v) surface.v = 1;
    }
    for (const key of edge.checks) {
      const surface = entries.get(key)!;
      if (page.v || edge.evidence.some(e => e.target === key && e.text.includes("IsInElectrifiedSurface("))) surface.citedBy.push(id);
    }
  }
  // Keep the actual intermediate statuses navigable without flattening the chain.
  const pending = [...entries.values()].filter(page => page.t === "状态" && page.surfaceRefs);
  const visited = new Set(pending);
  for (const page of pending) {
    page.surfacePath = true;
    for (const id of page.from) {
      const parent = entries.get(id);
      if (parent?.t === "状态" && !visited.has(parent) && parent.g.includes(page.id)) {
        pending.push(parent);
        visited.add(parent);
      }
    }
  }
  for (const key of Object.keys(surfaces)) {
    const surface = entries.get(key)!;
    for (const id of surface.g) entries.get(id)!.from.push(key);
  }
}

export function surfaceTokens(text: string, index: Map<string, Entry>, field: string) {
  const parts: { id?: string; text: string }[] = [];
  let pos = 0;
  if (field === "SurfaceChange" || text.includes("Surface")) for (const { start, id: raw, value } of surfaceCalls(text, field)) {
    const id = resolvers.get(index)?.(raw);
    if (!id) continue;
    parts.push({ text: text.slice(pos, start) }, { id, text: value });
    pos = start + value.length;
  }
  parts.push({ text: text.slice(pos) });
  return parts;
}
