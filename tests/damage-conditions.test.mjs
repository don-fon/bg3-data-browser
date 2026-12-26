import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  parseCondition,
  translateCondition,
  damageCondition,
} from "../packages/damage/conditions.js";

const render = (text) => translateCondition(parseCondition(text));

test("nested boolean conditions keep negation, precedence and exact argument lists", () => {
  assert.equal(
    render("not (IsWeaponAttack() or IsUnarmedAttack()) and IsAttack()"),
    "非（是武器攻击 或 是徒手攻击） 且 是攻击",
  );
  assert.equal(
    render("IsSpell() or IsWeaponAttack() and not IsCritical()"),
    "是法术 或 （是武器攻击 且 非（重击命中））",
  );
  assert.equal(render("Tagged('FIEND')"), "具有标签 邪魔");
  assert.equal(render("Tagged('UNDEAD')"), "具有标签 不死生物");
  assert.equal(
    render("not SizeEqualOrGreater(Size.Large)"),
    "非（目标体型为大型及以上（不含 None））",
  );
  assert.equal(render("IsDamageTypeFire()"), "火焰伤害量 > 0");
  assert.equal(
    render("SpellDamageTypeIs(DamageType.Fire)"),
    "法术伤害类型为火焰",
  );
});

test("verified Thoth bindings keep their subjects and parameter positions", () => {
  assert.match(
    render("FightingStyle_Dueling(context.Source)"),
    /副手.*或.*两用近战武器且装备盾牌/,
  );
  assert.match(
    render("GreatWeaponMaster(context.Source)"),
    /熟练.*双手近战武器.*或.*两用武器.*未装备盾牌/,
  );
  assert.doesNotMatch(
    render("GreatWeaponMaster(context.Source)"),
    /重型|Heavy/,
  );
  assert.match(
    render("Sharpshooter(context.Source)"),
    /主手.*Ammunition.*远程武器攻击.*熟练/,
  );
  assert.equal(
    render("not HadTurnInCombat()"),
    "非（目标在本场战斗中已有过回合）",
  );
  assert.match(
    render("HasActionResource('ReactionActionPoint', 1, 0, false)"),
    /目标能支付 1 点反应资源.*等级 0.*计入资源消耗修正/,
  );
  assert.match(
    render(
      "HasEnemyWithinRange('SG_Incapacitated', 3, nil, 2, context.Target, context.Source)",
    ),
    /目标周围 3 米.*至少有 2 名.*至少一名没有 SG_Incapacitated/,
  );
  assert.match(
    render(
      "not SavingThrow(Ability.Dexterity, 13, false, false, context.Source)",
    ),
    /^非（来源的敏捷豁免成功.*13.*未指定优势或劣势/,
  );
  const ids = "{'HEXBLADE_BIND', 'PACT_BLADE'}";
  assert.match(
    render("HasAnyStatus(" + ids + ", {}, {}, GetAttackWeapon())"),
    /攻击武器状态：至少具有一项.*HEXBLADE_BIND、PACT_BLADE/,
  );
  assert.match(
    render("HasAnyStatus({}, {}, " + ids + ", GetAttackWeapon())"),
    /攻击武器状态：均不具有.*HEXBLADE_BIND、PACT_BLADE/,
  );
  assert.equal(
    render("HasAnyStatus({'A'}, {'B','C'}, {'D'}, context.Target)"),
    "目标状态：至少具有一项（A） 且 全部具有（B、C） 且 均不具有（D）",
  );
});

test("unknown signatures, malformed guards and multiple IFs cannot silently lose conditions", () => {
  for (const raw of [
    "HasAnyStatus({}, {}, {'HEXBLADE_BIND', 'PACT_BLADE'}, GetAttackWeapon(), extra)",
    "SavingThrow(Ability.Dexterity, 13, false, false, context.Source, extra)",
    "Tagged('DWARF', unknown)",
    "IsAttack(context.Target)",
    "Unknown('x):', nested())",
  ])
    assert.equal(render("not " + raw), "非（" + raw + "）");
  for (const raw of [
    "IF(IsAttack() and):DealDamage(1)",
    "IF(IsAttack()):IF(IsSpell()):DealDamage(1)",
    "IF(IsSpell() unexpected):DealDamage(1)",
    "IF(not IsSpell():DealDamage(1)",
  ])
    assert.equal(damageCondition(raw).text, raw);
  assert.equal(
    damageCondition("TARGET:AOE:IF(Unknown('):') and IsAttack()):DealDamage(1)")
      .text,
    "Unknown('):') 且 是攻击",
  );
  assert.equal(damageCondition("DealDamage(1)").text, "");
});

test("all effective damage guards and separate condition fields match the reviewed inventory", () => {
  execFileSync(process.execPath, [
    "evidence-roll/audit-conditions.mjs",
    "--check",
  ]);
});
