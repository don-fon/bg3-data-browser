import fs from "node:fs";
import reviewed from "../../data/rules/reviewed-categories.json" with { type: "json" };
import { stats, records } from "../../packages/stats/local-stats.mjs";
import { referenceIndex } from "../../packages/references/index.js";
import { entryId } from "../../packages/stats/store.js";
import sources from "../../data/graph/sources.json" with { type: "json" };
import riders from "../../data/graph/batch-riders.json" with { type: "json" };
import { getGraph } from "../../packages/graph/rules.js";
import { localizedGroups } from "../../packages/graph/localized-groups.js";

const groups = [
  {
    id: "item",
    label: "物品",
    children: [
      { id: "arrow", label: "箭矢" },
      { id: "toxin", label: "毒素" },
      { id: "coating", label: "涂层" },
      { id: "elixir", label: "灵药" },
      { id: "potion", label: "药水" },
      { id: "thrown", label: "投掷物" },
    ],
  },
  {
    id: "equipment",
    label: "装备",
    children: [
      { id: "melee", label: "近战武器" },
      { id: "ranged", label: "远程武器" },
      { id: "shield", label: "盾牌" },
      { id: "head", label: "头部" },
      { id: "cloak", label: "披风" },
      { id: "body", label: "护甲" },
      { id: "gloves", label: "手套" },
      { id: "boots", label: "靴子" },
      { id: "amulet", label: "护符" },
      { id: "ring", label: "戒指" },
    ],
  },
  {
    id: "spell",
    label: "法术",
    children: [
      { id: "spell0", label: "戏法" },
      { id: "spell1", label: "1环" },
      { id: "spell2", label: "2环" },
      { id: "spell3", label: "3环" },
      { id: "spell4", label: "4环" },
      { id: "spell5", label: "5环" },
      { id: "spell6", label: "6环" },
    ],
  },
  { id: "class", label: "职业" },
  { id: "feat", label: "专长" },
  { id: "status", label: "状态" },
  { id: "general", label: "通用" },
  { id: "other", label: "其他" },
];
const groupIds = new Set(
  groups.flatMap((group) =>
    group.children ? group.children.map((child) => child.id) : [group.id],
  ),
);
const featKeys = new Set([
  "batch:GreatWeaponMaster_BonusDamage",
  "batch:Sharpshooter_AllIn",
  "BrawlerUnarmed",
  "BrawlerThrow",
]);
const index = referenceIndex(stats, false);
const normalize = (text) => (text ?? "").replace(/\s+/g, " ").trim();
const matchName = (text) => normalize(text).replace(/的/g, "");
const typeCache = new Map();
function typeOf(id) {
  if (typeCache.has(id)) return typeCache.get(id);
  const path =
    stats.versions(id).filter((p) => !p.includes("/Honour")).at(-1) ??
    stats.versions(id)[0];
  const code = records[path]?.code ?? "";
  const type = (code.match(/^type "([^"]+)"/m) ?? [])[1] ?? "";
  typeCache.set(id, type);
  return type;
}
function spellLevel(id) {
  if (typeOf(id) !== "SpellData") return null;
  const entry = stats.get(id);
  if (
    !entry ||
    !entry.SpellSchool ||
    !/(?:^|;)IsSpell(?:;|$)/.test(entry.SpellFlags ?? "")
  )
    return null;
  if (entry.Level === undefined || entry.Level === "") return 0;
  const level = Number(entry.Level);
  return Number.isFinite(level) ? level : null;
}
function idCore(id) {
  return id
    .replace(/^batch:/, "")
    .replace(/^.*?›\s*/, "")
    .replace(/^(?:Target|Shout|Projectile|Zone|Interrupt|MAG|BG|HAV|UNI|LOW)_*/i, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(
      (token) =>
        token &&
        !/^\d+$/.test(token) &&
        !["ai", "fromwand", "fromweapon", "fromitem", "classspell", "technical", "spell"].includes(
          token,
        ),
    )
    .sort();
}

const itemIndex = new Map();
const spellIndex = new Map();
const spellCore = new Map();
for (const id of stats.ids) {
  const entry = stats.get(id);
  if (!entry) continue;
  const type = typeOf(id);
  if (spellLevel(id) !== null) {
    const name = matchName(entry.DisplayName);
    if (name) {
      if (!spellIndex.has(name)) spellIndex.set(name, []);
      spellIndex.get(name).push(id);
    }
    const core = idCore(id).join(" ");
    if (core) {
      if (!spellCore.has(core)) spellCore.set(core, []);
      spellCore.get(core).push(id);
    }
  }
  if (["Armor", "Weapon", "Object"].includes(type)) {
    const name = matchName(entry.DisplayName);
    if (name) {
      if (!itemIndex.has(name)) itemIndex.set(name, []);
      itemIndex.get(name).push(id);
    }
  }
}

function itemCategory(id) {
  const entry = stats.get(id);
  if (!entry) return null;
  const type = typeOf(id);
  const slot = normalize(entry.Slot);
  if (type === "Weapon") return /Ranged/i.test(slot) ? "ranged" : "melee";
  if (type === "Armor") {
    if (
      /Shield/i.test(entry.inheritanceChain().join(" ") + " " + id) ||
      /Offhand/i.test(slot)
    )
      return "shield";
    if (/Helmet|Head/i.test(slot)) return "head";
    if (/Cloak/i.test(slot)) return "cloak";
    if (/Breast/i.test(slot)) return "body";
    if (/Gloves/i.test(slot)) return "gloves";
    if (/Boots/i.test(slot)) return "boots";
    if (/Amulet/i.test(slot)) return "amulet";
    if (/Ring/i.test(slot)) return "ring";
    return "other";
  }
  if (type === "Object") return "consumable";
  return null;
}
function namesFor(text, trimParen = true) {
  const value = normalize(text);
  if (!value) return [];
  const out = [matchName(value)];
  const base = value.split("·")[0].trim();
  if (base && base !== value) out.push(matchName(base));
  if (trimParen) {
    const noParen = value.replace(/[（(][^）)]*[）)]/g, "").trim();
    if (noParen && noParen !== value) out.push(matchName(noParen));
  }
  return [...new Set(out.filter(Boolean))];
}
function spellForId(id) {
  const core = idCore(id);
  if (!core.length) return [];
  const exact = spellCore.get(core.join(" "));
  if (exact) return exact;
  const hits = [];
  for (const [spellTokens, ids] of spellCore) {
    const tokens = spellTokens.split(" ");
    if (tokens.length && tokens.every((token) => core.includes(token)))
      hits.push(...ids);
  }
  return [...new Set(hits)];
}
function classify(key, name) {
  const ids = [...new Set((sources[key]?.paths ?? []).map(entryId))];
  const sidebarNames = new Set(namesFor(name));
  const directSpells = ids.filter((id) => spellLevel(id) !== null);
  const nameSpells = [
    ...new Set([...sidebarNames].flatMap((value) => spellIndex.get(value) ?? [])),
  ];
  if (directSpells.length || nameSpells.length) {
    const spells = directSpells.length
      ? [...new Set(directSpells)]
      : [...new Set(nameSpells)];
    const level = Math.min(...spells.map(spellLevel));
    return level === 0 ? "spell0" : "spell" + level;
  }
  const types = new Set(ids.map(typeOf));
  const pathNames = new Set(
    ids
      .filter((id) => typeOf(id) !== "SpellData")
      .flatMap((id) => namesFor(stats.get(id)?.DisplayName)),
  );
  const nameItems = [
    ...new Set(
      [...sidebarNames, ...pathNames].flatMap(
        (value) => itemIndex.get(value) ?? [],
      ),
    ),
  ];
  const directItems = ids.filter((id) =>
    ["Armor", "Weapon", "Object"].includes(typeOf(id)),
  );
  const routeItems = new Set();
  const routeSources = new Set();
  for (const id of ids) {
    const routes = index.sourceRoutes(id);
    for (const owner of routes.items.keys()) routeItems.add(owner);
    for (const source of routes.sources.keys()) routeSources.add(source);
  }
  const hasItemCode = directItems.length > 0 || routeItems.size > 0;
  if (nameItems.length && hasItemCode) {
    const categories = new Set(nameItems.map(itemCategory).filter(Boolean));
    if (categories.size === 1) return [...categories][0];
    if (types.has("StatusData") || types.has("PassiveData")) return "status";
    return "other";
  }
  if (nameItems.length && !hasItemCode && types.has("StatusData"))
    return "status";
  const tokenSpells = [...new Set([key, ...ids].flatMap(spellForId))];
  const itemActionSpell = ids.some((id) => typeOf(id) === "SpellData");
  if (tokenSpells.length && !(itemActionSpell && routeItems.size)) {
    const level = Math.min(...tokenSpells.map(spellLevel));
    return level === 0 ? "spell0" : "spell" + level;
  }
  if (key === "batch:DIPPED_POISON" || /^蘸取毒素$/.test(name))
    return hasItemCode ? "consumable" : "status";
  if (key === "Overwhelm") return "general";
  const itemCandidates = directItems.length ? [...directItems] : [...routeItems];
  if (itemCandidates.length) {
    const categories = new Set(itemCandidates.map(itemCategory).filter(Boolean));
    if (categories.size === 1) return [...categories][0];
    if (types.has("StatusData") || types.has("PassiveData")) return "status";
    return "other";
  }
  if (["MainHandAttack", "Throw", "Dip"].includes(key)) return "general";
  const routeTypes = new Set([...routeSources].map(typeOf));
  const classSpell = [...ids, ...routeSources].some(
    (id) => typeOf(id) === "SpellData" && spellLevel(id) === null,
  );
  if (
    types.has("PassiveData") ||
    types.has("InterruptData") ||
    routeTypes.has("PassiveData") ||
    routeTypes.has("InterruptData") ||
    (routeItems.size === 0 && classSpell) ||
    types.has("SpellData") ||
    /^batch:TAD_|^TAD_/.test(key)
  )
    return "class";
  if (types.has("StatusData")) return "status";
  return "other";
}

