import { readFileSync, writeFileSync } from "node:fs";
import { effectiveTemplates } from "../stats/store.js";
import { withInheritance } from "./template-inheritance.mjs";
import { definitionPaths } from "./definition-paths.mjs";
import { unavailable } from "../../evidence-roll/unavailable.mjs";
import actions from "../../web/pages/explorer/action-types.json" with { type: "json" };

const { roots, overrides, texts, english, treasure, grenadeDefault } = JSON.parse(
  readFileSync(".stats-cache/item-roots.json"),
);
const clean = (s) => s?.replace(/<[^>]+>/g, "").trim();
const technical =
  /^(CINE|CIN|TEST|DEBUG|VFX|NPC|AI)_|_(NPC|Dummy|Cutscene|DEBUG|TEST)(_|$)/i;

function grants(groups, rows, config) {
  const use = new Set(),
    thrown = new Set();
  function visit({ name, fields: f, children }, group) {
    // StatusList belongs to the object itself, not the user.
    if (
      group === "Scripts" &&
      name === "Parameter" &&
      f.MapKey === "ProjectileSpell" &&
      rows[f.Value]
    ) {
      thrown.add(f.Value);
    }
    if (
      ["OnUseActions", "OnUsePeaceActions"].includes(group) &&
      name === "Attributes"
    ) {
      for (const id of [f.SkillID, f.StatsId, f.SpellId])
        if (id && rows[id]) use.add(id);
    }
    for (const child of children) visit(child, group);
  }
  for (const group of groups) visit(group, group.name);
  let projectileDefault;
  if (config === "Grenade") {
    const params = groups.filter(g => g.name === "ConstellationConfigGlobalParameters")
      .flatMap(g => g.children).filter(p => p.name === "ConstellationConfigParameter" && p.fields.Name === "Projectile");
    for (const param of params) {
      let node = param;
      for (const key of ["Value", "Scalar", "Scalar", "String"])
        node = node?.children.find(c => c.name === key);
      const id = node?.fields.String;
      if (rows[id]?.t === "技能") thrown.add(id);
    }
    // An explicit parameter or a separate scripted explosion takes precedence.
    if (!params.length && !thrown.size && grenadeDefault && rows[grenadeDefault.id]?.t === "技能") {
      thrown.add(grenadeDefault.id);
      projectileDefault = grenadeDefault;
    }
  }
  return { useEffects: [...use], throwEffects: [...thrown], projectileDefault };
}

export function exportItems({ output, mode, templates, idx, rows, icons }) {
  const items = [],
    chunks = new Map();
  // Keep instance overrides separate from their shared templates.
  const candidates = [
    ...Object.keys(roots).sort(),
    ...Object.keys(overrides).sort(),
  ];
  for (const uuid of candidates) {
    const [root] = effectiveTemplates(templates[uuid] ?? [], uuid);
    if (!root) continue;
    const template = withInheritance(root, templates);
    const chain = [template, ...template.parents];
    const fields = Object.assign(
      {},
      ...chain.map((x) => x.tree.fields).reverse(),
    );
    const groups = chain.flatMap((x) => x.tree.children);
    const code = fields.Name || uuid;
    const row = rows[fields.Stats];
    const stats = row && ["防具", "武器", "物品"].includes(row.t) ? row : null;
    const name = clean(texts[fields.DisplayName]);
    const type = stats?.t || "物品";
    const placed = !roots[uuid];
    const canonical = stats?.uuid === uuid;
    const use = new Set(
      groups
        .filter((x) => x.name === "OnUsePeaceActions")
        .flatMap((g) => g.children.map((x) => actions[x.fields.ActionType])),
    );
    const paths = definitionPaths(
      stats ? idx.get(stats.id) : undefined, type, use,
      fields.CanBePickedUp === "true",
    );
    const proof = placed
      ? overrides[uuid].placement
      : roots[uuid].reward ||
        roots[uuid].placement ||
        (canonical && treasure[stats.id]);
    const visible = !!(
      proof &&
      name &&
      !technical.test(code) &&
      !unavailable.has(fields.Stats)
    );
    const { useEffects, throwEffects, projectileDefault } = grants(groups, rows, fields.ConstellationConfigName);
    const direct = [...new Set([...useEffects, ...throwEffects])];
    const granted = [
      ...new Set([
        ...(idx.outgoing.get(stats?.id) ?? [])
          .filter((e) => e.kind === "grant" && e.field !== "RootTemplate")
          .map((e) => e.to),
        ...direct,
      ]),
    ];
    const slot = 10000 + Math.floor(items.length / 80);
    if (!chunks.has(slot)) chunks.set(slot, {});
    chunks.get(slot)[uuid] = { templates: [template] };
    const desc = clean(texts[fields.Description]);
    const icon = icons[fields.Icon]
      ? fields.Icon
      : canonical
        ? stats.icon
        : undefined;
    const group = JSON.stringify([
      type,
      fields.Stats,
      fields.ConstellationConfigName,
      name,
      desc,
      granted,
      paths,
      [...use],
      groups,
      visible,
    ]);
    items.push({
      id: "template:" + uuid,
      code,
      n: name || code,
      en: clean(english[fields.DisplayName]),
      t: type,
      icon,
      uuid,
      v: Number(visible),
      b: slot,
      statsId: stats?.id,
      instance: placed,
      paths,
      desc: desc ? [desc] : [],
      g: granted,
      templateGrants: direct,
      useEffects,
      throwEffects,
      projectileDefault,
      group,
      proof: proof || undefined,
    });
  }
  const groups = new Map();
  for (const x of items) {
    if (!groups.has(x.group)) groups.set(x.group, x.id);
    x.group = groups.get(x.group);
  }
  if (mode === "standard")
    for (const [slot, data] of chunks)
      writeFileSync(
        output + "/data/" + slot + ".js",
        "window.bg3Records[" + slot + "]=" + JSON.stringify(data) + ";",
      );
  return items;
}
