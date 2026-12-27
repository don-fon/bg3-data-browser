// The explorer groups effective Stats definitions, independently of grant provenance.
import { entryId } from "../stats/store.js";

const weaponSlots = {
  "Melee Main Weapon": "近战",
  "Ranged Main Weapon": "远程",
};
const weaponBases = {
  WPN_Spear: "矛",
  WPN_Mace: "硬头锤",
  WPN_Dagger: "匕首",
  WPN_Quarterstaff: "长棍",
  WPN_Glaive: "长柄刀",
  WPN_Greatsword: "巨剑",
  WPN_Sickle: "镰刀",
  WPN_Shortsword: "短剑",
  WPN_Warhammer: "战锤",
  WPN_Handaxe: "手斧",
  WPN_Longsword: "长剑",
  WPN_Club: "短棒",
  WPN_Shortbow: "短弓",
  WPN_Halberd: "戟",
  WPN_HeavyCrossbow: "重弩",
  WPN_Flail: "链枷",
  WPN_Longbow: "长弓",
  WPN_Trident: "三叉戟",
  WPN_Morningstar: "晨星",
  WPN_Battleaxe: "战斧",
  WPN_HandCrossbow: "手弩",
  WPN_Pike: "长枪",
  WPN_Scimitar: "弯刀",
  WPN_Scimitar_FlameBlade: "弯刀",
  WPN_Rapier: "刺剑",
  WPN_Greataxe: "巨斧",
  WPN_Maul: "巨锤",
  WPN_Greatclub: "巨棒",
  WPN_LightHammer: "轻锤",
  WPN_WarPick: "战镐",
  WPN_LightCrossbow: "轻弩",
  WPN_Dart: "飞镖",
  WPN_Javelin: "标枪",
  WPN_Sling: "投石索",
};
const armor = {
  Helmet: "头部",
  Breast: "身体",
  Gloves: "手套",
  Boots: "靴子",
  Cloak: "披风",
  "Melee Offhand Weapon": "盾牌",
  Amulet: "项链",
  Ring: "戒指",
  MusicalInstrument: "乐器",
  VanityBody: "营地服装",
  VanityBoots: "营地鞋",
  Underwear: "内衣",
};
const armorProficiencies = {
  HeavyArmor: "重甲",
  MediumArmor: "中甲",
  LightArmor: "轻甲",
};
export const bodyOrder = [...Object.values(armorProficiencies), "无甲"];
const bodyTypes = {
  重甲: ["RingMail", "ChainMail", "Splint", "Plate"],
  中甲: ["Hide", "ChainShirt", "ScaleMail", "BreastPlate", "HalfPlate"],
  轻甲: ["Padded", "Leather", "StuddedLeather"],
  无甲: ["None"],
};
function armorClass(entry) {
  if (entry.Slot === "Breast")
    return Object.keys(bodyTypes).find(label => bodyTypes[label].includes(entry.raw("ArmorType"))) ?? "其他";
  if (!["Helmet", "Gloves", "Boots"].includes(entry.Slot)) return;
  const proficiency = entry.raw("Proficiency Group");
  return proficiency ? armorProficiencies[proficiency] || "其他" : "无甲";
}
const actions = {
  Target: "目标型 Target",
  Projectile: "投射型 Projectile",
  Shout: "自身型 Shout",
  Zone: "区域型 Zone",
  Rush: "冲锋 Rush",
  Throw: "投掷 Throw",
  Teleportation: "传送 Teleportation",
  Wall: "墙体 Wall",
};
const tokens = (value = "") => [
  ...new Set(
    value
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];
// The sidebar and the first matching rule use the same order.
const itemMatchers = {
  营地补给: ({ e }) => Number(e?.SupplyValue) > 0,
  涂层: ({ e }) => e?.UseConditions?.trim() === "HasCoatableWeapon()",
  药水: ({ e }) => e?.ItemUseType === "Potion",
  炼金材料: ({ tags }) => tags.has("ALCH_INGREDIENT") || tags.has("ALCH_EXTRACT"),
  卷轴: ({ parents }) => parents.includes("_MagicScroll"),
  魔杖: ({ parents }) => parents.includes("_Wand"),
  箭矢: ({ e }) => e?.ItemUseType === "Arrow",
  爆炸物: ({ explosive }) => explosive,
  读物: ({ use }) => use.has("Book"),
  染料: ({ tags }) => tags.has("DYE"),
  钥匙: ({ tags }) => tags.has("KEY"),
  容器: ({ parents, use, pickable }) =>
    parents.includes("_Container") || (pickable && use.has("OpenClose")),
  其他: () => true,
};
export const itemOrder = Object.keys(itemMatchers);

function objectGroup(e, use, pickable, explosive, tags, templateNames) {
  const context = {
    e, use, pickable, explosive,
    parents: e?.inheritanceChain().map(entryId) ?? [],
    tags,
  };
  const group = itemOrder.find((name) => itemMatchers[name](context));
  if (group === "营地补给") {
    if (templateNames.has("BASE_CONS_Food")) return [group, "食物"];
    if (templateNames.has("BASE_CONS_Drink")) return [group, "饮品"];
    return [group, "其他"];
  }
  if (group === "炼金材料")
    return [group, tags.has("ALCH_INGREDIENT") ? "原材料" : "提取物"];
  return group === "读物" ? [group, use.has("Recipe") ? "配方" : "普通读物"] : group;
}

export function definitionPaths(e, type, useActions = new Set(), pickable = false, explosive = false, tags = new Set(), templateNames = new Set()) {
  switch (type) {
    case "物品":
      return [[type].concat(objectGroup(e, useActions, pickable, explosive, tags, templateNames))];
    case "武器": {
      const chain = e.inheritanceChain().map(entryId);
      const base = chain[chain.indexOf("_BaseWeapon") - 1];
      return [[type, weaponSlots[e.Slot] ?? "其他", weaponBases[base] ?? "其他"]];
    }
    case "防具": {
      const group = armor[e.Slot] || "其他";
      const weight = armorClass(e);
      return [weight ? [type, group, weight] : [type, group]];
    }
    case "技能": {
      const level = Number(e.Level || 0);
      return tokens(e.SpellFlags).includes("IsSpell")
        ? [
            [
              "动作",
              "法术",
              level === 0
                ? "戏法"
                : level > 0 && level <= 6
                  ? level + "环"
                  : "其他环位",
            ],
          ]
        : [["动作", "非法术", actions[e.SpellType] || e.SpellType || "其他"]];
    }
    case "被动": {
      if (tokens(e.Properties).includes("IsToggled"))
        return [[type, "开关被动"]];
      const events = tokens(e.StatsFunctorContext);
      if (events.length)
        return events.map((event) => [type, "事件触发", event]);
      return [[type, e.Boosts ? "常驻被动" : "其他"]];
    }
    case "反应": {
      const events = tokens(e.InterruptContext);
      return events.length
        ? events.map((event) => [type, event])
        : [[type, "其他"]];
    }
    case "状态":
      return [[type, e.StatusType || "其他"]];
    default:
      return [[type]];
  }
}

// Use the same field dictionaries for directory labels and their explanations.
function fieldRule(field, labels, label, fallback) {
  const key = Object.keys(labels).find((id) => labels[id] === label);
  return key ? field + " = " + key : fallback;
}
const itemRules = {
  营地补给: "SupplyValue > 0",
  食物: "RootTemplate 继承链包含 BASE_CONS_Food",
  饮品: "RootTemplate 继承链包含 BASE_CONS_Drink",
  涂层: "UseConditions = HasCoatableWeapon()",
  药水: "ItemUseType = Potion",
  炼金材料: "RootTemplate 标签含 ALCH_INGREDIENT 或 ALCH_EXTRACT",
  原材料: "RootTemplate 标签含 ALCH_INGREDIENT",
  提取物: "RootTemplate 标签含 ALCH_EXTRACT",
  卷轴: "Stats 继承链包含 _MagicScroll",
  魔杖: "Stats 继承链包含 _Wand",
  箭矢: "ItemUseType = Arrow",
  爆炸物:
    "ProjectileSpell、ExplosionProjectile 或 ItemProjectileSpell 引用有效技能，或 ConstellationConfigName = Grenade",
  读物: "OnUsePeaceActions 含 ActionType = 11（Book）",
  普通读物: "OnUsePeaceActions 不含 Recipe（30）",
  配方: "OnUsePeaceActions 含 Recipe（30）",
  染料: "RootTemplate 标签含 DYE",
  钥匙: "RootTemplate 标签含 KEY",
  容器: "Stats 继承链包含 _Container，或有效模板的 CanBePickedUp = true 且 OnUsePeaceActions 含 OpenClose（1）",
};
const passiveRules = {
  开关被动: "Properties 含 IsToggled",
  事件触发: "Properties 不含 IsToggled，且 StatsFunctorContext 有事件",
  常驻被动:
    "Properties 不含 IsToggled，StatsFunctorContext 无事件，且 Boosts 非空",
};
/** @param {string[]} path */
export function categoryBasis(path) {
  const [type, group, child] = path;
  const label = child ?? group;
  if (!label || label.startsWith("其他")) return "";
  switch (type) {
    case "地表":
      if (group === "转化") return "Surface Change 中除 None 以外的操作";
      return group === "地面"
        ? "自身或父模板的 Surface Type 为 1–38。均无编号时，模板名不含 Cloud。"
        : "自身或父模板的 Surface Type 为 39–74。均无编号时，模板名含 Cloud。";
    case "Stats":
      return "Stats 文件为 " + ({物品:"Object", 武器:"Weapon", 防具:"Armor"})[group] + ".txt";
    case "物品":
      return itemRules[label] ?? "";
    case "武器":
      if (!child) return fieldRule("Slot", weaponSlots, group, "");
      return "Stats 继承链中直接继承 _BaseWeapon 的是 " +
        Object.keys(weaponBases).filter(id => weaponBases[id] === child).join(" 或 ");
    case "防具":
      if (!child) return fieldRule("Slot", armor, group, "");
      if (group === "身体") return "ArmorType = " + bodyTypes[child].join(" 或 ");
      return fieldRule("Proficiency Group", armorProficiencies, child, "Proficiency Group 为空或未填写");
    case "动作":
      if (!child) return group === "法术" ? "SpellFlags 含 IsSpell" : "SpellFlags 不含 IsSpell";
      if (group === "法术")
        return child === "戏法" ? "Level = 0 或未填写" : "Level = " + child.slice(0, -1);
      return fieldRule("SpellType", actions, child, "SpellType = " + child);
    case "被动":
      return child ? "StatsFunctorContext 含 " + child : passiveRules[group] ?? "";
    case "反应":
      return "InterruptContext 含 " + group;
    case "状态":
      return "StatusType = " + group;
    default:
      return "";
  }
}
