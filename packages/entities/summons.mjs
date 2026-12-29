import { codeTranslation } from "./item-templates.mjs";
import actors from "../../data/summons.json" with { type: "json" };
import sets from "../../data/summon-sets.json" with { type: "json" };
import { functorFields } from "../references/index.js";

function character(uuid, rows) {
  const chain = [];
  const seen = new Set();
  while (actors[uuid] && !seen.has(uuid)) {
    seen.add(uuid);
    chain.push({ uuid, ...actors[uuid] });
    uuid = actors[uuid].parent;
  }
  const layers = chain.map((a) => {
    const fields = { MapKey: a.uuid, Name: a.name };
    if (a.parent) fields.ParentTemplateId = a.parent;
    if (a.stats) fields.Stats = a.stats;
    if (a.handle) fields.DisplayName = a.handle;
    for (const key of ["SpellSet", "Equipment", "Icon"])
      if (key in a) fields[key] = a[key];
    const children = a.skillList
      ? [
          {
            name: "SkillList",
            fields: {},
            children: a.actorSkills.map(([Skill]) => ({
              name: "Skill",
              fields: { Skill },
              children: [],
            })),
          },
        ]
      : [];
    const label = a.label || codeTranslation(a.handle);
    const translations = a.handle && label ? { DisplayName: label } : undefined;
    return { path: a.path, tree: { name: "GameObjects", fields, children, translations } };
  });
  const statsId = chain.find((a) => a.stats)?.stats;
  const grants = new Set(
    chain.find((a) => a.skillList)?.actorSkills.map(([id]) => id),
  );
  const groups = [];
  for (const key of ["SpellSet", "Equipment"]) {
    const name = chain.find((a) => key in a)?.[key];
    if (!name) continue;
    const set = sets[key.toLowerCase() + ":" + name];
    if (!set) {
      groups.push({ name, path: key, code: "" });
      continue;
    }
    groups.push({ name, ...set });
    for (const [, id] of set.code.matchAll(
      /^add (?:spell|equipment entry) "([^"]+)"/gm,
    ))
      grants.add(id);
  }
  for (const id of rows[statsId]?.g ?? []) grants.add(id);
  const missing = [...grants].filter((id) => !rows[id]);
  if (missing.length)
    console.warn("Unknown summon grants", chain[0].name, missing);
  return {
    layers,
    groups,
    statsId,
    grants: [...grants].filter((id) => rows[id]),
    label: chain.find((a) => a.label)?.label,
    icon: chain.find((a) => "Icon" in a)?.Icon,
  };
}

export function summonPages(idx, rows, items) {
  const pages = {},
    calls = {};
  const objects = new Set(items.map((item) => item.id));
  for (const id of Object.keys(rows)) {
    const entry = idx.get(id);
    const targets = new Set();
    const clauses = [];
    for (const field of entry
      .fieldNames()
      .filter((f) => functorFields.test(f))) {
      for (const clause of entry.raw(field).split(";")) {
        if (clause.includes("AI_ONLY:")) continue;
        for (const [, uuid] of clause.matchAll(
          /\bSummon(?:InInventory)?\s*\(\s*([\da-f-]{36})\s*,/gi,
        )) {
          const key = "template:" + uuid;
          if (actors[uuid]) pages[key] ??= character(uuid, rows);
          if (pages[key] || objects.has(key)) {
            targets.add(key);
            clauses.push([key, field, clause]);
          }
        }
      }
    }
    if (!targets.size) continue;
    // Preserve independent grants and Summon status arguments on the caster.
    const edges = (idx.outgoing.get(id) ?? []).filter(
      (e) => e.kind === "grant",
    );
    const via = edges.filter(
      (e) => e.summoned && e.template?.skill && e.field !== "TemplateID",
    );
    const shortcuts = via
      .filter(
        (e) =>
          !edges.some((x) => x.to === e.to && !via.includes(x)) &&
          [...targets].some((key) => pages[key]?.grants.includes(e.to)),
      )
      .map((e) => e.to);
    calls[id] = { clauses, targets: [...targets], shortcuts };
  }
  return { pages, calls };
}
