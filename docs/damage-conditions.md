# 伤害条件清单

在项目目录运行 npm run build 后执行 node evidence-roll/audit-conditions.mjs 重建。

按规则、Stats ID、有效字段和分号位置去重。先统计联动证据分句内的 IF，再单列同一定义的条件与掷骰字段。后者有各自的生效阶段，不追加到伤害链接。次数包含嵌套调用。

- honour 共 330 个定义、440 条伤害分句，其中 168 条带 IF，0 条含保留原文的部分。
- standard 共 330 个定义、440 条伤害分句，其中 151 条带 IF，0 条含保留原文的部分。

## 分句所在字段（9）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `Boosts` | 81 | 79 |
| `DefaultBoosts` | 11 | 2 |
| `OnApplyFunctors` | 1 | 2 |
| `Properties` | 26 | 12 |
| `SpellFail` | 2 | 2 |
| `SpellProperties` | 4 | 4 |
| `SpellSuccess` | 38 | 38 |
| `StatsFunctors` | 4 | 11 |
| `TickFunctors` | 1 | 1 |

## 分句内函数（63 个函数，69 种签名）

| 函数 / 参数个数 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `CharacterLevelGreaterThan/1` | 1 | 1 |
| `Combat/0` | 1 | 1 |
| `Combat/1` | 1 | 1 |
| `Enemy/0` | 0 | 1 |
| `FightingStyle_Dueling/1` | 1 | 1 |
| `GetAttackWeapon/0` | 3 | 3 |
| `GetItemInEquipmentSlot/2` | 1 | 0 |
| `GreatWeaponMaster/1` | 1 | 1 |
| `HadTurnInCombat/0` | 1 | 1 |
| `HasActionResource/4` | 3 | 3 |
| `HasAdvantage/0` | 2 | 0 |
| `HasAnyStatus/4` | 2 | 2 |
| `HasDamageDoneForType/1` | 3 | 3 |
| `HasDamageEffectFlag/1` | 1 | 1 |
| `HasDisadvantage/0` | 2 | 0 |
| `HasEnemyWithinRange/6` | 1 | 1 |
| `HasHPPercentageEqualOrLessThan/2` | 1 | 2 |
| `HasHPPercentageWithoutTemporaryHPEqualOrLessThan/2` | 1 | 0 |
| `HasHPPercentageWithoutTemporaryHPLessThan/2` | 1 | 1 |
| `HasHexStatus/0` | 1 | 1 |
| `HasMaxHPWithoutTemporaryHP/1` | 1 | 0 |
| `HasObscuredState/1` | 1 | 1 |
| `HasObscuredState/2` | 1 | 1 |
| `HasPassive/2` | 4 | 2 |
| `HasStatus/1` | 12 | 12 |
| `HasStatus/2` | 20 | 14 |
| `HasStatus/3` | 4 | 4 |
| `HasWeaponProperty/2` | 2 | 2 |
| `IsAttack/0` | 3 | 3 |
| `IsAttackType/1` | 4 | 8 |
| `IsCantrip/0` | 2 | 2 |
| `IsCharismaModifierPositive/0` | 1 | 1 |
| `IsClericCantrip/0` | 1 | 1 |
| `IsConcentrating/1` | 2 | 2 |
| `IsCritical/0` | 2 | 2 |
| `IsCriticalMiss/0` | 0 | 1 |
| `IsDamageTypeAcid/0` | 1 | 1 |
| `IsDamageTypeCold/0` | 1 | 1 |
| `IsDamageTypeFire/0` | 2 | 2 |
| `IsDamageTypeLightning/0` | 1 | 1 |
| `IsDamageTypePoison/0` | 2 | 2 |
| `IsImmuneToStatus/1` | 6 | 6 |
| `IsMeleeAttack/0` | 11 | 11 |
| `IsMeleeUnarmedAttack/0` | 6 | 6 |
| `IsMeleeWeaponAttack/0` | 4 | 4 |
| `IsMiss/0` | 0 | 1 |
| `IsRangedAttack/0` | 5 | 5 |
| `IsRangedUnarmedAttack/0` | 1 | 0 |
| `IsRangedWeaponAttack/0` | 2 | 2 |
| `IsSpell/0` | 8 | 8 |
| `IsSpellSchool/1` | 1 | 1 |
| `IsUnarmedAttack/0` | 2 | 2 |
| `IsWeaponAttack/0` | 15 | 15 |
| `ReverberationBlastRequirement/1` | 1 | 1 |
| `SavingThrow/2` | 6 | 6 |
| `SavingThrow/5` | 1 | 1 |
| `Self/0` | 1 | 1 |
| `Sharpshooter/1` | 1 | 1 |
| `SizeEqualOrGreater/1` | 3 | 3 |
| `SourceSpellDC/0` | 2 | 2 |
| `SpellAttackCheck/0` | 1 | 1 |
| `SpellDamageTypeIs/1` | 11 | 11 |
| `SpellId/1` | 6 | 6 |
| `Summon/0` | 6 | 6 |
| `Tagged/1` | 44 | 44 |
| `Tagged/2` | 8 | 3 |
| `TargetSizeEqualOrSmaller/1` | 1 | 0 |
| `TotalDamageDoneGreaterThan/1` | 5 | 5 |
| `UndeadOrFiend/1` | 12 | 0 |

