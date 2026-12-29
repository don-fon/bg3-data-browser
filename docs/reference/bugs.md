# 游戏 Bug 记录

只记录游戏数据或运行表现与说明不一致的问题。项目自身的解析、翻译和界面缺陷由测试和提交记录跟踪。编号固定，按原因建档，同一问题的继承变体共用编号。以下规则范围指已核对的 Stats 定义，截图未注明游戏难度。

## BG3-001 · 卑劣短棒漏写额外伤害

- 范围　荣誉、非荣誉。证据为武器定义。
- 现象　物品说明未列出主手武器攻击额外造成的 1d6 穿刺伤害。
- 依据　Gustav.pak 的 `GustavDev/Stats/Generated/Data/Weapon.txt` 中，`TWN_RatCatcher.WeaponFunctors` 为 `DealDamage(1d6,Piercing)`。这是说明遗漏，不能据此认定额外伤害本身不应存在。

## BG3-002 · 猩红诡计的弱肉强食在荣誉规则下失效

- 范围　仅荣誉。证据为基础定义与荣誉覆盖对照。
- 现象　荣誉模式下“弱肉强食”的 1d4 穿刺伤害不生效。
- 依据　`MAG_TheCrimson_Shortsword.DefaultBoosts` 在 Gustav.pak 的 `Honour/Stats/Generated/Data/Weapon.txt` 被优势时的 7 穿刺伤害整段覆盖，未保留非荣誉的 1d4 条件。参见[引用链审计](../audits/reference-chain-audit.md)。两个图谱入口共用同一提示，不将问题扩展到其他使用同名被动的武器。

## BG3-003 · 土元素多重攻击第二击丢失钝击类型

- 范围　荣誉、非荣誉。证据为原始定义、DX11 指令模拟与实测。
- 现象　面板（../evidence-roll/functor-syntax/earth-tooltip.png）两击均为钝击，日志（../evidence-roll/functor-syntax/earth-log.png）只给第一击标了钝击，第二击有伤害但未显示属性。
- 依据　`Target_Multiattack_Elemental_Earth.SpellSuccess` 的两个 Cast2 分支各多一个右括号，DealDamage 都在伤害表达式后提前闭合，`,Bludgeoning)` 留在调用外。[模拟](../research/damage/functor-syntax/README.md)读到类型 0，修正括号后为 3。尚未验证钝击抗性和免疫如何结算。

## BG3-004 · 土元素多重攻击的倒伏判定差异

仅保留实测和代码记录。两项对照技能在两套规则中均未确认玩家可用来源，无法据此认定土元素也应检查整个状态组，详情页不标为 Bug。

- 范围　荣誉、非荣誉。证据为原始定义与玩家对照实测。
- 现象　冰面倒伏（../evidence-roll/functor-syntax/earth-ice.png）首击仍为 2d4+5（../evidence-roll/functor-syntax/earth-ice-roll.png），直接施加 PRONE（../evidence-roll/functor-syntax/earth-prone.png）后为 4d4+5。翻倍的是伤害骰数，力量调整值只加一次。
- 依据　同一技能的两击均检查 `HasStatus('PRONE',context.Target)`，没有检查 `SG_Prone`。对照 `Target_JugularStrike_Panther.SpellSuccess` 和 `Target_Multiattack_HookHorror.TargetConditions`，两者都检查状态组 `SG_Prone`。冰面状态的实际 ID 未直接读取，其他同名状态未逐一测试。第二击未展开骰数明细。此问题与 BG3-003 的括号错误独立。

## BG3-005 · 恶毒嘲笑的第二条条件未被解析

- 范围　荣誉、非荣誉。证据为[DX11 指令模拟与原文对照](../research/damage/functor-syntax/README.md)，已观察卡尔豁免成功后的反应。
- 现象　`Target_ViciousMockery.SpellFail` 两条 IF 之间误用逗号。强力戏法半伤分支正常，后一条施加 `SAVED_AGAINST_HOSTILE_SPELL` 的语句被忽略。内存中换为分号后可解析两条。
- 继承范围　`Target_LOW_ViciousMockery_Trap`、`Target_EPI_DivineViciousMockery`、`Target_HAG_ViciousMockery`、`Target_DirtyTrick_Vicious`。不能由此断言其他机制也不会施加该状态。

