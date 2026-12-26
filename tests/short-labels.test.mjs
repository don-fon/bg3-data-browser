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
