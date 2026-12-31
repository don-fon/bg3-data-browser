import { assetUrl } from "../../shared/asset-url.mjs";
import { unpackCatalog } from "../../../packages/entities/item-columns.mjs";
import {
  createStats,
  effectiveTemplates,
  entryId,
  recordLines,
  isHonour,
} from "../../../packages/stats/store.js";

import { addSummons, type Actor, type Summons } from "./summons";
import { addSurfacePages, type Surface, type SurfaceRefs } from "./surfaces";
import type { GraphTarget, Growth, Sprite } from "../../shared/display";
import { nodeNames } from "../../../packages/damage/node-names.js";

// Rank direct and inherited links together. Keep clause order within a node.
const nodeOrder = new Map<string, number>(
  Object.values(nodeNames).map((name, rank) => [name, rank]),
);
export function nodeRank(name: string) {
  return nodeOrder.get(name) ?? nodeOrder.size;
}

type Raw = [
  string,
  string,
  string,
  string,
  string,
  number,
  number,
  string[],
  string[],
  Entry["graph"],
  string[],
  string,
  string[],
  boolean,
  string[],
  string[][],
  Entry["variant"],
  string[],
  string[][],
  Entry["origin"],
  Entry["references"],
  string[],
  string[][],
  string[],
  Entry["statements"],
  Entry["graph"],
  string | null,
  Entry["descGrowth"]?,
  Entry["descParams"]?,
];
export type TemplateNode = {
  clc?: string;
  translations?: Record<string, string>;
  tagName?: string;
  name: string;
  fields: Record<string, string>;
  children: TemplateNode[];
};
export type ItemLocation = {
  mapName?: string;
  region?: string;
  regionName?: string;
  level: string;
  pos: [number, number, number];
  holders?: ["character" | "item", string, string, string][];
  instance?: string;
  equipment?: string;
  trade?: string;
  tradeUnlock?: string;
  initialPosition?: boolean;
  treasure?: string;
  mode?: "standard" | "honour";
};
export type QuestReward = { story?: boolean; choice?: string; title: string; table: string; npc?: string; location?: ItemLocation; area?: string; mode?: "standard" | "honour" };
export type Recipe = { name: string; parts: [string, number][] };
type RootTemplate = {
  recipes?: Recipe[];
  questRewards?: QuestReward[];
  locations?: ItemLocation[];
  books?: string[];
  uuid: string;
  path: string;
  tree: TemplateNode;
  count: number;
  warning: string;
  parents: { uuid: string; path: string; name: string; tree: TemplateNode }[];
};
type Records = Record<
  string,
  { code: string; line: number; templates?: RootTemplate[];
    fallbacks?: Record<string, string>;
    texts?: { field: string; handle: string; text: string }[] }
>;
declare global {
  interface Window {
    bg3Catalog: Record<string, Raw[]>;
    bg3Records: Record<number, Records>;
    bg3Icons: Record<string, Sprite>;
  }
}
export function typeLabel(entry: Pick<Entry, "t" | "paths">) {
  return entry.t === "Stats" ? entry.paths[0][1] + "属性" : entry.t;
}

