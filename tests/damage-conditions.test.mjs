import { foldEnums } from "../packages/damage/condition-enums.js";
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  parseCondition,
  translateCondition,
  damageCondition,
  embeddedGuards,
} from "../packages/damage/conditions.js";

const render = (text) => translateCondition(parseCondition(text));

test("nested boolean conditions keep negation, precedence and exact argument lists", () => {
  assert.equal(
    render("not (IsWeaponAttack() or IsUnarmedAttack()) and IsAttack()"),
    "是法术攻击",
  );
  assert.equal(
    render("IsSpell() or IsWeaponAttack() and not IsCritical()"),
    "是法术 或 （是武器攻击 且 非（是重击））",
  );
  assert.equal(render("HasStatus('HEXBLADES_CURSE', context.Target, context.Source)"), "目标具有来自来源的<HEXBLADES_CURSE>状态");
  const summoned = "HasStatus('HUNTERS_MARK',context.Target,GetSummoner(context.Source))";
  assert.equal(render(summoned), "目标具有来自来源的召唤者的<HUNTERS_MARK>状态");
  const other = "HasStatus('HUNTERS_MARK',context.Target,context.Target)";
  assert.equal(render(other), other);
  assert.equal(render("Character()"), "是角色");
  assert.equal(render("Character(context.Source)"), "Character(context.Source)");
  assert.equal(render("Tagged('FIEND')"), "具有标签 邪魔");
  assert.equal(render("Tagged('UNDEAD')"), "具有标签 不死生物");
  assert.equal(
    render("not SizeEqualOrGreater(Size.Large)"),
    "目标体型为无、微型、小型或中型",
  );
  assert.equal(render("IsDamageTypeFire()"), "火焰伤害量 > 0");
  assert.equal(
    render("SpellDamageTypeIs(DamageType.Fire)"),
    "法术伤害类型为火焰",
  );
});

test("size predicates exclude None before negation and only combine for one entity", () => {
  assert.equal(
    render(
      "SizeEqualOrGreater(Size.Small) and not SizeEqualOrGreater(Size.Large)",
    ),
    "目标体型为小型或中型",
  );
  assert.equal(
    render("not TargetSizeEqualOrSmaller(Size.Small)"),
    "目标体型为无、中型、大型、巨型或超巨型",
  );
  assert.equal(
    render("TargetSizeEqualOrSmaller(Size.Small) or SizeGreater(Size.Large)"),
    "目标体型为微型、小型、巨型或超巨型",
  );
  assert.equal(
    render(
      "not (SizeEqualOrGreater(Size.Medium) or TargetSizeEqualOrSmaller(Size.Small))",
    ),
    "目标体型为无",
  );
  assert.equal(
    render(
      "SizeGreater(Size.Huge, context.Source) and TargetSizeEqualOrSmaller(Size.Tiny)",
    ),
    "来源体型为超巨型 且 目标体型为微型",
  );
  assert.equal(
    render(
      "SizeEqualOrGreater(Size.Large) and TargetSizeEqualOrSmaller(Size.Small)",
    ),
    "目标体型无满足条件的值",
  );
  assert.equal(
    render("SizeGreater(Size.None) or not SizeGreater(Size.None)"),
    "目标体型不限",
  );
  assert.equal(
    render("SizeEqualOrGreater(Size.Unknown)"),
    "SizeEqualOrGreater(Size.Unknown)",
  );
  assert.equal(
    render("SizeGreater(Size.Small, unknown)"),
    "SizeGreater(Size.Small, unknown)",
  );
});

test("all size bounds match the game comparisons before and after negation", () => {
  const sizes = [
    "None",
    "Tiny",
    "Small",
    "Medium",
    "Large",
    "Huge",
    "Gargantuan",
  ];
  for (const [fn, compare] of [
    ["TargetSizeEqualOrSmaller", (a, b) => a <= b],
    ["SizeGreater", (a, b) => a > b],
    ["SizeEqualOrGreater", (a, b) => a >= b],
  ]) {
    for (const [threshold, key] of sizes.entries()) {
      for (const negate of [true, false]) {
        const raw = (negate ? "not " : "") + fn + "(Size." + key + ")";
        const result = foldEnums(parseCondition(raw));
        for (const value of sizes.keys())
          assert.equal(
            result.values.has(value),
            negate !== (value !== 0 && compare(value, threshold)),
            raw,
          );
      }
    }
  }
  assert.equal(
    render(
      "SizeEqualOrGreater(Size.Small) and (IsCritical() and not SizeEqualOrGreater(Size.Large))",
    ),
    "目标体型为小型或中型 且 是重击",
  );
});

