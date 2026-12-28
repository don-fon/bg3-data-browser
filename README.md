# 博德之门 3 · 代码查询

[游戏 Bug 记录](docs/bugs.md) · [双页面使用与维护](docs/explorer.md) · 首次构建前请先从本机 PAK 刷新。

建议使用 Node.js 24。首次安装运行 `npm ci`。浏览器测试使用本机安装的 Google Chrome。

- `npm run dev` 启动[代码查询首页](http://127.0.0.1:5173/)，从目录搜索框下方打开[伤害联动图](http://127.0.0.1:5173/#mode=honour&id=damage-graph)。图谱在详情区按需加载，沿用目录、搜索和难度切换。重新点击目录入口可清除高亮。查询页、内嵌图谱或索引变更后需重启服务。
- `npm run build` 后双击上级目录的 `index.html` 进入代码查询。`bg3-explorer.html` 保留旧查询链接，`bg3-damage-riders.html` 可单独打开伤害联动图。离线使用时将这三个页面和 `bg3-assets/` 放在同一目录。源码中的 `index.html` 和 `src/graph.html` 分别是查询页和联动图的模板。
- `npm test` 先构建，再验证荣誉和非荣誉两张合并图的节点、连线、来源字段和浏览器交互。测试不会访问外部 Wiki，也不会运行游戏验证伤害结算。

[代码查询](docs/explorer.md) 按物品、武器、防具、动作、被动、反应和状态浏览。目录按当前规则下的 Stats 字段细分，同系列变体可切换。搜索名称、代码名或描述直接进入具体定义。职业和物品归属保留为来源信息。旧版独立联动图的侧栏仍按效果来源分组。旧版缓存升级时先运行下方 class-grants.py 命令以生成专长索引。

运行 npm run audit:visibility 导出可达路径和未匹配引用，见[升环与后续效果审计](docs/upcast-audit.md)。

## 从本机 PAK 刷新

收录口径、职业和状态来源、排除清单及局部刷新步骤见 [效果来源与正常游戏可用性](docs/effect-origins.md)。

依赖 Python、lz4、Pillow 和 Node.js。游戏更新后在项目目录执行以下命令。

```powershell
$data = "D:/SteamLibrary/steamapps/common/Baldurs Gate 3/Data"
npm run stats:refresh -- "$data"
npm run sources:classify
python -X utf8 evidence-roll/class-grants.py "$data"
npm test
```

刷新会重建本机全量索引 `.stats-cache/records.json`、图表精简数据 `src/entry-details.json`、批量词条和 [按有效字段扫描的结果](evidence-roll/effective-riders.tsv)。已有本机缓存和图集后，常规构建无需读取游戏文件。手工分类保存在 `evidence-roll/rider-groups.txt` 和 `packages/damage/rules.js`，扫描只校验机制字段，不执行游戏条件。

### 从项目根目录的 ES 模块查询

```js
import { stats } from "./evidence-roll/local-stats.mjs";

const spell = stats.get("Target_Smite_Divine_4", { honour: true });
console.log(spell.DisplayName, spell.Description, spell.DescriptionParams);
console.log(spell.TooltipDamageList, spell.SpellSuccess, spell.SpellFlags);
console.log(spell.raw("Description"), spell.origin("Description"));
console.log(spell.inheritanceChain());
```

网页使用 `src/stats.js` 中同名接口，只含图中条目及依赖。未指定 honour 时取非荣誉。ID 不存在时返回 undefined。文本属性返回中文模板，raw 保留游戏字段值，浮窗负责代入参数。origin 返回字段所在路径、行号及原值。二进制物品模板提供文件路径和文本句柄，无文本行号。inheritanceChain 按当前定义到祖先排列，missingParent 表示未找到的父 ID。

### 解析范围

按补丁文件名中的数字排序，同虚拟路径的后加载文件替换前一文件。项目使用 Shared、SharedDev、Gustav、GustavDev、GustavX 的模块顺序，荣誉模式再加载 Honour 和 HonourX。同名 using 回到上一层定义，其他 using 查找当前模式下的父条目。字段以最近的显式定义为准，空字符串会覆盖父值。模块顺序是本项目对已安装原版数据的建模，未模拟模组加载器或引擎运行时修改。物品模板限现有解析器支持的未压缩 LSF v7。

## 浮窗引用链

`npm run stats:refresh` 在全量索引上分别构建两种规则的引用关系。`src/sources.json` 只维护词条 key 到候选 Stats ID 种子及 Wiki 链接的目录；文本条目、变体关系和来源由引用图自动推导，不再使用 `localizationEntries`。候选列表顺序不决定代码区的展示顺序。

- [解析引用](packages/references/index.js) 按有效字段区分授予能力、施加状态、条件检查和 `using` 继承边；继承边与引用边都记录 PAK 文件/行号，可用 `locate` / `codeAt` / `referencesOf` / `path` 双向回查。来源检索只用授予关系反查物品，不把检查某个状态的装备当作提供该状态的物品。
- [生成引用链](evidence-roll/trace-stats.mjs) 先列伤害字段，再列关联定义和说明字段。相同代码只出现一次。若同一条目同时包含结算和说明，二者在首段合并显示。`discoverTexts()` 从种子条目与 `using` 继承边自动选择文本代表、过滤共享通用动作与辅助被动；`sourceRoutes()` 自动收集全部物品归属和法术/技能来源，不再要求唯一物品。
- [变体标签页](src/variants.js) 自动识别多伤害变体（元素、环位、档位、蜂群、偷袭、奥术箭等）并渲染为详情浮窗顶部的标签栏，同时控制技能描述和引用链内容，默认展示排序后的第一个变体；法术环位按低环优先，元素按 PAK 行号顺序，数字档位按档位升序。标签只展示该变体的伤害及专属步骤，公共来源和公共文本（如奥术射击容器）在各标签中保留。标签名直接使用游戏内 `DisplayName`；同名变体优先用游戏 `Description` 中自动提取的差异文本区分，不自行翻译。每个变体优先使用自身条目的本地化文本、`DescriptionParams` 与 `TooltipDamageList`，因此各环位的基础伤害加成可分别正确显示。
- 荣誉模式中的同 ID 覆盖条目在浮窗内只显示为一个折叠块：折叠行只展示荣誉文件的 PAK 路径，展开后是基础定义与荣誉覆盖合并后的有效字段表。荣誉记录显式声明的字段（包括显式清空的基础字段）按覆盖字段处理，左格使用暖色底加粗样式；其余继承字段保持原有左格样式。荣誉记录与基础定义原本位于不同阶段的步骤也合并到荣誉条目所在阶段，不再出现“荣誉覆盖 / 基础定义（继承）”分块标题。
- 荣誉模式生成引用链时会过滤因覆盖清空引用字段而失效的种子辅助条目：例如 `GAPING_WOUND` 的荣誉覆盖写入 `Passives ""` 后，`GapingWound_Passive` 与仅由该被动授予的 `GAPING_WOUND_DAMAGE` 不再出现在荣誉引用链中；`Phalar_Aluve_Shriek` 荣誉下清空 `Passives` 后同样不再展示对应的雷鸣被动。非荣誉模式仍保留这些步骤。
- 浮窗中的“物品定义”阶段超过 10 条时整段隐藏，避免大量同源物品平铺；10 条及以下仍正常展示。
- 伤害识别忽略 `AI_ONLY:` 前缀的 functor 片段，不再把仅含 AI_ONLY 伤害的字段当作玩家可触发的伤害来源。例如非荣誉的 `GAPING_WOUND` 只在关联步骤中作为挂载 `GapingWound_Passive` 的状态出现，伤害结算从 `GAPING_WOUND_DAMAGE.OnApplyFunctors` 开始；荣誉模式仍由 `Boosts DamageTakenBonus(2)` 作为伤害步骤。
- 当同一记录还包含非基础武器伤害时，字段高亮会弱化 `DealDamage(MainMeleeWeapon/MainRangedWeapon/...)` 这类基础武器伤害，只加粗该能力的重点伤害，例如爆裂箭只加粗 `DealDamage(2d6,Force...)`。
- 伤害阶段中，被当前链引用的目标片段也会加粗，例如仇恨灵光 `AURA_OF_HATE` 的 `AuraStatuses "IF(not Self() and (Tagged('UNDEAD') or Tagged('FIEND'))):ApplyStatus(AURA_OF_HATE_BUFF)"` 会高亮，明确 `AURA_OF_HATE_BUFF` 的来源关系。
- 左侧新增多级伤害来源侧边栏（`src/sidebar.js`），按最终来源分类并使用 `src/source-categories.json`（由 `npm run sources:classify` / `evidence-roll/classify-sources.mjs` 自动生成）。分类名称优先采用游戏内文本：顶层为 `物品`（子组 `箭矢` / `毒素` / `涂层` / `灵药`）、`装备`（子组 `近战武器` / `远程武器` / `盾牌` / `头部` / `披风` / `护甲` / `手套` / `靴子` / `护符` / `戒指`）、`法术`（子组 `戏法` / `1环` / `2环` / `3环` / `4环` / `5环` / `6环`，不再写“0环”）、`职业`、`专长`、`状态`、`通用`。顶层目录默认折叠，展开 `法术` 后再展开各环；搜索时自动展开匹配分组与环阶。支持按名称 / 英文 ID / 关键词检索，点击条目打开浮窗；浮窗不展示代码段，按伤害起点列出附伤机制（如博德安的巨人杀手展示“巨人杀手”与“巨人形态”）并合并同名来源的多个机制；每个机制各带“高亮”按钮，点击后关闭浮窗并在主图高亮对应链路；例如轰鸣剑会分别列出“移动时雷鸣伤害（1 / 5 / 11 级：1d8 / 2d8 / 3d8）”与“命中时雷鸣伤害（戏法升级，5 / 11 级：1d8 / 2d8）”；侧边栏随荣誉/非荣誉切换同步刷新，并适配窄屏堆叠布局。分类器按 Stats 的 `RootTemplate`/物品槽位、物品消耗类型、法术 `SpellSchool`/`IsSpell`/`Level` 及引用图最终归属判定，且**归入物品/装备类目的词条必须在代码中直接或经引用图包含物品定义**。为此根模板额外解析 `OnUsePeaceActions` / `OnUseActions` 的 `Attributes.StatsId`，把物品使用效果挂回物品定义；缺少直接引用的批处理来源（Basic Poison、Serpent Fang Toxin、Purple Worm Toxin、Selûne's Spear of Night）在 `rider-groups.txt` 中补入对应物品 ID。例如翼龙毒素归入 `物品 › 毒素`，火焰箭归入 `物品 › 箭矢`，锐利之油归入 `物品 › 涂层`，巨像灵药归入 `物品 › 灵药`，火球术归入 `法术 › 3环`，可学戏法归入 `法术 › 戏法`。分类器同时生成 `names` 显示名列表，侧边栏条目只显示游戏内本地化原文（如 `闪电充能`，不再拼接 `+1` 或 `· 满层放电 1d8` 等说明）；同一分类内相同原文只展示一次，多形态条目拆分为各自的游戏原文条目（如 `强力魔法` 与 `奥术蓄能` 分行）。归入 `法术` 分类的条目必须使用可学法术的原文名称（如 `轰鸣剑伤害` 状态归并显示为 `轰鸣剑`、`Enlarge` 显示为 `变巨术`）。通用武器被动如 `Overwhelm`（韧性）不归入具体装备，而是归入 `通用`。
- 扩展 functor 字段解析：将 `WeaponFunctors`、`ThrowableSpellSuccess/Properties`、`OnApplySuccess/Fail`、`OnTickSuccess/Fail`、`ToggleOn/OffFunctors`、`OriginSpell*`、`Success`/`Failure` 纳入 grant/check 边解析；因此能追踪女妖之弓→`FRIGHTENED`、灾祸短剑→`BANE`、轻语系列→`SILENCED`、投掷→`PRONE_AFTER_THROW`、心灵遥控→`TELEKINESIS_TECHNICAL`，`MAG_Fire_Heat_Convergence_Passive.ToggleOnFunctors` 也进入 provider 阶段。
- 将猩红诡计的两种伤害拆为独立能力：`Crimson_Mischief_Vicious`（猩红残暴：优势攻击额外 7 穿刺；标准来自被动，荣誉来自武器改写条件）与 `Crimson_Mischief`（弱肉强食：目标生命值 ≤50% 时武器额外 1d4 穿刺，文本来自 `MAG_WYR_Orin_Bhaalist_Dagger_Passive`）。荣誉模式武器 `DefaultBoosts` 被改写后不再包含 1d4，游戏内说明仍展示“弱肉强食”，属于荣誉模式该被动不生效的已知问题（wiki 也有记录）；荣誉图只展示实际生效的“猩红残暴”。
- [物品模板](evidence-roll/root-templates.py) 按 LSF 节点父索引读取 GameObjects 下的 `StatusList`、`Attributes.SkillID` 及使用动作中的 `Attributes.StatsId`（`OnUseActions` / `OnUsePeaceActions`），并按 Stats 的 `RootTemplate` UUID 与模板 `MapKey` 配对，同时汇总同一 UUID 的各模板变体引用；模板缺少文本字段时沿 `ParentTemplateId` 继承链解析 `DisplayName` / `Description`，并记录实际提供文本的模板文件。`MAG_TheClover_Scimitar`、`MAG_Surgeon_Bonesaw`、`MAG_JusticiarArmor_Gloves` 等此前缺失文本的物品已补全；浮窗中的十六进制偏移相对于解压后的 LSF 文件。
- 浮窗会高亮所有阶段的关联字段；带目标 ID 的代码片段可点击跳转到同一引用链内对应的目标条目定义并展开它。物品模板证据中的 `StatusList.Status.Object`、`Attributes.SkillID` 等引用目标同样以可点击代码片段呈现；未进入引用图的字段和更复杂 functor 表达式仍按原文展示。
- [引用检查](tests/references.test.mjs) 核对每组的结算入口、关联字段、原文句柄、代码行号、可达性、继承边及自动文本/来源选择。字段关系只证明存在静态引用，不能验证游戏运行时的伤害结算。

## 修改图谱

1. 在 `src/sources.json` 维护来源 ID、游戏数据路径和 Wiki 地址。以游戏数据为分类依据，Wiki 用于跳转和可用性旁证。
2. 在 `packages/damage/rules.js` 的 `attackRules` 中按规则和攻击方式维护数据。`getGraph` 保留内部渠道。图中伤害来源显示武器、徒手、投掷、法术、法术·武器和其他，触发伤害段及加值的兜底标签用通用。同类点击显示可能联动的并集，分句链接仍按实际渠道高亮。武器豁免（weaponSave）与召唤箭雨（spellNormal）按武器公式关联限定加值，泛型加值分开判断。攻击指使用法术攻击掷骰的非法术动作。魔法飞弹和普通豁免法术同属法术·普通。其它仅用于非法术且非攻击的伤害，缺少判定依据时留空。图谱按分句，保留各条目的适用范围，再按直接前置和后置集合合并节点。边的顺序为触发方、被触发方。新增节点应至少参与一条边。
3. `src/layout.js` 使用 ELK.js 自动计算有向图节点位置与正交连线路径，并按每张卡片的左右端口分配连接点；`ResizeObserver` 检测单张卡片尺寸变化后自动重排并重绘箭头。在 `src/graph.css` 调整样式，保持 SVG 连线层不拦截鼠标。
4. `src/graph-view.js` 负责节点渲染、连线和高亮。Vue 详情页通过 `DamageGraph.vue` 按需加载 `bg3-assets/graph.js`，独立页通过 `src/main.js` 调用同一渲染函数。触发伤害段的分区标题显示为 `OnDamage → DealDamage(n)` 和 `OnDamaged → DealDamage(n)`，匹配及链接定位仍使用原事件名。选中节点时显示直接上游及所有可达下游。点击标题或卡片空白处固定，再点一次或按 Esc 取消。[代表项](packages/damage/examples.js)优先选常用来源，两种模式共用一份清单，自动纳入荣誉模式全部触发伤害。入选来源在两种模式的所有适用伤害段和加值分区展示，非荣誉触发伤害只展示清单内的来源。分类行末的「…」表示仅列出部分示例，合并显示的近远程变体均计入已展示项。每种模式下，每个节点、公式的每个非空分类至少展示一个代表项。合并近远程变体后只有 1～2 项的分类全部展示，所有成员自动加入两种模式的共用清单。即使唯一候选是血钱等冷门技能，也要加入共用清单。测试按完整数据逐类检查覆盖情况。已核对的同源伤害一起展示，按当前模式保留各自的分区和渠道。图中示例的间隔号两侧不留空格，如「轰鸣剑·移动雷鸣段」。只有合并为同一链接的近远程变体才省略后缀。分开展示时统一保留「·近战」「·远程」，例如荣誉模式二等伤害段的「印记斩·远程」和三等伤害段的「印记斩·近战」。总览优先链接到共同技能组，没有技能组时默认进入近战变体，从指定变体进入时链接回该变体。可唯一对应常规装备时跳转到该物品模板。完整词条集合用于计算联动及侧栏检索。从伤害链接进入时，临时补入所选条目和同源分支，保留原有示例。
5. 在 `tests/graph.test.mjs` 添加关键联动断言，然后运行 `npm test`。

## TODO · 开放伤口 AI_ONLY 跳伤

- [ ] 验证 `GAPING_WOUND.TickFunctors` 的 `AI_ONLY:DealDamage(1,Piercing)` 触发条件：敌人被玩家挂上开放伤口后，是否会在过回合时跳 1 点穿刺伤害（类似燃烧）。
- [ ] 若会跳伤，验证该跳伤及其他 `AI_ONLY` 伤害能否触发“生死离别”等其他附伤；再决定是否把这类 AI 侧跳伤纳入引用链展示与来源统计。

## TODO · 闪电充能满层放电（1d8）

- [ ] 分别验证荣誉和非荣誉下，一次多伤害段攻击能否重复放电。追踪 `MAG_CHARGED_LIGHTNING_LIGHTNING_DISCHARGE_ONCE_TECHNICAL` 的生效和清除时机。加层被动的 `OncePerAttack` 不能用于判断放电次数。
- [ ] 追踪 `OnDamage → ApplyStatus → OnApplyFunctors → DealDamage(1d8, Lightning, Magical)`，对照元素箭爆炸段，核实能否继续触发尖啸、火热之欲等附伤。
- [ ] 若一次攻击最多放电一次，且后续触发能力与元素箭爆炸段一致，将满层放电视为左侧第二档独立伤害段，移除指向放电的入边并更新测试。验证前保留当前图。

[放电被动和状态原文](evidence-charges/data.txt) · [元素箭原文](evidence-charges/arrows.txt) · [引擎事件证据](evidence/README.md)

### 直接施加的状态

派生栏保留本词条通过 `ApplyStatus` 直接施加的状态，即使重新施展的技能也会施加它们。查看猎人印记的投掷附伤时，从 `Target_HuntersMark` 进入「猎人印记猎物」`HUNTERS_MARK`，再看「被引用」中的投掷 `Throw_Throw` 的 `SpellSuccess`。