export interface Entry {
  excluded?: boolean;
  actor?: Actor;
  summonEquipment?: boolean;
  surface?: Surface;
  surfaceActions?: Record<string, string[]>;
  operation?: number;
  surfaceRefs?: SurfaceRefs;
  surfacePath?: boolean;
  removes?: string[];
  id: string;
  n: string;
  en: string;
  t: string;
  icon: string;
  v: number;
  b: number;
  g: string[];
  templateGrants: string[];
  objectStatuses?: string[];
  cites: string[];
  citedBy: string[];
  grants?: [string, string, string][];
  statements: { ref: string; text: string; targets: string[]; checks: string[] }[];
  useEffects?: string[];
  throwEffects?: string[];
  explosionEffects?: string[];
  projectileDefault?: { id: string; source: string };
  from: string[];
  tickType?: string | null;
  graph: [string, string, string[], string, [string, string][], GraphTarget[]][];
  classes: string[];
  uuid: string;
  desc: string[];
  descGrowth?: (Growth[] | null)[];
  descParams?: ([number, number, string, string][] | null)[];
  container: boolean;
  paths: string[][];
  code?: string;
  statsId?: string;
  instance?: boolean;
  spawnUuid?: string;
  users?: string[];
  statsFile?: string;
  forwardTemplate?: string;
  templateOrigin?: string;
  directoryKey: string;
  owners: string[][];
  origin: [string, string, string] | null;
  references: [string[], boolean][];
  variant: [string, string, string, string] | null;
  members: string[];
  family: string;
  search: string;
}
const pending = new Map<string, Promise<void>>();
export function load(name: string) {
  if (!pending.has(name))
    pending.set(
      name,
      new Promise<void>((ok, fail) => {
        const s = document.createElement("script");
        s.src = assetUrl(name + ".js");
        s.onload = () => ok();
        s.onerror = () => {
          pending.delete(name);
          fail(
            Error(
              "无法加载 " + name + ".js，请检查同目录下的 bg3-assets 文件夹。",
            ),
          );
        };
        document.head.append(s);
      }),
    );
  return pending.get(name)!;
}
export function preloadBlocks(ids: number[]) {
  // definitions() reuses these requests and retries any that failed.
  for (const id of ids) void load("data/" + id).catch(() => {});
}
export const normalize = (s: string) =>
  s.toLowerCase().replace(/[\s_·：:'’!-]/gu, "");
// A click in the early directory may request the same index while it is still loading.
const loading = new Map<string, Promise<Map<string, Entry>>>();
export function catalog(mode: string) {
  if (!loading.has(mode)) {
    loading.set(mode, Promise.all([load(mode), load(mode + "-items")])
      .then(() => makeCatalog(window.bg3Catalog[mode], window.bg3Catalog[mode + "Items"]))
      .finally(() => loading.delete(mode)));
  }
  return loading.get(mode)!;
}

export function makeCatalog(rows: Raw[], extra: unknown) {
  const entries = new Map<string, Entry>();
  for (const [
    id,
    n,
    en,
    t,
    icon,
    v,
    b,
    g,
    from,
    graph,
    classes,
    uuid,
    desc,
    container, // Source classification used by the offline audit.
    ,
    owners,
    variant,
    members,
    statusPaths,
    origin,
    references,
    templateGrants,
    paths,
    cites,
    statements,
    nodeLinks,
    tickType,
    descGrowth, descParams,
  ] of rows)
    entries.set(id, {
      id,
      n,
      en,
      t,
      icon,
      v,
      b,
      g: g || [],
      templateGrants: templateGrants || [],
      cites: cites || [],
      tickType,
      statements: statements || [],
      citedBy: [],
      from: from || [],
      graph: [...(graph || []), ...(nodeLinks || [])].sort((a, b) => nodeRank(a[3]) - nodeRank(b[3])),
      classes: classes || [],
      uuid,
      desc: desc || [],
      descGrowth, descParams,
      container,
      paths,
      // Upcasts share an entry. Other distinct classifications need their own
      // entry even when the detail view can switch between these variants.
      directoryKey: v
        ? (variant?.[0] || id) +
          "|" +
          (paths[0][1] === "法术" ? "法术" : JSON.stringify(paths))
        : "hidden:" + id,
      owners: statusPaths || owners || [],
      origin,
      references: references || [],
      variant,
      members: members || [],
      family: variant?.[0] || id,
      search: normalize([n, en, id, ...(desc || [])].join("|")),
    });
  const { items, previews, templateOrigins = {}, excluded, surfaces, refs, summons } = unpackCatalog(extra) as {
    items: (Entry & { group: string })[];
    templateOrigins?: Record<string, string>;
    previews: Record<string, NonNullable<Entry['grants']>>;
    excluded: string[];
    summons: Summons;
    surfaces: Record<string, Surface>;
    refs: Record<string, SurfaceRefs>;
  };
  const equipment = new Set(Object.values(summons.pages).flatMap(actor => actor.grants));
  const blocked = new Set(excluded);
  for (const x of entries.values()) {
    if (!["物品", "武器", "防具"].includes(x.t)) continue;
    x.users = [];
    x.statsFile = ({ 武器: "Weapon", 防具: "Armor", 物品: "Object" } as Record<string, string>)[x.t] + ".txt · Stats";
    x.paths = [["Stats", x.t]];
    x.t = "Stats";
    x.n = x.id;
    x.en = x.icon = "";
    x.desc = [];
    x.search = normalize(x.id);
    if (equipment.has(x.id)) x.summonEquipment = true;
    else x.g = [];
    x.templateGrants = [];
    x.from = [];
  }
  for (const item of items) {
    const stats = entries.get(item.statsId || "");
    const x: Entry = {
      ...item,
      family: item.id,
      directoryKey: item.group,
      owners: [],
      classes: [],
      members: [],
      variant: null,
      origin: null,
      container: false,
      references: [],
      from: [],
      graph: stats?.graph || [],
      statements: [
        ...(item.objectStatuses || []).map((id, i) => ({
          ref: "StatusList#" + i, text: "Status → Object = " + id, targets: [id], checks: [],
        })),
        ...(stats?.statements || []),
      ],
      cites: stats?.cites || [],
      citedBy: [],
      search: normalize(
        [item.n, item.en, item.code, item.uuid, ...item.desc].join("|"),
      ),
    };
    entries.set(x.id, x);
    stats?.users?.push(x.id);
  }
  for (const x of entries.values()) {
    if (x.users) {
      if (x.uuid) x.icon = entries.get("template:" + x.uuid)?.icon || "";
      // A weapon or armour Stats record can inherit a template whose Stats
      // points elsewhere. Keep this link separate from reverse references.
      if (x.uuid && ["武器", "防具"].includes(x.paths[0][1])) {
        const target = "template:" + x.uuid;
        const template = entries.get(target);
        if (template && !x.users.includes(target)) {
          x.forwardTemplate = target;
          x.templateOrigin = templateOrigins[x.id];
          x.statements.push({ ref: "RootTemplate#0", text: x.uuid, targets: [target], checks: [] });
          template.citedBy.push(x.id);
        }
      }
      x.users.sort(
        (a, b) => Number(entries.get(b)?.v) - Number(entries.get(a)?.v),
      );
      x.v = Number(x.users.some((id) => entries.get(id)?.v));
    }
    x.excluded = blocked.has(x.statsId ?? x.id);
    x.from = x.from.filter((id) => !entries.get(id)?.users || entries.get(id)?.summonEquipment);
  }
  for (const item of items) {
    for (const child of item.g) entries.get(child)?.from.push(item.id);
    // A template attaches these to itself, not to its wielder.
    if (item.v) for (const id of item.objectStatuses ?? [])
      entries.get(id)?.from.push(item.id);
  }
  // Invert exact IDs after replacing equipment Stats with their template pages.
  // Do not expose unconfirmed NPC callers through a regular technical helper.
  for (const page of entries.values()) {
    if (!page.v || page.users) continue;
    for (const id of page.cites) entries.get(id)?.citedBy.push(page.id);
  }
  addSummons(entries, summons, normalize);
  addSurfacePages(entries, surfaces, refs, normalize);
  // Character.txt supplies data to templates. Only indexed actors are sources.
  for (const row of entries.values()) {
    row.grants = previews[row.id];
    if (row.statsId && previews[row.statsId])
      row.grants = [...(row.grants ?? []), ...previews[row.statsId]];
    if (!row.from.length) continue;
    row.from = row.from.filter(id => {
      const source = entries.get(id);
      return source?.t !== "角色" || !!source.actor;
    });
  }
  return entries;
}
// Sort whole groups inside each definition. Unknown fields stay with gameplay data.
function fieldSection(name: string) {
  if (/^(DisplayName|Icon|FormatColor|HideOverheadUI|HighlightConditions|PreviewCursor|PreviewStrikeHits|AddToBottomBar)$/.test(name)
    || name.startsWith("Tooltip") || /Description(Params)?$/.test(name)) return 1;
  if (/Animation|FX$|Effect|^Material|^Splatter|^ColorPresetResource$|^ItemColor$|^Sheathing$|CastTextEvent/.test(name)) return 2;
  if (/Sound/.test(name) && name !== "SoundSize" && name !== "SpellSoundMagnitude") return 3;
  return 0;
}

// Keep related fields at their first occurrence within the same section.
const fieldGroups = [
  ["TickType", "TickFunctors", "OnTickRoll", "OnTickSuccess", "OnTickFail"],
  ["OnApplyConditions", "OnApplyFunctors", "OnApplyRoll", "OnApplySuccess", "OnApplyFail"],
  ["RemoveEvents", "RemoveConditions", "OnRemoveFunctors"],
  ["StackId", "StackType", "StackPriority"],
  ["BoostContext", "BoostConditions", "Boosts"],
  ["StatsFunctorContext", "Conditions", "StatsFunctors"],
  ["InterruptContext", "InterruptContextScope"],
  ["EnableContext", "EnableCondition"],
  ["EnabledContext", "EnabledConditions"],
  ["Roll", "Success", "Failure"],
  ["SpellRoll", "SpellSuccess", "SpellFail"],
  ["OriginSpellRoll", "OriginSpellSuccess", "OriginSpellFail"],
  ["ThrowableSpellRoll", "ThrowableSpellSuccess"],
  ["DisplayName", "Icon", "FormatColor"],
  ["Description", "DescriptionParams"],
  ["ExtraDescription", "ExtraDescriptionParams"],
  ["ShortDescription", "ShortDescriptionParams"],
  ["TooltipUpcastDescription", "TooltipUpcastDescriptionParams"],
];
const fieldOrder = new Map(fieldGroups.flatMap(group =>
  group.map((name, rank) => [name, { first: group[0], rank }] as const),
));

// Use group keys so partial definitions (e.g. TickFunctors alone) keep their phase.
const statusPhases = [
  ["StackId", "StatusGroups", "StatusPropertyFlags", "Rules", "IsUnique"],
  ["OnApplyConditions"],
  ["BoostContext", "Passives", "AuraFlags", "AuraRadius", "AuraStatuses"],
  ["TickType"],
  ["RemoveEvents"],
];
const statusOrder = new Map(statusPhases.flatMap((keys, phase) =>
  keys.map(key => [key, phase] as const),
));

// These lists refer to the first key of each group, even when only a later
// member is present. They describe reading order, not engine execution order.
const economy = [
  "ValueUUID", "ValueLevel", "ValueOverride", "ValueScale", "ValueRounding",
  "MinLevel", "MinAmount", "MaxAmount", "Priority",
];
const itemInfo = ["Rarity", "Unique", "Weight", "GameSize", "SupplyValue"];
const equipment = [
  "RootTemplate", "Slot", "ArmorType", "Weapon Group", "Proficiency Group",
  "Weapon Properties", "WeaponRange", "Shield", "InstrumentType", "Level",
  "ObjectCategory", "ItemGroup", "ComboCategory", "InventoryTab", "Flags",
  "Requirements", "UseConditions", "UseCosts",
  "Damage", "Damage Range", "Damage Type", "VersatileDamage", "Projectile",
  "ArmorClass", "Armor Class Ability", "Ability Modifier Cap", "Charges", "MaxCharges",
  "DefaultBoosts", "BoostContext", "BoostsOnEquipMainHand", "BoostsOnEquipOffHand",
  "PersonalStatusImmunities", "PassivesOnEquip", "PassivesMainHand", "PassivesOffHand",
  "StatusOnEquip", "WeaponFunctors", ...itemInfo, ...economy,
];
const readingOrder: Record<string, string[]> = {
  SpellData: [
    "Level", "PowerLevel", "SpellSchool", "SpellFlags", "SpellCategory",
    "SpellActionType", "SpellStyleGroup", "SpellJumpType", "VerbalIntent", "Base",
    "RootSpellID", "SpellContainerID", "ContainerSpells", "ConcentrationSpellID",
    "FollowUpOriginalSpell", "InterruptPrototype",
    "Requirements", "RequirementEvents", "RequirementConditions", "WeaponTypes", "Autocast",
    "UseCosts", "DualWieldingUseCosts", "HitCosts", "RitualCosts", "MemoryCost",
    "Cooldown", "RechargeValues",
    "TargetConditions", "CycleConditions", "AoEConditions", "ExtraProjectileTargetConditions",
    "TargetRadius", "AreaRadius", "ExplodeRadius", "HitRadius", "HitExtension",
    "TargetFloor", "TargetCeiling", "Range", "MaxDistance", "AddRangeFromAbility",
    "MinJumpDistance", "Shape", "Angle", "Height", "FrontOffset", "LineOfSightFlags",
    "AmountOfTargets", "MaximumTargets", "MaximumTotalTargetHP", "OnlyHit1Target",
    "ForceTarget", "TargetProjectiles", "ProjectileCount", "ProjectileType", "StrikeCount",
    "ForkingConditions", "ForkChance", "ForkLevels", "MaxForkCount",
    "SpellProperties", "Damage", "Damage Range", "DamageType", "DeathType", "SpellRoll",
    "OriginTargetConditions", "OriginSpellProperties", "OriginSpellRoll",
    "ThrowableTargetConditions", "ThrowableSpellProperties", "ThrowableSpellRoll",
  ],
  PassiveData: [
    "Properties", "PriorityOrder", "EnabledContext", "BoostContext", "StatsFunctorContext",
    "ToggleGroup", "ToggleOnFunctors", "ToggleOffContext", "ToggleOffFunctors",
  ],
  InterruptData: [
    "Container", "InterruptDefaultValue", "InterruptFlags", "Stack", "EnableContext",
    "InterruptContext", "StatsFunctorContext", "Cost", "Cooldown", "Properties", "Roll",
  ],
  Weapon: equipment,
  Armor: equipment,
  Object: [
    "RootTemplate", "ObjectCategory", "ItemUseType", "InventoryTab", "ComboCategory", "Level",
    "Flags", "UseConditions", "UseCosts", "DefaultBoosts", "PassivesOnEquip",
    "StatusInInventory", "PersonalStatusImmunities", "SupplyValue", "Vitality", "Armor",
    "Resistances", "Sight", "DarkvisionRange", "FOV", "MinimumDetectionRange",
    "GameSize", "Weight", "Rarity", "Unique", ...economy,
  ],
};
const orders = new Map(Object.entries(readingOrder).map(([type, fields]) =>
  [type, new Map(fields.map((field, i) => [field, i]))] as const,
));

function groupFields<T extends { name: string }>(fields: T[], type: string) {
  const order = orders.get(type);
  function rank(key: string) {
    if (type === "StatusData") return statusOrder.get(key) ?? 2;
    if (!order) return 0;
    if (type === "Object" && key.endsWith("Resistance")) key = "Resistances";
    return order.get(key) ?? order.size;
  }
  const groups = new Map<string, T[]>();
  for (const field of fields) {
    const key = fieldOrder.get(field.name)?.first ?? field.name;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(field);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => fieldSection(a) - fieldSection(b) ||
      rank(a) - rank(b))
    .flatMap(([, group]) => group.sort((a, b) =>
      (fieldOrder.get(a.name)?.rank ?? 0) - (fieldOrder.get(b.name)?.rank ?? 0),
    ));
}

export async function definitions(
  entry: Entry,
  index: Map<string, Entry>,
  honour: boolean,
) {
  let roots: RootTemplate[] = [];
  const templateData = entry.surface ?? entry.actor;
  if (templateData) {
    const [root, ...parents] = templateData.layers;
    roots = [{ ...root, uuid: entry.uuid, count: parents.length, warning: "",
      parents: parents.map(p => ({ ...p, name: p.tree.fields.Name, uuid: p.tree.fields.MapKey })) }];
  } else if (entry.code) {
    await load("data/" + entry.b);
    roots = window.bg3Records[entry.b][entry.uuid].templates || [];
  }
  const prepare = (template: RootTemplate) => {
    const { ParentTemplateId, TemplateName, ...fields } = template.tree.fields;
    if (entry.statsId) delete fields.Stats;
    const parents = template.parents
      .map((p) => {
        const fields = { ...p.tree.fields };
        if (entry.statsId) delete fields.Stats;
        return { ...p, tree: { ...p.tree, fields } };
      })
      .filter(
        (p) => Object.keys(p.tree.fields).length || p.tree.children.length,
      );
    return {
      ...template,
      questRewards: template.questRewards?.filter(row => !row.mode || row.mode === (honour ? "honour" : "standard")),
      locations: template.locations?.filter(row => !row.mode || row.mode === (honour ? "honour" : "standard")),
      parents,
      parentId: TemplateName || ParentTemplateId,
      tree: { ...template.tree, fields },
    };
  };
  if (entry.code && !entry.statsId)
    return {
      templates: roots.map(prepare),
      blocks: [],
      missing: undefined,
      inheritedCount: 0,
    };
  const statsId = entry.statsId || entry.id;
  const records: Records = {};
  const seen = new Set<string>();
  async function read(id: string) {
    if (seen.has(id)) return;
    seen.add(id);
    const row = index.get(id);
    if (!row) return;
    await load("data/" + row.b);
    for (const [path, r] of Object.entries(window.bg3Records[row.b])) {
      if (!path.endsWith(" › " + id) || (!honour && isHonour(path))) continue;
      records[path] = r;
      const parent = r.code.match(/^\s*using "([^"]+)"/m)?.[1];
      if (parent) await read(parent);
    }
  }
  await read(statsId);
  const data = createStats(records).get(statsId, { honour });
  if (!data) throw Error("未找到 " + entry.id + " 的定义");
  const paths: string[] = data.inheritanceChain();
  const templates = entry.code
    ? roots
    : entry.users
      ? []
      : effectiveTemplates(
          paths.flatMap((path) => records[path].templates || []),
          data.RootTemplate,
        ).filter((t, i, all) => all.findIndex((x) => x.path === t.path) === i);
  const blocks = paths.map((path, position) => {
    const id = entryId(path) as string;
    const inherited = id !== statsId;
    const lines = Array.from(recordLines(records[path], path));
    const using = lines.findIndex((r) => /^\s*using\s+"/.test(r.source));
    const parent = paths[position + 1] && entryId(paths[position + 1]);
    const top: string[] = [];
    const fields: {
      name: string;
      effective: boolean;
      translation?: string;
      parts: { text: string; hit: boolean; keys: string[] }[];
    }[] = [];
    const seen = new Set<string>();
    lines.forEach((r, i) => {
      if (i === using && parent) return;
      // The effective UUID is displayed on the template disclosure itself.
      if (
        !entry.code &&
        templates.length &&
        r.field === "RootTemplate" &&
        data.origin(r.field)?.path === path &&
        data.origin(r.field)?.line === r.line
      )
        return;
      if (inherited) {
        // Respect explicit empty overrides and the parser's winning layer.
        if (!r.field || seen.has(r.field)) return;
        const origin = data.origin(r.field);
        if (origin?.path !== path || origin.line !== r.line) return;
        seen.add(r.field);
      }
      if (
        !r.field ||
        i <= using ||
        ["SpellType", "StatusType"].includes(r.field)
      ) {
        top.push(r.source);
      } else {
        const name = r.field;
        const origin = data.origin(name);
        const effective = origin?.path === path && origin.line === r.line;
        const localized = name === "DisplayName" || name === "Description";
        const value = r.value!;
        const handle = localized ? value.split(";")[0] : undefined;
        fields.push({
          name, effective,
          translation: handle
            ? records[path].texts?.find(t => t.field === name && t.handle === handle)?.text || records[path].fallbacks?.[handle]
            : undefined,
          parts: (localized ? [value] : value.split(";")).map((text: string, i: number) => {
            const keys = effective
              ? entry.graph
                  .filter(([, , proof]) => proof.includes(name + "#" + i))
                  .map(([key]) => key)
              : [];
            const hit = keys.length > 0;
            return { text, hit, keys };
          }),
        });
      }
    });
    return {
      path,
      id,
      position,
      inherited,
      parent: !inherited && using >= 0 ? parent : undefined,
      top,
      fields: groupFields(fields, records[path].code.match(/^type "([^"]+)"/m)?.[1] ?? ""),
      title: !inherited && isHonour(path) ? "荣誉覆盖" : "",
      count: seen.size,
    };
  });
  return {
    templates: templates.map(prepare),
    missing: data.missingParent,
    blocks: blocks.filter((b) => !b.inherited || b.count),
    inheritedCount: blocks.reduce((total, b) => total + b.count, 0),
  };
}
