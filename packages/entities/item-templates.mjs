import { readFileSync, writeFileSync } from "node:fs";
import { records } from "../stats/local-stats.mjs";
import extra from "../../data/template-annotations.json" with { type: "json" };
import { recordLines, effectiveTemplates } from "../stats/store.js";
import { withInheritance } from "./template-inheritance.mjs";
import { definitionPaths } from "./definition-paths.mjs";
import { unavailable, itemUnavailable } from "./unavailable.mjs";
import actions from "../../data/rules/action-types.json" with { type: "json" };

import { scriptBindings } from "./item-scripts.mjs";
const questRewards = JSON.parse(readFileSync("data/quest-rewards.json"));
const locations = JSON.parse(readFileSync("data/item-locations.json"));
const books = JSON.parse(readFileSync("data/books.json"));
const configs = JSON.parse(readFileSync("data/constellations.json"));
const library = JSON.parse(readFileSync("data/item-scripts.json"));
const { roots, overrides, texts, english, treasure, grenadeDefault } = JSON.parse(
  readFileSync("data/item-roots.json"),
);
// Resolve each layer independently, without shipping a global dictionary.
const localized = new Map(Object.entries(texts));
for (const record of Object.values(records))
  for (const { handle, text } of record.texts ?? [])
    if (handle && text) localized.set(handle, text);

export function codeTranslation(handle) {
  return handle && (localized.get(handle) || extra[handle] || english[handle]);
}

// Keep fallback text out of Stats resolution, titles and the search index.
export function codeFallbacks(record, path) {
  const fallbacks = {};
  for (const { field, value } of recordLines(record, path)) {
    if (field !== "DisplayName" && field !== "Description") continue;
    const handle = value.split(";")[0];
    if (!handle || record.texts?.some(t => t.field === field && t.handle === handle && t.text)) continue;
    const text = codeTranslation(handle);
    if (text) fallbacks[handle] = text;
  }
  return Object.keys(fallbacks).length ? fallbacks : undefined;
}

export function translateTemplate(template) {
  function layer(part) {
    const { tree } = part;
    const translations = {};
    for (const key of ["DisplayName", "Description"]) {
      const text = codeTranslation(tree.fields[key]?.split(";")[0]);
      if (text) translations[key] = text;
    }
    const name = tree.fields.ConstellationConfigName;
    const config = Object.hasOwn(configs, name) && configs[name];
    if (!config && !Object.keys(translations).length) return part;
    const enriched = { ...tree };
    if (Object.keys(translations).length) enriched.translations = translations;
    if (config) enriched.clc = config.source.split("/").at(-1);
    return { ...part, tree: enriched };
  }
  return { ...layer(template), parents: template.parents.map(layer) };
}

const clean = (s) => s?.replace(/<[^>]+>/g, "").trim();
const technical =
  /^(CINE|CIN|TEST|DEBUG|VFX|NPC|AI)_|_(NPC|Dummy|Cutscene|DEBUG|TEST)(_|$)/i;

