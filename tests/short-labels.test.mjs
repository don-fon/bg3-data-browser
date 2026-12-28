import test from "node:test";
import assert from "node:assert/strict";
import { damageLabel } from "../packages/damage/label.js";

test("compact weapon labels retain explicit different types and meaningful floors", () => {
  for (const [code, name] of [["MainMeleeWeapon","近战主手"],["MainRangedWeapon","远程主手"],
    ["OffhandMeleeWeapon","近战副手"],["OffhandRangedWeapon","远程副手"]]) {
    assert.deepEqual(damageLabel("DealDamage("+code+","+code+"DamageType)"),[name,""]);
  }
  assert.deepEqual(damageLabel("DealDamage(1d4,MainRangedWeaponDamageType)"),["1d4","随远程主手"]);
  assert.deepEqual(damageLabel("DamageBonus(max(5,MainMeleeWeapon+5))"),["近战主手 + 5（至少 5）",""]);
  assert.deepEqual(damageLabel("DamageBonus(1d4+max(1,StrengthModifier))"),["1d4 + 力量调整值",""]);
  assert.deepEqual(damageLabel("DamageBonus(LevelMapValue(Unknown))"),["LevelMapValue(Unknown)",""]);
});

test("growth labels retain arithmetic and the original tables in expression order", () => {
  const growth = [];
  const maps = { A: { levels: {1:"1", 5:"2"} }, B: { levels: {3:"1d6"} } };
  assert.deepEqual(damageLabel("DealDamage(LevelMapValue(A)+LevelMapValue(B)*2,Fire)", maps, growth),
    ["等级成长值 + 等级成长值 × 2", "火焰"]);
  assert.deepEqual(growth, [
    { expression: "LevelMapValue(A)", levels: maps.A.levels },
    { expression: "LevelMapValue(B)", levels: maps.B.levels },
  ]);
});