const items = [];
for (const honour of [true, false]) {
  const graph = getGraph(honour);
  for (const [, { groups: buckets }] of graph.nodes)
    for (const [, entries] of buckets)
      for (const [key, name] of entries)
        if (!items.some((item) => item.key === key && item.name === name))
          items.push({ key, name });
}
for (const rider of riders)
  if (
    ["counter", "status"].includes(rider.node) &&
    !items.some((item) => item.key === rider.key && item.name === rider.label)
  )
    items.push({ key: rider.key, name: rider.label });

function consumableType(key, name) {
  const text = key + " " + name;
  if (/Arrow|箭/u.test(text)) return "arrow";
  if (/Elixir|灵药/u.test(text)) return "elixir";
  if (/Oil|油/u.test(text)) return "coating";
  if (/Toxin|Poison|毒素|蛇毒/u.test(text)) return "toxin";
  if (/Grenade|Bomb|炸弹|投掷物/u.test(text)) return "thrown";
  if (/Potion|药水/u.test(text)) return "potion";
  return "other";
}
const categoryByKey = {};
const labelsByKey = new Map();
for (const item of items) {
  let category = reviewed.categories[item.key] ?? classify(item.key, item.name);
  if (category === "consumable")
    category = consumableType(item.key, item.name);
  if (category === "class" && featKeys.has(item.key)) category = "feat";
  if (!groupIds.has(category)) throw new Error(`Unknown category ${category}`);
  if (categoryByKey[item.key] && categoryByKey[item.key] !== category)
    throw new Error(`Conflicting categories for ${item.key}`);
  categoryByKey[item.key] = category;
  if (!labelsByKey.has(item.key)) labelsByKey.set(item.key, []);
  if (!labelsByKey.get(item.key).includes(item.name))
    labelsByKey.get(item.key).push(item.name);
}
const orderedCategories = Object.fromEntries(
  Object.entries(categoryByKey).sort(([a], [b]) => a.localeCompare(b)),
);
const itemLeafIds = new Set(
  groups
    .filter((group) => group.id === "item" || group.id === "equipment")
    .flatMap((group) => group.children?.map((child) => child.id) ?? []),
);
for (const [key, category] of Object.entries(orderedCategories)) {
  if (!itemLeafIds.has(category)) continue;
  const ids = (sources[key]?.paths ?? []).map(entryId);
  const hasItemInCode =
    ids.some((id) => ["Armor", "Weapon", "Object"].includes(typeOf(id))) ||
    ids.some((id) => index.sourceRoutes(id).items.size > 0);
  if (!hasItemInCode)
    throw new Error(`Item category ${category} for ${key} has no item in code`);
}
const gameTexts = new Set();
for (const record of Object.values(records))
  for (const entry of record.texts ?? [])
    if (entry.text) gameTexts.add(normalize(entry.text));
