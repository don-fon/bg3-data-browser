import { codeTranslation } from "./item-templates.mjs";
import surfaces from "../../data/surfaces.json" with { type: "json" };
import { surfaceCalls, surfaceResolver } from "./surface-calls.js";

export function surfacePages(idx, rows, items) {
  const refs = {};
  // Shared.pak → Mods/Shared/Scripts/thoth/helpers/CommonConditions.khn
  const electrified = ["SurfaceBloodElectrified", "SurfaceDaggersCloudElectrified",
    "SurfaceWaterCloudElectrified", "SurfaceWaterElectrified"];
  const resolve = surfaceResolver(Object.keys(surfaces));
  function add(id, name, creates) {
    if (!Object.hasOwn(surfaces, name)) return;
    const row = refs[id] ??= { creates: [], checks: [], evidence: [] };
    const ids = creates ? row.creates : row.checks;
    if (!ids.includes(name)) ids.push(name);
  }
  for (const id of Object.keys(rows)) {
    const entry = idx.get(id);
    for (const key of entry.fieldNames()) {
      const text = entry.raw(key);
      if (!text || (key !== "SurfaceChange" && !text.includes("Surface"))) continue;
      text.split(";").forEach((part, i) => {
        if (/\bIsInElectrifiedSurface\s*\(/.test(part)) {
          for (const target of electrified) {
            add(id, target, false);
            refs[id].evidence.push({ref:key+"#"+i, text:part, target, check:true});
          }
        }
        for (const call of surfaceCalls(part,key)) {
          if (call.change) {
            const row = refs[id] ??= { creates: [], checks: [], evidence: [] };
            (row.operations ??= []).push({ ref: key + "#" + i, target: call.id, text: part });
            continue;
          }
          const keyName = resolve(call.id);
          if (!keyName) continue;
          add(id, keyName, call.creates);
          if (call.creates) (refs[id].generated ??= []).push([keyName, key, part]);
          else
            refs[id].evidence.push({ ref: key + "#" + i, text: part, target: keyName, check: !call.cover });
        }
      });
    }
  }
  for (const [id, edge] of Object.entries(refs)) {
    const grants = (idx.outgoing.get(id) ?? []).filter(e => e.kind === "grant");
    for (const grant of grants) {
      if (!edge.creates.some(key => surfaces[key].layers[0].tree.fields.MapKey === grant.template?.uuid)) continue;
      if (!grants.some(e => e.to === grant.to && !e.template)) (edge.via ??= []).push(grant.to);
    }
  }
  for (const item of items) {
    for (const name of item.surfaces) add(item.id, name, true);
    const stats = refs[item.statsId];
    for (const name of stats?.creates ?? []) add(item.id, name, true);
    for (const name of stats?.checks ?? []) add(item.id, name, false);
    if (stats?.operations) {
      const row = refs[item.id] ??= { creates: [], checks: [], evidence: [] };
      row.operations = stats.operations;
    }
    if (stats?.evidence.length) refs[item.id].evidence = stats.evidence;
  }
  const pages = structuredClone(surfaces);
  for (const { layers } of Object.values(pages)) {
    for (const { tree } of layers) {
      for (const field of ["DisplayName", "Description"]) {
        const text = codeTranslation(tree.fields[field]);
        if (text) (tree.translations ??= {})[field] = text;
      }
    }
  }
  return { surfaces: pages, refs };
}
