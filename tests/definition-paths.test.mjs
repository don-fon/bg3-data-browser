import { unpackCatalog } from "../packages/entities/item-columns.mjs";
import { stats } from "../packages/stats/local-stats.mjs";
import { entryId } from "../packages/stats/store.js";
import { categoryBasis, definitionPaths, itemOrder } from "../packages/entities/definition-paths.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("item conflicts follow sidebar order and tooltips only describe conditions", () => {
  const item = { inheritanceChain: () => [], ObjectCategory: "DyeBlue" };
  const tags = new Set();
  const path = (actions) => definitionPaths(item, "物品", new Set(actions), true, false, tags)[0][1];
  assert.equal(path([]), "其他");
  item.inheritanceChain = () => ["Shared.pak › Object.txt › _Dyes"];
  assert.equal(path([]), "其他");
  tags.add("KEY");
  assert.equal(path([]), "钥匙");
  tags.clear();
  tags.add("DYE");
  assert.equal(path(["OpenClose"]), "染料");
  assert.equal(path(["OpenClose", "Book"]), "读物");
  assert.equal(path(["Book", "Throw"]), "读物");
  assert.equal(definitionPaths(item, "物品", new Set(["Book"]), true, true)[0][1], "爆炸物");
  assert.equal(itemOrder.indexOf("炼金材料"), itemOrder.indexOf("药水") + 1);
  assert.ok(itemOrder.indexOf("炼金材料") < itemOrder.indexOf("爆炸物"));
  assert.ok(itemOrder.indexOf("涂层") < itemOrder.indexOf("药水"));
  assert.equal(categoryBasis(["物品", "药水"]), "ItemUseType = Potion");
  item.ItemUseType = "Potion";
  assert.equal(path([]), "药水");
  item.UseConditions = "HasCoatableWeapon()";
  assert.equal(path([]), "涂层");
  for (const group of itemOrder)
    assert.doesNotMatch(categoryBasis(["物品", group]), /优先|未归类|兜底/);
});

