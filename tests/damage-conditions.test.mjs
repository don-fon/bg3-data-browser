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

test("save context is distinct from a successful conditional save", () => {
  assert.equal(render("IsSavingThrow()"), "含豁免判定或标记");
  assert.equal(render("IsLastConditionRollSuccess(ConditionRollType.ConditionSavingThrow)"), "上次条件豁免成功");
  assert.equal(render("context.HasContextFlag(StatsFunctorContext.OnDamaged)"), "具有<OnDamaged>事件标记");
  assert.equal(render("not IsInSunlight(context.Target)"), "目标不在日光下");
  assert.equal(render("not IsInSunlight()"), "不在日光下");
  assert.equal(render("IsInSunlight(context.Unknown)"), "IsInSunlight(context.Unknown)");
});

test("nested boolean conditions keep negation, precedence and exact argument lists", () => {
  assert.equal(
    render("not (IsWeaponAttack() or IsUnarmedAttack()) and IsAttack()"),
    "是法术攻击",
  );
  assert.equal(
    render("IsSpell() or IsWeaponAttack() and not IsCritical()"),
    "是法术 或 （是武器攻击 且 不是重击）",
  );
  assert.equal(render("HasStatus('HEXBLADES_CURSE', context.Target, context.Source)"), "目标具有来自来源的<HEXBLADES_CURSE>状态");
  const summoned = "HasStatus('HUNTERS_MARK',context.Target,GetSummoner(context.Source))";
  assert.equal(render(summoned), "目标具有来自来源的召唤者的<HUNTERS_MARK>状态");
  const other = "HasStatus('HUNTERS_MARK',context.Target,context.Target)";
  assert.equal(render(other), other);
  assert.equal(render("Character()"), "是角色");
  assert.equal(render("Character(context.Source)"), "Character(context.Source)");
  assert.equal(render("Tagged('FIEND')"), "具有<邪魔>标签");
  assert.equal(render("Tagged('UNDEAD')"), "具有<不死生物>标签");
  assert.equal(
    render("not SizeEqualOrGreater(Size.Large)"),
    "目标体型为<无>、<微型>、<小型>或<中型>",
  );
  assert.equal(render("IsDamageTypeFire()"), "<火焰>伤害量 > 0");
  assert.equal(
    render("SpellDamageTypeIs(DamageType.Fire)"),
    "法术伤害类型为<火焰>",
  );
});

test("size predicates exclude None before negation and only combine for one entity", () => {
  assert.equal(
    render(
      "SizeEqualOrGreater(Size.Small) and not SizeEqualOrGreater(Size.Large)",
    ),
    "目标体型为<小型>或<中型>",
  );
  assert.equal(
    render("not TargetSizeEqualOrSmaller(Size.Small)"),
    "目标体型为<无>、<中型>、<大型>、<巨型>或<超巨型>",
  );
  assert.equal(
    render("TargetSizeEqualOrSmaller(Size.Small) or SizeGreater(Size.Large)"),
    "目标体型为<微型>、<小型>、<巨型>或<超巨型>",
  );
  assert.equal(
    render(
      "not (SizeEqualOrGreater(Size.Medium) or TargetSizeEqualOrSmaller(Size.Small))",
    ),
    "目标体型为<无>",
  );
  assert.equal(
    render(
      "SizeGreater(Size.Huge, context.Source) and TargetSizeEqualOrSmaller(Size.Tiny)",
    ),
    "来源体型为<超巨型> 且 目标体型为<微型>",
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
    "目标体型为<小型>或<中型> 且 是重击",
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
    "法术学派为<塑能>或<防护>",
  );
  assert.equal(
    render(
      "SpellDamageTypeIs(DamageType.Fire) or SpellDamageTypeIs(DamageType.Acid)",
    ),
    "法术伤害类型为<火焰>或<强酸>",
  );
  assert.equal(
    render("not SpellDamageTypeIs(DamageType.Fire)"),
    "非（法术伤害类型为<火焰>）",
  );
  assert.equal(
    render("not HasObscuredState(ObscuredState.Clear)"),
    "非（目标遮蔽状态为<无遮挡>）",
  );
  assert.equal(
    render("IsDamageTypeFire() and HasDamageDoneForType(DamageType.Cold)"),
    "<火焰>伤害量 > 0 且 <寒冷>伤害量 > 0",
  );
  assert.equal(
    render("IsWeaponAttack() or (IsMeleeAttack() and IsCritical())"),
    "是武器攻击 或 （是近战攻击 且 是重击）",
  );
});