function grants(groups, rows, config, scripts) {
  const use = new Set(),
    thrown = new Set();
  const explosions = new Set();
  for (const script of scripts) {
    for (const { key, value } of script.parameters) {
      if (rows[value]?.t !== "技能") continue;
      if (key === "ProjectileSpell") thrown.add(value);
      if (["ExplosionProjectile", "ItemProjectileSpell"].includes(key)) explosions.add(value);
    }
  }
  function visit({ name, fields: f, children }, group) {
    // StatusList belongs to the object itself, not the user.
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
  return { explosionEffects: [...explosions], useEffects: [...use], throwEffects: [...thrown], projectileDefault };
}

export function templateFacts(template, rows) {
  const chain = [template, ...template.parents];
  const fields = Object.assign(
    {},
    ...chain.map((x) => x.tree.fields).reverse(),
  );
  const groups = chain.flatMap((x) => x.tree.children);
  const use = new Set(
    groups
      .filter((x) => x.name === "OnUsePeaceActions")
      .flatMap((g) => g.children.map((x) => actions[x.fields.ActionType])),
  );
  const tags = new Set(groups.filter(g => g.name === "Tags")
    .flatMap(g => g.children.map(tag => tag.tagName).filter(Boolean)));
  const scripts = scriptBindings(chain, library);
  const effects = grants(groups, rows, fields.ConstellationConfigName, scripts);
  const explosive = fields.ConstellationConfigName === "Grenade" ||
    effects.throwEffects.length > 0 || effects.explosionEffects.length > 0;
  return { fields, groups, use, scripts, explosive, tags, effects };
}

// A separately named instance proves only its own availability, not that
// of the generic template whose detail page also lists its coordinates.
function acquisitionProof(uuid, mode) {
  const matches = row => !row.mode || row.mode === mode;
  const reward = questRewards[uuid]?.find(matches);
  if (reward) return [reward.story ? "剧情获取" : "任务奖励", reward.table, uuid].join(" › ");
  const source = locations[uuid]?.find(row => matches(row) && !row.instance &&
    !row.holders?.some(([, , code]) => technical.test(code) || /DONOTUSE/i.test(code)));
  if (!source) return;
  return [source.level, source.holders?.at(-1)?.[2], source.trade || source.equipment || source.treasure, uuid]
    .filter(Boolean).join(" › ");
}

export function exportItems({ output, mode, templates, idx, rows, icons, itemHandles }) {
  const {categories, results, recipes} = JSON.parse(readFileSync("data/item-availability.json"));
  const byTemplate = new Map();
  for (const row of Object.values(rows)) {
    if (!row.uuid || !["物品","武器","防具"].includes(row.t) || unavailable.has(row.id)) continue;
    const proof = categories["I_"+row.id] || results[row.id];
    if (proof && (row.t === '物品' || results[row.id]) && idx.get(row.id).origin("RootTemplate")?.path.endsWith(" › " + row.id))
      byTemplate.set(row.uuid, proof + " › " + row.id);
  }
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
    const templateNames = new Set();
    const template = withInheritance(root, templates, templateNames);
    const { fields, groups, use, scripts, explosive, tags, effects } = templateFacts(template, rows);
    itemHandles.set("template:" + uuid, { DisplayName: fields.DisplayName, Description: fields.Description });
    const code = fields.Name || uuid;
    const row = rows[fields.Stats];
    const stats = row && ["防具", "武器", "物品"].includes(row.t) ? row : null;
    const name = clean(texts[fields.DisplayName]);
    const type = stats?.t || "物品";
    const placed = !roots[uuid];
    const canonical = stats?.uuid === uuid;
    const paths = definitionPaths(
      stats ? idx.get(stats.id) : undefined, type, use,
      fields.CanBePickedUp === "true", explosive, tags, templateNames,
    );
    const proof = placed
      ? overrides[uuid].placement
      : roots[uuid].reward ||
        roots[uuid].placement ||
        (canonical && treasure[stats.id]) || byTemplate.get(uuid) ||
        (canonical && type === "物品" && (idx.get(stats.id).ObjectCategory || "")
          .split(";").map(k => categories[k.trim()]).find(Boolean)) ||
        acquisitionProof(uuid, mode);
    const visible = !!(
      proof &&
      name &&
      !technical.test(code) && !/DONOTUSE/i.test(code) &&
      !itemUnavailable(uuid, fields.Stats)
    );
    const { useEffects, throwEffects, explosionEffects, projectileDefault } = effects;
    const direct = [...new Set([...useEffects, ...throwEffects, ...explosionEffects])];
    const granted = [
      ...new Set([
        ...(idx.outgoing.get(stats?.id) ?? [])
          .filter((e) => e.kind === "grant" && e.field !== "RootTemplate")
          .map((e) => e.to),
        ...direct,
      ]),
    ];
    // StatusList attaches to the object itself. Keep it out of the
    // player's granted skills, search ownership and visibility seeds.
    const objectStatuses = [...new Set(groups
      .filter(group => group.name === "StatusList")
      .flatMap(group => group.children.filter(node => node.name === "Status"))
      .map(node => node.fields.Object)
      .filter(id => rows[id]?.t === "状态"))];
    const slot = 10000 + Math.floor(items.length / 80);
    if (!chunks.has(slot)) chunks.set(slot, {});
    const bookTexts = new Set(groups
      .filter(g => g.name === "OnUsePeaceActions")
      .flatMap(g => g.children.filter(a => actions[a.fields.ActionType] === "Book"))
      .flatMap(a => a.children.map(child => child.fields.BookId))
      .filter(id => id && Object.hasOwn(books, id))
      .map(id => books[id]));
    if (questRewards[uuid]) template.questRewards = questRewards[uuid];
    if (locations[uuid]) template.locations = locations[uuid];
    if (bookTexts.size) template.books = [...bookTexts];
    chunks.get(slot)[uuid] = { templates: [translateTemplate(template)] };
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
      // Tag-driven categories are already part of paths. Ignore unrelated
      // instance tags when grouping otherwise identical templates.
      groups.filter(g => g.name !== "Tags"),
      visible,
    ]);
    const surfaceActions = {};
    const proofs = [];
    for (const {parameters} of scripts) for (const {key, value} of parameters)
      if (direct.includes(value) && ["ProjectileSpell","ExplosionProjectile","ItemProjectileSpell"].includes(key))
        proofs.push([value, "Script", key + " = " + value]);
    if (projectileDefault) proofs.push([projectileDefault.id, projectileDefault.source, projectileDefault.id]);
    function collect(node, group) {
      for (const [key,value] of Object.entries(node.fields))
        if ((key === "SurfaceType" && value) ||
            (direct.includes(value) && ["SkillID","StatsId","SpellId","String"].includes(key)))
          proofs.push([value, group, node.name + " → " + key + " = " + value]);
      const name = node.fields.SurfaceType;
      if (name) {
        const list = surfaceActions[name] ??= [];
        if (!list.includes(group)) list.push(group);
      }
      for (const child of node.children) collect(child, group);
    }
    for (const group of groups) collect(group, group.name);
    items.push({
      proofs,
      surfaces: Object.keys(surfaceActions),
      surfaceActions: Object.keys(surfaceActions).length ? surfaceActions : undefined,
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
      spawnUuid: placed ? root.tree.fields.TemplateName : uuid,
      paths,
      desc: desc ? [desc] : [],
      g: granted,
      templateGrants: direct,
      objectStatuses,
      useEffects,
      throwEffects,
      explosionEffects,
      projectileDefault,
      group,
      proof: proof || undefined,
    });
  }
  // Some ingredients (including the broken spear head) have no Stats RootTemplate.
  // Resolve only unambiguous reverse links, excluding placed instances.
  const byStats = new Map();
  for (const item of items) {
    if (item.instance || !item.statsId) continue;
    if (!byStats.has(item.statsId)) byStats.set(item.statsId, []);
    byStats.get(item.statsId).push(item);
  }
  function itemFor(id) {
    const matches = byStats.get(id) || [];
    return matches.length === 1 ? matches[0] : matches.find(x => x.uuid === rows[id]?.uuid);
  }
  const templateIds = new Set(items.map(item => item.id));
  function ingredientId(part) {
    const item = itemFor(part);
    if (item) return item.id;
    const root = "template:" + rows[part]?.uuid;
    return templateIds.has(root) ? root : part;
  }
  for (const [id, formulas] of Object.entries(recipes)) {
    const product = itemFor(id);
    if (!product) continue;
    const template = chunks.get(product.b)[product.uuid].templates[0];
    for (const {name, parts} of formulas) {
      const ids = parts.map(ingredientId);
      if (ids.some(part => !rows[part] && !templateIds.has(part))) continue;
      const counts = new Map();
      for (const part of ids) counts.set(part, (counts.get(part) ?? 0) + 1);
      (template.recipes ??= []).push({name, parts: [...counts]});
    }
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
