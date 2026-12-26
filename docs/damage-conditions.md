# 伤害条件清单

在项目目录运行 npm run build 后执行 node evidence-roll/audit-conditions.mjs 重建。

按规则、Stats ID、有效字段和分号位置去重。遍历全部 Stats（含隐藏、未上图及继承），每条可执行伤害分句至多归入一个分区。状态与待核实分句也参与条件检查。先统计分句内的 IF，再单列同一定义的条件与掷骰字段。后者有各自的生效阶段，不追加到伤害链接。次数包含嵌套调用。

- honour 共 2284 个定义、4876 条伤害分句，其中 1255 条带 IF，249 条含未译部分，6 条整句保留。已关联 432 条。待核实 12 条。
- standard 共 2229 个定义、4783 条伤害分句，其中 1222 条带 IF，241 条含未译部分，6 条整句保留。已关联 432 条。待核实 12 条。

## 待核实的伤害分句

未计入任何伤害段。保留有效定义与继承字段的原始位置。

| 规则 | Stats ID | 分句 | 原因 | 原始位置 | 代码 |
|---|---|---|---|---|---|
| `honour` | `Projectile_TWN_RegretfulHunter_SoulRelease` | `SpellProperties#0` | `零值调用，未确认是否产生伤害事件` | `Gustav.pak › Public/GustavDev/Stats/Generated/Data/Spell_Projectile.txt › Projectile_TWN_RegretfulHunter_SoulRelease L123` | `DealDamage(0)` |
| `honour` | `Projectile_TWN_RegretfulHunter_SoulRelease` | `SpellSuccess#0` | `零值调用，未确认是否产生伤害事件` | `Gustav.pak › Public/GustavDev/Stats/Generated/Data/Spell_Projectile.txt › Projectile_TWN_RegretfulHunter_SoulRelease L126` | `DealDamage(0)` |
| `honour` | `Projectile_Torchstalk_Explosion_Small` | `SpellFail#0` | `零值调用，未确认是否产生伤害事件` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Projectile.txt › Projectile_Torchstalk_Explosion_Small L4760` | `DealDamage(0)` |
| `honour` | `Target_Bite_Wolf_Dire` | `SpellSuccess#1` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_Bite_Wolf_Dire L8654` | `IF(HasPassive('PrimalStrike',context.Source))::DealDamage(2d6+LevelMapValue(WildShapeDamageMedium)+UnarmedMeleeAbilityModifier,Piercing,Magical)` |
| `honour` | `Target_DirtyTrick_Vicious` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `honour` | `Target_EPI_DivineViciousMockery` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `honour` | `Target_HAG_ViciousMockery` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `honour` | `Target_LOW_ViciousMockery_Trap` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `honour` | `Target_Multiattack_Elemental_Earth` | `SpellSuccess#2` | `调用分隔符或参数异常` | `Shared.pak › Public/SharedDev/Stats/Generated/Data/Spell_Target.txt › Target_Multiattack_Elemental_Earth L9555` | `Cast2[IF(not HasStatus('PRONE',context.Target)):DealDamage(2d4+UnarmedMeleeAbilityModifier),Bludgeoning)` |
| `honour` | `Target_Multiattack_Elemental_Earth` | `SpellSuccess#3` | `调用分隔符或参数异常` | `Shared.pak › Public/SharedDev/Stats/Generated/Data/Spell_Target.txt › Target_Multiattack_Elemental_Earth L9555` | `IF(HasStatus('PRONE',context.Target)):DealDamage(4d4+UnarmedMeleeAbilityModifier),Bludgeoning)]` |
| `honour` | `Target_PLA_ZhentDungeon_Punch` | `SpellProperties#0` | `零值调用，未确认是否产生伤害事件` | `Gustav.pak › Public/Gustav/Stats/Generated/Data/Spell_Target.txt › Target_PLA_ZhentDungeon_Punch L774` | `DealDamage(0, Bludgeoning, Nonmagical, Nonlethal)` |
| `honour` | `Target_ViciousMockery` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `standard` | `Projectile_TWN_RegretfulHunter_SoulRelease` | `SpellProperties#0` | `零值调用，未确认是否产生伤害事件` | `Gustav.pak › Public/GustavDev/Stats/Generated/Data/Spell_Projectile.txt › Projectile_TWN_RegretfulHunter_SoulRelease L123` | `DealDamage(0)` |
| `standard` | `Projectile_TWN_RegretfulHunter_SoulRelease` | `SpellSuccess#0` | `零值调用，未确认是否产生伤害事件` | `Gustav.pak › Public/GustavDev/Stats/Generated/Data/Spell_Projectile.txt › Projectile_TWN_RegretfulHunter_SoulRelease L126` | `DealDamage(0)` |
| `standard` | `Projectile_Torchstalk_Explosion_Small` | `SpellFail#0` | `零值调用，未确认是否产生伤害事件` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Projectile.txt › Projectile_Torchstalk_Explosion_Small L4760` | `DealDamage(0)` |
| `standard` | `Target_Bite_Wolf_Dire` | `SpellSuccess#1` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_Bite_Wolf_Dire L8654` | `IF(HasPassive('PrimalStrike',context.Source))::DealDamage(2d6+LevelMapValue(WildShapeDamageMedium)+UnarmedMeleeAbilityModifier,Piercing,Magical)` |
| `standard` | `Target_DirtyTrick_Vicious` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `standard` | `Target_EPI_DivineViciousMockery` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `standard` | `Target_HAG_ViciousMockery` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `standard` | `Target_LOW_ViciousMockery_Trap` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |
| `standard` | `Target_Multiattack_Elemental_Earth` | `SpellSuccess#2` | `调用分隔符或参数异常` | `Shared.pak › Public/SharedDev/Stats/Generated/Data/Spell_Target.txt › Target_Multiattack_Elemental_Earth L9555` | `Cast2[IF(not HasStatus('PRONE',context.Target)):DealDamage(2d4+UnarmedMeleeAbilityModifier),Bludgeoning)` |
| `standard` | `Target_Multiattack_Elemental_Earth` | `SpellSuccess#3` | `调用分隔符或参数异常` | `Shared.pak › Public/SharedDev/Stats/Generated/Data/Spell_Target.txt › Target_Multiattack_Elemental_Earth L9555` | `IF(HasStatus('PRONE',context.Target)):DealDamage(4d4+UnarmedMeleeAbilityModifier),Bludgeoning)]` |
| `standard` | `Target_PLA_ZhentDungeon_Punch` | `SpellProperties#0` | `零值调用，未确认是否产生伤害事件` | `Gustav.pak › Public/Gustav/Stats/Generated/Data/Spell_Target.txt › Target_PLA_ZhentDungeon_Punch L774` | `DealDamage(0, Bludgeoning, Nonmagical, Nonlethal)` |
| `standard` | `Target_ViciousMockery` | `SpellFail#0` | `调用分隔符或参数异常` | `Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_ViciousMockery L6172` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` |

## 分区匹配式（18）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `CharacterUnarmedDamage()` | 45 | 45 |
| `CharacterWeaponDamage()` | 103 | 102 |
| `DamageBonus()` | 100 | 88 |
| `DamageTakenBonus()` | 3 | 0 |
| `DealDamage(ExcludeDamageBonus)` | 496 | 369 |
| `DealDamage(ExcludeDamageBonus, DisableOnDamage)` | 44 | 0 |
| `DealDamage(ImprovisedWeapon)` | 12 | 12 |
| `DealDamage(MainWeapon)` | 805 | 801 |
| `DealDamage(OffhandWeapon)` | 387 | 385 |
| `DealDamage(SWAP)` | 25 | 25 |
| `DealDamage(ThrownWeapon)` | 36 | 36 |
| `DealDamage(UnarmedDamage)` | 50 | 50 |
| `DealDamage(n)` | 2260 | 2371 |
| `EntityThrowDamage()` | 19 | 19 |
| `OnDamage` | 26 | 42 |
| `WeaponDamage()` | 107 | 96 |
| `status` | 346 | 330 |
| `待核实` | 12 | 12 |

## 分句所在字段（15）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `Boosts` | 149 | 142 |
| `DefaultBoosts` | 13 | 2 |
| `OnApplyFail` | 16 | 16 |
| `OnApplyFunctors` | 10 | 11 |
| `OnApplySuccess` | 17 | 17 |
| `OnRemoveFunctors` | 6 | 0 |
| `OnTickFail` | 16 | 16 |
| `OnTickSuccess` | 17 | 17 |
| `Properties` | 48 | 48 |
| `SpellFail` | 86 | 83 |
| `SpellProperties` | 308 | 300 |
| `SpellSuccess` | 525 | 522 |
| `StatsFunctors` | 27 | 31 |
| `TickFunctors` | 16 | 16 |
| `WeaponFunctors` | 1 | 1 |

## 分句内函数（89 个函数，99 种签名）

| 函数 / 参数个数 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `Ally/0` | 1 | 1 |
| `Attack/1` | 24 | 24 |
| `CalculateSpellDC/2` | 1 | 1 |
| `Character/0` | 6 | 6 |
| `CharacterLevelGreaterThan/1` | 1 | 1 |
| `Combat/0` | 2 | 2 |
| `Combat/1` | 1 | 1 |
| `ConditionResult/1` | 6 | 6 |
| `Dead/0` | 5 | 5 |
| `Enemy/0` | 13 | 8 |
| `FightingStyle_Dueling/1` | 1 | 1 |
| `GetAttackWeapon/0` | 3 | 3 |
| `GetItemInEquipmentSlot/2` | 1 | 0 |
| `GetSummoner/1` | 2 | 2 |
| `GreatWeaponMaster/1` | 1 | 1 |
| `HadTurnInCombat/0` | 1 | 1 |
| `HasActionResource/4` | 21 | 21 |
| `HasActionResource/6` | 12 | 12 |
| `HasAdvantage/0` | 10 | 8 |
| `HasAllyWithinRange/2` | 8 | 8 |
| `HasAnyStatus/4` | 2 | 2 |
| `HasDamageDoneForType/1` | 7 | 7 |
| `HasDamageEffectFlag/1` | 7 | 7 |
| `HasDisadvantage/0` | 10 | 8 |
| `HasEnemyWithinRange/6` | 1 | 1 |
| `HasEvasion/0` | 22 | 22 |
| `HasHPPercentageEqualOrLessThan/2` | 5 | 6 |
| `HasHPPercentageLessThan/2` | 2 | 2 |
| `HasHPPercentageWithoutTemporaryHPEqualOrLessThan/2` | 3 | 1 |
| `HasHPPercentageWithoutTemporaryHPEqualOrMoreThan/2` | 1 | 1 |
| `HasHPPercentageWithoutTemporaryHPLessThan/2` | 1 | 1 |
| `HasHexStatus/0` | 1 | 1 |
| `HasMaxHPWithoutTemporaryHP/1` | 2 | 0 |
| `HasObscuredState/1` | 5 | 5 |
| `HasObscuredState/2` | 1 | 1 |
| `HasPassive/1` | 2 | 2 |
| `HasPassive/2` | 78 | 78 |
| `HasSpellFlag/1` | 1 | 0 |
| `HasStatus/1` | 187 | 186 |
| `HasStatus/2` | 432 | 427 |
| `HasStatus/3` | 19 | 19 |
| `HasWeaponProperty/2` | 50 | 50 |
| `IntelligenceGreaterThan/1` | 2 | 2 |
| `IsAttack/0` | 3 | 3 |
| `IsAttackType/1` | 31 | 31 |
| `IsCantrip/0` | 3 | 2 |
| `IsCharismaModifierPositive/0` | 5 | 1 |
| `IsClericCantrip/0` | 1 | 1 |
| `IsConcentrating/1` | 2 | 2 |
| `IsCritical/0` | 2 | 2 |
| `IsCriticalMiss/0` | 0 | 1 |
| `IsDamageTypeAcid/0` | 1 | 1 |
| `IsDamageTypeCold/0` | 1 | 1 |
| `IsDamageTypeFire/0` | 2 | 2 |
| `IsDamageTypeLightning/0` | 1 | 1 |
| `IsDamageTypePoison/0` | 2 | 2 |
| `IsDischargingLightning/1` | 1 | 1 |
| `IsHeavyThrownObject/2` | 29 | 29 |
| `IsImmuneToStatus/1` | 6 | 6 |
| `IsInSunlight/0` | 0 | 1 |
| `IsInSunlight/1` | 2 | 1 |
| `IsLastConditionRollSuccess/1` | 1 | 1 |
| `IsLightThrownObject/2` | 29 | 29 |
| `IsMediumThrownObject/2` | 28 | 28 |
| `IsMeleeAttack/0` | 14 | 14 |
| `IsMeleeUnarmedAttack/0` | 6 | 6 |
| `IsMeleeWeaponAttack/0` | 9 | 8 |
| `IsMiss/0` | 0 | 1 |
| `IsProficientWithEquippedWeapon/0` | 1 | 0 |
| `IsRangedAttack/0` | 7 | 7 |
| `IsRangedUnarmedAttack/0` | 1 | 0 |
| `IsRangedWeaponAttack/0` | 2 | 2 |
| `IsSavingThrow/0` | 1 | 1 |
| `IsSpell/0` | 14 | 14 |
| `IsSpellSchool/1` | 1 | 1 |
| `IsUnarmedAttack/0` | 3 | 3 |
| `IsWeaponAttack/0` | 16 | 16 |
| `Item/0` | 21 | 21 |
| `Item/1` | 8 | 8 |
| `ManeuverSaveDC/0` | 1 | 1 |
| `RemoveCause/1` | 6 | 0 |
| `ReverberationBlastRequirement/1` | 1 | 1 |
| `SavingThrow/2` | 46 | 46 |
| `SavingThrow/5` | 1 | 1 |
| `Self/0` | 5 | 5 |
| `Sharpshooter/1` | 1 | 1 |
| `SizeEqualOrGreater/1` | 31 | 31 |
| `SourceSpellDC/0` | 30 | 30 |
| `SpellAttackCheck/0` | 1 | 1 |
| `SpellDamageTypeIs/1` | 11 | 11 |
| `SpellId/1` | 12 | 8 |
| `StatusDurationLessThan/3` | 28 | 28 |
| `Summon/0` | 6 | 6 |
| `Tagged/1` | 166 | 159 |
| `Tagged/2` | 60 | 58 |
| `TargetSizeEqualOrSmaller/1` | 1 | 0 |
| `TotalDamageDoneGreaterThan/1` | 5 | 5 |
| `UndeadOrFiend/1` | 36 | 36 |
| `context.HasContextFlag/1` | 2 | 2 |

## 独立条件及掷骰字段（18）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `AoEConditions` | 21 | 20 |
| `BoostConditions` | 18 | 18 |
| `Conditions` | 115 | 129 |
| `CycleConditions` | 1314 | 1294 |
| `EnableCondition` | 43 | 43 |
| `ExtraProjectileTargetConditions` | 98 | 97 |
| `ForkingConditions` | 2 | 2 |
| `OnApplyConditions` | 3 | 3 |
| `OnApplyRoll` | 30 | 29 |
| `OnTickRoll` | 40 | 38 |
| `OriginSpellRoll` | 1 | 1 |
| `OriginTargetConditions` | 1 | 1 |
| `RemoveConditions` | 72 | 66 |
| `RequirementConditions` | 176 | 176 |
| `SpellRoll` | 1550 | 1523 |
| `TargetConditions` | 1570 | 1534 |
| `ThrowableSpellRoll` | 34 | 34 |
| `ThrowableTargetConditions` | 33 | 33 |

## 独立字段内函数（145 个函数，172 种签名）

| 函数 / 参数个数 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `AdvantageOnFrightened/0` | 14 | 13 |
| `AdvantageOnOrinFear/0` | 4 | 4 |
| `AdvantageOnPlantImpedeAttacks/0` | 1 | 1 |
| `AdvantageOnPoisoned/0` | 10 | 10 |
| `AdvantageOnRestrained/0` | 12 | 12 |
| `Ally/0` | 209 | 207 |
| `AnyEntityIsItem/0` | 46 | 46 |
| `Attack/1` | 1196 | 1187 |
| `Attack/2` | 6 | 6 |
| `AttackedWithPassiveSourceWeapon/0` | 6 | 17 |
| `CalculateSpellDC/2` | 60 | 58 |
| `CanBarbarianGiantShoveWeight/0` | 1 | 1 |
| `CanImprovisedWeaponWeight/0` | 2 | 2 |
| `CanMove/3` | 15 | 15 |
| `CanShoveWeight/0` | 6 | 6 |
| `CanStand/1` | 3 | 3 |
| `CanThrowWeight/0` | 13 | 13 |
| `CanUseWeaponActions/0` | 70 | 70 |
| `Character/0` | 1134 | 1111 |
| `ChargedLightningAuraRequirement/0` | 1 | 1 |
| `Combat/0` | 4 | 4 |
| `Combat/1` | 1 | 1 |
| `Dead/0` | 2467 | 2425 |
| `Dead/1` | 3 | 3 |
| `DisadvantageOnFrightened/0` | 14 | 13 |
| `DisadvantageOnRestrained/0` | 12 | 12 |
| `DistanceToTargetGreaterOrEqual/1` | 1 | 1 |
| `DistanceToTargetGreaterThan/1` | 4 | 4 |
| `DistanceToTargetLessThan/1` | 1 | 1 |
| `Enemy/0` | 1535 | 1509 |
| `Enemy/2` | 1 | 1 |
| `FreshCorpse/0` | 2 | 2 |
| `GetActiveWeapon/0` | 1 | 1 |
| `GetActiveWeapon/1` | 1 | 1 |
| `GetActiveWeapon/2` | 3 | 3 |
| `GetOwner/1` | 7 | 7 |
| `GetSummoner/1` | 60 | 58 |
| `Grounded/0` | 42 | 42 |
| `HasActionResource/5` | 1 | 1 |
| `HasActionResource/6` | 29 | 29 |
| `HasAdvantage/0` | 0 | 2 |
| `HasAdvantage/1` | 10 | 10 |
| `HasAllyWithinRange/2` | 13 | 13 |
| `HasAllyWithinRange/6` | 4 | 4 |
| `HasAnyStatus/1` | 45 | 45 |
| `HasAttribute/1` | 24 | 24 |
| `HasBladesongClimaxBlocked/0` | 1 | 1 |
| `HasDamageEffectFlag/1` | 56 | 58 |
| `HasDippableWeapon/0` | 3 | 3 |
| `HasDisadvantage/0` | 0 | 2 |
| `HasDisadvantage/1` | 8 | 8 |
| `HasEnemyWithinRange/6` | 4 | 4 |
| `HasHPLessThan/1` | 1 | 1 |
| `HasHPMoreThan/1` | 1 | 1 |
| `HasHPPercentageEqualOrLessThan/1` | 1 | 1 |
| `HasHPPercentageEqualOrLessThan/2` | 5 | 5 |
| `HasHPPercentageLessThan/1` | 1 | 1 |
| `HasHPPercentageWithoutTemporaryHPEqualOrLessThan/2` | 2 | 4 |
| `HasHPPercentageWithoutTemporaryHPLessThan/2` | 4 | 4 |
| `HasHeatMetalActive/0` | 2 | 2 |
| `HasHeatMetalActiveAnyLevel/0` | 2 | 2 |
| `HasHeatMetalActiveHigherLevels/0` | 2 | 2 |
| `HasHeavyArmor/1` | 12 | 12 |
| `HasHexStatus/0` | 1 | 1 |
| `HasMaxHP/0` | 1 | 3 |
| `HasMetalArmor/0` | 9 | 9 |
| `HasMetalWeaponInAnyHand/0` | 6 | 6 |
| `HasObscuredState/1` | 7 | 7 |
| `HasPassive/1` | 1 | 1 |
| `HasPassive/2` | 119 | 119 |
| `HasSavingThrowWithAbility/1` | 3 | 3 |
| `HasSpellFlag/1` | 1 | 2 |
| `HasStatus/1` | 289 | 290 |
| `HasStatus/2` | 49 | 49 |
| `HasStatus/3` | 5 | 5 |
| `HasStringInSpellRoll/1` | 3 | 3 |
| `HasTemporaryHP/0` | 3 | 3 |
| `HasWeaponInMainHand/0` | 5 | 5 |
| `HasWeaponProperty/2` | 1 | 1 |
| `HeatMetalInitialCheck/2` | 6 | 6 |
| `HeatMetalReapplyCheck/2` | 6 | 6 |
| `InMeleeRange/0` | 4 | 4 |
| `InSurface/1` | 1 | 1 |
| `IsAbleToReact/1` | 17 | 17 |
| `IsAttack/0` | 4 | 6 |
| `IsAttackType/1` | 1 | 1 |
| `IsCantrip/0` | 1 | 2 |
| `IsConcentrating/0` | 3 | 3 |
| `IsCritical/0` | 50 | 50 |
| `IsCriticalMiss/0` | 7 | 8 |
| `IsCrowdControlled/1` | 1 | 1 |
| `IsDamageTypeAcid/0` | 7 | 1 |
| `IsDamageTypeCold/0` | 1 | 1 |
| `IsDamageTypeFire/0` | 8 | 2 |
| `IsDippableSurface/0` | 1 | 1 |
| `IsDivineSmite/0` | 15 | 15 |
| `IsDivineStrike/0` | 18 | 18 |
| `IsDowned/0` | 1 | 1 |
| `IsEquipmentSlot/1` | 62 | 62 |
| `IsEquipped/0` | 21 | 21 |
| `IsFallDamage/0` | 1 | 1 |
| `IsHit/0` | 23 | 23 |
| `IsImmuneToStatus/1` | 1 | 1 |
| `IsImmuneToStatus/2` | 1 | 1 |
| `IsImprovisedWeapon/0` | 2 | 2 |
| `IsInSunlight/0` | 1 | 1 |
| `IsInSunlight/1` | 1 | 1 |
| `IsInorganic/0` | 13 | 13 |
| `IsItemDisabled/0` | 24 | 24 |
| `IsKillingBlow/0` | 47 | 47 |
| `IsLastConditionRollSuccess/1` | 3 | 3 |
| `IsMainHandWeaponAttack/0` | 4 | 4 |
| `IsMeleeAttack/0` | 42 | 43 |
| `IsMeleeWeaponAttack/0` | 2 | 3 |
| `IsMetalCharacter/0` | 9 | 9 |
| `IsMetalItem/0` | 6 | 6 |
| `IsMiss/0` | 20 | 24 |
| `IsMovable/0` | 28 | 28 |
| `IsOffHandAttack/0` | 4 | 4 |
| `IsOffHandSlotEmpty/0` | 1 | 1 |
| `IsOnFire/0` | 1 | 1 |
| `IsProficientWithEquippedWeapon/0` | 65 | 66 |
| `IsProficientWithEquippedWeapon/3` | 6 | 6 |
| `IsRangedAttack/0` | 4 | 4 |
| `IsRangedUnarmedAttack/0` | 0 | 1 |
| `IsRangedWeaponAttack/0` | 4 | 4 |
| `IsRedirectedDamage/0` | 8 | 8 |
| `IsSavingThrow/0` | 2 | 2 |
| `IsSneakingOrInvisible/0` | 2 | 2 |
| `IsSpell/0` | 5 | 5 |
| `IsThrowAttackRoll/0` | 4 | 4 |
| `IsUnarmedAttack/0` | 7 | 7 |
| `IsWeaponAttack/0` | 61 | 61 |
| `Item/0` | 188 | 187 |
| `Item/1` | 2 | 2 |
| `ManeuverSaveDC/0` | 5 | 5 |
| `MentalFatigueDischargeRequirement/0` | 1 | 1 |
| `MobileShootingCasterCondition/0` | 1 | 1 |
| `Player/0` | 2 | 2 |
| `Player/1` | 20 | 20 |
| `SavingThrow/2` | 572 | 550 |
| `SavingThrow/3` | 19 | 19 |
| `SavingThrow/4` | 45 | 44 |
| `Self/0` | 1206 | 1175 |
| `Self/2` | 47 | 47 |
| `ShoveCheck/0` | 1 | 1 |
| `SizeEqualOrGreater/1` | 1 | 1 |
| `SourceSpellDC/0` | 344 | 330 |
| `SourceSpellDC/1` | 5 | 5 |
| `SourceSpellDC/2` | 6 | 6 |
| `SourceSpellDC/3` | 2 | 2 |
| `SpellAutoResolveOnAlly/3` | 1 | 1 |
| `SpellAutoResolveOnSelf/3` | 1 | 1 |
| `SpellId/1` | 26 | 24 |
| `SpellTypeIs/1` | 10 | 10 |
| `StatusDurationEqualOrMoreThan/3` | 4 | 4 |
| `StatusHasStatusGroup/2` | 2 | 2 |
| `StatusId/1` | 2 | 2 |
| `Summon/0` | 3 | 3 |
| `Surface/1` | 6 | 6 |
| `Tagged/1` | 301 | 302 |
| `Tagged/2` | 15 | 17 |
| `TargetSizeEqualOrSmaller/1` | 3 | 4 |
| `TelekinesisCheck/0` | 18 | 18 |
| `ThrowableCheck/0` | 25 | 25 |
| `TotalAttackDamageDoneGreaterThan/1` | 4 | 4 |
| `Unarmed/0` | 1 | 1 |
| `Unarmed/1` | 2 | 2 |
| `WallOfFireCheck/2` | 8 | 8 |
| `WieldingFinesseWeaponInSpecificHand/2` | 21 | 21 |
| `WieldingWeapon/4` | 8 | 8 |
| `YDistanceToTargetGreaterOrEqual/1` | 2 | 2 |

## 独立字段内字段、枚举和常量（37）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `Ability.Charisma` | 2 | 2 |
| `Ability.Constitution` | 175 | 172 |
| `Ability.Dexterity` | 367 | 351 |
| `Ability.Intelligence` | 23 | 22 |
| `Ability.Strength` | 54 | 54 |
| `Ability.Wisdom` | 69 | 66 |
| `AttackType.MeleeOffHandWeaponAttack` | 72 | 71 |
| `AttackType.MeleeSpellAttack` | 53 | 52 |
| `AttackType.MeleeUnarmedAttack` | 331 | 331 |
| `AttackType.MeleeWeaponAttack` | 319 | 317 |
| `AttackType.RangedOffHandWeaponAttack` | 81 | 80 |
| `AttackType.RangedSpellAttack` | 167 | 164 |
| `AttackType.RangedUnarmedAttack` | 51 | 51 |
| `AttackType.RangedWeaponAttack` | 147 | 146 |
| `ConditionRollType.ConditionSavingThrow` | 3 | 3 |
| `DamageFlags.AttackAdvantage` | 2 | 2 |
| `DamageFlags.AttackDisadvantage` | 4 | 4 |
| `DamageFlags.Critical` | 1 | 2 |
| `DamageFlags.Hit` | 49 | 50 |
| `EquipmentSlot.Boots` | 20 | 20 |
| `EquipmentSlot.MeleeMainHand` | 21 | 21 |
| `EquipmentSlot.MeleeOffHand` | 21 | 21 |
| `ObscuredState.Clear` | 7 | 7 |
| `Size.Large` | 1 | 1 |
| `Size.Medium` | 3 | 3 |
| `Size.Small` | 0 | 1 |
| `SpellFlags.Spell` | 1 | 2 |
| `SpellType.Throw` | 10 | 10 |
| `WeaponProperties.Reach` | 1 | 1 |
| `context.Observer` | 80 | 80 |
| `context.PreferredCastingAbility` | 33 | 31 |
| `context.Source` | 405 | 405 |
| `context.StatusId` | 2 | 2 |
| `context.Target` | 58 | 60 |
| `false` | 125 | 125 |
| `nil` | 8 | 8 |
| `true` | 29 | 29 |

## 分句内字段、枚举和常量（38）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `Ability.Constitution` | 14 | 14 |
| `Ability.Dexterity` | 30 | 30 |
| `Ability.Intelligence` | 1 | 1 |
| `Ability.Wisdom` | 2 | 2 |
| `AttackType.MeleeOffHandWeaponAttack` | 13 | 13 |
| `AttackType.MeleeWeaponAttack` | 15 | 15 |
| `AttackType.RangedOffHandWeaponAttack` | 1 | 1 |
| `AttackType.RangedSpellAttack` | 10 | 10 |
| `AttackType.RangedWeaponAttack` | 16 | 16 |
| `ConditionRollType.ConditionSavingThrow` | 1 | 1 |
| `DamageFlags.Critical` | 2 | 2 |
| `DamageFlags.Hit` | 5 | 5 |
| `DamageType.Acid` | 2 | 2 |
| `DamageType.Cold` | 3 | 3 |
| `DamageType.Fire` | 3 | 3 |
| `DamageType.Lightning` | 5 | 5 |
| `DamageType.Necrotic` | 1 | 1 |
| `DamageType.Poison` | 1 | 1 |
| `DamageType.Thunder` | 3 | 3 |
| `EquipmentSlot.MeleeMainHand` | 1 | 0 |
| `ObscuredState.Clear` | 6 | 6 |
| `Size.Large` | 31 | 31 |
| `Size.Small` | 1 | 0 |
| `SpellFlags.Spell` | 1 | 0 |
| `SpellSchool.Evocation` | 1 | 1 |
| `StatsFunctorContext.OnAttacked` | 1 | 1 |
| `StatsFunctorContext.OnDamaged` | 1 | 1 |
| `StatusRemoveCause.TimeOut` | 6 | 0 |
| `Target` | 6 | 6 |
| `WeaponProperties.Thrown` | 50 | 50 |
| `context.AttackWeapon.IsValid` | 6 | 6 |
| `context.HitDescription.ThrownObject` | 506 | 506 |
| `context.PreferredCastingAbility` | 1 | 1 |
| `context.Source` | 219 | 216 |
| `context.Target` | 125 | 117 |
| `context.Target.IsValid` | 12 | 12 |
| `false` | 133 | 133 |
| `nil` | 1 | 1 |

## 保留原文的调用（54）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `Ally()` | 1 | 1 |
| `Attack(AttackType.RangedSpellAttack)` | 10 | 10 |
| `Attack(AttackType.RangedWeaponAttack)` | 14 | 14 |
| `Character()` | 6 | 6 |
| `ConditionResult(context.AttackWeapon.IsValid)` | 6 | 6 |
| `Dead()` | 5 | 5 |
| `HasActionResource('SpellSlot', 1,1, false, false, context.Source)` | 2 | 2 |
| `HasActionResource('SpellSlot', 1,2, false, false, context.Source)` | 4 | 4 |
| `HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | 6 | 6 |
| `HasAllyWithinRange('SG_Incapacitated',1.5)` | 8 | 8 |
| `HasDamageEffectFlag(DamageFlags.Critical)` | 2 | 2 |
| `HasEvasion()` | 22 | 22 |
| `HasHPPercentageLessThan(25,context.Source)` | 2 | 2 |
| `HasHPPercentageWithoutTemporaryHPEqualOrMoreThan(50, context.Source)` | 1 | 1 |
| `HasPassive('SpiderWalk')` | 2 | 2 |
| `HasSpellFlag(SpellFlags.Spell)` | 1 | 0 |
| `HasStatus('HUNTERS_MARK',context.Target,GetSummoner(context.Source))` | 1 | 1 |
| `IntelligenceGreaterThan(3)` | 2 | 2 |
| `IsDischargingLightning(context.Source)` | 1 | 1 |
| `IsHeavyThrownObject(context.HitDescription.ThrownObject, false)` | 21 | 21 |
| `IsHeavyThrownObject(context.HitDescription.ThrownObject,false)` | 8 | 8 |
| `IsInSunlight()` | 0 | 1 |
| `IsInSunlight(context.Target)` | 2 | 1 |
| `IsLastConditionRollSuccess(ConditionRollType.ConditionSavingThrow)` | 1 | 1 |
| `IsLightThrownObject(context.HitDescription.ThrownObject, false)` | 21 | 21 |
| `IsLightThrownObject(context.HitDescription.ThrownObject,false)` | 8 | 8 |
| `IsMediumThrownObject(context.HitDescription.ThrownObject, false)` | 20 | 20 |
| `IsMediumThrownObject(context.HitDescription.ThrownObject,false)` | 8 | 8 |
| `IsProficientWithEquippedWeapon()` | 1 | 0 |
| `IsSavingThrow()` | 1 | 1 |
| `Item()` | 21 | 21 |
| `Item(context.Source)` | 8 | 8 |
| `RemoveCause(StatusRemoveCause.TimeOut)` | 6 | 0 |
| `SavingThrow(Ability.Constitution, 11)` | 3 | 3 |
| `SavingThrow(Ability.Constitution, 17)` | 1 | 1 |
| `SavingThrow(Ability.Constitution, SourceSpellDC())` | 7 | 7 |
| `SavingThrow(Ability.Constitution,12)` | 1 | 1 |
| `SavingThrow(Ability.Constitution,17)` | 1 | 1 |
| `SavingThrow(Ability.Constitution,SourceSpellDC())` | 1 | 1 |
| `SavingThrow(Ability.Intelligence, CalculateSpellDC(context.PreferredCastingAbility, GetSummoner(context.Source)))` | 1 | 1 |
| `SavingThrow(Ability.Wisdom, 14)` | 1 | 1 |
| `SavingThrow(Ability.Wisdom, ManeuverSaveDC())` | 1 | 1 |
| `StatusDurationLessThan(context.Source, 'BLADE_BARRIER_DAMAGE_RECEIVED', 0.1)` | 2 | 2 |
| `StatusDurationLessThan(context.Source, 'END_DRAGONFIRE_WALL_DAMAGE_RECEIVED', 0.1)` | 2 | 2 |
| `StatusDurationLessThan(context.Source, 'SPIRIT_GUARDIANS_DAMAGE_RECEIVED', 0.1)` | 8 | 8 |
| `StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED', 0.1)` | 2 | 2 |
| `StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED_5', 0.1)` | 2 | 2 |
| `StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED_6', 0.1)` | 2 | 2 |
| `StatusDurationLessThan(context.Source, 'WALLOFTHORN_DAMAGE_RECEIVED', 0.1)` | 2 | 2 |
| `StatusDurationLessThan(context.Source,'SPIRIT_GUARDIANS_DAMAGE_RECEIVED',0.1)` | 8 | 8 |
| `UndeadOrFiend(Target)` | 6 | 6 |
| `context.HasContextFlag(StatsFunctorContext.OnAttacked)` | 1 | 1 |
| `context.HasContextFlag(StatsFunctorContext.OnDamaged)` | 1 | 1 |
| `context.Target.IsValid` | 12 | 12 |

