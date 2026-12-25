import { categoryBasis } from "../packages/entities/definition-paths.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const mode of ["honour", "standard"]) {
  test(mode + " independent definition directory uses effective fields", () => {
    const raw = readFileSync(
      new URL("../../bg3-assets/" + mode + ".js", import.meta.url),
      "utf8",
    );
    const rows = JSON.parse(raw.slice(raw.indexOf("=") + 1, -1));
    const paths = new Map(rows.map((row) => [row[0], row[22]]));
    for (const row of rows) {
      assert.ok(row[22].length, row[0]);
      for (const path of row[22]) {
        assert.equal(path[0], row[3] === "技能" ? "动作" : row[3], row[0]);
        assert.ok(path.length <= 3 && path.every(Boolean), row[0]);
      }
    }
    const groups = new Set(
      rows.flatMap((row) => row[22].map((path) => JSON.stringify(path))),
    );
    for (const key of groups) {
      const path = JSON.parse(key);
      for (let depth = 2; depth <= path.length; depth++) {
        const basis = categoryBasis(path.slice(0, depth));
        assert.ok(basis && !basis.includes("undefined"), key);
        if (depth > 2)
          assert.notEqual(basis, categoryBasis(path.slice(0, depth - 1)), key);
      }
    }
    for (const [id, ...path] of [
      ["OBJ_ArrowOfAcid", "物品", "箭矢"],
      ["OBJ_WyvernPoison", "物品", "药水"],
      ["OBJ_Camp_Pack", "物品", "营地补给"],
      ["OBJ_Camp_Pack_Greater", "物品", "营地补给"],
      ["CONS_DRINK_Beer", "物品", "营地补给"],
      ["CONS_FOOD_Fruit_Goodberry", "物品", "营地补给"],
      ["CONS_DRINK_Water", "物品", "投掷物"],
      ["BGO_Spoiled_Cabbage", "物品", "其他"],
      ["OBJ_Candle", "物品", "其他"],
      ["OBJ_Wall_Of_Stone", "物品", "卷轴"],
      ["OBJ_Scroll_AcidArrow", "物品", "卷轴"],
      ["BOOK_Alchemy_AlchemySimplePoison", "物品", "读物", "配方"],
      ["BOOK_Alchemy_Coatings", "物品", "读物", "普通读物"],
      ["DLC_OBJ_Dye_Larian", "物品", "染料"],
      ["GLO_CursedIronFlask", "物品", "投掷物"],
      ["WYR_ExplosiveToy", "物品", "投掷物"],
      ["LOW_RegenerationPrevention_Grenade", "物品", "投掷物"],
      ["OBJ_Runepowder_Timebomb", "物品", "投掷物"],
      ["OBJ_Backpack_CampSupplies", "物品", "容器"],
      ["ALCH_Ingredient_Herb_NightOrchid", "物品", "炼金材料"],
      ["ARM_Plate_Body", "防具", "身体", "板甲"],
      ["UND_SwordInStone", "武器", "军用近战武器", "长剑"],
      ["Projectile_AcidArrow", "动作", "法术", "2环"],
      ["Projectile_MAG_MelfsMagicArrow", "动作", "法术", "2环"],
      [
        "Projectile_MAG_Legendary_Chromatic_MelfAcidArrow",
        "动作",
        "法术",
        "2环",
      ],
      ["Target_Smite_Divine", "动作", "非法术", "目标型 Target"],
      ["Interrupt_Smite_Divine", "反应", "OnCastHit"],
      ["Toxin_Wyvern_Passive", "被动", "事件触发", "OnDamage"],
      ["MAG_ArcaneEnchantment_Lesser_Passive", "被动", "常驻被动"],
      ["ACID_ARROW_5", "状态", "BOOST"],
    ])
      assert.deepEqual(paths.get(id), [path], id);
    assert.deepEqual(paths.get("ArcaneWard"), [
      ["被动", "事件触发", "OnLongRest"],
      ["被动", "事件触发", "OnCreate"],
    ]);
    assert.deepEqual(paths.get("Interrupt_MAG_Shield"), [
      ["反应", "OnPostRoll"],
      ["反应", "OnPreDamage"],
    ]);
  });
}