### BG3-005 的剧情脚本证据

两套规则下，`SAVED_AGAINST_HOSTILE_SPELL` 是隐藏的 BOOST，未定义属性加成或伤害。以下路径均在 Shared.pak 的 `Mods/Shared/Story/RawFiles/Goals/` 下。

- `GLO_Spells.txt` 第 99–106 行将该状态映射到 Assault。第 472–483 行监听 StatusApplied，要求施法者属于 DB_PartyMembers，目标是队外角色，然后调用 `PROC_CRIME_TryRegisterAssaultLikeCrime(_Caster,_Character,_StoryID,"")`。
- `_CRIME_CrimeTriggers.txt` 第 3454–3468 行检查目标不在战斗、双方存活、没有忽略袭击等条件，再调用 PROC_CrimeRegisterAssault。
- `GLO_GenericSceneManager.txt` 第 261–265 行另有同名过程分支，对登记场景中的 NPC 调用 PROC_SceneManager_HandleViolence，事件为 Attacked。

目标豁免成功且施法者没有 PotentCantrip 时，恶毒嘲笑漏掉的是这条袭击事件入口。

### BG3-005 的同目标对照

两次均由邪念对卡尔施放单体戏法，卡尔均通过感知豁免。

| 戏法 | SpellFail 分隔符 | 实测反应 |
| --- | --- | --- |
| 恶毒嘲笑（../evidence-roll/functor-syntax/mockery-cal.png） | 逗号 | 卡尔说“那是怎么回事？”，玩家确认未开战。 |
| 亡者丧钟（../evidence-roll/functor-syntax/toll-cal.png） | 分号 | 邪念开始交谈，伊卡隆喊“袭击！袭击！”，玩家确认触发犯罪反应。 |

Target_TollTheDead 在两套规则下都以分号分隔无强力戏法时施加标记的分支。实测差异支持脚本分析，但两次使用的是不同技能，未直接读取犯罪登记，也未实测四个继承变体。不能将未开战等同于未登记犯罪。

## BG3-006 · 四环灼热金属首次伤害只有 2d8

- 范围　两套规则的 `Target_HeatMetal_4.TooltipDamageList` 写 4d8，`SpellProperties` 却执行 `IF(Character()):DealDamage(2d8,Fire)`。四环叠加由 `Target_HeatMetal_Reapply_4` 单独执行 4d8。
- 玩家实测　首次（../evidence-roll/heat-metal/initial.png）掷 2d8 得 16，叠加（../evidence-roll/heat-metal/reapply.png）掷 4d8 得 15。魔法板甲各减 1，最终为 15 和 14。玩家另确认三环首次正常掷 3d8。
- 复查　二至六环首次只有四环的骰数与环位不符。MagmaMephit 的首次及叠加变体均为 2d8。

## BG3-007 · 五、六环灼热金属叠加伤害提示字段与执行值不符

- 范围　荣誉和非荣誉。仅涉及 `Target_HeatMetal_Reapply_5` 与 `Target_HeatMetal_Reapply_6`。
- 证据　两者的 `TooltipDamageList` 均为 3d8，`SpellProperties` 分别使用 5d8、6d8。
- 五环实测　技能面板（../evidence-roll/heat-metal/reapply5-tooltip.png）显示 3d8 火焰（3～24），战斗日志（../evidence-roll/heat-metal/reapply5-roll.png）显示 5d8 掷出 26，魔法板甲减免 1 后造成 25 点火焰伤害。
- 六环实测　玩家确认叠加伤害面板显示 3d8，实际掷 6d8 火焰伤害。此项为玩家文字反馈，未附截图。

## BG3-008 · 普通蒸汽云相邻时意外带电

