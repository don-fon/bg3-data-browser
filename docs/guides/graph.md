# 维护伤害联动图

## 伤害引用链

`npm run stats:refresh` 在全量索引上分别构建两种规则的引用关系。`data/graph/sources.json` 只维护词条 key 到候选 Stats ID 种子及 Wiki 链接的目录；文本条目、变体关系和来源由引用图自动推导，不再使用 `localizationEntries`。候选列表顺序不决定代码区的展示顺序。

- [解析引用](../../packages/references/index.js) 按有效字段区分授予能力、施加状态、条件检查和 `using` 继承边；继承边与引用边都记录 PAK 文件/行号，可用 `locate` / `codeAt` / `referencesOf` / `path` 双向回查。来源检索只用授予关系反查物品，不把检查某个状态的装备当作提供该状态的物品。
- [生成引用链](../../packages/references/trace-stats.mjs) 先列伤害字段，再列关联定义和说明字段。相同代码只出现一次。若同一条目同时包含结算和说明，二者在首段合并显示。`discoverTexts()` 从种子条目与 `using` 继承边自动选择文本代表、过滤共享通用动作与辅助被动；`sourceRoutes()` 自动收集全部物品归属和法术/技能来源，不再要求唯一物品。
- 点击图中示例在当前详情区打开对应词条。联动图和代码词条共用目录、搜索、变体选择和面包屑。重复访问已有词条会回到原位置。按住 Ctrl 或 Cmd 点击可在新标签页打开。
- 荣誉模式生成引用链时会过滤因覆盖清空引用字段而失效的种子辅助条目：例如 `GAPING_WOUND` 的荣誉覆盖写入 `Passives ""` 后，`GapingWound_Passive` 与仅由该被动授予的 `GAPING_WOUND_DAMAGE` 不再出现在荣誉引用链中；`Phalar_Aluve_Shriek` 荣誉下清空 `Passives` 后同样不再展示对应的雷鸣被动。非荣誉模式仍保留这些步骤。
- 伤害识别忽略 `AI_ONLY:` 前缀的 functor 片段，不再把仅含 AI_ONLY 伤害的字段当作玩家可触发的伤害来源。例如非荣誉的 `GAPING_WOUND` 只在关联步骤中作为挂载 `GapingWound_Passive` 的状态出现，伤害结算从 `GAPING_WOUND_DAMAGE.OnApplyFunctors` 开始；荣誉模式仍由 `Boosts DamageTakenBonus(2)` 作为伤害步骤。
- 扩展 functor 字段解析：将 `WeaponFunctors`、`ThrowableSpellSuccess/Properties`、`OnApplySuccess/Fail`、`OnTickSuccess/Fail`、`ToggleOn/OffFunctors`、`OriginSpell*`、`Success`/`Failure` 纳入 grant/check 边解析；因此能追踪女妖之弓→`FRIGHTENED`、灾祸短剑→`BANE`、轻语系列→`SILENCED`、投掷→`PRONE_AFTER_THROW`、心灵遥控→`TELEKINESIS_TECHNICAL`，`MAG_Fire_Heat_Convergence_Passive.ToggleOnFunctors` 也进入 provider 阶段。
- 将猩红诡计的两种伤害拆为独立能力：`Crimson_Mischief_Vicious`（猩红残暴：优势攻击额外 7 穿刺；标准来自被动，荣誉来自武器改写条件）与 `Crimson_Mischief`（弱肉强食：目标生命值 ≤50% 时武器额外 1d4 穿刺，文本来自 `MAG_WYR_Orin_Bhaalist_Dagger_Passive`）。荣誉模式武器 `DefaultBoosts` 被改写后不再包含 1d4，游戏内说明仍展示“弱肉强食”，属于荣誉模式该被动不生效的已知问题（wiki 也有记录）；荣誉图只展示实际生效的“猩红残暴”。
- [物品模板](../../scripts/extract/root-templates.py) 按 LSF 节点父索引读取 GameObjects 下的 `StatusList`、`Attributes.SkillID` 及使用动作中的 `Attributes.StatsId`（`OnUseActions` / `OnUsePeaceActions`），并按 Stats 的 `RootTemplate` UUID 与模板 `MapKey` 配对，同时汇总同一 UUID 的各模板变体引用；模板缺少文本字段时沿 `ParentTemplateId` 继承链解析 `DisplayName` / `Description`，并记录实际提供文本的模板文件。`MAG_TheClover_Scimitar`、`MAG_Surgeon_Bonesaw`、`MAG_JusticiarArmor_Gloves` 等此前缺失文本的物品已补全；浮窗中的十六进制偏移相对于解压后的 LSF 文件。
- [引用检查](../../tests/references.test.mjs) 核对每组的结算入口、关联字段、原文句柄、代码行号、可达性、继承边及自动文本/来源选择。字段关系只证明存在静态引用，不能验证游戏运行时的伤害结算。

