# 主动与反应变体的关系核查

以 87d8ad0 生成的目录为准。荣誉、非荣誉各有 28 个同时包含技能与反应的变体组。扣除存在组内 InterruptPrototype 引用的 7 组，本次核查 21 组。两套规则的关系结论相同。下文保留此次核查的基线。现已应用引用和共同授予规则，两套规则各由 368 个变体组调整为 349 个。该数字包含动作、反应、被动和状态。

下表定位到 Public/<模块>/Stats/Generated/Data/Interrupt.txt 的字段行。Shared 和 SharedDev 在 Shared.pak，GustavX 在 GustavX.pak。匹配函数参数中的完整 ID，不依据 ID 前后缀。执行技能与授予技能是两类关系，不能将一次反应调用的任意技能一概视为变体。

## 13 组存在一对一的组内执行引用

| 组 | 模块及行 | 字段和函数 | 被调用的技能 |
|---|---|---|---|
| 风暴之心：闪电 | SharedDev 77 | Properties.CreateExplosion | Projectile_HeartOfTheStorm_Lightning |
| 风暴之心：雷鸣 | SharedDev 91 | Properties.CreateExplosion | Projectile_HeartOfTheStorm_Thunder |
| 诅咒护甲 | GustavX 28 | Success.UseSpell | Target_ArmorOfHexes |
| 受控混沌 | SharedDev 13 | Properties.UseSpell | Target_ControlledChaos |
| 语出惊人 | Shared 134 | Properties.UseSpell | Target_CuttingWords |
| 神圣誓忠 | GustavX 114 | Properties.UseSpell | Target_DivineAllegiance |
| 直觉魅惑 | SharedDev 104 | Success.UseSpell | Target_InstinctiveCharm |
| 反击 | Shared 338 | Properties.UseSpell | Target_Riposte |
| 风暴之怒 | SharedDev 1070 | Properties.UseSpell | Target_StormsFury |
| 心灵反冲 | SharedDev 136 | Properties.UseSpell | Target_TAD_PsionicBacklash |
| 灵能统御 | SharedDev 152 | Properties.UseSpell | Target_TAD_PsionicDominance |
| 风暴狂怒：闪电 | SharedDev 1087 | Properties.UseSpell | Target_WrathOfTheStorm_Lightning |
| 风暴狂怒：雷鸣 | SharedDev 1100 | Properties.UseSpell | Target_WrathOfTheStorm_Thunder |

这些配对适合在同一页区分反应与执行效果。反击的执行技能另有 LOW_Guildhall_SneakyRiposte 引用，不能反推唯一来源。

## 4 组由共同授予和效果对应支持

- 鲁莽攻击。Shared/Passive.txt 第 1392 行 RecklessAttack 同时 UnlockSpell 和 UnlockInterrupt。双方施加 RECKLESS_ATTACK，反应条件还排除了主动技能自身。
- 潇洒偷袭。GustavX/Passive.txt 第 497 行 SneakAttackSwitch 同时解锁近战、远程、普通反应及重击反应。四者使用 SneakAttack_Charge 和 LevelMapValue(SneakAttack)。
- 偷袭。Shared/Progressions/Progressions.lsx 记录 16f00e7f-12f6-4cff-b610-4ee738b02d62 通过列表 d84379aa-8bd1-41e5-a21c-242669151fae 授予近远程动作，同时授予 SneakAttack_Unlock，由其解锁两个反应。四者共享上述资源和等级映射。不能仅凭资源跨组并入潇洒偷袭。
- 真菌感染。职业升级记录 c3becf07-a557-405f-ba5d-a3d5d52819c2 同时授予主动技能和被动 FungalInfestation，后者解锁反应。SharedDev 下 Spell_Target.txt 第 3788 行与 Interrupt.txt 第 1168 行均消耗 FungalInfestationCharge 和 ReactionActionPoint。反应经 Status_BOOST.txt 第 2217 行 FUNGALINFESTATION_TECHNICAL 的 OnApplyFunctors 召唤，双方目标模板均为 c7a75636-a101-4920-a603-58efb6558bcb。升级记录相同本身不足以归组。

## 3 组是有条件的后续动作

蜜蜂军团、水母云、飞蛾疾风的传送反应都施加 GATHERED_SWARM_TELEPORT。GustavX/Status_BOOST.txt 第 410 行起的 Boosts 使用 HasPassive 分别检查 Swarmkeeper_Bee、Swarmkeeper_Jellyfish、Swarmkeeper_Moth 和 MightySwarm，解锁普通或强力传送，共六个目标。普通反应由对应基础被动授予，强力反应经对应状态及强化被动授予。可按条件确定配对，但这是先取得状态再获得可用动作。现保留来源与派生，不凭共享中间状态合并六条路径。

## 1 组需要修正配对

GustavX/Interrupt.txt 第 325、335 行分别明确调用：

- ACCURSED_SPECTER → Interrupt_RightBehindYou → Target_RightBehindYou_Specter
- SHADOWINFUSION_SPECTER → Interrupt_RightBehindYou_Hound → Target_RightBehindYou_Hound

原先「在你身后」将两个反应与猎犬动作编成三项组，幽魂动作单列。现按实际调用分成两对，保留各自的召唤物来源。