for (const mode of ["honour", "standard"]) {
  test(mode + " independent definition directory uses effective fields", () => {
    const raw = readFileSync(
      new URL("../dist/bg3-assets/" + mode + ".js", import.meta.url),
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
    const source = readFileSync(new URL("../dist/bg3-assets/"+mode+"-items.js",import.meta.url),"utf8");
    const {items, unlocked} = unpackCatalog(JSON.parse(source.slice(source.indexOf("=")+1,-1)));
    for (const item of items.filter(x => x.t === "物品")) {
      const chain = stats.get(item.statsId, { honour: mode === "honour" })?.inheritanceChain().map(entryId) || [];
      for (const [label, parent] of [["魔杖", "_Wand"], ["卷轴", "_MagicScroll"]]) {
        assert.equal(item.paths[0][1] === label, chain.includes(parent), item.code);
      }
    }
    const byCode = new Map(items.map(x=>[x.code,x]));
    const weapons = items.filter(x=>x.t==="武器" && x.v && x.id===x.group);
    assert.equal(weapons.length,346);
    assert.ok(weapons.every(x => x.paths.length === 1 && !x.paths[0].includes("其他")));
    assert.equal(new Set(weapons.map(x => x.paths[0][2])).size, 33);
    for (const [slot, count] of [["近战",305],["远程",41]])
      assert.equal(weapons.filter(x => x.paths[0][1] === slot).length, count);
    assert.deepEqual(byCode.get("MAG_TheCrimson_Shortsword").paths,[["武器","近战","短剑"]]);
    assert.deepEqual(byCode.get("MAG_Justiciar_Scimitar").paths,[["武器","近战","弯刀"]]);
    assert.equal(categoryBasis(["武器","远程"]), "Slot = Ranged Main Weapon");
    assert.match(categoryBasis(["武器","远程","长弓"]), /WPN_Longbow/);
    assert.equal(new Set(items.map(x=>x.id)).size,items.length);
    for(const x of items) {
      if(x.v) assert.ok(x.proof,x.code);
      if(x.statsId) {
        assert.ok(paths.has(x.statsId),x.code);
        assert.ok(!x.g.includes(x.statsId),x.code);
      }
    }
    for(const [code,id] of [["S_HAG_TeddyBear","Toy_TeddyBear_Clean"],["S_FOR_HoleBook","OBJ_Book"],["DEC_HAR_Bucket_Fish_A","OBJ_Bucket"]]){
      const x=byCode.get(code);
      assert.equal(x.statsId,id);
      assert.equal(x.v,1);
      assert.deepEqual(x.paths,[["物品","容器"]]);
    }
    assert.equal(byCode.get("S_CRE_BloodOfLathander").n,"洛山达之血");
    assert.ok(byCode.get("S_CRE_BloodOfLathander").instance);
    assert.equal(byCode.get("S_CRE_BloodOfLathander").v,1);
    for (const [uuid, spell] of [
      ["0177208c-b7f1-4bac-8238-4a67686b9f9e", "Projectile_AlcoholBarrel"],
      ["0204511d-8e94-4bc9-8970-aa825ba432e3", "Projectile_Barrel_Explosion_Smokepowder"],
      ["23a9f12f-b35f-4751-8e2e-0164c386d91d", "Projectile_Barrel_Explosion"],
      ["394d6024-4c52-4ed9-b4d8-3cdc36960367", "Projectile_Barrel_Explosion"],
    ]) {
      const item = items.find(x => x.uuid === uuid);
      assert.deepEqual(item.explosionEffects, [spell], uuid);
      assert.ok(!item.throwEffects.includes(spell));
    }
    for (const i of [1,2,3,4])
      assert.deepEqual(byCode.get("S_CRE_Brewery_KoboldBarrel0" + i).explosionEffects, []);
    const visibleItems = items.filter(x=>x.v && x.group===x.id && x.t==="物品");
    for (const [group, count] of [["钥匙",237],["染料",43],["营地补给",217]])
      assert.equal(visibleItems.filter(x=>x.paths[0][1]===group).length,count,group);
    for (const [slot, counts] of [
      ["身体", [23, 36, 26, 28]],
      ["头部", [1, 31, 10, 58]],
      ["手套", [0, 12, 0, 68]],
      ["靴子", [0, 14, 0, 43]],
    ]) {
      const equipment = items.filter(x => x.v && x.group === x.id && x.paths[0][1] === slot);
      assert.deepEqual(["重甲","中甲","轻甲","无甲"].map(label =>
        equipment.filter(x => x.paths[0][2] === label).length), counts, slot);
      if (slot === "身体") {
        assert.match(categoryBasis(["防具",slot,"中甲"]), /ArmorType = .*ChainShirt/);
        assert.match(categoryBasis(["防具",slot,"重甲"]), /ArmorType = .*Plate$/);
        assert.equal(categoryBasis(["防具",slot,"无甲"]), "ArmorType = None");
        continue;
      }
      assert.equal(categoryBasis(["防具",slot,"中甲"]), "Proficiency Group = MediumArmor");
      assert.match(categoryBasis(["防具",slot,"无甲"]), /Proficiency Group 为空/);
    }
    for (const [id, slot, label] of [
      ["MAG_Infernal_Plate_Armor", "身体", "重甲"],
      ["MAG_PHB_ElvenChain_Armor", "身体", "中甲"],
      ["MAG_Orin_Cloth", "身体", "无甲"],
      ["MAG_Paladin_SmiteSpellsSupport_Helmet", "头部", "中甲"],
      ["UNI_UND_KC_AdamantineGolem_Helmet", "头部", "重甲"],
      ["MAG_Infernal_Metal_Helmet", "头部", "无甲"],
      ["MAG_OfRevivify_Gloves", "手套", "中甲"],
      ["MAG_Infernal_Metal_Boots", "靴子", "无甲"],
    ]) assert.deepEqual(byCode.get(id).paths, [["防具",slot,label]]);
    const supplies = visibleItems.filter(x=>x.paths[0][1]==="营地补给");
    for (const [label,count] of [["食物",142],["饮品",64],["其他",11]])
      assert.equal(supplies.filter(x=>x.paths[0][2]===label).length,count,label);
    assert.deepEqual(byCode.get("BASE_LOOT_Dye").paths, [["物品","染料"]]);
    const materials = items.filter(x=>x.v && x.group===x.id && x.paths[0][1]==="炼金材料");
    assert.equal(materials.length, 140);
    for (const [label, count] of [["原材料",77],["提取物",63]])
      assert.equal(materials.filter(x=>x.paths[0][2]===label).length, count);
    for (const code of ["ALCH_Ingredient_Part_BehirScales", "LOOT_Alchemy_Machine_Flask_A"])
      assert.deepEqual(byCode.get(code).paths, [["物品","炼金材料","原材料"]]);
    assert.deepEqual(byCode.get("LOOT_Alchemy_Crystal_PurpleFluoriteShard").paths, [["物品","其他"]]);
    const explosives = items.filter(x=>x.v && x.group===x.id && x.paths[0][1]==="爆炸物");
    assert.equal(explosives.length, 57);
    const slime = byCode.get("ALCH_Ingredient_Part_OchreJellySlime");
    assert.deepEqual(slime.paths, [["物品","炼金材料","原材料"]]);
    assert.ok(slime.throwEffects.includes("Projectile_HAG_HagGrenade_Fire"));
    for (const code of ["UNI_WYR_ExplosiveToy",
      "LOW_Poison_Paralytic_KarabasansGift", "S_LOW_SerialKiller_KarabasanGiftFromDolor"])
      assert.ok(explosives.some(x=>x.code===code), code);
    assert.equal(byCode.get("S_CRE_Brewery_KoboldBarrel02").paths[0][1], "容器");
    assert.equal(byCode.get("Quest_CMB_ThrowingRock").paths[0][1], "其他");
    const wall = items.filter(x=>x.statsId==="OBJ_Wall_Of_Stone");
    assert.ok(wall.length && wall.every(x=>!x.v && x.n!=="石墙术卷轴" && !x.g.includes("Wall_WallOfStone") && x.paths[0][1]!=="卷轴"));
    assert.equal(byCode.get("LOOT_SCROLL_WallOfStone").statsId,"OBJ_Scroll_WallOfStone");
    assert.deepEqual(byCode.get("UNI_TWN_TollhousePass_Signed").g,["Target_TWN_Tollhouse_FleshToGold"]);
    assert.ok(unlocked.includes("Target_TWN_Tollhouse_FleshToGold") || rows.find(x=>x[0]==="Target_TWN_Tollhouse_FleshToGold")[5]);
    assert.ok(items.some(x=>!x.statsId));
    assert.ok(items.some(x=>x.t==="防具" && x.v));
    for(const item of items) {
      assert.deepEqual([...new Set([...item.useEffects,...item.throwEffects,...item.explosionEffects])],item.templateGrants);
      assert.ok(item.templateGrants.every(id=>item.g.includes(id)));
    }
    assert.deepEqual(byCode.get("CONS_Potion_Healing_A").useEffects,["POTION_OF_HEALING"]);
    assert.deepEqual(byCode.get("CONS_Potion_Healing_A").throwEffects,["Projectile_Potion_Destroy_Healing"]);
    assert.deepEqual(byCode.get("CONS_Hag_Heart_Of_Stone").throwEffects,[]);
    assert.deepEqual(byCode.get("GRN_StrangeLoot_B").throwEffects, ["Projectile_VacuumBulb"]);
    assert.deepEqual(byCode.get("GRN_StrangeLoot_A").throwEffects, ["Projectile_CausticBulb"]);
    assert.equal(byCode.get("GRN_Bomb_A").projectileDefault.id,"Projectile_Grenade_Bomb");
    assert.deepEqual(byCode.get("GRN_UNI_BrilliantRetort").throwEffects, ["Projectile_UNI_BrilliantRetort"]);
    assert.equal(byCode.get("GRN_Bomb_Orthon").projectileDefault, undefined);
    const groups = new Set(
      [...rows.map(row => row[22]), ...items.map(item => item.paths)].flatMap(paths => paths.map(path => JSON.stringify(path))),
    );
    for (const key of groups) {
      const path = JSON.parse(key);
      if (path[0] === "武器") assert.equal(path.length, 3, key);
      for (let depth = 2; depth <= path.length; depth++) {
        const basis = categoryBasis(path.slice(0, depth));
        if (path[depth - 1].startsWith("其他")) {
          assert.equal(basis, "", key);
          continue;
        }
        assert.ok(basis && !basis.includes("undefined"), key);
        const parent = categoryBasis(path.slice(0, depth - 1));
        if (parent) assert.ok(!basis.includes(parent), key);
      }
    }
    for (const [id, ...path] of [
      ["OBJ_ArrowOfAcid", "物品", "箭矢"],
      ["OBJ_WyvernPoison", "物品", "涂层"],
      ["OBJ_SerpentVenom", "物品", "涂层"],
      ["OBJ_PurpleWormPoison", "物品", "涂层"],
      ["OBJ_CrawlerMucus", "物品", "涂层"],
      ["OBJ_Antitoxin", "物品", "药水"],
      ["OBJ_Potion_Poison_A", "物品", "药水"],
      ["ALCH_Solution_Oil_AttackBuff", "物品", "涂层"],
      ["ALCH_Solution_Oil_DamageAttackBuff", "物品", "涂层"],
      ["OBJ_Oil_Of_The_Basilisk", "物品", "药水"],
      ["OBJ_Camp_Pack", "物品", "营地补给", "其他"],
      ["OBJ_Camp_Pack_Greater", "物品", "营地补给", "其他"],
      ["CONS_DRINK_Beer", "物品", "营地补给", "饮品"],
      ["CONS_FOOD_Fruit_Goodberry", "物品", "营地补给", "食物"],
      ["CONS_DRINK_Water", "物品", "爆炸物"],
      ["BGO_Spoiled_Cabbage", "物品", "其他"],
      ["OBJ_Candle", "物品", "其他"],
      ["OBJ_Bag", "物品", "容器"],
      ["Toy_TeddyBear_Clean", "物品", "其他"],
      ["OBJ_Bucket", "物品", "其他"],
      ["OBJ_Scroll_AcidArrow", "物品", "卷轴"],
      ["UNI_TWN_Scroll_FleshToGold", "物品", "卷轴"],
      ["UNI_HAG_Wand_SummonHusband", "物品", "魔杖"],
      ["UND_Wand_Fireballs_Crooked", "物品", "魔杖"],
      ["BOOK_Alchemy_AlchemySimplePoison", "物品", "读物", "配方"],
      ["BOOK_Alchemy_Coatings", "物品", "读物", "普通读物"],
      ["DLC_OBJ_Dye_Larian", "物品", "染料"],
      ["OBJ_Dye_Remover", "物品", "染料"],
      ["GLO_CursedIronFlask", "物品", "其他"],
      ["WYR_ExplosiveToy", "物品", "爆炸物"],
      ["LOW_RegenerationPrevention_Grenade", "物品", "其他"],
      ["OBJ_Runepowder_Timebomb", "物品", "爆炸物"],
      ["OBJ_Backpack_CampSupplies", "物品", "容器"],
      ["ALCH_Ingredient_Herb_NightOrchid", "物品", "炼金材料", "原材料"],
      ["ARM_Plate_Body", "防具", "身体", "重甲"],
      ["UND_SwordInStone", "武器", "近战", "长剑"],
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