test("enum sets respect field identity, native lookup failures and bit flags", () => {
  assert.equal(
    render("IsMeleeAttack() and IsWeaponAttack()"),
    "是近战武器攻击",
  );
  assert.equal(
    render(
      "IsAttackType(AttackType.MeleeWeaponAttack) or IsAttackType(AttackType.MeleeOffHandWeaponAttack)",
    ),
    "是近战武器攻击",
  );
  assert.equal(
    render("IsWeaponAttack() or IsUnarmedAttack()"),
    "是武器或徒手攻击",
  );
  assert.equal(
    render(
      "IsSpellSchool(SpellSchool.Evocation) or IsSpellSchool(SpellSchool.Abjuration)",
    ),
    "法术学派为塑能或防护",
  );
  assert.equal(
    render(
      "SpellDamageTypeIs(DamageType.Fire) or SpellDamageTypeIs(DamageType.Acid)",
    ),
    "法术伤害类型为火焰或强酸",
  );
  assert.equal(
    render("not SpellDamageTypeIs(DamageType.Fire)"),
    "非（法术伤害类型为火焰）",
  );
  assert.equal(
    render("not HasObscuredState(ObscuredState.Clear)"),
    "非（目标遮蔽状态为无遮挡）",
  );
  assert.equal(
    render("IsDamageTypeFire() and HasDamageDoneForType(DamageType.Cold)"),
    "火焰伤害量 > 0 且 寒冷伤害量 > 0",
  );
  assert.equal(
    render("IsWeaponAttack() or (IsMeleeAttack() and IsCritical())"),
    "是武器攻击 或 （是近战攻击 且 是重击）",
  );
});

test("verified Thoth bindings keep their subjects and parameter positions", () => {
  for (const [fn, skill] of [
    ["FightingStyle_Dueling", "对决"],
    ["GreatWeaponMaster", "巨武器大师"],
    ["Sharpshooter", "神射手"],
  ]) {
    assert.equal(render(fn + "(context.Source)"), "来源满足" + skill);
    for (const args of ["context.Target", "context.Source, extra", ""]) {
      const raw = fn + "(" + args + ")";
      assert.equal(render(raw), raw);
    }
  }
  assert.equal(render("HasHexStatus()"), "目标受到来源的脆弱诅咒");
  assert.equal(render("IsClericCantrip()"), "法术为圣火术、亡者丧钟或肌腱爆裂");
  assert.equal(render("SpellAttackCheck()"), "满足法术威力判定");
  assert.equal(render("not HadTurnInCombat()"), "非（目标有过回合）");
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
    /^攻击武器具有任意状态\{HEXBLADE_BIND, PACT_BLADE\}$/,
  );
  assert.match(
    render("HasAnyStatus({}, {}, " + ids + ", GetAttackWeapon())"),
    /^攻击武器不具有任意状态\{HEXBLADE_BIND, PACT_BLADE\}$/,
  );
  assert.equal(
    render("HasAnyStatus({'A'}, {'B','C'}, {'D'}, context.Target)"),
    "目标具有任意状态{A} 且 目标具有全部状态{B, C} 且 目标不具有任意状态{D}",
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

test("all matched definitions include cast and AI scopes, ambiguous guards stay separate", () => {
  assert.equal(
    damageCondition("Cast2[IF(IsAttack()):DealDamage(1)]").text,
    "Cast2 · 是攻击",
  );
  assert.equal(
    damageCondition("AI_IGNORE:TARGET:AOE:IF(IsSpell()):DealDamage(1)").text,
    "AI_IGNORE · 是法术",
  );
  const combined =
    "IF(IsSpell()):DealDamage(1), IF(not IsSpell()):ApplyStatus(X,100,0)";
  assert.equal(damageCondition(combined).text, "是法术");
  assert.deepEqual(
    embeddedGuards(combined).map((n) => n.raw),
    ["IsSpell()", "not IsSpell()"],
  );
  assert.throws(() => embeddedGuards("IF(IsAttack()"));
});

test("all effective damage guards and separate condition fields match the reviewed inventory", () => {
  execFileSync(process.execPath, [
    "evidence-roll/audit-conditions.mjs",
    "--check",
  ]);
});