## 独立条件及掷骰字段（12）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `AoEConditions` | 1 | 1 |
| `BoostConditions` | 5 | 5 |
| `Conditions` | 47 | 57 |
| `CycleConditions` | 97 | 98 |
| `EnableCondition` | 23 | 17 |
| `ExtraProjectileTargetConditions` | 22 | 22 |
| `RemoveConditions` | 25 | 25 |
| `RequirementConditions` | 38 | 38 |
| `SpellRoll` | 109 | 110 |
| `TargetConditions` | 110 | 111 |
| `ThrowableSpellRoll` | 1 | 1 |
| `ThrowableTargetConditions` | 1 | 1 |

## 独立字段内函数（87 个函数，101 种签名）

| 函数 / 参数个数 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `AdvantageOnRestrained/0` | 1 | 1 |
| `Ally/0` | 8 | 8 |
| `AnyEntityIsItem/0` | 23 | 20 |
| `Attack/1` | 107 | 108 |
| `Attack/2` | 1 | 1 |
| `AttackedWithPassiveSourceWeapon/0` | 1 | 10 |
| `CanMove/3` | 1 | 1 |
| `CanThrowWeight/0` | 1 | 1 |
| `CanUseWeaponActions/0` | 34 | 34 |
| `Character/0` | 145 | 150 |
| `Combat/0` | 3 | 3 |
| `Dead/0` | 173 | 174 |
| `Dead/1` | 1 | 1 |
| `DisadvantageOnRestrained/0` | 1 | 1 |
| `DistanceToTargetGreaterThan/1` | 1 | 1 |
| `Enemy/0` | 121 | 122 |
| `Enemy/2` | 1 | 1 |
| `GetActiveWeapon/1` | 1 | 1 |
| `GetActiveWeapon/2` | 3 | 3 |
| `GetOwner/1` | 5 | 5 |
| `Grounded/0` | 1 | 1 |
| `HasActionResource/6` | 15 | 15 |
| `HasAdvantage/0` | 0 | 2 |
| `HasAdvantage/1` | 4 | 4 |
| `HasAllyWithinRange/2` | 6 | 6 |
| `HasAllyWithinRange/6` | 2 | 2 |
| `HasAnyStatus/1` | 23 | 17 |
| `HasAttribute/1` | 1 | 1 |
| `HasDamageEffectFlag/1` | 27 | 24 |
| `HasDisadvantage/0` | 0 | 2 |
| `HasDisadvantage/1` | 2 | 2 |
| `HasEnemyWithinRange/6` | 2 | 2 |
| `HasHPPercentageWithoutTemporaryHPEqualOrLessThan/2` | 0 | 1 |
| `HasHeatMetalActive/0` | 1 | 1 |
| `HasHeatMetalActiveAnyLevel/0` | 2 | 2 |
| `HasHeatMetalActiveHigherLevels/0` | 2 | 2 |
| `HasHeavyArmor/1` | 2 | 2 |
| `HasHexStatus/0` | 1 | 1 |
| `HasMaxHP/0` | 0 | 2 |
| `HasPassive/2` | 2 | 2 |
| `HasSavingThrowWithAbility/1` | 3 | 3 |
| `HasStatus/1` | 32 | 30 |
| `HasStatus/2` | 6 | 6 |
| `HasStatus/3` | 2 | 2 |
| `HasStringInSpellRoll/1` | 0 | 3 |
| `HasTemporaryHP/0` | 2 | 2 |
| `HasWeaponInMainHand/0` | 3 | 3 |
| `HasWeaponProperty/2` | 1 | 1 |
| `HeatMetalReapplyCheck/2` | 5 | 5 |
| `IsAbleToReact/1` | 8 | 2 |
| `IsAttack/0` | 2 | 3 |
| `IsCantrip/0` | 1 | 1 |
| `IsCritical/0` | 31 | 25 |
| `IsCriticalMiss/0` | 3 | 3 |
| `IsDamageTypeFire/0` | 1 | 1 |
| `IsDivineSmite/0` | 6 | 0 |
| `IsDivineStrike/0` | 9 | 9 |
| `IsEquipmentSlot/1` | 3 | 3 |
| `IsEquipped/0` | 1 | 1 |
| `IsFallDamage/0` | 1 | 1 |
| `IsHit/0` | 11 | 14 |
| `IsItemDisabled/0` | 1 | 1 |
| `IsKillingBlow/0` | 22 | 19 |
| `IsLastConditionRollSuccess/1` | 2 | 2 |
| `IsMainHandWeaponAttack/0` | 4 | 4 |
| `IsMeleeAttack/0` | 16 | 13 |
| `IsMeleeWeaponAttack/0` | 1 | 2 |
| `IsMiss/0` | 13 | 15 |
| `IsMovable/0` | 1 | 1 |
| `IsOffHandAttack/0` | 4 | 4 |
| `IsProficientWithEquippedWeapon/0` | 34 | 34 |
| `IsProficientWithEquippedWeapon/3` | 1 | 1 |
| `IsRangedAttack/0` | 1 | 1 |
| `IsRangedUnarmedAttack/0` | 0 | 1 |
| `IsRangedWeaponAttack/0` | 4 | 4 |
| `IsRedirectedDamage/0` | 3 | 4 |
| `IsSavingThrow/0` | 1 | 1 |
| `IsSpell/0` | 3 | 3 |
| `IsThrowAttackRoll/0` | 4 | 4 |
| `IsUnarmedAttack/0` | 2 | 5 |
| `IsWeaponAttack/0` | 28 | 26 |
| `Item/0` | 39 | 33 |
| `ManeuverSaveDC/0` | 1 | 1 |
| `MentalFatigueDischargeRequirement/0` | 1 | 1 |
| `Player/1` | 1 | 1 |
| `SavingThrow/2` | 12 | 12 |
| `SavingThrow/4` | 1 | 1 |
| `Self/0` | 123 | 121 |
| `Self/2` | 24 | 21 |
| `SourceSpellDC/0` | 15 | 15 |
| `SourceSpellDC/3` | 1 | 1 |
| `SpellId/1` | 13 | 15 |
| `SpellTypeIs/1` | 5 | 5 |
| `StatusId/1` | 1 | 1 |
| `Tagged/1` | 9 | 9 |
| `Tagged/2` | 7 | 9 |
| `TargetSizeEqualOrSmaller/1` | 1 | 2 |
| `ThrowableCheck/0` | 1 | 1 |
| `TotalAttackDamageDoneGreaterThan/1` | 3 | 3 |
| `WieldingFinesseWeaponInSpecificHand/2` | 17 | 17 |
| `WieldingWeapon/4` | 8 | 8 |