- 展示位置　`SurfaceChange_Electrify` 的「地表邻接」表格下方。
- 范围　普通蒸汽云 `SurfaceWaterCloud`。DX11 在沃金休眠地实测，未分难度复测。
- 现象　永久云和限时云相邻时，未使用闪电技能也会出现带电蒸汽云。院外先有永久云，二楼先有限时云。两次的专注索引均为 0xFFFF。
- 依据　[引擎指令](../../tests/fixtures/steam/surface-propagation.asm)中 0x3029C5C 起的时长比较使两团云跳过合并。普通云的类别 13 在邻接时查找标记 1。DX11 在 0x2CD42D3 按云层类型读取 0x552C3D0，普通蒸汽云（39）与带电的水（2）、带电血液（5）同为 1，电蒸汽（40）却为 0。疑似将带电邻格标记配给了普通云。该标记仅解释邻接判定，普通云在转化前仍为 39。两次追踪均在 0x2FB19E0 捕获来自 0x3028DAC 的操作 3，随后记录到 39 → 40。见[院外记录](../../tests/fixtures/steam/waukeen-electrify.jsonl)、[二楼记录](../../tests/fixtures/steam/waukeen-upstairs-electrify.jsonl)和[地表研究](surfaces.md)。
- 反向漏判（模拟）　已有电蒸汽（40）时新铺普通云（39），`check_steam(12,12,False,65535,40)` 返回 `(0,False,0)`，无邻接起点。反向新铺电蒸汽按类别 13 找到普通云并选中普通云两格。直接重叠时两种顺序都得到 40。见 邻接模拟（../evidence-roll/surface-propagation.py） 和 [匹配记录](../research/surfaces/surface-propagation.json)。
- 水桶与炼金火焰　[DX11 追踪](../../tests/fixtures/steam/barrel-electrify.jsonl)中，20:14:03.183 创建永久水，.248 创建 18 秒火和 18 秒普通云 509，.281 再创建永久水和永久普通云 373。两云来源相同，专注索引均为 0xFFFF。合并检查后 .284 发起邻接操作 3，同一操作记录 39 → 40，.288 创建 12 秒电蒸汽 539。实例编号可复用。物品组合依据玩家测试上下文，追踪未记录物品 ID，圣水组合尚未对照。
- 边界　两团限时云在二楼实测正常合并。尚未证实邻接标记的设计意图，也未定位每个创建水或火的上游脚本。

## 待验证与已排除

- 待验证　`Target_Slam_Slayer`、`Target_Slam_Slayer_10`、`Slayer_Critical` 也检查具体的 PRONE。需要分别验证疾病与必定重击，暂不标 Bug。
- 已排除　恐狼啃咬的双冒号与单冒号在 DX11 模拟中结果相同，不标 Bug。

## 标注维护

数据查询页和联动图浮窗都将 Bug 标注放在描述与代码之间。两页共用[标注清单](../../packages/damage/bugs.js)和[样式](../../packages/damage/bugs.css)。每条使用相同的 Bug 标签和一句简短说明，按编号排序，点击「代码证据」查看 PAK 路径、有效字段原文或剧情脚本，截图和模拟边界保留在本文。地表按模板名匹配，其他数据查询按当前 Stats ID 匹配，模板使用所引用的 Stats ID。联动图按现有图谱入口匹配，不为标注新增节点。跨模式可见的提示须在正文写明适用规则。新增时同步登记编号、影响范围、证据和未验证部分。

[两页共用的证据展示](../../packages/damage/bug-view.js)将 Bug 与关联说明分开。亡者丧钟标为对照，SAVED_AGAINST_HOSTILE_SPELL 展示剧情脚本，弱肉强食说明仅关联猩红诡计。恶毒嘲笑变体引用原始定义，实测对象为基础戏法。

引擎证据在页面只显示游戏程序名和 RVA，运行时记录标为「实测追踪」。项目内的原始文件路径保存在 `sourceFile`，用于逐行校验。

刷新 Stats 时，[提取脚本](../../scripts/export/bug-evidence.mjs)从本地有效字段和 Shared.pak 剧情脚本生成[离线证据](../../data/rules/bug-evidence.json)。也可以在仓库根目录运行 `node scripts/export/bug-evidence.mjs "<游戏 Data 目录>"`。剧情脚本位置变更时先复核范围。测试会比对字段值与定义路径。
