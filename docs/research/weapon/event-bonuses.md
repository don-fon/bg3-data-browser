# 触发伤害与限定加值逐条核查

按有效定义逐分句统计，含继承、非常规和未挂载的定义。条件以原文为准。下表只判断普通 Throw_Throw 的入口，其他 Throw 技能须另看攻击类型及法术标志。候选仅表示通过渠道初筛。

## 荣誉

触发分句 32 条，涉及 30 个定义。另列四等分句 7 条。

| 加值函数 | 分句 |
| --- | --- |
| `CharacterUnarmedDamage()` | 45 |
| `CharacterWeaponDamage()` | 103 |
| `EntityThrowDamage()` | 19 |
| `WeaponDamage()` | 107 |

图谱标入投掷渠道的触发项为 `Craterflesh_Gloves`、`LightningDischarge`、`batch:MAG_Druid_Ironvine_Shield_Passive`。

| 事件 | 定义 | 普通投掷 | 原始条件与分句 |
| --- | --- | --- |
| OnDamage | `ColossusSlayer` | 四等，排除加值 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and not HasMaxHP()`<br>`IF(IsAttackType(AttackType.MeleeWeaponAttack)):DealDamage(1d8, MainMeleeWeaponDamageType,,,0,,true,true)` |
| OnDamage | `ColossusSlayer` | 四等，排除加值 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and not HasMaxHP()`<br>`IF(IsAttackType(AttackType.RangedWeaponAttack)):DealDamage(1d8, MainRangedWeaponDamageType,,,0,,true,true)` |
| OnDamage | `ColossusSlayer` | 四等，排除加值 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and not HasMaxHP()`<br>`IF(IsAttackType(AttackType.MeleeOffHandWeaponAttack)):DealDamage(1d8, OffhandMeleeWeaponDamageType,,,0,,true,true)` |
| OnDamage | `ColossusSlayer` | 四等，排除加值 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and not HasMaxHP()`<br>`IF(IsAttackType(AttackType.RangedOffHandWeaponAttack)):DealDamage(1d8, OffhandRangedWeaponDamageType,,,0,,true,true)` |
| OnDamage | `WoodWoad_MagicClub` | 要求近战 | `IsMeleeAttack() and Tagged('WOODWOAD_CLUB',GetActiveWeapon())`<br>`DealDamage(3d4, MainMeleeWeaponDamageType,true)` |
| OnDamage | `MartialAdvantage` | 要求武器攻击 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and HasAllyWithinRange('SG_Incapacitated',2)`<br>`IF(IsAttackType(AttackType.MeleeWeaponAttack)):DealDamage(2d6, MainMeleeWeaponDamageType)` |
| OnDamage | `MartialAdvantage` | 要求武器攻击 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and HasAllyWithinRange('SG_Incapacitated',2)`<br>`IF(IsAttackType(AttackType.RangedWeaponAttack)):DealDamage(2d6, MainRangedWeaponDamageType)` |
| OnDamaged | `GapingWound_Passive` → `GAPING_WOUND_DAMAGE` | 常规入口已替换 | `IsAttack()`<br>`ApplyStatus(GAPING_WOUND_DAMAGE, 100, 0)`<br>`DealDamage(2, Piercing)` |
| OnDamage | `FinishingStrike` | 候选，查原来源 | `HasHPPercentageWithoutTemporaryHPLessThan(50, context.Target) and Character()`<br>`DealDamage(2d6,Slashing)` |
| OnDamaged | `Scar_Agave_Gur` | 要求近战 | `not Dead() and HasHPPercentageWithoutTemporaryHPLessThan(60, context.Target) and not IsRedirectedDamage() and IsMeleeAttack()`<br>`DealDamage(SWAP, 2d8, Piercing)` |
| OnDamage | `Goblin_FuryOfTheSmall` | 要求武器攻击 | `not Dead() and SizeEqualOrGreater(Size.Medium) and not HasStatus('GOBLIN_FURY_USED', context.Source)`<br>`IF(IsWeaponAttack()):DealDamage(1d6,MainWeaponDamageType)` |
| OnDamaged | `TAD_Displace_FallDamage` | 四等，排除加值 | `IsFallDamage() and not IsRedirectedDamage()`<br>`DealDamage(1d8,Psychic,Magical,,0,,true,true)` |
| OnDamage | `SCL_CrawlingClaw_Hardcore` | 候选，查原来源 | `IsUnarmedAttack()`<br>`DealDamage(1d6,Necrotic,Magical)` |
| OnDamage | `LOW_BlushingMermaid_Redcap_Buff` | 要求武器攻击 | `IsWeaponAttack()`<br>`DealDamage(1d12, Slashing)` |
| OnDamage | `LOW_Raphael_Cambions_ExtraDamage` | 要求武器攻击 | `IsWeaponAttack()`<br>`DealDamage(3d6, Piercing)` |
| OnDamaged | `MAG_Acid_AcidMeleeCounter_Cloak_Passive` | 要求近战 | `IsMeleeAttack() and not IsRedirectedDamage()`<br>`DealDamage(SWAP, 1d4, Acid,Magical)` |
| OnDamaged | `MAG_Druid_Ironvine_Shield_Passive` | 候选，查反击方 | `HasStatus('SHILLELAGH',GetActiveWeapon(context.Target, true)) and not IsRedirectedDamage()`<br>`DealDamage(SWAP, max(1,WisdomModifier), Piercing,Magical)` |
| OnDamage | `MAG_Critical_Force_Critical_Passive` | 候选，查原来源 | `IF(IsCritical()):DealDamage(1d6, Force,Magical)` |
| OnDamage | `Potion_OfGreatArcher_Passive` | 要求武器攻击 | `IsWeaponAttack() and IsRangedAttack()`<br>`IF(not SavingThrow(Ability.Constitution, 17)):DealDamage(2d6, Piercing)` |
| OnDamage | `Potion_OfTempus_Drawback_Passive` | 候选，查原来源（自身受伤） | `DealDamage(SELF, 1d4, Force,Magical)` |
| OnDamaged | `MAG_SingingSword_Bane_ThunderDamage_Passive` | 常规入口已替换 | `HasDamageEffectFlag(DamageFlags.Hit) and not IsRedirectedDamage()`<br>`DealDamage(1d4, Thunder,Magical)` |
| OnDamage | `MAG_LifeStealingCritical_Passive` | 四等，排除加值 | `AttackedWithPassiveSourceWeapon() and IsCritical() and not Tagged('CONSTRUCT', context.Target) and not Tagged('UNDEAD', context.Target)`<br>`DealDamage(10, Necrotic,Magical,,0,,true,true)` |
| OnDamage | `MAG_ForcefulSneakAttack_Passive` | 四等，排除加值 | `SpellId('Target_SneakAttack') or SpellId('Projectile_SneakAttack') or SpellId('Interrupt_SneakAttack')`<br>`DealDamage(1d4, Force,Magical,,0,,true,true)` |
| OnDamaged | `MAG_DarkJusticiar_Armor_Protection_Passive` | 候选，查原来源（自身受伤） | `IF(context.HasContextFlag(StatsFunctorContext.OnDamaged) and HasStatus('SHIELD_OF_FAITH') and not Self()):DealDamage(SELF, 1d4, Necrotic,Magical)` |
| OnDamage | `MAG_Cunning_HandCrossbow_Combo_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`DealDamage(1d4, Force,Magical)` |
| OnDamage | `MAG_ChargedLightning_LightningDischarge_Passive` → `MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE` | 经状态，重新初始化 | `HasStatus('MAG_CHARGED_LIGHTNING', context.Source) and not HasStatus('MAG_CHARGED_LIGHTNING_AURA_TECHNICAL', context.Source)`<br>`IF(not HasStatus('MAG_CHARGED_LIGHTNING_AURA_TECHNICAL', context.Source) and IsDischargingLightning(context.Source) and not HasStatus('MAG_CHARGED_LIGHTNING_LIGHTNING_DISCHARGE_ONCE_TECHNICAL', context.Source)):ApplyStatus(MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE, 100, 0)`<br>`DealDamage(1d8, Lightning, Magical)` |
| OnDamage | `DEN_HalsinBlade_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`DealDamage(SELF,1,Psychic,Magical)` |
| OnDamaged | `FOR_OwlbearCubs_Armor_Passive` | 候选，查反击方 | `not IsRedirectedDamage()`<br>`IF((HasDamageEffectFlag(DamageFlags.Hit) or HasDamageEffectFlag(DamageFlags.Critical)) and Tagged('UNDEAD',context.Source)):DealDamage(SWAP,1d6,Radiant,Magical)` |
| OnDamaged | `FOR_OwlbearCubs_Armor_Passive` | 候选，查原来源 | `not IsRedirectedDamage()`<br>`IF((HasDamageEffectFlag(DamageFlags.Hit) or HasDamageEffectFlag(DamageFlags.Critical)) and Tagged('BEAST',context.Source)):DealDamage(1d6,Radiant,Magical)` |
| OnDamage | `GOB_PainPriest_Axe_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`IF(HasHPPercentageWithoutTemporaryHPEqualOrMoreThan(50, context.Source)):DealDamage(SELF,1d6,Piercing,Magical)` |
| OnDamaged | `UND_Justiciar_ChainShirt_Magic_Passive` | 要求近战 | `not HasObscuredState(ObscuredState.Clear) and IsMeleeAttack() and not (IsMiss() or IsCriticalMiss()) and not IsRedirectedDamage()`<br>`DealDamage(SWAP, 1d4,Necrotic,Magical)` |
| OnDamage | `MAG_LowHP_IncreaseDamagePsychic_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)`<br>`DealDamage(1d4,Psychic,Magical)` |
| OnDamage | `MAG_LowHP_IncreaseDamagePsychic_Ranged_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)`<br>`DealDamage(1d4,Psychic,Magical)` |
| OnDamaged | `MAG_LowHP_CounterOnDamage_Passive` | 候选，查反击方 | `HasHPPercentageWithoutTemporaryHPLessThan(50, context.Target) and not IsRedirectedDamage()`<br>`DealDamage(SWAP,1d4,Piercing,Magical)` |
| OnDamaged | `MAG_INCREASED_DAMAGE_COLD_Passive` | 候选，查原来源 | `IsDamageTypeCold()`<br>`DealDamage(1,Cold,Magical)` |
| OnDamage | `MAG_ChargedLightning_ExtraDamage_Ring_Passive` | 候选，查原来源 | `IF(HasDamageDoneForType(DamageType.Lightning)):DealDamage(2,Lightning,Magical)` |
| OnDamage | `MAG_ChargedLightning_LightningDischargeSpell_Passive` | 要求法术 | `IsSpell() and not HasStatus('MAG_CHARGED_LIGHTNING_AURA_TECHNICAL', context.Source)`<br>`IF(IsDischargingLightning(context.Source)):DealDamage(1d6,Lightning,Magical)` |
| OnDamage | `MAG_ChargedLightning_ExtraDamageSpell_Passive` | 要求法术 | `IsSpell()`<br>`IF(HasDamageDoneForType(DamageType.Lightning)):DealDamage(2,Lightning,Magical)` |
| OnDamage | `MAG_ChargedLightning_LightningBlast_Passive` | 要求法术 | `IsSpell()`<br>`IF(HasDamageDoneForType(DamageType.Lightning)):DealDamage(MAG_CHARGED_LIGHTNING.Duration,Lightning,Magical)` |

### 投掷加值明细

| 定义 | 分句 | BoostConditions |
| --- | --- | --- |
| `Rage_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Bear_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Bear_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Eagle_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Eagle_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Elk_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Elk_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Tiger_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Tiger_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Wolf_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Wolf_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `ARM_MartialArtsLethality_1_Passive` | `EntityThrowDamage(1)` | — |
| `ARM_MartialArtsLethality_2_Passive` | `EntityThrowDamage(2)` | — |
| `LOW_Guildhall_DaggerThrower` | `EntityThrowDamage(8)` | — |
| `MAG_Harpers_RingOfProjection_Passive` | `EntityThrowDamage(1d4)` | — |
| `MAG_Monk_Magic_Gloves_Passive` | `EntityThrowDamage(1d4)` | — |
| `Rage_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `RAGE_GIANT` | `EntityThrowDamage(2)` | — |
| `RAGE_GIANT_2` | `EntityThrowDamage(3)` | — |

## 非荣誉

触发分句 49 条，涉及 44 个定义。另列四等分句 0 条。

| 加值函数 | 分句 |
| --- | --- |
| `CharacterUnarmedDamage()` | 45 |
| `CharacterWeaponDamage()` | 102 |
| `EntityThrowDamage()` | 19 |
| `WeaponDamage()` | 96 |

图谱标入投掷渠道的触发项为 `ForcefulSneak`、`Craterflesh_Gloves`、`LightningDischarge`、`batch:MAG_Druid_Ironvine_Shield_Passive`、`Phalar_Aluve_Shriek`、`Gaping_Wounds`。

| 事件 | 定义 | 普通投掷 | 原始条件与分句 |
| --- | --- | --- |
| OnDamage | `ColossusSlayer` | 要求武器攻击 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and not HasMaxHP()`<br>`IF(IsAttackType(AttackType.MeleeWeaponAttack)):DealDamage(1d8, MainMeleeWeaponDamageType)` |
| OnDamage | `ColossusSlayer` | 要求武器攻击 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and not HasMaxHP()`<br>`IF(IsAttackType(AttackType.RangedWeaponAttack)):DealDamage(1d8, MainRangedWeaponDamageType)` |
| OnDamage | `ColossusSlayer` | 要求武器攻击 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and not HasMaxHP()`<br>`IF(IsAttackType(AttackType.MeleeOffHandWeaponAttack)):DealDamage(1d8, OffhandMeleeWeaponDamageType)` |
| OnDamage | `ColossusSlayer` | 要求武器攻击 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and not HasMaxHP()`<br>`IF(IsAttackType(AttackType.RangedOffHandWeaponAttack)):DealDamage(1d8, OffhandRangedWeaponDamageType)` |
| OnDamage | `WoodWoad_MagicClub` | 要求近战 | `IsMeleeAttack() and Tagged('WOODWOAD_CLUB',GetActiveWeapon())`<br>`DealDamage(3d4, MainMeleeWeaponDamageType,true)` |
| OnDamage | `MartialAdvantage` | 要求武器攻击 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and HasAllyWithinRange('SG_Incapacitated',2)`<br>`IF(IsAttackType(AttackType.MeleeWeaponAttack)):DealDamage(2d6, MainMeleeWeaponDamageType)` |
| OnDamage | `MartialAdvantage` | 要求武器攻击 | `IsWeaponAttack() and HasDamageEffectFlag(DamageFlags.Hit) and HasAllyWithinRange('SG_Incapacitated',2)`<br>`IF(IsAttackType(AttackType.RangedWeaponAttack)):DealDamage(2d6, MainRangedWeaponDamageType)` |
| OnDamaged | `GapingWound_Passive` → `GAPING_WOUND_DAMAGE` | 经状态，重新初始化 | `IsAttack()`<br>`ApplyStatus(GAPING_WOUND_DAMAGE, 100, 0)`<br>`DealDamage(2, Piercing)` |
| OnDamage | `FinishingStrike` | 候选，查原来源 | `HasHPPercentageWithoutTemporaryHPLessThan(50, context.Target) and Character()`<br>`DealDamage(2d6,Slashing)` |
| OnDamaged | `Scar_Agave_Gur` | 要求近战 | `not Dead() and HasHPPercentageWithoutTemporaryHPLessThan(60, context.Target) and not IsRedirectedDamage() and IsMeleeAttack()`<br>`DealDamage(SWAP, 2d8, Piercing)` |
| OnDamage | `Goblin_FuryOfTheSmall` | 要求武器攻击 | `not Dead() and SizeEqualOrGreater(Size.Medium) and not HasStatus('GOBLIN_FURY_USED', context.Source)`<br>`IF(IsWeaponAttack()):DealDamage(1d6,MainWeaponDamageType)` |
| OnDamaged | `TAD_Displace_FallDamage` | 要求坠落伤害 | `IsFallDamage() and not IsRedirectedDamage()`<br>`DealDamage(1d8,Psychic,Magical)` |
| OnDamage | `SCL_CrawlingClaw_Hardcore` | 候选，查原来源 | `IsUnarmedAttack()`<br>`DealDamage(1d6,Necrotic,Magical)` |
| OnDamage | `LOW_BlushingMermaid_Redcap_Buff` | 要求武器攻击 | `IsWeaponAttack()`<br>`DealDamage(1d12, Slashing)` |
| OnDamage | `LOW_Raphael_Cambions_ExtraDamage` | 要求武器攻击 | `IsWeaponAttack()`<br>`DealDamage(3d6, Piercing)` |
| OnDamaged | `MAG_Acid_AcidMeleeCounter_Cloak_Passive` | 要求近战 | `IsMeleeAttack() and not IsRedirectedDamage()`<br>`DealDamage(SWAP, 1d4, Acid,Magical)` |
| OnDamage | `MAG_Blindside_Shortsword_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and HasAdvantage() and not HasDisadvantage()`<br>`DealDamage(1d8, Psychic,Magical)` |
| OnDamaged | `MAG_Druid_Ironvine_Shield_Passive` | 候选，查反击方 | `HasStatus('SHILLELAGH',GetActiveWeapon(context.Target, true)) and not IsRedirectedDamage()`<br>`DealDamage(SWAP, max(1,WisdomModifier), Piercing,Magical)` |
| OnDamage | `MAG_Critical_Force_Critical_Passive` | 候选，查原来源 | `IF(IsCritical()):DealDamage(1d6, Force,Magical)` |
| OnDamage | `Potion_OfGreatArcher_Passive` | 要求武器攻击 | `IsWeaponAttack() and IsRangedAttack()`<br>`IF(not SavingThrow(Ability.Constitution, 17)):DealDamage(2d6, Piercing)` |
| OnDamage | `Potion_OfTempus_Drawback_Passive` | 候选，查原来源（自身受伤） | `DealDamage(SELF, 1d4, Force,Magical)` |
| OnDamage | `MAG_TheCrimson_Vicious_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and HasAdvantage() and not HasDisadvantage()`<br>`DealDamage(7, Piercing,Magical)` |
| OnDamaged | `MAG_SingingSword_Bane_ThunderDamage_Passive` | 候选，查原来源 | `HasDamageEffectFlag(DamageFlags.Hit) and not IsRedirectedDamage()`<br>`DealDamage(1d4, Thunder,Magical)` |
| OnDamage | `MAG_LifeStealingCritical_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and IsCritical() and not Tagged('CONSTRUCT', context.Target) and not Tagged('UNDEAD', context.Target)`<br>`DealDamage(10, Necrotic,Magical)` |
| OnDamage | `MAG_ForcefulSneakAttack_Passive` | 限偷袭技能 | `SpellId('Target_SneakAttack') or SpellId('Projectile_SneakAttack') or SpellId('Interrupt_SneakAttack')`<br>`DealDamage(1d4, Force,Magical)` |
| OnDamaged | `MAG_DarkJusticiar_Armor_Protection_Passive` | 候选，查原来源（自身受伤） | `IF(context.HasContextFlag(StatsFunctorContext.OnDamaged) and HasStatus('SHIELD_OF_FAITH') and not Self()):DealDamage(SELF, 1d4, Necrotic,Magical)` |
| OnDamage | `MAG_Cunning_HandCrossbow_Combo_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`DealDamage(1d4, Force,Magical)` |
| OnDamage | `MAG_ChargedLightning_LightningDischarge_Passive` → `MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE` | 经状态，重新初始化 | `HasStatus('MAG_CHARGED_LIGHTNING', context.Source) and not HasStatus('MAG_CHARGED_LIGHTNING_AURA_TECHNICAL', context.Source)`<br>`IF(not HasStatus('MAG_CHARGED_LIGHTNING_AURA_TECHNICAL', context.Source) and IsDischargingLightning(context.Source) and not HasStatus('MAG_CHARGED_LIGHTNING_LIGHTNING_DISCHARGE_ONCE_TECHNICAL', context.Source)):ApplyStatus(MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE, 100, 0)`<br>`DealDamage(1d8, Lightning, Magical)` |
| OnDamage | `DEN_CapturedGoblin_MurderDagger_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and (HasStatus('SLEEPING') or HasStatus('SG_Sleeping_Magical') or HasStatus('SLEEP') or HasStatus('KNOCKED_OUT'))`<br>`DealDamage(1d4, Necrotic,Magical)` |
| OnDamage | `DEN_Apprentice_DaggerOfShar_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`IF(not IsInSunlight()):DealDamage(1d6,Necrotic,Magical)` |
| OnDamage | `UND_DuergarRaft_PestKillerAxe_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and (TargetSizeEqualOrSmaller(Size.Small) or Tagged('PLANT',context.Target) or Tagged('MYCONID',context.Target) )`<br>`DealDamage(1d6,Fire,Magical)` |
| OnDamage | `UND_Elder_Warpick_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`IF(HasStatus('UND_HARDWORK_TARGET', context.Target) and not (IsMiss() or IsCriticalMiss())):DealDamage(1d4, Piercing,Magical)` |
| OnDamage | `MAG_LowHP_IncreaseDamage_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)`<br>`DealDamage(1d4,Slashing,Magical)` |
| OnDamage | `MAG_LowHP_IncreasedSpellDamage_Passive` | 要求法术 | `HasSpellFlag(SpellFlags.Spell) and not IsCantrip() and HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)`<br>`DealDamage(1d4,Force,Magical)` |
| OnDamage | `MAG_Fire_IncreaseSlashingDamageToBurning_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`IF(HasStatus('BURNING',context.Target)):DealDamage(1d4,Slashing,Magical)` |
| OnDamage | `MAG_Fire_IncreasePiercingDamageToBurning_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`IF(HasStatus('BURNING',context.Target)):DealDamage(1d4,Piercing,Magical)` |
| OnDamage | `DEN_HalsinBlade_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`DealDamage(SELF,1,Psychic,Magical)` |
| OnDamaged | `FOR_OwlbearCubs_Armor_Passive` | 候选，查反击方 | `not IsRedirectedDamage()`<br>`IF((HasDamageEffectFlag(DamageFlags.Hit) or HasDamageEffectFlag(DamageFlags.Critical)) and Tagged('UNDEAD',context.Source)):DealDamage(SWAP,1d6,Radiant,Magical)` |
| OnDamaged | `FOR_OwlbearCubs_Armor_Passive` | 候选，查原来源 | `not IsRedirectedDamage()`<br>`IF((HasDamageEffectFlag(DamageFlags.Hit) or HasDamageEffectFlag(DamageFlags.Critical)) and Tagged('BEAST',context.Source)):DealDamage(1d6,Radiant,Magical)` |
| OnDamage | `GOB_PainPriest_Axe_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon()`<br>`IF(HasHPPercentageWithoutTemporaryHPEqualOrMoreThan(50, context.Source)):DealDamage(SELF,1d6,Piercing,Magical)` |
| OnDamaged | `UND_Justiciar_ChainShirt_Magic_Passive` | 要求近战 | `not HasObscuredState(ObscuredState.Clear) and IsMeleeAttack() and not (IsMiss() or IsCriticalMiss()) and not IsRedirectedDamage()`<br>`DealDamage(SWAP, 1d4,Necrotic,Magical)` |
| OnDamage | `MAG_LowHP_IncreaseDamagePsychic_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)`<br>`DealDamage(1d4,Psychic,Magical)` |
| OnDamage | `MAG_LowHP_IncreaseDamagePsychic_Ranged_Passive` | 普通投掷无对应攻击武器 | `AttackedWithPassiveSourceWeapon() and HasHPPercentageWithoutTemporaryHPEqualOrLessThan(50, context.Source)`<br>`DealDamage(1d4,Psychic,Magical)` |
| OnDamaged | `MAG_LowHP_CounterOnDamage_Passive` | 候选，查反击方 | `HasHPPercentageWithoutTemporaryHPLessThan(50, context.Target) and not IsRedirectedDamage()`<br>`DealDamage(SWAP,1d4,Piercing,Magical)` |
| OnDamaged | `MAG_INCREASED_DAMAGE_COLD_Passive` | 候选，查原来源 | `IsDamageTypeCold()`<br>`DealDamage(1,Cold,Magical)` |
| OnDamage | `MAG_ChargedLightning_ExtraDamage_Ring_Passive` | 候选，查原来源 | `IF(HasDamageDoneForType(DamageType.Lightning)):DealDamage(2,Lightning,Magical)` |
| OnDamage | `MAG_ChargedLightning_LightningDischargeSpell_Passive` | 要求法术 | `IsSpell() and not HasStatus('MAG_CHARGED_LIGHTNING_AURA_TECHNICAL', context.Source)`<br>`IF(IsDischargingLightning(context.Source)):DealDamage(1d6,Lightning,Magical)` |
| OnDamage | `MAG_ChargedLightning_ExtraDamageSpell_Passive` | 要求法术 | `IsSpell()`<br>`IF(HasDamageDoneForType(DamageType.Lightning)):DealDamage(2,Lightning,Magical)` |
| OnDamage | `MAG_ChargedLightning_LightningBlast_Passive` | 要求法术 | `IsSpell()`<br>`IF(HasDamageDoneForType(DamageType.Lightning)):DealDamage(MAG_CHARGED_LIGHTNING.Duration,Lightning,Magical)` |

### 投掷加值明细

| 定义 | 分句 | BoostConditions |
| --- | --- | --- |
| `Rage_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Bear_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Bear_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Eagle_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Eagle_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Elk_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Elk_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Tiger_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Tiger_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Wolf_Rage_Boosts` | `EntityThrowDamage(2)` | `not HasHeavyArmor(context.Source)` |
| `TotemSpirit_Wolf_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `ARM_MartialArtsLethality_1_Passive` | `EntityThrowDamage(1)` | — |
| `ARM_MartialArtsLethality_2_Passive` | `EntityThrowDamage(2)` | — |
| `LOW_Guildhall_DaggerThrower` | `EntityThrowDamage(8)` | — |
| `MAG_Harpers_RingOfProjection_Passive` | `EntityThrowDamage(1d4)` | — |
| `MAG_Monk_Magic_Gloves_Passive` | `EntityThrowDamage(1d4)` | — |
| `Rage_Rage_Boosts_2` | `EntityThrowDamage(3)` | `not HasHeavyArmor(context.Source)` |
| `RAGE_GIANT` | `EntityThrowDamage(2)` | — |
| `RAGE_GIANT_2` | `EntityThrowDamage(3)` | — |
