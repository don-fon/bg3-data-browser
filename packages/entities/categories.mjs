import catalog from "../../data/graph/source-categories.json" with { type: "json" };
import { entryId } from "../stats/store.js";

const labels = new Map(
  catalog.groups
    .flatMap((g) => [g, ...(g.children || [])])
    .map((g) => [g.id, g.label]),
);
const slots = {
  Breast: "body",
  Ring: "ring",
  Amulet: "amulet",
  Gloves: "gloves",
  Helmet: "head",
  Boots: "boots",
  "Melee Offhand Weapon": "shield",
  Cloak: "cloak",
  MusicalInstrument: "乐器",
  VanityBody: "营地服装",
  VanityBoots: "营地鞋",
  Underwear: "内衣",
};
function objectCategory(e) {
  const ids = e.inheritanceChain().map(entryId);
  if (ids.includes("_Arrow")) return "arrow";
  if (ids.includes("_Grenade") || ids.includes("_Thrown")) return "thrown";
  if (ids.includes("_Poison") || /Toxin_/i.test(e.id)) return "toxin";
  if (/_(?:Oil|Coating)_/i.test(e.id)) return "coating";
  if (/Elixir/i.test(e.id) || e.DisplayName?.includes("灵药")) return "elixir";
  if (ids.includes("_Potion")) return "potion";
  if (/Scroll/i.test(e.id)) return "卷轴";
  if (ids.includes("_Book")) return "书籍与信件";
  if (ids.some((id) => ["_Food", "_Drink", "_Supply"].includes(id)))
    return "食物与饮品";
  if (ids.includes("_Container")) return "容器";
  if (ids.includes("_Ingredient") || /^ALCH_/.test(e.id)) return "炼金材料";
  return "其他物品";
}
export function category(e, row, feats) {
  const path = (...ids) => ids.map((id) => labels.get(id) || id);
  switch (row.t) {
    case "物品":
      return path("item", objectCategory(e));
    case "武器":
      return path("equipment", /Ranged/i.test(e.Slot) ? "ranged" : "melee");
    case "防具":
      return path("equipment", slots[e.Slot] || "其他装备");
    case "状态":
      return path("status");
    case "角色":
      return path("角色");
  }
  if (
    row.t === "技能" &&
    e.SpellSchool &&
    e.SpellFlags?.split(";").includes("IsSpell")
  ) {
    const level = Number(e.Level || 0);
    return path(
      "spell",
      level >= 0 && level <= 6 ? "spell" + level : "其他环位",
    );
  }
  if (feats.has(row.id)) return path("feat");
  if (row.classes?.length) {
    const names = new Set(row.classes.map((c) => c.split("（")[0]));
    return path("class", names.size === 1 ? [...names][0] : "多职业共用");
  }
  if (["技能", "反应", "被动"].includes(row.t)) return path("general", row.t);
  return path("other");
}
