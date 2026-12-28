# 加值条件频次

按导出数据中的 Stats ID、有效字段和分句位置去重。纳入泛型和限定加值的全部六种公式，含继承和非常规。每个单元格依次为 **全部分句 / 其中常规分句 / 全部中不同的 IF 条件文本数**。常规沿用 [图谱复核](../evidence-roll/audit-graph.mjs) 的可见集合。条件文本忽略空白，空条件记一种。每项每分句最多计一次，不同项可以重叠。这里只分析加值自身 IF，定义上的 Conditions 和装备、状态的生效前提另算。

| 判定 | 荣誉泛型 | 荣誉限定 | 非荣誉泛型 | 非荣誉限定 |
|---|---:|---:|---:|---:|
| 全部 | 103/65/53 | 274/189/46 | 88/62/48 | 262/179/37 |
| 有 IF | 69/55/52 | 93/78/45 | 63/54/47 | 81/68/36 |
| 没有 IF | 34/10/1 | 181/111/1 | 25/8/1 | 181/111/1 |

## 常见判断依据

| 判定 | 荣誉泛型 | 荣誉限定 | 非荣誉泛型 | 非荣誉限定 |
|---|---:|---:|---:|---:|
| 攻击类型 AttackType | 23/23/12 | 46/43/12 | 22/22/11 | 45/42/12 |
| 法术标记 SpellFlags | 18/11/13 | 0/0/0 | 17/11/12 | 0/0/0 |
| 状态 | 6/6/6 | 14/13/12 | 6/6/6 | 9/8/8 |
| 标签 | 4/4/3 | 13/9/10 | 4/4/3 | 12/8/9 |
| 法术等级 SpellLevel | 17/10/12 | 0/0/0 | 16/10/11 | 0/0/0 |
| 技能 ID | 13/7/12 | 0/0/0 | 9/7/9 | 0/0/0 |
| 已造成的分类型伤害 | 11/10/10 | 0/0/0 | 11/10/10 | 0/0/0 |
| 物品判定 | 0/0/0 | 8/4/2 | 0/0/0 | 8/4/2 |
| 法术伤害类型 | 7/7/7 | 0/0/0 | 7/7/7 | 0/0/0 |
| 已造成的总伤害 | 5/5/5 | 0/0/0 | 5/5/5 | 0/0/0 |
| 伤害标志 | 2/1/2 | 1/1/1 | 2/1/2 | 1/1/1 |
| SpellRoll 含 Attack | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |

命中记录的 AttackType 与技能标记 IsAttack 分开。法术标记与法术等级也有重叠。IsAttackType 的 24 条来自狂暴系列，只出现近战主手和副手两种条件。法威手套的 SpellAttackCheck 查 SpellRoll 中是否含 Attack，另查法术标记。SpellDamageTypeIs 和已造成的分类型伤害分别统计。参见 [游戏脚本摘录](../evidence-roll/condition-evidence/helpers.txt)、[法术判定](../evidence-roll/data.txt) 和 [引擎证据](../evidence-ice/README.md)。

### 上表的函数归并

- 攻击类型 AttackType　`IsAttackType`、`IsWeaponAttack`、`IsMeleeWeaponAttack`、`IsRangedWeaponAttack`、`IsAttack`、`IsMeleeAttack`、`IsUnarmedAttack`、`IsMeleeUnarmedAttack`、`IsRangedUnarmedAttack`、`Sharpshooter`
- 法术标记 SpellFlags　`IsSpell`、`IsCantrip`、`HasSpellFlag`、`SpellAttackCheck`
- 状态　`HasStatus`、`HasHexStatus`
- 标签　`Tagged`
- 法术等级 SpellLevel　`IsSpell`、`IsCantrip`
- 技能 ID　`SpellId`、`IsClericCantrip`
- 已造成的分类型伤害　`HasDamageDoneForType`、`IsDamageTypeFire`、`IsDamageTypePoison`、`IsDamageTypeAcid`、`IsDamageTypeCold`、`IsDamageTypeLightning`
- 物品判定　`Item`
- 法术伤害类型　`SpellDamageTypeIs`
- 已造成的总伤害　`TotalDamageDoneGreaterThan`
- 伤害标志　`HasDamageEffectFlag`
- SpellRoll 含 Attack　`SpellAttackCheck`

## IF 内全部直接函数

含嵌套实参中的函数。这里保留原函数名，不展开函数体。