## 整句保留原文（2）

| 名称或调用 | 荣誉 | 非荣誉 |
|---|---:|---:|
| `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` | 5 | 5 |
| `IF(HasPassive('PrimalStrike',context.Source))::DealDamage(2d6+LevelMapValue(WildShapeDamageMedium)+UnarmedMeleeAbilityModifier,Piercing,Magical)` | 1 | 1 |

## 分句条件对照（266）

每种写法给出一个可复查的位置，# 后为从 0 开始的分句序号。

| 原条件 | 页面显示 | 示例 |
|---|---|---|
| `(HasAdvantage() or HasAllyWithinRange('SG_Incapacitated',1.5)) and not HasDisadvantage()` | `（具有优势 或 HasAllyWithinRange('SG_Incapacitated',1.5)） 且 非（具有劣势）` | `honour / Target_LOW_Guildhall_SneakyRiposte / SpellSuccess#0` |
| `(HasDamageEffectFlag(DamageFlags.Hit) or HasDamageEffectFlag(DamageFlags.Critical)) and Tagged('BEAST',context.Source)` | `（具有 DamageFlags.Hit 标记 或 HasDamageEffectFlag(DamageFlags.Critical)） 且 来源具有标签 BEAST` | `honour / FOR_OwlbearCubs_Armor_Passive / StatsFunctors#1` |
| `(HasDamageEffectFlag(DamageFlags.Hit) or HasDamageEffectFlag(DamageFlags.Critical)) and Tagged('UNDEAD',context.Source)` | `（具有 DamageFlags.Hit 标记 或 HasDamageEffectFlag(DamageFlags.Critical)） 且 来源具有标签 不死生物` | `honour / FOR_OwlbearCubs_Armor_Passive / StatsFunctors#0` |
| `(IsUnarmedAttack() or IsWeaponAttack()) and HasEnemyWithinRange('SG_Incapacitated', 3, nil, 2, context.Target, context.Source)` | `是武器或徒手攻击 且 目标周围 3 米内来源的敌人至少有 2 名，且其中至少一名没有 SG_Incapacitated 状态` | `honour / MAG_MartialBravery_Passive / Boosts#0` |
| `(Tagged('BEHOLDER') or Tagged('SPIDER') or Tagged('SPIDER_PHASE') or Tagged('ETTERCAP'))` | `具有标签 BEHOLDER 或 具有标签 SPIDER 或 具有标签 SPIDER_PHASE 或 具有标签 ETTERCAP` | `honour / TRUE_SOUL_SPEAR_WEAPON_BOOST / Boosts#0` |
| `(Tagged('SHADOW', context.Target) or not HasObscuredState(ObscuredState.Clear)) and IsUnarmedAttack()` | `（目标具有标签 SHADOW 或 非（目标遮蔽状态为无遮挡）） 且 是徒手攻击` | `honour / SCL_MastiffPoachers_Ring_Passive / Boosts#1` |
| `Attack(AttackType.RangedSpellAttack)` | `Attack(AttackType.RangedSpellAttack)` | `honour / Projectile_LightningArrow / SpellSuccess#1` |
| `Attack(AttackType.RangedWeaponAttack)` | `Attack(AttackType.RangedWeaponAttack)` | `honour / Projectile_HailOfThorns / SpellSuccess#0` |
| `Character()` | `Character()` | `honour / Target_HeatMetal / SpellProperties#8` |
| `CharacterLevelGreaterThan(4)` | `来源角色等级 > 4` | `honour / Target_BoomingBlade_ClassSpell / SpellSuccess#3` |
| `Combat(context.Source) and Combat() and not HadTurnInCombat()` | `来源处于战斗中 且 战斗中（Combat） 且 非（目标有过回合）` | `honour / MAG_Ambushing_Attack_Passive / Boosts#0` |
| `ConditionResult(context.AttackWeapon.IsValid) or (context.Target.IsValid and Item()) or not (context.Target.IsValid or not Item(context.Source))` | `ConditionResult(context.AttackWeapon.IsValid) 或 （context.Target.IsValid 且 Item()） 或 非（context.Target.IsValid 或 非（Item(context.Source)））` | `honour / BURNING / Boosts#0` |
| `Enemy() and not Dead()` | `敌对（Enemy） 且 非（Dead()）` | `honour / Projectile_Bladesong_Finisher / SpellSuccess#0` |
| `Enemy()` | `敌对（Enemy）` | `honour / Projectile_AiHelper_SpiderlingSpawning / SpellProperties#1` |
| `FightingStyle_Dueling(context.Source)` | `来源满足对决` | `honour / FightingStyle_Dueling / Boosts#0` |
| `GreatWeaponMaster(context.Source)` | `来源满足巨武器大师` | `honour / GreatWeaponMaster_BonusDamage / Boosts#1` |
| `HasAdvantage() and not HasDisadvantage()` | `具有优势 且 非（具有劣势）` | `honour / MAG_Blindside_Shortsword / DefaultBoosts#2` |
| `HasAnyStatus({'HEXBLADE_BIND', 'PACT_BLADE'}, {}, {}, GetAttackWeapon())` | `攻击武器具有任意状态{HEXBLADE_BIND, PACT_BLADE}` | `honour / Target_PolearmMaster_BonusAttack / SpellSuccess#1` |
| `HasAnyStatus({}, {}, {'HEXBLADE_BIND', 'PACT_BLADE'}, GetAttackWeapon())` | `攻击武器不具有任意状态{HEXBLADE_BIND, PACT_BLADE}` | `honour / Target_PolearmMaster_BonusAttack / SpellSuccess#0` |
| `HasDamageDoneForType(DamageType.Cold)` | `寒冷伤害量 > 0` | `honour / MAG_Cold_IncreaseColdDamageOnCast_Passive / Boosts#0` |
| `HasDamageDoneForType(DamageType.Fire)` | `火焰伤害量 > 0` | `honour / MAG_Fire_IncreasedDamage_Passive / Boosts#0` |
| `HasDamageDoneForType(DamageType.Lightning)` | `闪电伤害量 > 0` | `honour / MAG_ChargedLightning_ExtraDamageSpell_Passive / StatsFunctors#0` |
| `HasDamageDoneForType(DamageType.Necrotic)` | `黯蚀伤害量 > 0` | `honour / MAG_Druid_Spore_NecroticSpellcasting_Passive / Boosts#1` |
| `HasDamageDoneForType(DamageType.Thunder)` | `雷鸣伤害量 > 0` | `honour / UND_AbsoluteRing_Passive / Boosts#0` |
| `HasEvasion()` | `HasEvasion()` | `honour / Target_END_AllyAbility_LorroakanArtillery / SpellSuccess#2` |
| `HasHPPercentageEqualOrLessThan(50, context.Target)` | `目标生命值百分比 ≤ 50%` | `honour / MAG_Murderous_Dagger / DefaultBoosts#2` |
| `HasHPPercentageEqualOrLessThan(99,context.Target) and HasPassive('PotentCantrip',context.Source)` | `目标生命值百分比 ≤ 99% 且 来源具有被动 PotentCantrip` | `honour / Target_TollTheDead / SpellFail#1` |
| `HasHPPercentageEqualOrLessThan(99,context.Target)` | `目标生命值百分比 ≤ 99%` | `honour / Target_TollTheDead / SpellSuccess#1` |
| `HasHPPercentageLessThan(25,context.Source)` | `HasHPPercentageLessThan(25,context.Source)` | `honour / Karlach_Infernal_Fury / Boosts#2` |
| `HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)` | `来源生命值百分比（不含临时生命值）≤ 50%` | `honour / MAG_LowHP_IncreaseDamage_Greataxe / DefaultBoosts#2` |
| `HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Target)` | `目标生命值百分比（不含临时生命值）≤ 50%` | `honour / MAG_BHAALIST_MURDERER_DAGGER / Boosts#0` |
| `HasHPPercentageWithoutTemporaryHPEqualOrMoreThan(50, context.Source)` | `HasHPPercentageWithoutTemporaryHPEqualOrMoreThan(50, context.Source)` | `honour / GOB_PainPriest_Axe_Passive / StatsFunctors#1` |
| `HasHPPercentageWithoutTemporaryHPLessThan(100, context.Source) and (IsUnarmedAttack() or IsWeaponAttack())` | `来源生命值百分比（不含临时生命值）< 100% 且 是武器或徒手攻击` | `honour / MAG_Barbarian_Hide_Helmet_Bloodthirsty_Passive / Boosts#0` |
| `HasHexStatus() and IsAttack()` | `目标受到来源的脆弱诅咒 且 是攻击` | `honour / Hex / Boosts#0` |
| `HasMaxHPWithoutTemporaryHP(context.Target)` | `目标生命值百分比（不含临时生命值）= 100%` | `honour / MAG_TheImpaler_Pike / DefaultBoosts#2` |
| `HasObscuredState(ObscuredState.Clear, context.Target)` | `目标遮蔽状态为无遮挡` | `honour / MAG_Radiant_DamageBonusOnIlluminatedTarget_Ring_Passive / Boosts#0` |
| `HasPassive('MAG_ForcefulSneakAttack_Passive', context.Source)` | `来源具有被动 MAG_ForcefulSneakAttack_Passive` | `honour / Interrupt_SneakAttack / Properties#2` |
| `HasPassive('PotentCantrip',context.Source)` | `来源具有被动 PotentCantrip` | `honour / Projectile_AcidSplash / SpellFail#0` |
| `HasPassive('PotentSpellcasting',context.Source)` | `来源具有被动 PotentSpellcasting` | `honour / Projectile_ProduceFlame_Hurl / SpellSuccess#1` |
| `HasPassive('PrimalStrike',context.Source)` | `来源具有被动 PrimalStrike` | `honour / Projectile_Jump_Owlbear_Wildshape_Lunge / SpellSuccess#1` |
| `HasSpellFlag(SpellFlags.Spell) and not IsCantrip() and HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)` | `HasSpellFlag(SpellFlags.Spell) 且 非（是戏法） 且 来源生命值百分比（不含临时生命值）≤ 50%` | `honour / MAG_LowHP_IncreasedSpellDamage_Passive / Boosts#0` |
| `HasStatus('BLEEDING')` | `具有状态 BLEEDING` | `honour / Target_Multiattack_Slayer / SpellSuccess#0` |
| `HasStatus('BURNING')` | `具有状态 BURNING` | `honour / Target_LOW_Raphael_Gaze / SpellSuccess#2` |
| `HasStatus('BURNING',context.Target)` | `目标具有状态 BURNING` | `honour / MAG_Fire_IncreasePiercingDamageToBurning_HandCrossbow / DefaultBoosts#1` |
| `HasStatus('BURNING_HELLFIRE')` | `具有状态 BURNING_HELLFIRE` | `honour / Zone_SteelWatcher_Biped_ControlledCombustion / SpellSuccess#1` |
| `HasStatus('CHILLED',context.Target)` | `目标具有状态 CHILLED` | `honour / Target_Multiattack_Elemental_Water / SpellSuccess#2` |
| `HasStatus('CURSE_EXTRA_DAMAGE', context.Target, context.Source) and IsAttack()` | `目标具有来自 context.Source 的状态 CURSE_EXTRA_DAMAGE 且 是攻击` | `honour / Curse_ExtraDamage / Boosts#0` |
| `HasStatus('DEBRIS_THRESHOLD') or HasStatus('DEBRIS_THRESHOLD_LESSER') or HasStatus('DEBRIS_THRESHOLD_GREATER')` | `具有状态 DEBRIS_THRESHOLD 或 具有状态 DEBRIS_THRESHOLD_LESSER 或 具有状态 DEBRIS_THRESHOLD_GREATER` | `honour / Target_Gore_DeepRothe / SpellSuccess#2` |
| `HasStatus('ELEMENTAL_CLEAVER_ACID', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_ACID` | `honour / Throw_GOB_Ogre_Throw / SpellSuccess#10` |
| `HasStatus('ELEMENTAL_CLEAVER_COLD', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_COLD` | `honour / Throw_GOB_Ogre_Throw / SpellSuccess#11` |
| `HasStatus('ELEMENTAL_CLEAVER_FIRE', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_FIRE` | `honour / Throw_GOB_Ogre_Throw / SpellSuccess#12` |
| `HasStatus('ELEMENTAL_CLEAVER_LIGHTNING', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_LIGHTNING` | `honour / Throw_GOB_Ogre_Throw / SpellSuccess#13` |
| `HasStatus('ELEMENTAL_CLEAVER_THUNDER', context.HitDescription.ThrownObject)` | `投掷物具有状态 ELEMENTAL_CLEAVER_THUNDER` | `honour / Throw_GOB_Ogre_Throw / SpellSuccess#14` |
| `HasStatus('ENLARGE',context.Source)` | `来源具有状态 ENLARGE` | `honour / Target_Bite_Gremishka / SpellSuccess#2` |
| `HasStatus('FLANKED') and IsSpell()` | `具有状态 FLANKED 且 是法术` | `honour / MAG_GISH_ARCANE_CHARGE / Boosts#0` |
| `HasStatus('HEXBLADES_CURSE',context.Target,context.Source)` | `目标具有来自 context.Source 的状态 HEXBLADES_CURSE` | `honour / HexbladesCurse / Boosts#0` |
| `HasStatus('HUNTERS_MARK',context.Target,GetSummoner(context.Source)) and HasDamageEffectFlag(DamageFlags.Hit)` | `HasStatus('HUNTERS_MARK',context.Target,GetSummoner(context.Source)) 且 具有 DamageFlags.Hit 标记` | `honour / HuntersMark_RangerCompanion / Boosts#0` |
| `HasStatus('HUNTERS_MARK',context.Target,context.Source) and IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit)` | `目标具有来自 context.Source 的状态 HUNTERS_MARK 且 是武器攻击 且 具有 DamageFlags.Hit 标记` | `honour / HuntersMark / Boosts#0` |
| `HasStatus('LOW_LORROAKAN_AIR',context.Source)` | `来源具有状态 LOW_LORROAKAN_AIR` | `honour / Target_LOW_RamazithsTower_Dummy / SpellSuccess#3` |
| `HasStatus('LOW_LORROAKAN_EARTH',context.Source)` | `来源具有状态 LOW_LORROAKAN_EARTH` | `honour / Target_LOW_RamazithsTower_Dummy / SpellSuccess#1` |
| `HasStatus('LOW_LORROAKAN_FIRE',context.Source)` | `来源具有状态 LOW_LORROAKAN_FIRE` | `honour / Target_LOW_RamazithsTower_Dummy / SpellSuccess#0` |
| `HasStatus('LOW_LORROAKAN_WATER',context.Source)` | `来源具有状态 LOW_LORROAKAN_WATER` | `honour / Target_LOW_RamazithsTower_Dummy / SpellSuccess#2` |
| `HasStatus('MAG_ACID_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_ACID_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#7` |
| `HasStatus('MAG_COLD_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_COLD_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#4` |
| `HasStatus('MAG_FIRE_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_FIRE_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#3` |
| `HasStatus('MAG_FORCE_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_FORCE_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#10` |
| `HasStatus('MAG_LIGHTNING_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_LIGHTNING_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#5` |
| `HasStatus('MAG_NECROTIC_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_NECROTIC_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#9` |
| `HasStatus('MAG_POISON_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_POISON_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#8` |
| `HasStatus('MAG_PROJECTILE_SHOES_TECHNICAL', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_PROJECTILE_SHOES_TECHNICAL` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#1` |
| `HasStatus('MAG_PSYCHIC_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_PSYCHIC_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#11` |
| `HasStatus('MAG_THE_CRIMSON_VICIOUS', GetItemInEquipmentSlot(EquipmentSlot.MeleeMainHand, context.Source)) and HasAdvantage() and not HasDisadvantage()` | `来源的近战主手物品具有状态 MAG_THE_CRIMSON_VICIOUS 且 具有优势 且 非（具有劣势）` | `honour / MAG_TheCrimson_Shortsword / DefaultBoosts#2` |
| `HasStatus('MAG_THUNDER_THROW', context.HitDescription.ThrownObject)` | `投掷物具有状态 MAG_THUNDER_THROW` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellProperties#6` |
| `HasStatus('MEPHIT_DAMAGE')` | `具有状态 MEPHIT_DAMAGE` | `honour / Projectile_DeathBurst_Died_GreaseMephit / SpellSuccess#0` |
| `HasStatus('POISONED',context.Source)` | `来源具有状态 POISONED` | `honour / Shout_HealingMist_Myrmidon_Water / SpellProperties#1` |
| `HasStatus('PRONE',context.Target)` | `目标具有状态 PRONE` | `honour / Target_Multiattack_Elemental_Earth / SpellSuccess#1` |
| `HasStatus('SG_Frightened', context.Target)` | `目标具有状态 SG_Frightened` | `honour / MAG_BansheeBless_Passive / Boosts#0` |
| `HasStatus('SG_Polymorph', context.Target)` | `目标具有状态 SG_Polymorph` | `honour / MAG_ShapesifterSlayer_Passive / Boosts#0` |
| `HasStatus('SG_Polymorph_BeastShape',context.Source) and not (Tagged('MYRMIDON_AIR',context.Source) or Tagged('MYRMIDON_FIRE',context.Source) or Tagged('MYRMIDON_WATER',context.Source))` | `来源具有状态 SG_Polymorph_BeastShape 且 非（来源具有标签 MYRMIDON_AIR 或 来源具有标签 MYRMIDON_FIRE 或 来源具有标签 MYRMIDON_WATER）` | `honour / TavernBrawler / Boosts#4` |
| `HasStatus('SG_Prone',context.Target) and HasPassive('PrimalStrike',context.Source)` | `目标具有状态 SG_Prone 且 来源具有被动 PrimalStrike` | `honour / Target_JugularStrike_Panther / SpellSuccess#3` |
| `HasStatus('SG_Prone',context.Target) and not HasPassive('PrimalStrike',context.Source)` | `目标具有状态 SG_Prone 且 非（来源具有被动 PrimalStrike）` | `honour / Target_JugularStrike_Panther / SpellSuccess#2` |
| `HasStatus('SG_Rage', context.Source)` | `来源具有状态 SG_Rage` | `honour / Karlach_Infernal_Fury / Boosts#0` |
| `HasStatus('SHA_JUSTICIAR_CALLOFTHEDARK',context.Target)` | `目标具有状态 SHA_JUSTICIAR_CALLOFTHEDARK` | `honour / SHA_JUSTICIAR_UMBRAL_FORM / Boosts#2` |
| `HasStatus('SHIELD_MASTER') and HasActionResource('ReactionActionPoint', 1, 0, false)` | `具有状态 SHIELD_MASTER 且 目标能支付 1 点反应资源（等级 0，按点数计，计入资源消耗修正）` | `honour / Projectile_HailOfThorns / SpellSuccess#2` |
| `HasStatus('SHIELD_MASTER')and HasActionResource('ReactionActionPoint',1,0,false)` | `具有状态 SHIELD_MASTER 且 目标能支付 1 点反应资源（等级 0，按点数计，计入资源消耗修正）` | `honour / Projectile_HailOfThorns_5 / SpellSuccess#2` |
| `HasStatus('SHILLELAGH',GetAttackWeapon())` | `攻击武器具有状态 SHILLELAGH` | `honour / MAG_DRUID_SHILLELAGH_SUPPORT / Boosts#0` |
| `HasStatus('SHOCKED',context.Target)` | `目标具有状态 SHOCKED` | `honour / Target_Multiattack_Elemental_Air / SpellSuccess#2` |
| `HasStatus('SLEEPING', context.Target) or HasStatus('SLEEP', context.Target) or HasStatus('SG_Sleeping_Magical', context.Target) or HasStatus('KNOCKED_OUT', context.Target)` | `目标具有状态 SLEEPING 或 目标具有状态 SLEEP 或 目标具有状态 SG_Sleeping_Magical 或 目标具有状态 KNOCKED_OUT` | `honour / DEN_CapturedGoblin_MurderDagger / DefaultBoosts#2` |
| `HasStatus('SYMBIOTIC_ENTITY', context.Source)` | `来源具有状态 SYMBIOTIC_ENTITY` | `honour / Target_HaloOfSpores / SpellSuccess#1` |
| `HasStatus('UND_HARDWORK_TARGET', context.Target) and not (IsMiss() or IsCriticalMiss())` | `目标具有状态 UND_HARDWORK_TARGET 且 非（具有（Miss 或 Dodge）标记 或 满足 IsCriticalMiss 判定）` | `standard / UND_Elder_Warpick_Passive / StatsFunctors#0` |
| `HasStatus('UND_HARDWORK_TARGET', context.Target)` | `目标具有状态 UND_HARDWORK_TARGET` | `honour / UND_KC_Elder_Warpick / DefaultBoosts#1` |
| `HasStatus('WYR_DIVINEBECKONING_TECHNICAL_GORTASH')` | `具有状态 WYR_DIVINEBECKONING_TECHNICAL_GORTASH` | `honour / Projectile_WYR_DivineBeckoning_Explosion_Gortash / SpellProperties#1` |
| `HasWeaponProperty(WeaponProperties.Thrown,context.HitDescription.ThrownObject) and (HasAdvantage() or HasAllyWithinRange('SG_Incapacitated',1.5)) and not HasDisadvantage()` | `投掷物具有投掷属性 且 （具有优势 或 HasAllyWithinRange('SG_Incapacitated',1.5)） 且 非（具有劣势）` | `honour / Throw_LOW_NineFingers_SneakyDagger / SpellSuccess#0` |
| `HasWeaponProperty(WeaponProperties.Thrown,context.HitDescription.ThrownObject) and HasStatus('HUNTERS_MARK',context.Target,context.Source)` | `投掷物具有投掷属性 且 目标具有来自 context.Source 的状态 HUNTERS_MARK` | `honour / Throw_FrenziedThrow / SpellSuccess#7` |
| `HasWeaponProperty(WeaponProperties.Thrown,context.HitDescription.ThrownObject) and not ((HasAdvantage() or HasAllyWithinRange('SG_Incapacitated',1.5)) and not HasDisadvantage())` | `投掷物具有投掷属性 且 非（（具有优势 或 HasAllyWithinRange('SG_Incapacitated',1.5)） 且 非（具有劣势））` | `honour / Throw_LOW_NineFingers_SneakyDagger / SpellSuccess#1` |
| `HasWeaponProperty(WeaponProperties.Thrown,context.HitDescription.ThrownObject)` | `投掷物具有投掷属性` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellSuccess#2` |
| `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` | `IF(HasPassive('PotentCantrip',context.Source)):DealDamage((LevelMapValue(D4Cantrip))/2,Psychic,Magical), IF(not HasPassive('PotentCantrip',context.Source)):ApplyStatus(SAVED_AGAINST_HOSTILE_SPELL,100,0)` | `honour / Target_DirtyTrick_Vicious / SpellFail#0` |
| `IF(HasPassive('PrimalStrike',context.Source))::DealDamage(2d6+LevelMapValue(WildShapeDamageMedium)+UnarmedMeleeAbilityModifier,Piercing,Magical)` | `IF(HasPassive('PrimalStrike',context.Source))::DealDamage(2d6+LevelMapValue(WildShapeDamageMedium)+UnarmedMeleeAbilityModifier,Piercing,Magical)` | `honour / Target_Bite_Wolf_Dire / SpellSuccess#1` |
| `IsAttack()` | `是攻击` | `honour / TAD_PSIONIC_OVERLOAD / Boosts#0` |
| `IsAttackType(AttackType.MeleeOffHandWeaponAttack)` | `攻击类型为近战副手武器攻击` | `honour / ColossusSlayer / StatsFunctors#2` |
| `IsAttackType(AttackType.MeleeWeaponAttack)` | `攻击类型为近战主手武器攻击` | `honour / Brute_Bugbear / StatsFunctors#0` |
| `IsAttackType(AttackType.RangedOffHandWeaponAttack)` | `攻击类型为远程副手武器攻击` | `honour / ColossusSlayer / StatsFunctors#3` |
| `IsAttackType(AttackType.RangedWeaponAttack)` | `攻击类型为远程主手武器攻击` | `honour / ColossusSlayer / StatsFunctors#1` |
| `IsCantrip() and (SpellDamageTypeIs(DamageType.Fire) or SpellDamageTypeIs(DamageType.Cold) or SpellDamageTypeIs(DamageType.Thunder) or SpellDamageTypeIs(DamageType.Acid) or SpellDamageTypeIs(DamageType.Lightning))` | `是戏法 且 法术伤害类型为火焰、寒冷、雷鸣、强酸或闪电` | `honour / MAG_ElementalGish_CantripBooster_Amulet_Passive / Boosts#0` |
| `IsCantrip()` | `是戏法` | `honour / MAG_CharismaCaster_CantripBooster_Passive / Boosts#0` |
| `IsClericCantrip()` | `法术为圣火术、亡者丧钟或肌腱爆裂` | `honour / PotentSpellcasting / Boosts#0` |
| `IsConcentrating(context.Source) and IsMeleeWeaponAttack()` | `来源正在专注 且 是近战武器攻击` | `standard / MAG_Thorn_Blade_Passive / Boosts#0` |
| `IsConcentrating(context.Source)` | `来源正在专注` | `honour / MAG_Gish_PsychicDamageBonusWhileConcentrating_Ring_Passive / Boosts#0` |
| `IsCritical()` | `是重击` | `honour / MAG_Critical_Force_Critical_Passive / StatsFunctors#0` |
| `IsDamageTypeFire() and not Self()` | `火焰伤害量 > 0 且 非（来源有效且与目标相同）` | `honour / MAG_FIRE_HEAT_CONVERGENCE / Boosts#0` |
| `IsDischargingLightning(context.Source)` | `IsDischargingLightning(context.Source)` | `honour / MAG_ChargedLightning_LightningDischargeSpell_Passive / StatsFunctors#0` |
| `IsHeavyThrownObject(context.HitDescription.ThrownObject, false)` | `IsHeavyThrownObject(context.HitDescription.ThrownObject, false)` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellSuccess#1` |
| `IsHeavyThrownObject(context.HitDescription.ThrownObject,false)` | `IsHeavyThrownObject(context.HitDescription.ThrownObject,false)` | `honour / Throw_END_Emperor_Telekinesis / SpellSuccess#2` |
| `IsInSunlight(context.Target) or HasStatus('SUNLIGHT_FROM_SPELL_TECHNICAL',context.Target)` | `IsInSunlight(context.Target) 或 目标具有状态 SUNLIGHT_FROM_SPELL_TECHNICAL` | `honour / SUNLIGHT_HYPERSENSITIVITY / TickFunctors#0` |
| `IsLightThrownObject(context.HitDescription.ThrownObject, false)` | `IsLightThrownObject(context.HitDescription.ThrownObject, false)` | `honour / Throw_CRE_BreweryKobolds_Throw_KoboldInventor / SpellSuccess#0` |
| `IsLightThrownObject(context.HitDescription.ThrownObject,false)` | `IsLightThrownObject(context.HitDescription.ThrownObject,false)` | `honour / Throw_END_Emperor_Telekinesis / SpellSuccess#0` |
| `IsMediumThrownObject(context.HitDescription.ThrownObject, false)` | `IsMediumThrownObject(context.HitDescription.ThrownObject, false)` | `honour / Throw_FrenziedThrow / SpellSuccess#1` |
| `IsMediumThrownObject(context.HitDescription.ThrownObject,false)` | `IsMediumThrownObject(context.HitDescription.ThrownObject,false)` | `honour / Throw_END_Emperor_Telekinesis / SpellSuccess#1` |
| `IsMeleeAttack() and HasStatus('SG_Restrained', context.Target)` | `是近战攻击 且 目标具有状态 SG_Restrained` | `honour / MAG_Drowelf_PoisonAgainstEnsnared_Passive / Boosts#0` |
| `IsMeleeAttack()` | `是近战攻击` | `honour / AURA_OF_HATE / Boosts#0` |
| `IsMeleeUnarmedAttack() and not HasStatus('INT_ORPHEUSGUARDS_FAKECOMBAT')` | `是近战徒手攻击 且 非（具有状态 INT_ORPHEUSGUARDS_FAKECOMBAT）` | `honour / MAG_Monk_Magic_Boots_Passive / Boosts#0` |
| `IsMeleeUnarmedAttack()` | `是近战徒手攻击` | `honour / Manifestation_of_Body / Boosts#0` |
| `IsMeleeWeaponAttack() and (Tagged('UNDEAD') or Tagged('FIEND'))` | `是近战武器攻击 且 （具有标签 不死生物 或 具有标签 邪魔）` | `honour / MAG_Tyr_OfJustice_WarHammer_Passive / Boosts#0` |
| `IsMeleeWeaponAttack() and IsProficientWithEquippedWeapon()` | `是近战武器攻击 且 IsProficientWithEquippedWeapon()` | `honour / FullSwing_Passive / Boosts#0` |
| `IsMeleeWeaponAttack()` | `是近战武器攻击` | `honour / Lifedrinker / Boosts#0` |
| `IsRangedAttack()` | `是远程攻击` | `honour / Interrupt_CombatInspiration_Damage / Properties#1` |
| `IsRangedUnarmedAttack()` | `是远程徒手攻击` | `honour / TavernBrawler / Boosts#3` |
| `IsRangedWeaponAttack()` | `是远程武器攻击` | `honour / MAG_OfArchery_Gloves_Passive / Boosts#2` |
| `IsSpell() and HasDamageEffectFlag(DamageFlags.Hit)` | `是法术 且 具有 DamageFlags.Hit 标记` | `honour / GraveMagic / Boosts#0` |
| `IsSpell() and IsDamageTypeAcid()` | `是法术 且 强酸伤害量 > 0` | `honour / ELEMENTALAFFINITY_ACID_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsDamageTypeCold()` | `是法术 且 寒冷伤害量 > 0` | `honour / ELEMENTALAFFINITY_COLD_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsDamageTypeFire()` | `是法术 且 火焰伤害量 > 0` | `honour / ELEMENTALAFFINITY_FIRE_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsDamageTypeLightning()` | `是法术 且 闪电伤害量 > 0` | `honour / ELEMENTALAFFINITY_LIGHTNING_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsDamageTypePoison()` | `是法术 且 毒素伤害量 > 0` | `honour / ELEMENTALAFFINITY_POISON_EXTRA_DAMAGE_TECHNICAL / Boosts#0` |
| `IsSpell() and IsSpellSchool(SpellSchool.Evocation)` | `是法术 且 法术学派为塑能` | `honour / EmpoweredEvocation / Boosts#0` |
| `IsSpell()` | `是法术` | `honour / LOW_RAPHAEL_PILLARCOUNTER_1 / Boosts#0` |
| `IsWeaponAttack() and IsCritical()` | `是武器攻击 且 是重击` | `honour / MAG_Vicious_Weapon_Passive / Boosts#0` |
| `IsWeaponAttack()` | `是武器攻击` | `honour / ABSORB_ELEMENTS_ACID_DAMAGE / Boosts#0` |
| `Item() and (HasStatus('DEBRIS_THRESHOLD_GREATER') or HasStatus('DEBRIS_THRESHOLD') or HasStatus('DEBRIS_THRESHOLD_LESSER'))` | `Item() 且 （具有状态 DEBRIS_THRESHOLD_GREATER 或 具有状态 DEBRIS_THRESHOLD 或 具有状态 DEBRIS_THRESHOLD_LESSER）` | `honour / Projectile_Bag_Smokepowder / SpellSuccess#1` |
| `Item()` | `Item()` | `honour / MOO_WulbrenHammer / WeaponFunctors#0` |
| `Item(context.Source)` | `Item(context.Source)` | `honour / BURNING_HOLY / Boosts#0` |
| `RemoveCause(StatusRemoveCause.TimeOut)` | `RemoveCause(StatusRemoveCause.TimeOut)` | `honour / FOR_SPIDERQUEEN_SILKTOMB / OnRemoveFunctors#0` |
| `ReverberationBlastRequirement(context.Target) and not HasStatus('MAG_THUNDER_REVERBERATION_ONCE_TECHNICAL')` | `目标的 MAG_THUNDER_REVERBERATION 持续值 ≥ 5 且 非（具有状态 MAG_THUNDER_REVERBERATION_ONCE_TECHNICAL）` | `honour / MAG_Thunder_Reverberation / StatsFunctors#0` |
| `Self()` | `来源有效且与目标相同` | `honour / Projectile_AiHelper_KiResonation_Blast / SpellSuccess#1` |
| `Sharpshooter(context.Source)` | `来源满足神射手` | `honour / Sharpshooter_AllIn / Boosts#2` |
| `SizeEqualOrGreater(Size.Large)` | `目标体型为大型、巨型或超巨型` | `honour / Target_MAG_WeaponAction_GiantSubjugation / SpellSuccess#1` |
| `SpellAttackCheck()` | `满足法术威力判定` | `honour / MAG_Arcanist_Gloves_Passive / Boosts#2` |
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
| `SpellId('Projectile_LOW_RaphaelImp_EldritchBlast')` | `技能 ID 为 Projectile_LOW_RaphaelImp_EldritchBlast` | `honour / LOW_RaphaelImp_AgonizingBlast / Boosts#0` |
| `SpellId('Projectile_TWN_EldritchBlast_VlaakithKillers_1soul') and IsCharismaModifierPositive()` | `技能 ID 为 Projectile_TWN_EldritchBlast_VlaakithKillers_1soul 且 来源的魅力调整值 > 0` | `honour / AgonizingBlast_VlaakithKillers_Technical / Boosts#1` |
| `SpellId('Projectile_TWN_EldritchBlast_VlaakithKillers_2souls') and IsCharismaModifierPositive()` | `技能 ID 为 Projectile_TWN_EldritchBlast_VlaakithKillers_2souls 且 来源的魅力调整值 > 0` | `honour / AgonizingBlast_VlaakithKillers_Technical / Boosts#2` |
| `SpellId('Projectile_TWN_EldritchBlast_VlaakithKillers_3souls') and IsCharismaModifierPositive()` | `技能 ID 为 Projectile_TWN_EldritchBlast_VlaakithKillers_3souls 且 来源的魅力调整值 > 0` | `honour / AgonizingBlast_VlaakithKillers_Technical / Boosts#3` |
| `Summon() or Tagged('UNDEAD') or HasStatus('SG_Polymorph') or Tagged('CONSTRUCT') or Tagged('CREATURE_SPORE_SERVANT') or IsImmuneToStatus('KNOCKED_OUT')` | `召唤物判定（Summon） 或 具有标签 不死生物 或 具有状态 SG_Polymorph 或 具有标签 构装生物 或 具有标签 CREATURE_SPORE_SERVANT 或 免疫状态 KNOCKED_OUT` | `honour / Target_HinderingSmash / SpellSuccess#2` |
| `Tagged('ABERRATION') or Tagged('CELESTIAL') or Tagged('ELEMENTAL') or Tagged('FEY') or Tagged('FIEND') or Tagged('UNDEAD')` | `具有标签 ABERRATION 或 具有标签 CELESTIAL 或 具有标签 ELEMENTAL 或 具有标签 FEY 或 具有标签 邪魔 或 具有标签 不死生物` | `honour / Target_MAG_WeaponAction_EvilAndGoodSubjugation / SpellSuccess#1` |
| `Tagged('ACT2_HAV_ISOBEL',context.Target)` | `目标具有标签 ACT2_HAV_ISOBEL` | `honour / Target_HAV_TakingIsobel_MHA_Override_FlyingGhoul / SpellSuccess#2` |
| `Tagged('ACT2_TWN_HOSPITAL_NURSE',context.Source)` | `来源具有标签 ACT2_TWN_HOSPITAL_NURSE` | `honour / WPN_Bonesaw / Boosts#1` |
| `Tagged('ASTARION')` | `具有标签 ASTARION` | `honour / Target_LOW_Vampire_Claws_NonLethal / SpellSuccess#1` |
| `Tagged('DWARF', context.Source) and HasStatus('MAG_DWARVEN_THROWER_TECHNICAL', context.HitDescription.ThrownObject) and SizeEqualOrGreater(Size.Large)` | `来源具有标签 矮人 且 投掷物具有状态 MAG_DWARVEN_THROWER_TECHNICAL 且 目标体型为大型、巨型或超巨型` | `honour / Throw_FrenziedThrow / SpellSuccess#9` |
| `Tagged('DWARF', context.Source) and HasStatus('MAG_DWARVEN_THROWER_TECHNICAL', context.HitDescription.ThrownObject) and not SizeEqualOrGreater(Size.Large)` | `来源具有标签 矮人 且 投掷物具有状态 MAG_DWARVEN_THROWER_TECHNICAL 且 目标体型为无、微型、小型或中型` | `honour / Throw_FrenziedThrow / SpellSuccess#8` |
| `Tagged('DWARF', context.Target) or Tagged('GNOME', context.Target)` | `目标具有标签 矮人 或 目标具有标签 GNOME` | `honour / MAG_SMALL_CREATURE_SLAYER_BLESS / Boosts#0` |
| `Tagged('FEY', context.Target) or Tagged('HAG', context.Target) or Tagged('ABERRATION', context.Target) or Tagged('FIEND', context.Target)` | `目标具有标签 FEY 或 目标具有标签 HAG 或 目标具有标签 ABERRATION 或 目标具有标签 邪魔` | `honour / MAG_OUTER_ENTITY_SLAYER_BLESS / Boosts#1` |
| `Tagged('FIEND') or Tagged('UNDEAD')` | `具有标签 邪魔 或 具有标签 不死生物` | `honour / Target_MAG_WeaponAction_UndyingSubjugation / SpellSuccess#1` |
| `Tagged('FIEND')` | `具有标签 邪魔` | `honour / Target_Smite_Divine / SpellSuccess#3` |
| `Tagged('GITHYANKI', context.Target) or Tagged('ELEMENTAL', context.Target) or Tagged('ABERRATION', context.Target) or Tagged('FIEND', context.Target)` | `目标具有标签 GITHYANKI 或 目标具有标签 ELEMENTAL 或 目标具有标签 ABERRATION 或 目标具有标签 邪魔` | `honour / MAG_PLANE_SHIFTER_SLAYER_BLESS / Boosts#1` |
| `Tagged('GOBLIN')` | `具有标签 GOBLIN` | `honour / DEN_ETHEL_BREW / TickFunctors#1` |
| `Tagged('MONSTROSITY', context.Target)` | `目标具有标签 怪兽` | `honour / MAG_MonsterSlayer_Passive / Boosts#0` |
| `Tagged('PLANT')` | `具有标签 植物` | `honour / Target_Blight / SpellSuccess#1` |
| `Tagged('SHADOW', context.Target) or not HasObscuredState(ObscuredState.Clear)` | `目标具有标签 SHADOW 或 非（目标遮蔽状态为无遮挡）` | `honour / SCL_MastiffPoachers_Ring_Passive / Boosts#0` |
| `Tagged('SHADOW', context.Target)` | `目标具有标签 SHADOW` | `honour / MAG_SHADOW_RENDING / Boosts#0` |
| `Tagged('UNDEAD') or Tagged('FIEND')` | `具有标签 不死生物 或 具有标签 邪魔` | `honour / BURNING_HOLY / TickFunctors#1` |
| `Tagged('UNDEAD')` | `具有标签 不死生物` | `honour / Target_Smite_Divine / SpellSuccess#4` |
| `Tagged('UNDEAD', context.Target)` | `目标具有标签 不死生物` | `honour / MAG_UNDEAD_SLAYER_BLESS / Boosts#1` |
| `TargetSizeEqualOrSmaller(Size.Small) or Tagged('PLANT',context.Target) or Tagged('MYCONID',context.Target)` | `目标体型为微型或小型 或 目标具有标签 植物 或 目标具有标签 蕈人` | `honour / UND_DuergarRaft_PestKillerAxe / DefaultBoosts#1` |
| `UndeadOrFiend(Target) and HasActionResource('SpellSlot', 1,1, false, false, context.Source) and not HasActionResource('SpellSlot', 1,2, false, false, context.Source) and not HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | `UndeadOrFiend(Target) 且 HasActionResource('SpellSlot', 1,1, false, false, context.Source) 且 非（HasActionResource('SpellSlot', 1,2, false, false, context.Source)） 且 非（HasActionResource('SpellSlot', 1,3, false, false, context.Source)）` | `honour / Smite_Divine_Toggle / StatsFunctors#10` |
| `UndeadOrFiend(Target) and HasActionResource('SpellSlot', 1,2, false, false, context.Source) and not HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | `UndeadOrFiend(Target) 且 HasActionResource('SpellSlot', 1,2, false, false, context.Source) 且 非（HasActionResource('SpellSlot', 1,3, false, false, context.Source)）` | `honour / Smite_Divine_Toggle / StatsFunctors#8` |
| `UndeadOrFiend(Target) and HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | `UndeadOrFiend(Target) 且 HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | `honour / Smite_Divine_Toggle / StatsFunctors#6` |
| `UndeadOrFiend(context.Target)` | `目标是（不死生物 或 邪魔）` | `honour / Interrupt_Smite_Divine / Properties#1` |
| `context.HasContextFlag(StatsFunctorContext.OnAttacked) and HasStatus('MAGE_ARMOR') and IsLastConditionRollSuccess(ConditionRollType.ConditionSavingThrow) and not Self() and IsSavingThrow()` | `context.HasContextFlag(StatsFunctorContext.OnAttacked) 且 具有状态 MAGE_ARMOR 且 IsLastConditionRollSuccess(ConditionRollType.ConditionSavingThrow) 且 非（来源有效且与目标相同） 且 IsSavingThrow()` | `honour / MAG_Selunite_LunarProtection_Passive / StatsFunctors#0` |
| `context.HasContextFlag(StatsFunctorContext.OnDamaged) and HasStatus('SHIELD_OF_FAITH') and not Self()` | `context.HasContextFlag(StatsFunctorContext.OnDamaged) 且 具有状态 SHIELD_OF_FAITH 且 非（来源有效且与目标相同）` | `honour / MAG_DarkJusticiar_Armor_Protection_Passive / StatsFunctors#0` |
| `not ((HasAdvantage() or HasAllyWithinRange('SG_Incapacitated',1.5)) and not HasDisadvantage())` | `非（（具有优势 或 HasAllyWithinRange('SG_Incapacitated',1.5)） 且 非（具有劣势））` | `honour / Target_LOW_Guildhall_SneakyRiposte / SpellSuccess#1` |
| `not (Item() and (HasStatus('DEBRIS_THRESHOLD_GREATER') or HasStatus('DEBRIS_THRESHOLD') or HasStatus('DEBRIS_THRESHOLD_LESSER')))` | `非（Item() 且 （具有状态 DEBRIS_THRESHOLD_GREATER 或 具有状态 DEBRIS_THRESHOLD 或 具有状态 DEBRIS_THRESHOLD_LESSER））` | `honour / Projectile_Bag_Smokepowder / SpellSuccess#0` |
| `not Ally()` | `非（Ally()）` | `honour / Target_SteelWatcher_Biped_RetrievingShot / SpellSuccess#1` |
| `not Dead() and Combat() and not HasStatus('MAG_BARBARIAN_HIDE_DAMAGE_TECHNICAL')` | `非（Dead()） 且 战斗中（Combat） 且 非（具有状态 MAG_BARBARIAN_HIDE_DAMAGE_TECHNICAL）` | `honour / MAG_BARBARIAN_HIDE_TECHNICAL / TickFunctors#0` |
| `not Dead() and HasPassive('PotentCantrip',context.Source)` | `非（Dead()） 且 来源具有被动 PotentCantrip` | `honour / Target_BurstingSinew / SpellFail#0` |
| `not Dead()` | `非（Dead()）` | `honour / Target_BurstingSinew / SpellSuccess#0` |
| `not HasEvasion()` | `非（HasEvasion()）` | `honour / Target_END_AllyAbility_LorroakanArtillery / SpellSuccess#0` |
| `not HasHPPercentageEqualOrLessThan(99,context.Target) and HasPassive('PotentCantrip',context.Source)` | `非（目标生命值百分比 ≤ 99%） 且 来源具有被动 PotentCantrip` | `honour / Target_TollTheDead / SpellFail#0` |
| `not HasHPPercentageEqualOrLessThan(99,context.Target)` | `非（目标生命值百分比 ≤ 99%）` | `honour / Target_TollTheDead / SpellSuccess#0` |
| `not HasObscuredState(ObscuredState.Clear)` | `非（目标遮蔽状态为无遮挡）` | `honour / MAG_SHA_SharBlessing_Spear_Passive / Boosts#0` |
| `not HasPassive('PotentSpellcasting',context.Source)` | `非（来源具有被动 PotentSpellcasting）` | `honour / Projectile_ProduceFlame_Hurl / SpellSuccess#0` |
| `not HasPassive('PrimalStrike',context.Source)` | `非（来源具有被动 PrimalStrike）` | `honour / Projectile_Jump_Owlbear_Wildshape_Lunge / SpellSuccess#0` |
| `not HasPassive('SpiderWalk') and not Tagged('SPIDER')` | `非（HasPassive('SpiderWalk')） 且 非（具有标签 SPIDER）` | `honour / SPIDER_INFESTATION / TickFunctors#0` |
| `not HasStatus('BLADE_BARRIER_DAMAGE_RECEIVED') or StatusDurationLessThan(context.Source, 'BLADE_BARRIER_DAMAGE_RECEIVED', 0.1)` | `非（具有状态 BLADE_BARRIER_DAMAGE_RECEIVED） 或 StatusDurationLessThan(context.Source, 'BLADE_BARRIER_DAMAGE_RECEIVED', 0.1)` | `honour / BLADE_BARRIER_AURA / OnTickSuccess#0` |
| `not HasStatus('BLADE_BARRIER_DAMAGE_RECEIVED')` | `非（具有状态 BLADE_BARRIER_DAMAGE_RECEIVED）` | `honour / BLADE_BARRIER_AURA / OnApplySuccess#0` |
| `not HasStatus('BLEEDING')` | `非（具有状态 BLEEDING）` | `honour / Target_Multiattack_Slayer / SpellSuccess#1` |
| `not HasStatus('BURNING')` | `非（具有状态 BURNING）` | `honour / Target_LOW_Raphael_Gaze / SpellSuccess#1` |
| `not HasStatus('BURNING',context.Target)` | `非（目标具有状态 BURNING）` | `honour / Target_Multiattack_Elemental_Fire / SpellSuccess#0` |
| `not HasStatus('CHILLED',context.Target)` | `非（目标具有状态 CHILLED）` | `honour / Target_Multiattack_Elemental_Water / SpellSuccess#0` |
| `not HasStatus('DOWNED')` | `非（具有状态 DOWNED）` | `honour / MAG_FIRE_HEAT / TickFunctors#0` |
| `not HasStatus('END_DRAGONFIRE_WALL_DAMAGE_RECEIVED') or StatusDurationLessThan(context.Source, 'END_DRAGONFIRE_WALL_DAMAGE_RECEIVED', 0.1)` | `非（具有状态 END_DRAGONFIRE_WALL_DAMAGE_RECEIVED） 或 StatusDurationLessThan(context.Source, 'END_DRAGONFIRE_WALL_DAMAGE_RECEIVED', 0.1)` | `honour / END_DRAGONFIRE_WALL_AURA / OnTickSuccess#0` |
| `not HasStatus('END_DRAGONFIRE_WALL_DAMAGE_RECEIVED')` | `非（具有状态 END_DRAGONFIRE_WALL_DAMAGE_RECEIVED）` | `honour / END_DRAGONFIRE_WALL_AURA / OnApplySuccess#0` |
| `not HasStatus('INSECT_PLAGUE_TECHNICAL')` | `非（具有状态 INSECT_PLAGUE_TECHNICAL）` | `honour / INSECT_PLAGUE / OnApplySuccess#0` |
| `not HasStatus('MEPHIT_DAMAGE')` | `非（具有状态 MEPHIT_DAMAGE）` | `honour / Projectile_DeathBurst_Died_GreaseMephit / SpellSuccess#1` |
| `not HasStatus('PRONE',context.Target)` | `非（目标具有状态 PRONE）` | `honour / Target_Multiattack_Elemental_Earth / SpellSuccess#0` |
| `not HasStatus('SHIELD')` | `非（具有状态 SHIELD）` | `honour / Projectile_LOW_GithyankiProdigy_VacuumMissile / SpellProperties#0` |
| `not HasStatus('SHIELD_MASTER') or not HasActionResource('ReactionActionPoint', 1, 0, false)` | `非（具有状态 SHIELD_MASTER） 或 非（目标能支付 1 点反应资源（等级 0，按点数计，计入资源消耗修正））` | `honour / Projectile_HailOfThorns / SpellSuccess#1` |
| `not HasStatus('SHIELD_MASTER')or not HasActionResource('ReactionActionPoint',1,0,false)` | `非（具有状态 SHIELD_MASTER） 或 非（目标能支付 1 点反应资源（等级 0，按点数计，计入资源消耗修正））` | `honour / Projectile_HailOfThorns_5 / SpellSuccess#1` |
| `not HasStatus('SHOCKED',context.Target)` | `非（目标具有状态 SHOCKED）` | `honour / Target_Multiattack_Elemental_Air / SpellSuccess#0` |
| `not HasStatus('SLEEPING') and not HasStatus('SNEAKING', context.Source)` | `非（具有状态 SLEEPING） 且 非（来源具有状态 SNEAKING）` | `honour / Target_LOW_VampireBite / SpellProperties#0` |
| `not HasStatus('SPIRIT_GUARDIANS_DAMAGE_RECEIVED') or StatusDurationLessThan(context.Source, 'SPIRIT_GUARDIANS_DAMAGE_RECEIVED', 0.1)` | `非（具有状态 SPIRIT_GUARDIANS_DAMAGE_RECEIVED） 或 StatusDurationLessThan(context.Source, 'SPIRIT_GUARDIANS_DAMAGE_RECEIVED', 0.1)` | `honour / SPIRIT_GUARDIANS_NECROTIC / OnTickSuccess#0` |
| `not HasStatus('SPIRIT_GUARDIANS_DAMAGE_RECEIVED')` | `非（具有状态 SPIRIT_GUARDIANS_DAMAGE_RECEIVED）` | `honour / SPIRIT_GUARDIANS_NECROTIC / OnApplySuccess#0` |
| `not HasStatus('SPIRIT_GUARDIANS_DAMAGE_RECEIVED')or StatusDurationLessThan(context.Source,'SPIRIT_GUARDIANS_DAMAGE_RECEIVED',0.1)` | `非（具有状态 SPIRIT_GUARDIANS_DAMAGE_RECEIVED） 或 StatusDurationLessThan(context.Source,'SPIRIT_GUARDIANS_DAMAGE_RECEIVED',0.1)` | `honour / SPIRIT_GUARDIANS_NECROTIC_5 / OnTickSuccess#0` |
| `not HasStatus('SPREADING_SPORES_DAMAGE_RECEIVED')` | `非（具有状态 SPREADING_SPORES_DAMAGE_RECEIVED）` | `honour / SPREADING_SPORES_AURA / OnApplySuccess#0` |
| `not HasStatus('WALLOFFIRE_DAMAGE_RECEIVED') or StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED', 0.1)` | `非（具有状态 WALLOFFIRE_DAMAGE_RECEIVED） 或 StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED', 0.1)` | `honour / WALLOFFIRE_AURA / OnTickSuccess#0` |
| `not HasStatus('WALLOFFIRE_DAMAGE_RECEIVED')` | `非（具有状态 WALLOFFIRE_DAMAGE_RECEIVED）` | `honour / WALLOFFIRE_AURA / OnApplySuccess#0` |
| `not HasStatus('WALLOFFIRE_DAMAGE_RECEIVED_5') or StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED_5', 0.1)` | `非（具有状态 WALLOFFIRE_DAMAGE_RECEIVED_5） 或 StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED_5', 0.1)` | `honour / WALLOFFIRE_AURA_5 / OnTickSuccess#0` |
| `not HasStatus('WALLOFFIRE_DAMAGE_RECEIVED_5')` | `非（具有状态 WALLOFFIRE_DAMAGE_RECEIVED_5）` | `honour / WALLOFFIRE_AURA_5 / OnApplySuccess#0` |
| `not HasStatus('WALLOFFIRE_DAMAGE_RECEIVED_6') or StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED_6', 0.1)` | `非（具有状态 WALLOFFIRE_DAMAGE_RECEIVED_6） 或 StatusDurationLessThan(context.Source, 'WALLOFFIRE_DAMAGE_RECEIVED_6', 0.1)` | `honour / WALLOFFIRE_AURA_6 / OnTickSuccess#0` |
| `not HasStatus('WALLOFFIRE_DAMAGE_RECEIVED_6')` | `非（具有状态 WALLOFFIRE_DAMAGE_RECEIVED_6）` | `honour / WALLOFFIRE_AURA_6 / OnApplySuccess#0` |
| `not HasStatus('WALLOFICE_DAMAGE_RECEIVED')` | `非（具有状态 WALLOFICE_DAMAGE_RECEIVED）` | `honour / Projectile_Wall_Of_Ice_Explode / SpellSuccess#0` |
| `not HasStatus('WALLOFTHORN_DAMAGE_RECEIVED') or StatusDurationLessThan(context.Source, 'WALLOFTHORN_DAMAGE_RECEIVED', 0.1)` | `非（具有状态 WALLOFTHORN_DAMAGE_RECEIVED） 或 StatusDurationLessThan(context.Source, 'WALLOFTHORN_DAMAGE_RECEIVED', 0.1)` | `honour / WALLOFTHORN_AURA / OnTickSuccess#0` |
| `not HasStatus('WALLOFTHORN_DAMAGE_RECEIVED')` | `非（具有状态 WALLOFTHORN_DAMAGE_RECEIVED）` | `honour / WALLOFTHORN_AURA / OnApplySuccess#0` |
| `not IntelligenceGreaterThan(3)` | `非（IntelligenceGreaterThan(3)）` | `honour / Target_DevourIntellect / SpellSuccess#0` |
| `not IsInSunlight()` | `非（IsInSunlight()）` | `standard / DEN_Apprentice_DaggerOfShar_Passive / StatsFunctors#0` |
| `not IsInSunlight(context.Target)` | `非（IsInSunlight(context.Target)）` | `honour / DEN_Apprentice_DaggerOfShar / DefaultBoosts#1` |
| `not SavingThrow(Ability.Constitution, 11)` | `非（SavingThrow(Ability.Constitution, 11)）` | `honour / Target_LOW_PlagueShip_Sting_Imp / SpellSuccess#0` |
| `not SavingThrow(Ability.Constitution, 17)` | `非（SavingThrow(Ability.Constitution, 17)）` | `honour / Potion_OfGreatArcher_Passive / StatsFunctors#0` |
| `not SavingThrow(Ability.Constitution, SourceSpellDC())` | `非（SavingThrow(Ability.Constitution, SourceSpellDC())）` | `honour / Target_Bite_Gnoll_Fang / SpellSuccess#0` |
| `not SavingThrow(Ability.Constitution,12)` | `非（SavingThrow(Ability.Constitution,12)）` | `honour / Target_ZZZ_TestCase_SavingThrow / SpellProperties#1` |
| `not SavingThrow(Ability.Constitution,17)` | `非（SavingThrow(Ability.Constitution,17)）` | `honour / Target_InfernalDagger / SpellSuccess#0` |
| `not SavingThrow(Ability.Constitution,SourceSpellDC())` | `非（SavingThrow(Ability.Constitution,SourceSpellDC())）` | `honour / Target_Bite_TinySpider_Familiar / SpellSuccess#1` |
| `not SavingThrow(Ability.Dexterity, 13)` | `非（敏捷豁免成功（DC = 13））` | `honour / Shout_MAG_ChargedLightning_LightningAura / SpellSuccess#0` |
| `not SavingThrow(Ability.Dexterity, 13, false, false, context.Source)` | `非（来源的敏捷豁免成功（DC = 13，本次调用未指定优势或劣势））` | `honour / MAG_Lesser_Infernal_Plate_Armor_FireDamage_Passive / StatsFunctors#0` |
| `not SavingThrow(Ability.Dexterity, SourceSpellDC())` | `非（敏捷豁免成功（DC = 来源法术 DC））` | `honour / Projectile_BladeOfTheRime / SpellSuccess#1` |
| `not SavingThrow(Ability.Dexterity,12)` | `非（敏捷豁免成功（DC = 12））` | `honour / BLACKPOWDER_DETONATION / OnApplyFunctors#1` |
| `not SavingThrow(Ability.Intelligence, CalculateSpellDC(context.PreferredCastingAbility, GetSummoner(context.Source)))` | `非（SavingThrow(Ability.Intelligence, CalculateSpellDC(context.PreferredCastingAbility, GetSummoner(context.Source)))）` | `honour / HORRIFIC_VISAGE / OnApplyFunctors#0` |
| `not SavingThrow(Ability.Wisdom, 14)` | `非（SavingThrow(Ability.Wisdom, 14)）` | `honour / UND_NERE_COERCION / TickFunctors#0` |
| `not SavingThrow(Ability.Wisdom, ManeuverSaveDC())` | `非（SavingThrow(Ability.Wisdom, ManeuverSaveDC())）` | `honour / Projectile_MAG_Barbarian_Rage_EmotionalDamage_Explosion / SpellSuccess#0` |
| `not SpellId('Projectile_KineticArmor_Explode')` | `非（技能 ID 为 Projectile_KineticArmor_Explode）` | `honour / UND_ADAMANTINEGOLEM_HARDCORE / Boosts#1` |
| `not Summon() and not Tagged('UNDEAD') and not HasStatus('SG_Polymorph') and not Tagged('CONSTRUCT') and not Tagged('CREATURE_SPORE_SERVANT') and not IsImmuneToStatus('KNOCKED_OUT') ` | `非（召唤物判定（Summon）） 且 非（具有标签 不死生物） 且 非（具有状态 SG_Polymorph） 且 非（具有标签 构装生物） 且 非（具有标签 CREATURE_SPORE_SERVANT） 且 非（免疫状态 KNOCKED_OUT）` | `honour / Target_HinderingSmash / SpellSuccess#1` |
| `not Summon() and not Tagged('UNDEAD') and not HasStatus('SG_Polymorph') and not Tagged('CONSTRUCT') and not Tagged('CREATURE_SPORE_SERVANT') and not IsImmuneToStatus('KNOCKED_OUT')` | `非（召唤物判定（Summon）） 且 非（具有标签 不死生物） 且 非（具有状态 SG_Polymorph） 且 非（具有标签 构装生物） 且 非（具有标签 CREATURE_SPORE_SERVANT） 且 非（免疫状态 KNOCKED_OUT）` | `honour / Target_OpeningAttack / SpellSuccess#1` |
| `not Tagged('ACT2_HAV_ISOBEL',context.Target)` | `非（目标具有标签 ACT2_HAV_ISOBEL）` | `honour / Target_HAV_TakingIsobel_MHA_Override_FlyingGhoul / SpellSuccess#0` |
| `not Tagged('ACT2_TWN_BREWER_ALLY')` | `非（具有标签 ACT2_TWN_BREWER_ALLY）` | `honour / Shout_MixChangeExplosion_Acid_Brewer / SpellProperties#0` |
| `not Tagged('ALIGN_GOOD')` | `非（具有标签 ALIGN_GOOD）` | `honour / Zone_TrumpetOfSparkles_Hollyphant / SpellSuccess#0` |
| `not Tagged('ASTARION')` | `非（具有标签 ASTARION）` | `honour / Target_LOW_Vampire_Claws_NonLethal / SpellSuccess#0` |
| `not Tagged('BANITE') and not Tagged('ACT3_WYR_GORTASH')` | `非（具有标签 BANITE） 且 非（具有标签 ACT3_WYR_GORTASH）` | `honour / Projectile_WYR_CrushingFist_Gortash_FallingFist / SpellSuccess#0` |
| `not Tagged('FIEND') and not Tagged('UNDEAD')` | `非（具有标签 邪魔） 且 非（具有标签 不死生物）` | `honour / Target_Smite_Divine / SpellSuccess#2` |
| `not Tagged('GOBLIN')` | `非（具有标签 GOBLIN）` | `honour / DEN_ETHEL_BREW / TickFunctors#0` |
| `not Tagged('PLANT')` | `非（具有标签 植物）` | `honour / Target_Blight / SpellSuccess#0` |
| `not Tagged('SKELETON')` | `非（具有标签 SKELETON）` | `honour / Shout_SHA_Skeleton_DarkCelebration / SpellProperties#0` |
| `not Tagged('TORCH')` | `非（具有标签 火把）` | `honour / BURNING / TickFunctors#0` |
| `not UndeadOrFiend(Target) and HasActionResource('SpellSlot', 1,1, false, false, context.Source) and not HasActionResource('SpellSlot', 1,2, false, false, context.Source) and not HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | `非（UndeadOrFiend(Target)） 且 HasActionResource('SpellSlot', 1,1, false, false, context.Source) 且 非（HasActionResource('SpellSlot', 1,2, false, false, context.Source)） 且 非（HasActionResource('SpellSlot', 1,3, false, false, context.Source)）` | `honour / Smite_Divine_Toggle / StatsFunctors#4` |
| `not UndeadOrFiend(Target) and HasActionResource('SpellSlot', 1,2, false, false, context.Source) and not HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | `非（UndeadOrFiend(Target)） 且 HasActionResource('SpellSlot', 1,2, false, false, context.Source) 且 非（HasActionResource('SpellSlot', 1,3, false, false, context.Source)）` | `honour / Smite_Divine_Toggle / StatsFunctors#2` |
| `not UndeadOrFiend(Target) and HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | `非（UndeadOrFiend(Target)） 且 HasActionResource('SpellSlot', 1,3, false, false, context.Source)` | `honour / Smite_Divine_Toggle / StatsFunctors#0` |
| `not UndeadOrFiend(context.Target)` | `非（目标是（不死生物 或 邪魔））` | `honour / Interrupt_Smite_Divine / Properties#0` |
