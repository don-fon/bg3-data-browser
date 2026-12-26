// The explorer groups effective Stats definitions, independently of grant provenance.
import { entryId } from "../stats/store.js";

const weapons = {
  SimpleMeleeWeapon: "简易近战武器",
  MartialMeleeWeapon: "军用近战武器",
  SimpleRangedWeapon: "简易远程武器",
  MartialRangedWeapon: "军用远程武器",
};
const proficiencies = {
  Spears: "矛",
  Maces: "硬头锤",
  Daggers: "匕首",
  Quarterstaffs: "长棍",
  Glaives: "长柄刀",
  Greatswords: "巨剑",
  Sickles: "镰刀",
  Shortswords: "短剑",
  Warhammers: "战锤",
  Handaxes: "手斧",
  Longswords: "长剑",
  Clubs: "短棒",
  Shortbows: "短弓",
  Halberds: "戟",
  HeavyCrossbows: "重弩",
  Flails: "链枷",
  Longbows: "长弓",
  Tridents: "三叉戟",
  Morningstars: "晨星",
  Battleaxes: "战斧",
  HandCrossbows: "手弩",
  Pikes: "长枪",
  Scimitars: "弯刀",
  Rapiers: "刺剑",
  Greataxes: "巨斧",
  Mauls: "巨锤",
  Greatclubs: "巨棒",
  LightHammers: "轻锤",
  Warpicks: "战镐",
  LightCrossbows: "轻弩",
  Darts: "飞镖",
  Javelins: "标枪",
  Slings: "投石索",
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
const body = {
  Cloth: "服装",
  Leather: "皮甲",
  Padded: "软甲",
  StuddedLeather: "镶钉皮甲",
  Hide: "兽皮甲",
  ChainShirt: "链甲衫",
  ScaleMail: "鳞甲",
  BreastPlate: "胸甲",
  HalfPlate: "半身板甲",
  RingMail: "环甲",
  ChainMail: "锁子甲",
  Splint: "板条甲",
  Plate: "板甲",
};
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
      const prof = tokens(e.raw("Proficiency Group")).find(
        (p) => proficiencies[p],
      );
      return [
        [
          type,
          weapons[e.raw("Weapon Group")] || "其他武器",
          proficiencies[prof] || "其他",
        ],
      ];
    }
    case "防具":
      return [
        [
          type,
          armor[e.Slot] || "其他",
          ...(e.Slot === "Breast" ? [body[e.ArmorType] || "其他"] : []),
        ],
      ];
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
  普通读物: "同组动作不含 Recipe（30）",
  配方: "同组动作还含 Recipe（30）",
  染料: "RootTemplate 标签含 DYE",
  钥匙: "RootTemplate 标签含 KEY",
  容器: "Stats 继承链包含 _Container，或有效模板的 CanBePickedUp = true 且 OnUsePeaceActions 含 OpenClose（1）",
  其他: "不符合其他物品分类条件",
};
const passiveRules = {
  开关被动: "Properties 含 IsToggled",
  事件触发: "Properties 不含 IsToggled，且 StatsFunctorContext 有事件",
  常驻被动:
    "Properties 不含 IsToggled，StatsFunctorContext 无事件，且 Boosts 非空",
  其他: "Properties 不含 IsToggled，StatsFunctorContext 无事件，且 Boosts 为空",
};
/** @param {string[]} path */
export function categoryBasis(path) {
  const [type, group, child] = path;
  if (!group) return "";
  const rules = [];
  switch (type) {
    case "Stats":
      return "Stats 文件为 " + ({物品:"Object", 武器:"Weapon", 防具:"Armor"})[group] + ".txt";
    case "物品":
      if (group === "营地补给" && child === "其他")
        return "SupplyValue > 0，RootTemplate 继承链不含 BASE_CONS_Food 或 BASE_CONS_Drink";
      if (group === "炼金材料" && child) return itemRules[child];
      rules.push(itemRules[group], itemRules[child]);
      break;
    case "武器":
      rules.push(
        fieldRule(
          "Weapon Group",
          weapons,
          group,
          "Weapon Group 为空或未匹配已知武器组",
        ),
      );
      if (child) {
        const key = Object.keys(proficiencies).find(
          (id) => proficiencies[id] === child,
        );
        rules.push(
          key
            ? "Proficiency Group 首个匹配的熟练项为 " + key
            : "Proficiency Group 无匹配的熟练项",
        );
      }
      break;
    case "防具":
      rules.push(fieldRule("Slot", armor, group, "Slot 为空或未匹配已知部位"));
      if (child)
        rules.push(
          fieldRule(
            "ArmorType",
            body,
            child,
            "ArmorType 为空或未匹配已知护甲类型",
          ),
        );
      break;
    case "动作":
      if (group === "法术") {
        rules.push("SpellFlags 含 IsSpell");
        if (child)
          rules.push(
            child === "戏法"
              ? "Level = 0 或未填写"
              : child === "其他环位"
                ? "Level 不在 0 至 6 之间"
                : "Level = " + child.slice(0, -1),
          );
      } else {
        rules.push("SpellFlags 不含 IsSpell");
        if (child)
          rules.push(
            fieldRule(
              "SpellType",
              actions,
              child,
              child === "其他" ? "SpellType 为空" : "SpellType = " + child,
            ),
          );
      }
      break;
    case "被动":
      rules.push(passiveRules[group]);
      if (child) rules.push("StatsFunctorContext 含 " + child);
      break;
    case "反应":
      rules.push(
        group === "其他"
          ? "InterruptContext 无事件"
          : "InterruptContext 含 " + group,
      );
      break;
    case "状态":
      rules.push(
        group === "其他" ? "StatusType 为空" : "StatusType = " + group,
      );
      break;
  }
  return rules.filter(Boolean).join("\n");
}