## 独立字段内字段、枚举和常量（30）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `Ability.Charisma` | 1 | 1 |
| `Ability.Constitution` | 8 | 8 |
| `Ability.Dexterity` | 9 | 9 |
| `Ability.Intelligence` | 2 | 2 |
| `Ability.Strength` | 1 | 1 |
| `Ability.Wisdom` | 1 | 1 |
| `AttackType.MeleeOffHandWeaponAttack` | 6 | 6 |
| `AttackType.MeleeUnarmedAttack` | 3 | 3 |
| `AttackType.MeleeWeaponAttack` | 65 | 66 |
| `AttackType.RangedOffHandWeaponAttack` | 10 | 10 |
| `AttackType.RangedSpellAttack` | 4 | 4 |
| `AttackType.RangedUnarmedAttack` | 1 | 1 |
| `AttackType.RangedWeaponAttack` | 25 | 25 |
| `ConditionRollType.ConditionSavingThrow` | 2 | 2 |
| `DamageFlags.AttackAdvantage` | 2 | 2 |
| `DamageFlags.AttackDisadvantage` | 4 | 4 |
| `DamageFlags.Hit` | 21 | 18 |
| `EquipmentSlot.Boots` | 1 | 1 |
| `EquipmentSlot.MeleeMainHand` | 1 | 1 |
| `EquipmentSlot.MeleeOffHand` | 1 | 1 |
| `Size.Large` | 1 | 1 |
| `Size.Small` | 0 | 1 |
| `SpellType.Throw` | 5 | 5 |
| `WeaponProperties.Reach` | 1 | 1 |
| `context.Observer` | 46 | 37 |
| `context.Source` | 78 | 76 |
| `context.Target` | 10 | 12 |
| `false` | 51 | 51 |
| `nil` | 4 | 4 |
| `true` | 21 | 21 |

## 分句内字段、枚举和常量（24）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `Ability.Dexterity` | 7 | 7 |
| `AttackType.MeleeOffHandWeaponAttack` | 2 | 3 |
| `AttackType.MeleeWeaponAttack` | 2 | 3 |
| `AttackType.RangedOffHandWeaponAttack` | 0 | 1 |
| `AttackType.RangedWeaponAttack` | 0 | 1 |
| `DamageFlags.Hit` | 1 | 1 |
| `DamageType.Acid` | 2 | 2 |
| `DamageType.Cold` | 3 | 3 |
| `DamageType.Fire` | 2 | 2 |
| `DamageType.Lightning` | 3 | 3 |
| `DamageType.Necrotic` | 1 | 1 |
| `DamageType.Poison` | 1 | 1 |
| `DamageType.Thunder` | 2 | 2 |
| `EquipmentSlot.MeleeMainHand` | 1 | 0 |
| `ObscuredState.Clear` | 2 | 2 |
| `Size.Large` | 3 | 3 |
| `Size.Small` | 1 | 0 |
| `SpellSchool.Evocation` | 1 | 1 |
| `WeaponProperties.Thrown` | 2 | 2 |
| `context.HitDescription.ThrownObject` | 9 | 9 |
| `context.Source` | 25 | 17 |
| `context.Target` | 34 | 16 |
| `false` | 5 | 5 |
| `nil` | 1 | 1 |