## 修改图谱

1. 在 `data/graph/sources.json` 维护来源 ID、游戏数据路径和 Wiki 地址。以游戏数据为分类依据，Wiki 用于跳转和可用性旁证。
2. 在 `packages/damage/rules.js` 的 `attackRules` 中按规则和攻击方式维护数据。`getGraph` 保留内部渠道。图中伤害来源显示武器、徒手、投掷、法术、法术·武器和其他，触发伤害段及加值的兜底标签用通用。同类点击显示可能联动的并集，分句链接仍按实际渠道高亮。武器豁免（weaponSave）与召唤箭雨（spellNormal）按武器公式关联限定加值，泛型加值分开判断。攻击指使用法术攻击掷骰的非法术动作。魔法飞弹和普通豁免法术同属法术·普通。其它仅用于非法术且非攻击的伤害，缺少判定依据时留空。图谱按分句，保留各条目的适用范围，再按直接前置和后置集合合并节点。边的顺序为触发方、被触发方。新增节点应至少参与一条边。
3. `web/pages/damage-graph/layout.js` 使用 ELK.js 自动计算有向图节点位置与正交连线路径，并按每张卡片的左右端口分配连接点；`ResizeObserver` 检测单张卡片尺寸变化后自动重排并重绘箭头。在 `web/pages/damage-graph/graph.css` 调整样式，保持 SVG 连线层不拦截鼠标。
4. `web/pages/damage-graph/graph-view.js` 负责节点渲染、连线和高亮。Vue 详情页通过 `DamageGraph.vue` 按需加载 `bg3-assets/graph.js`。触发伤害段的分区标题显示为 `OnDamage → DealDamage(n)` 和 `OnDamaged → DealDamage(n)`，匹配及链接定位仍使用原事件名。选中节点时显示直接上游及所有可达下游。点击标题或卡片空白处固定，再点一次或按 Esc 取消。[代表项](../../packages/damage/examples.js)优先选常用来源，两种模式共用一份清单，自动纳入荣誉模式全部触发伤害。入选来源在两种模式的所有适用伤害段和加值分区展示，非荣誉触发伤害只展示清单内的来源。分类行末的「…」表示仅列出部分示例，合并显示的近远程变体均计入已展示项。每种模式下，每个节点、公式的每个非空分类至少展示一个代表项。合并近远程变体后只有 1～2 项的分类全部展示，所有成员自动加入两种模式的共用清单。即使唯一候选是血钱等冷门技能，也要加入共用清单。测试按完整数据逐类检查覆盖情况。已核对的同源伤害一起展示，按当前模式保留各自的分区和渠道。图中示例的间隔号两侧不留空格，如「轰鸣剑·移动雷鸣段」。只有合并为同一链接的近远程变体才省略后缀。分开展示时统一保留「·近战」「·远程」，例如荣誉模式二等伤害段的「印记斩·远程」和三等伤害段的「印记斩·近战」。总览优先链接到共同技能组，没有技能组时默认进入近战变体，从指定变体进入时链接回该变体。可唯一对应常规装备时跳转到该物品模板。完整词条集合用于计算联动及侧栏检索。从伤害链接进入时，临时补入所选条目和同源分支，保留原有示例。
5. 在 `tests/graph.test.mjs` 添加关键联动断言，然后运行 `npm test`。
