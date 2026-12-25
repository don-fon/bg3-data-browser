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
const uses = {
  Potion: "药水",
  Scroll: "卷轴",
  Arrow: "箭矢",
  Grenade: "手雷",
  Throwable: "投掷物",
};
const tokens = (value = "") => [
  ...new Set(
    value
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];
function objectGroup(e) {
  if (Number(e.SupplyValue) > 0) return "营地补给";
  if (uses[e.ItemUseType]) return uses[e.ItemUseType];
  const tags = tokens(e.ObjectCategory);
  const parents = e.inheritanceChain().map(entryId);
  if (
    tags.some((t) => /Food|Drink|Meat|Alcohol/.test(t)) ||
    parents.some((id) => ["_Food", "_Drink", "_Supply"].includes(id))
  )
    return "食物与饮品";
  if (tags.some((t) => /^Book/.test(t)) || parents.includes("_Book"))
    return "书籍与信件";
  if (
    parents.some((id) => /^(?:_Ingredient$|_Alchemy_|BASE_ALCH_)/.test(id)) ||
    tags.some((t) => /Ingredient/.test(t))
  )
    return "炼金材料";
  if (parents.includes("_Container")) return "容器";
  if (tags.some((t) => /^Dye/.test(t))) return "染料";
  if (e.ItemUseType === "Consumable" || e.InventoryTab === "Consumable")
    return "消耗品";
  return (
    { BooksAndKeys: "其他书籍与钥匙", Magical: "其他魔法物品" }[
      e.InventoryTab
    ] || "其他物品"
  );
}

export function definitionPaths(e, type) {
  switch (type) {
    case "物品":
      return [[type, objectGroup(e)]];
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