| 判定 | 荣誉泛型 | 荣誉限定 | 非荣誉泛型 | 非荣誉限定 |
|---|---:|---:|---:|---:|
| IsAttackType | 0/0/0 | 24/24/2 | 0/0/0 | 24/24/2 |
| HasStatus | 5/5/5 | 14/13/12 | 5/5/5 | 9/8/8 |
| Tagged | 4/4/3 | 13/9/10 | 4/4/3 | 12/8/9 |
| IsWeaponAttack | 13/13/4 | 2/2/2 | 13/13/4 | 2/2/2 |
| IsSpell | 14/8/9 | 0/0/0 | 14/8/9 | 0/0/0 |
| SpellId | 12/6/11 | 0/0/0 | 8/6/8 | 0/0/0 |
| IsMeleeWeaponAttack | 4/4/2 | 5/3/2 | 4/4/2 | 4/2/2 |
| Item | 0/0/0 | 8/4/2 | 0/0/0 | 8/4/2 |
| IsMeleeAttack | 0/0/0 | 7/6/2 | 0/0/0 | 7/6/2 |
| SpellDamageTypeIs | 7/7/7 | 0/0/0 | 7/7/7 | 0/0/0 |
| ConditionResult | 0/0/0 | 6/4/1 | 0/0/0 | 6/4/1 |
| IsMeleeUnarmedAttack | 0/0/0 | 6/6/2 | 0/0/0 | 6/6/2 |
| IsCharismaModifierPositive | 5/1/4 | 0/0/0 | 1/1/1 | 0/0/0 |
| TotalDamageDoneGreaterThan | 5/5/5 | 0/0/0 | 5/5/5 | 0/0/0 |
| HasDamageDoneForType | 4/3/4 | 0/0/0 | 4/3/4 | 0/0/0 |
| HasObscuredState | 2/2/2 | 2/2/2 | 2/2/2 | 2/2/2 |
| HasDamageEffectFlag | 2/1/2 | 1/1/1 | 2/1/2 | 1/1/1 |
| HasHPPercentageWithoutTemporaryHPEqualOrLessThan | 1/0/1 | 2/1/2 | 0/0/0 | 1/0/1 |
| IsAttack | 3/3/3 | 0/0/0 | 3/3/3 | 0/0/0 |
| IsCantrip | 3/2/3 | 0/0/0 | 2/2/2 | 0/0/0 |
| IsUnarmedAttack | 3/3/3 | 0/0/0 | 3/3/3 | 0/0/0 |
| HasAdvantage | 0/0/0 | 2/2/2 | 0/0/0 | 0/0/0 |
| HasDisadvantage | 0/0/0 | 2/2/2 | 0/0/0 | 0/0/0 |
| HasHPPercentageLessThan | 0/0/0 | 2/2/1 | 0/0/0 | 2/2/1 |
| HasMaxHPWithoutTemporaryHP | 0/0/0 | 2/1/1 | 0/0/0 | 0/0/0 |
| IsConcentrating | 0/0/0 | 2/2/1 | 0/0/0 | 2/2/2 |
| IsDamageTypeFire | 2/2/2 | 0/0/0 | 2/2/2 | 0/0/0 |
| IsDamageTypePoison | 2/2/1 | 0/0/0 | 2/2/1 | 0/0/0 |
| IsRangedWeaponAttack | 1/1/1 | 1/1/1 | 1/1/1 | 1/1/1 |
| Combat | 0/0/0 | 1/1/1 | 0/0/0 | 1/1/1 |
| FightingStyle_Dueling | 0/0/0 | 1/1/1 | 0/0/0 | 1/1/1 |
| GetAttackWeapon | 0/0/0 | 1/1/1 | 0/0/0 | 1/1/1 |
| GetItemInEquipmentSlot | 0/0/0 | 1/1/1 | 0/0/0 | 0/0/0 |
| GetSummoner | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| GreatWeaponMaster | 0/0/0 | 1/1/1 | 0/0/0 | 1/1/1 |
| HadTurnInCombat | 0/0/0 | 1/1/1 | 0/0/0 | 1/1/1 |
| HasEnemyWithinRange | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| HasHexStatus | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| HasHPPercentageEqualOrLessThan | 0/0/0 | 1/1/1 | 0/0/0 | 2/2/1 |
| HasHPPercentageWithoutTemporaryHPLessThan | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| HasSpellFlag | 1/0/1 | 0/0/0 | 0/0/0 | 0/0/0 |
| IsClericCantrip | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| IsCritical | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| IsDamageTypeAcid | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| IsDamageTypeCold | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| IsDamageTypeLightning | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| IsInSunlight | 0/0/0 | 1/0/1 | 0/0/0 | 0/0/0 |
| IsProficientWithEquippedWeapon | 0/0/0 | 1/1/1 | 0/0/0 | 0/0/0 |
| IsRangedUnarmedAttack | 1/1/1 | 0/0/0 | 0/0/0 | 0/0/0 |
| IsSpellSchool | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| Self | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| Sharpshooter | 0/0/0 | 1/1/1 | 0/0/0 | 1/1/1 |
| SpellAttackCheck | 1/1/1 | 0/0/0 | 1/1/1 | 0/0/0 |
| TargetSizeEqualOrSmaller | 0/0/0 | 1/1/1 | 0/0/0 | 0/0/0 |