function spellDisplayNames(key, labels) {
  const ids = [...new Set((sources[key]?.paths ?? []).map(entryId))];
  const sidebarNames = new Set(labels.flatMap((label) => namesFor(label)));
  const pathNames = new Set(
    ids.flatMap((id) => namesFor(stats.get(id)?.DisplayName)),
  );
  const directSpells = ids.filter((id) => spellLevel(id) !== null);
  const nameSpells = [
    ...new Set(
      [...sidebarNames, ...pathNames].flatMap(
        (value) => spellIndex.get(value) ?? [],
      ),
    ),
  ];
  const tokenSpells = [...new Set([key, ...ids].flatMap(spellForId))];
  const spells = directSpells.length
    ? [...new Set(directSpells)]
    : nameSpells.length
      ? nameSpells
      : tokenSpells;
  return [
    ...new Set(
      spells
        .map((id) => normalize(stats.get(id)?.DisplayName))
        .filter(Boolean),
    ),
  ];
}
function displayNames(key, labels, category) {
  // A reviewed null keeps the graph label instead of adding a sidebar alias.
  if (Object.hasOwn(reviewed.names, key)) return reviewed.names[key] ?? undefined;
  if (/^spell\d+$/.test(category)) {
    const spellNames = spellDisplayNames(key, labels);
    if (spellNames.length) return spellNames;
  }
  const valid = labels.find((label) => gameTexts.has(label));
  if (valid) return [valid];
  const names = [];
  for (const honour of [true, false]) {
    const groups = localizedGroups(key, sources[key], honour);
    for (const group of groups) {
      const name = normalize(group.name);
      if (name && !names.includes(name)) names.push(name);
    }
  }
  if (names.length <= 1) return names.length ? names : [labels[0]];
  const bases = names.map((name) => name.split(/[：:]/)[0].trim());
  if (
    bases.every(Boolean) &&
    new Set(bases).size === 1 &&
    gameTexts.has(bases[0])
  )
    return [bases[0]];
  return names.length > 4 ? [names[0]] : names;
}
const sourceNames = Object.fromEntries(
  [...labelsByKey].map(([key, labels]) => [
    key,
    displayNames(key, labels, categoryByKey[key]),
  ]),
);
fs.writeFileSync(
  new URL("../../data/graph/source-categories.json", import.meta.url),
  JSON.stringify(
    { groups, categories: orderedCategories, names: sourceNames },
    null,
    2,
  ) + "\n",
);
const counts = {};
for (const category of Object.values(orderedCategories))
  counts[category] = (counts[category] ?? 0) + 1;
console.log("classified", Object.keys(orderedCategories).length, counts);
