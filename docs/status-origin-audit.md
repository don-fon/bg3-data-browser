# 查询页状态来源核查

按荣誉和非荣誉分别检查默认可见状态。原先两套规则同样有 15 项没有可见来源。补入授予路径后重新遍历全部可达定义，包括新增的召唤物状态。核查依据是本地 PAK 静态记录，未进行实机触发测试。

| 状态 ID | 核实结果 |
| --- | --- |
| EXTRA_ATTACK_THIRSTING_BLADE | 邪术师 5 级进度表授予 ThirstingBlade_Blade。另有 Target_MAG_FindFamiliar_Raven 将相同状态施加给召唤物科斯。保留两条入口。 |
| DRUNK_DRUNKEN_MASTER | 武僧（醉拳宗）3 级 CheekyTipple_Drunk 检查 SG_Drunk 后施加。 |
| RAGE_ARMOUR_MESSAGE | 野蛮人 1 级 Rage_Armour_Message 检查重甲。 |
| TAD_DISPLACE | TadpolePowersTree.lsx 中的 TAD_Displace 被动在 OnAttack 施加。 |
| MAG_WEAPON_ATTACK_ROLL_BONUS | 灾祸短剑、闪电誓缚战锤经隐藏状态和被动授予，两个来源均保留。 |
| VOID_AURA | Target_HungerOfHadar 的 Summon 参数。 |
| MAG_SHA_SELUNE_BLESSING_MOONMOTE_ALLY | MAG_SHA_SeluneBlessing_Spear → Target_SHA_SeluneBlessing_Moonfire → 召唤光环 → 友方效果。 |
| SPIKE_GROWTH | Target_SpikeGrowth 的 CreateSurface 生成 SpikeGrowth，Shared 根模板 SurfaceSpikeGrowth 的 StatusData.StatusId 指向该状态。 |
| COL_MYRKULITE_BLESSING | Act2_COL_Barracks.txt，祝福事件。 |
| CRE_MAG_LATHANDER_PUZZLE_BOON | Act1b_CRE_WeaponsPuzzle.txt，武器谜题奖励。 |
| COL_NECROMANCERCAGE_DRAIN | Act2_COL_NecromancerRoom.txt，囚笼吸收。 |

## 默认隐藏的四项

以下 ID 不再仅凭伤害图收录记录进入默认查询目录。若日后解析到真实的玩家授予路径，会正常进入目录。原始定义可用「包含隐藏内容」检查。没有据此修改伤害联动图。

| ID | 核查依据 |
| --- | --- |
| DIPPED_POISON | Act1_DEN_Misc.txt 给 DEN_BugbearNinja 和其武器施加，另有 NPC 蘸取。玩家 Target_Dip 在毒素地表使用 ALCH_TOXIN_BASIC_DIPPED。 |
| POISON_PURPLE_WORM_DIPPED | 只回溯到 POISON_PURPLE_WORM，现行物品使用 TOXIN_PURPLEWORM → TOXIN_PURPLEWORM_DIPPED。 |
| POISON_SERPENT_VENOM_DIPPED | 只回溯到 POISON_SERPENT_VENOM，现行物品使用 TOXIN_SERPENTVENOM → TOXIN_SERPENTVENOM_DIPPED。 |
| MAG_CQC_ARCANE_CHARGE | 未找到玩家授予。奥术强化之靴和静待良机施加 MAG_GISH_ARCANE_CHARGE。 |

## 复核

运行 stats:refresh 时，status-origins.py 会根据职业进度 UUID、威能树、剧情脚本和地表模板重新导出 [来源证据](../evidence-roll/status-origins.json)。查询页同时解析 Summon 的状态参数。共享状态沿可达的授予边穿过隐藏中间定义，保留多条来源，不将条件检查或继承当作授予。npm test 构建后核对两个目录的全部可见状态，并通过浏览器验证职业与召唤物的来源展示。