## 分句条件对照（104）

每种写法给出一个可复查的位置，# 后为从 0 开始的分句序号。

| 原条件 | 页面显示 | 示例 |
|---|---|---|
| `(IsUnarmedAttack() or IsWeaponAttack()) and HasEnemyWithinRange('SG_Incapacitated', 3, nil, 2, context.Target, context.Source)` | `（是徒手攻击 或 是武器攻击） 且 目标周围 3 米内来源的敌人至少有 2 名，且其中至少一名没有 SG_Incapacitated 状态` | `honour / MAG_MartialBravery_Passive / Boosts#0` |
| `CharacterLevelGreaterThan(4)` | `来源角色等级 > 4` | `honour / Target_BoomingBlade_ClassSpell / SpellSuccess#3` |
| `Combat(context.Source) and Combat() and not HadTurnInCombat()` | `来源处于战斗中 且 战斗中（Combat） 且 非（目标在本场战斗中已有过回合）` | `honour / MAG_Ambushing_Attack_Passive / Boosts#0` |
| `Enemy()` | `敌对（Enemy）` | `standard / ARCANEBURSTING_DAMAGE / OnApplyFunctors#0` |
| `FightingStyle_Dueling(context.Source)` | `来源当前武器组满足以下任一项：（主手为近战武器，非两用且非双手，副手无近战武器且无 Ammunition 武器）或（主手为两用近战武器且装备盾牌）` | `honour / FightingStyle_Dueling / Boosts#0` |
| `GreatWeaponMaster(context.Source)` | `来源熟练使用攻击武器，且（该武器为双手近战武器，或该武器为两用武器且来源当前副手无近战武器、无 Ammunition 武器并且未装备盾牌）` | `honour / GreatWeaponMaster_BonusDamage / Boosts#1` |
| `HasAdvantage() and not HasDisadvantage()` | `具有优势 且 非（具有劣势）` | `honour / MAG_Blindside_Shortsword / DefaultBoosts#2` |
| `HasAnyStatus({'HEXBLADE_BIND', 'PACT_BLADE'}, {}, {}, GetAttackWeapon())` | `攻击武器状态：至少具有一项（HEXBLADE_BIND、PACT_BLADE）` | `honour / Target_PolearmMaster_BonusAttack / SpellSuccess#1` |
| `HasAnyStatus({}, {}, {'HEXBLADE_BIND', 'PACT_BLADE'}, GetAttackWeapon())` | `攻击武器状态：均不具有（HEXBLADE_BIND、PACT_BLADE）` | `honour / Target_PolearmMaster_BonusAttack / SpellSuccess#0` |
| `HasDamageDoneForType(DamageType.Cold)` | `寒冷伤害量 > 0` | `honour / MAG_Cold_IncreaseColdDamageOnCast_Passive / Boosts#0` |
| `HasDamageDoneForType(DamageType.Lightning)` | `闪电伤害量 > 0` | `honour / MAG_ChargedLightning_LightningBlast_Passive / StatsFunctors#1` |
| `HasDamageDoneForType(DamageType.Necrotic)` | `黯蚀伤害量 > 0` | `honour / MAG_Druid_Spore_NecroticSpellcasting_Passive / Boosts#1` |
| `HasHPPercentageEqualOrLessThan(50, context.Target)` | `目标生命值百分比 ≤ 50%` | `honour / MAG_Murderous_Dagger / DefaultBoosts#2` |
| `HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)` | `来源生命值百分比（不含临时生命值）≤ 50%` | `honour / MAG_LowHP_IncreaseDamage_Greataxe / DefaultBoosts#2` |
| `HasHPPercentageWithoutTemporaryHPLessThan(100, context.Source) and (IsUnarmedAttack() or IsWeaponAttack())` | `来源生命值百分比（不含临时生命值）< 100% 且 （是徒手攻击 或 是武器攻击）` | `honour / MAG_Barbarian_Hide_Helmet_Bloodthirsty_Passive / Boosts#0` |
| `HasHexStatus() and IsAttack()` | `满足 Hex 状态判定 且 是攻击` | `honour / Hex / Boosts#0` |
| `HasMaxHPWithoutTemporaryHP(context.Target)` | `目标生命值百分比（不含临时生命值）= 100%` | `honour / UND_Duergar_ShortswordOfFirstBlood / DefaultBoosts#1` |
| `HasObscuredState(ObscuredState.Clear, context.Target)` | `目标的遮蔽状态为 Clear` | `honour / MAG_Radiant_DamageBonusOnIlluminatedTarget_Ring_Passive / Boosts#0` |
| `HasPassive('MAG_ForcefulSneakAttack_Passive', context.Source)` | `来源具有被动 MAG_ForcefulSneakAttack_Passive` | `honour / Interrupt_SneakAttack / Properties#2` |
| `HasStatus('BURNING',context.Target)` | `目标具有状态 BURNING` | `honour / MAG_Fire_IncreasePiercingDamageToBurning_HandCrossbow / DefaultBoosts#1` |
| `HasStatus('CURSE_EXTRA_DAMAGE', context.Target, context.Source) and IsAttack()` | `目标具有来自 context.Source 的状态 CURSE_EXTRA_DAMAGE 且 是攻击` | `honour / Curse_ExtraDamage / Boosts#0` |
| `HasStatus('ELEMENTAL_CLEAVER_ACID', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_ACID` | `honour / Throw_Throw / SpellSuccess#10` |
| `HasStatus('ELEMENTAL_CLEAVER_COLD', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_COLD` | `honour / Throw_Throw / SpellSuccess#11` |
| `HasStatus('ELEMENTAL_CLEAVER_FIRE', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_FIRE` | `honour / Throw_Throw / SpellSuccess#12` |
| `HasStatus('ELEMENTAL_CLEAVER_LIGHTNING', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_LIGHTNING` | `honour / Throw_Throw / SpellSuccess#13` |
| `HasStatus('ELEMENTAL_CLEAVER_THUNDER', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_THUNDER` | `honour / Throw_Throw / SpellSuccess#14` |
| `HasStatus('FLANKED') and IsSpell()` | `具有状态 FLANKED 且 是法术` | `honour / MAG_GISH_ARCANE_CHARGE / Boosts#0` |
| `HasStatus('HEXBLADES_CURSE',context.Target,context.Source)` | `目标具有来自 context.Source 的状态 HEXBLADES_CURSE` | `honour / HexbladesCurse / Boosts#0` |
| `HasStatus('HUNTERS_MARK',context.Target,context.Source) and IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit)` | `目标具有来自 context.Source 的状态 HUNTERS_MARK 且 是武器攻击 且 具有 DamageFlags.Hit 标记` | `honour / HuntersMark / Boosts#0` |
| `HasStatus('MAG_THE_CRIMSON_VICIOUS', GetItemInEquipmentSlot(EquipmentSlot.MeleeMainHand, context.Source)) and HasAdvantage() and not HasDisadvantage()` | `来源的近战主手物品具有状态 MAG_THE_CRIMSON_VICIOUS 且 具有优势 且 非（具有劣势）` | `honour / MAG_TheCrimson_Shortsword / DefaultBoosts#2` |
| `HasStatus('SG_Frightened', context.Target)` | `目标具有状态 SG_Frightened` | `honour / MAG_BansheeBless_Passive / Boosts#0` |
| `HasStatus('SG_Polymorph', context.Target)` | `目标具有状态 SG_Polymorph` | `honour / MAG_ShapesifterSlayer_Passive / Boosts#0` |
| `HasStatus('SG_Polymorph_BeastShape',context.Source) and not (Tagged('MYRMIDON_AIR',context.Source) or Tagged('MYRMIDON_FIRE',context.Source) or Tagged('MYRMIDON_WATER',context.Source))` | `来源具有状态 SG_Polymorph_BeastShape 且 非（来源具有标签 MYRMIDON_AIR 或 来源具有标签 MYRMIDON_FIRE 或 来源具有标签 MYRMIDON_WATER）` | `honour / TavernBrawler / Boosts#4` |
| `HasStatus('SHIELD_MASTER') and HasActionResource('ReactionActionPoint', 1, 0, false)` | `具有状态 SHIELD_MASTER 且 目标能支付 1 点反应资源（等级 0，按点数计，计入资源消耗修正）` | `honour / Projectile_HailOfThorns / SpellSuccess#2` |
| `HasStatus('SHILLELAGH',GetAttackWeapon())` | `攻击武器具有状态 SHILLELAGH` | `honour / MAG_DRUID_SHILLELAGH_SUPPORT / Boosts#0` |
| `HasStatus('SLEEPING', context.Target) or HasStatus('SLEEP', context.Target) or HasStatus('SG_Sleeping_Magical', context.Target) or HasStatus('KNOCKED_OUT', context.Target)` | `目标具有状态 SLEEPING 或 目标具有状态 SLEEP 或 目标具有状态 SG_Sleeping_Magical 或 目标具有状态 KNOCKED_OUT` | `honour / DEN_CapturedGoblin_MurderDagger / DefaultBoosts#2` |
| `HasStatus('UND_HARDWORK_TARGET', context.Target) and not (IsMiss() or IsCriticalMiss())` | `目标具有状态 UND_HARDWORK_TARGET 且 非（具有（Miss 或 Dodge）标记 或 满足 IsCriticalMiss 判定）` | `standard / UND_Elder_Warpick_Passive / StatsFunctors#0` |
| `HasStatus('UND_HARDWORK_TARGET', context.Target)` | `目标具有状态 UND_HARDWORK_TARGET` | `honour / UND_KC_Elder_Warpick / DefaultBoosts#1` |
| `HasWeaponProperty(WeaponProperties.Thrown,context.HitDescription.ThrownObject) and HasStatus('HUNTERS_MARK',context.Target,context.Source)` | `投掷物具有投掷属性 且 目标具有来自 context.Source 的状态 HUNTERS_MARK` | `honour / Throw_Throw / SpellSuccess#9` |
| `HasWeaponProperty(WeaponProperties.Thrown,context.HitDescription.ThrownObject)` | `投掷物具有投掷属性` | `honour / Throw_Throw / SpellSuccess#3` |
| `IsAttack()` | `是攻击` | `honour / TAD_PSIONIC_OVERLOAD / Boosts#0` |
| `IsAttackType(AttackType.MeleeOffHandWeaponAttack)` | `攻击类型为 AttackType.MeleeOffHandWeaponAttack` | `honour / Rage_Rage_Boosts / Boosts#7` |
| `IsAttackType(AttackType.MeleeWeaponAttack)` | `攻击类型为 AttackType.MeleeWeaponAttack` | `honour / Rage_Rage_Boosts / Boosts#5` |
| `IsAttackType(AttackType.RangedOffHandWeaponAttack)` | `攻击类型为 AttackType.RangedOffHandWeaponAttack` | `standard / ColossusSlayer / StatsFunctors#3` |
| `IsAttackType(AttackType.RangedWeaponAttack)` | `攻击类型为 AttackType.RangedWeaponAttack` | `standard / ColossusSlayer / StatsFunctors#1` |
| `IsCantrip() and (SpellDamageTypeIs(DamageType.Fire) or SpellDamageTypeIs(DamageType.Cold) or SpellDamageTypeIs(DamageType.Thunder) or SpellDamageTypeIs(DamageType.Acid) or SpellDamageTypeIs(DamageType.Lightning))` | `是戏法 且 （法术伤害类型为火焰 或 法术伤害类型为寒冷 或 法术伤害类型为雷鸣 或 法术伤害类型为强酸 或 法术伤害类型为闪电）` | `honour / MAG_ElementalGish_CantripBooster_Amulet_Passive / Boosts#0` |
| `IsCantrip()` | `是戏法` | `honour / MAG_CharismaCaster_CantripBooster_Passive / Boosts#0` |
| `IsClericCantrip()` | `满足 IsClericCantrip 判定` | `honour / PotentSpellcasting / Boosts#0` |
| `IsConcentrating(context.Source) and IsMeleeWeaponAttack()` | `来源正在专注 且 是近战武器攻击` | `standard / MAG_Thorn_Blade_Passive / Boosts#0` |
| `IsConcentrating(context.Source)` | `来源正在专注` | `honour / MAG_Gish_PsychicDamageBonusWhileConcentrating_Ring_Passive / Boosts#0` |
| `IsCritical()` | `重击命中` | `honour / MAG_Critical_Force_Critical_Passive / StatsFunctors#0` |
| `IsDamageTypeFire() and not Self()` | `火焰伤害量 > 0 且 非（来源有效且与目标相同）` | `honour / MAG_FIRE_HEAT_CONVERGENCE / Boosts#0` |
| `IsMeleeAttack() and HasStatus('SG_Restrained', context.Target)` | `是近战攻击 且 目标具有状态 SG_Restrained` | `honour / MAG_Drowelf_PoisonAgainstEnsnared_Passive / Boosts#0` |
| `IsMeleeAttack()` | `是近战攻击` | `honour / AURA_OF_HATE / Boosts#0` |
| `IsMeleeUnarmedAttack() and not HasStatus('INT_ORPHEUSGUARDS_FAKECOMBAT')` | `是近战徒手攻击 且 非（具有状态 INT_ORPHEUSGUARDS_FAKECOMBAT）` | `honour / MAG_Monk_Magic_Boots_Passive / Boosts#0` |
| `IsMeleeUnarmedAttack()` | `是近战徒手攻击` | `honour / Manifestation_of_Body / Boosts#0` |
| `IsMeleeWeaponAttack() and (Tagged('UNDEAD') or Tagged('FIEND'))` | `是近战武器攻击 且 （具有标签 不死生物 或 具有标签 邪魔）` | `honour / MAG_Tyr_OfJustice_WarHammer_Passive / Boosts#0` |
| `IsMeleeWeaponAttack()` | `是近战武器攻击` | `honour / Lifedrinker / Boosts#0` |
| `IsRangedAttack()` | `是远程攻击` | `honour / Interrupt_CombatInspiration_Damage / Properties#1` |
| `IsRangedUnarmedAttack()` | `是远程徒手攻击` | `honour / TavernBrawler / Boosts#3` |
| `IsRangedWeaponAttack()` | `是远程武器攻击` | `honour / MAG_OfArchery_Gloves_Passive / Boosts#2` |
| `IsSpell() and IsDamageTypeAcid()` | `是法术 且 强酸伤害量 > 0` | `honour / ELEMENTALAFFINITY_ACID_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsDamageTypeCold()` | `是法术 且 寒冷伤害量 > 0` | `honour / ELEMENTALAFFINITY_COLD_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsDamageTypeFire()` | `是法术 且 火焰伤害量 > 0` | `honour / ELEMENTALAFFINITY_FIRE_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsDamageTypeLightning()` | `是法术 且 闪电伤害量 > 0` | `honour / ELEMENTALAFFINITY_LIGHTNING_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsDamageTypePoison()` | `是法术 且 毒素伤害量 > 0` | `honour / ELEMENTALAFFINITY_POISON_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsSpellSchool(SpellSchool.Evocation)` | `是法术 且 法术学派为塑能` | `honour / EmpoweredEvocation / Boosts#0` |
| `IsWeaponAttack() and IsCritical()` | `是武器攻击 且 重击命中` | `honour / MAG_Vicious_Weapon_Passive / Boosts#0` |
| `IsWeaponAttack()` | `是武器攻击` | `honour / ABSORB_ELEMENTS_ACID_DAMAGE / Boosts#0` |
| `ReverberationBlastRequirement(context.Target) and not HasStatus('MAG_THUNDER_REVERBERATION_ONCE_TECHNICAL')` | `目标的 MAG_THUNDER_REVERBERATION 持续值 ≥ 5 且 非（具有状态 MAG_THUNDER_REVERBERATION_ONCE_TECHNICAL）` | `honour / MAG_Thunder_Reverberation / StatsFunctors#0` |
| `Sharpshooter(context.Source)` | `来源当前主手武器有 Ammunition 属性，且为远程武器攻击，且来源熟练使用攻击武器` | `honour / Sharpshooter_AllIn / Boosts#2` |
| `SizeEqualOrGreater(Size.Large)` | `目标体型为大型及以上（不含 None）` | `honour / Target_MAG_WeaponAction_GiantSubjugation / SpellSuccess#1` |
| `SpellAttackCheck()` | `SpellRoll 含 Attack 且有 Spell 标记` | `honour / MAG_Arcanist_Gloves_Passive / Boosts#2` |
| `SpellDamageTypeIs(DamageType.Acid)` | `法术伤害类型为强酸` | `honour / MAG_LEGENDARY_CHROMATIC_ATTUNEMENT_ACID / Boosts#1` |
| `SpellDamageTypeIs(DamageType.Cold)` | `法术伤害类型为寒冷` | `honour / MAG_LEGENDARY_CHROMATIC_ATTUNEMENT_COLD / Boosts#1` |
| `SpellDamageTypeIs(DamageType.Fire)` | `法术伤害类型为火焰` | `honour / MAG_LEGENDARY_CHROMATIC_ATTUNEMENT_FIRE / Boosts#1` |
| `SpellDamageTypeIs(DamageType.Lightning)` | `法术伤害类型为闪电` | `honour / MAG_LEGENDARY_CHROMATIC_ATTUNEMENT_LIGHTNING / Boosts#1` |
| `SpellDamageTypeIs(DamageType.Poison)` | `法术伤害类型为毒素` | `honour / MAG_LEGENDARY_CHROMATIC_ATTUNEMENT_POISON / Boosts#1` |
| `SpellDamageTypeIs(DamageType.Thunder)` | `法术伤害类型为雷鸣` | `honour / MAG_LEGENDARY_CHROMATIC_ATTUNEMENT_THUNDER / Boosts#1` |
| `SpellId('Projectile_ArcaneShot_BeguilingArrow') and not TotalDamageDoneGreaterThan(0)` | `技能 ID 为 Projectile_ArcaneShot_BeguilingArrow 且 非（已造成总伤害 > 0）` | `honour / ArcaneShot / Boosts#0` |
| `SpellId('Projectile_ArcaneShot_EnfeeblingArrow') and not TotalDamageDoneGreaterThan(0)` | `技能 ID 为 Projectile_ArcaneShot_EnfeeblingArrow 且 非（已造成总伤害 > 0）` | `honour / ArcaneShot / Boosts#2` |
| `SpellId('Projectile_ArcaneShot_GraspingArrow') and not TotalDamageDoneGreaterThan(0)` | `技能 ID 为 Projectile_ArcaneShot_GraspingArrow 且 非（已造成总伤害 > 0）` | `honour / ArcaneShot / Boosts#3` |
| `SpellId('Projectile_ArcaneShot_SeekingArrow') and not TotalDamageDoneGreaterThan(0)` | `技能 ID 为 Projectile_ArcaneShot_SeekingArrow 且 非（已造成总伤害 > 0）` | `honour / ArcaneShot / Boosts#4` |
| `SpellId('Projectile_ArcaneShot_ShadowArrow') and not TotalDamageDoneGreaterThan(0)` | `技能 ID 为 Projectile_ArcaneShot_ShadowArrow 且 非（已造成总伤害 > 0）` | `honour / ArcaneShot / Boosts#1` |
| `SpellId('Projectile_EldritchBlast') and IsCharismaModifierPositive()` | `技能 ID 为 Projectile_EldritchBlast 且 来源的魅力调整值 > 0` | `honour / AgonizingBlast / Boosts#0` |
| `Summon() or Tagged('UNDEAD') or HasStatus('SG_Polymorph') or Tagged('CONSTRUCT') or Tagged('CREATURE_SPORE_SERVANT') or IsImmuneToStatus('KNOCKED_OUT')` | `召唤物判定（Summon） 或 具有标签 不死生物 或 具有状态 SG_Polymorph 或 具有标签 构装生物 或 具有标签 CREATURE_SPORE_SERVANT 或 免疫状态 KNOCKED_OUT` | `honour / Target_HinderingSmash / SpellSuccess#2` |
| `Tagged('DWARF', context.Source) and HasStatus('MAG_DWARVEN_THROWER_TECHNICAL', context.HitDescription.ThrownObject) and SizeEqualOrGreater(Size.Large)` | `来源具有标签 矮人 且 投掷物具有状态 MAG_DWARVEN_THROWER_TECHNICAL 且 目标体型为大型及以上（不含 None）` | `honour / Throw_Throw / SpellSuccess#8` |
| `Tagged('DWARF', context.Source) and HasStatus('MAG_DWARVEN_THROWER_TECHNICAL', context.HitDescription.ThrownObject) and not SizeEqualOrGreater(Size.Large)` | `来源具有标签 矮人 且 投掷物具有状态 MAG_DWARVEN_THROWER_TECHNICAL 且 非（目标体型为大型及以上（不含 None））` | `honour / Throw_Throw / SpellSuccess#7` |
| `Tagged('FIEND') or Tagged('UNDEAD')` | `具有标签 邪魔 或 具有标签 不死生物` | `honour / Target_MAG_WeaponAction_UndyingSubjugation / SpellSuccess#1` |
| `Tagged('FIEND')` | `具有标签 邪魔` | `honour / Target_Smite_Divine / SpellSuccess#3` |
| `Tagged('MONSTROSITY', context.Target)` | `目标具有标签 怪兽` | `honour / MAG_MonsterSlayer_Passive / Boosts#0` |
| `Tagged('UNDEAD')` | `具有标签 不死生物` | `honour / Target_Smite_Divine / SpellSuccess#4` |
| `TargetSizeEqualOrSmaller(Size.Small) or Tagged('PLANT',context.Target) or Tagged('MYCONID',context.Target)` | `目标体型为小型及以下（不含 None） 或 目标具有标签 植物 或 目标具有标签 蕈人` | `honour / UND_DuergarRaft_PestKillerAxe / DefaultBoosts#1` |
| `UndeadOrFiend(context.Target)` | `目标是（不死生物 或 邪魔）` | `honour / Interrupt_Smite_Divine / Properties#1` |
| `not HasObscuredState(ObscuredState.Clear)` | `非（遮蔽状态为 Clear）` | `honour / MAG_SHA_SharBlessing_Spear_Passive / Boosts#0` |
| `not HasStatus('SHIELD_MASTER') or not HasActionResource('ReactionActionPoint', 1, 0, false)` | `非（具有状态 SHIELD_MASTER） 或 非（目标能支付 1 点反应资源（等级 0，按点数计，计入资源消耗修正））` | `honour / Projectile_HailOfThorns / SpellSuccess#1` |
| `not SavingThrow(Ability.Dexterity, 13, false, false, context.Source)` | `非（来源的敏捷豁免成功（DC = 13，本次调用未指定优势或劣势））` | `honour / MAG_Lesser_Infernal_Plate_Armor_FireDamage_Passive / StatsFunctors#0` |
| `not SavingThrow(Ability.Dexterity, SourceSpellDC())` | `非（敏捷豁免成功（DC = 来源法术 DC））` | `honour / Projectile_IceKnife / SpellSuccess#1` |
| `not SavingThrow(Ability.Dexterity,12)` | `非（敏捷豁免成功（DC = 12））` | `honour / Projectile_ArrowOfAcid / SpellProperties#0` |
| `not Summon() and not Tagged('UNDEAD') and not HasStatus('SG_Polymorph') and not Tagged('CONSTRUCT') and not Tagged('CREATURE_SPORE_SERVANT') and not IsImmuneToStatus('KNOCKED_OUT') ` | `非（召唤物判定（Summon）） 且 非（具有标签 不死生物） 且 非（具有状态 SG_Polymorph） 且 非（具有标签 构装生物） 且 非（具有标签 CREATURE_SPORE_SERVANT） 且 非（免疫状态 KNOCKED_OUT）` | `honour / Target_HinderingSmash / SpellSuccess#1` |
| `not Summon() and not Tagged('UNDEAD') and not HasStatus('SG_Polymorph') and not Tagged('CONSTRUCT') and not Tagged('CREATURE_SPORE_SERVANT') and not IsImmuneToStatus('KNOCKED_OUT')` | `非（召唤物判定（Summon）） 且 非（具有标签 不死生物） 且 非（具有状态 SG_Polymorph） 且 非（具有标签 构装生物） 且 非（具有标签 CREATURE_SPORE_SERVANT） 且 非（免疫状态 KNOCKED_OUT）` | `honour / Target_OpeningAttack / SpellSuccess#1` |
| `not Tagged('FIEND') and not Tagged('UNDEAD')` | `非（具有标签 邪魔） 且 非（具有标签 不死生物）` | `honour / Target_Smite_Divine / SpellSuccess#2` |
| `not Tagged('TORCH')` | `非（具有标签 火把）` | `honour / BURNING / TickFunctors#0` |
| `not UndeadOrFiend(context.Target)` | `非（目标是（不死生物 或 邪魔））` | `honour / Interrupt_Smite_Divine / Properties#0` |