test("translated identifiers use a single pair of angle brackets", () => {
  for (const [raw, text] of [
    ["Tagged('DWARF',context.Source)", "来源具有<矮人>标签"],
    ["Tagged('UNKNOWN_TAG')", "具有<UNKNOWN_TAG>标签"],
    ["HasPassive('PotentCantrip',context.Source)", "来源具有<PotentCantrip>被动"],
    ["HasStatus('BURNING',context.Target)", "目标具有<BURNING>状态"],
    ["IsImmuneToStatus('BURNING')", "免疫<BURNING>状态"],
    ["SpellId('Throw_Throw')", "技能 ID 为<Throw_Throw>"],
    ["HasDamageEffectFlag(DamageFlags.Hit)", "具有<DamageFlags.Hit>标记"],
  ]) assert.equal(render(raw), text);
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
  assert.equal(render("not HadTurnInCombat()"), "目标尚未有过回合");
  assert.match(
    render("HasActionResource('ReactionActionPoint', 1, 0, false)"),
    /目标能支付 1 点反应资源.*等级 0.*计入资源消耗修正/,
  );
  assert.match(
    render(
      "HasEnemyWithinRange('SG_Incapacitated', 3, nil, 2, context.Target, context.Source)",
    ),
    /目标周围 3 米.*至少有 2 名.*至少一名没有<SG_Incapacitated>状态/,
  );
  assert.match(
    render(
      "not SavingThrow(Ability.Dexterity, 13, false, false, context.Source)",
    ),
    /^来源的<敏捷>豁免失败.*13.*未指定优势或劣势/,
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

test("common damage guards preserve tested subjects, roll outcomes and resource levels", () => {
  for (const [raw, text] of [
    ["not UndeadOrFiend(Target)", "既非<不死生物>也非<邪魔>"],
    ["IsProficientWithEquippedWeapon()", "具有武器熟练项"],
    ["Item() and not Item(context.Source)", "目标是物品 且 来源不是物品"],
    ["context.Target.IsValid", "目标有效"],
    ["ConditionResult(context.AttackWeapon.IsValid)", "攻击武器有效"],
    ["Attack(AttackType.RangedSpellAttack)", "<远程法术攻击>检定成功"],
    ["Attack(AttackType.RangedWeaponAttack)", "<远程武器攻击>检定成功"],
    ["not SavingThrow(Ability.Constitution, SourceSpellDC())", "<体质>豁免失败（DC = 来源法术 DC）"],
    ["SavingThrow(Ability.Wisdom,14)", "<感知>豁免成功（DC = 14）"],
    ["StatusDurationLessThan(context.Source,'A',0.1)", "来源的<A>状态持续值 < 0.1"],
    ["HasActionResource('SpellSlot',1,2,false,false,context.Source)", "来源能支付1个2环法术位"],
    ["HasPassive('SpiderWalk')", "目标具有<SpiderWalk>被动"],
    ["HasHPPercentageLessThan(25,context.Source)", "来源生命值百分比 < 25%"],
  ]) assert.equal(render(raw), text);
  assert.match(render("HasEvasion()"), /Evasion.*或.*SHIELD_MASTER.*且.*反应资源/);
  for (const raw of ["Attack(AttackType.RangedSpellAttack,true)", "Item(unknown)",
    "SavingThrow(Ability.Constitution, UnknownDC())", "StatusDurationLessThan(context.Source,'A',x)",
    "HasActionResource('SpellSlot',1,2,true,false,context.Source)", "UndeadOrFiend(unknown)",
    "IsProficientWithEquippedWeapon(context.Source)"])
    assert.equal(render(raw), raw);
});

test("negative forms apply only to recognized predicates and keep boolean scope", () => {
  assert.equal(render("HasAdvantage() and not HasDisadvantage()"), "具有优势 且 不具有劣势");
  assert.equal(render("not IsProficientWithEquippedWeapon()"), "不具有武器熟练项");
  assert.equal(render("not HasPassive('X',context.Source)"), "来源不具有<X>被动");
  assert.equal(render("not HasStatus('X',context.Target,context.Source)"), "目标不具有来自来源的<X>状态");
  assert.equal(render("not (HasAdvantage() or HasDisadvantage())"), "非（具有优势 或 具有劣势）");
  assert.equal(render("not Self()"), "（来源无效 或 与目标不同）");
  assert.match(render("not HasEvasion()"), /不具有<Evasion>被动 且 （不具有<SHIELD_MASTER>状态 或 无法支付/);
  assert.equal(render("not not HasDisadvantage()"), "具有劣势");
  assert.equal(render("not HasHPPercentageEqualOrLessThan(50,context.Target)"), "目标生命值百分比 > 50%");
  assert.equal(render("not HasDisadvantage(extra)"), "非（HasDisadvantage(extra)）");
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
    "scripts/audit/audit-conditions.mjs",
    "--check",
  ]);
});
