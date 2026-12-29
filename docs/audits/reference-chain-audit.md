# 引用链代码展示审计与问题清单

- 审计日期：2026-12-22
- 审计基线：`master` 分支 `7bab925`（侧边栏改动前；侧边栏改动位于 `backup/sidebar`，与本审计无关）
- 期望目标：浮窗中的代码展示按严谨引用链顺序排列：**伤害代码 → 关联定义 → 文本描述 → 结尾引用核对（如单一来源物品）→ 物品代码**，并由完善的解析框架自动生成，而不是逐条手工补链。
- 基准效果：`Dwarven_Thrower`（矮人投手）的四段链 `damage → link → description → item`。
- 审计方式：源码阅读 + 对 `data/graph/entry-details.json`（195 个词条 × 荣誉/非荣誉两种模式）、`data/records.json` 与 `docs/audits/effective-riders.tsv` 的静态统计分析；未访问游戏运行时。
- 更新说明：本审计正文保留基线快照；2026-12-22 已实施第一轮自动引用链改造，当前进展、已完成项与剩余问题见文末“后续进展”。

## 结论

当前引用链并非由统一的解析框架直接生成，而是：

1. 手动词条与文本条目清单（`data/graph/sources.json`、`data/rules/rider-groups.txt`）；
2. 字段白名单正则构造引用索引（`packages/references/index.js`）；
3. 单条最短路径 BFS + 大量特例合并（`packages/references/trace-stats.mjs`）；
4. 按固定阶段名分组渲染（`src/entry-details.js`）。

按“伤害步骤不含文本字段、存在独立 `description` 阶段、无重复 ID 步骤”的最低严格标准统计：

| 模式 | 接近矮人投手式的严格分离链 | 文本描述被合并进伤害首段 | 没有独立“文本描述”阶段 | 只有单个步骤 |
|---|---:|---:|---:|---:|
| 非荣誉 | 21 / 195 | 174 / 195 | 159 / 195 | 75 / 195 |
| 荣誉 | 17 / 195 | 146 / 195 | 133 / 195 | 63 / 195 |

当前状态不是个别条目遗漏，而是绝大多数条目都不符合目标链形态。

## 基准：矮人投手当前链路

当前 `Dwarven_Thrower` 的步骤：

1. `damage`：`Throw_Throw` 的 `SpellProperties` / `SpellSuccess` 命中 `MAG_DWARVEN_THROWER_TECHNICAL`
2. `link`：`MAG_DWARVEN_THROWER_TECHNICAL`
3. `description`：`MAG_PHB_DwarvenThrower_Passive` 的 `DisplayName` / `Description` / `DescriptionParams`
4. `item`：`MAG_PHB_DwarvenThrower_Warhammer`，通过根模板 `RootTemplate → MAG_DWARVEN_THROWER_TECHNICAL` 和 `PassivesOnEquip → MAG_PHB_DwarvenThrower_Passive` 接上

它之所以看起来正确，是因为伤害、文本和物品本来就是三个不同条目。即使该基准也存在瑕疵：

- `link` 行 `MAG_DWARVEN_THROWER_TECHNICAL` 没有任何字段高亮，是空占位行；
- `damage` 行的 `SpellSuccess` 同时出现无目标与有目标两条记录。

## 问题清单

### 1. 绝大多数条目把文本描述合并进伤害代码首段

相关实现：`packages/references/trace-stats.mjs` 中 `add()` 与 `row()`（约 L48–L75）及伤害/文本字段收集（约 L195–L212）。

- 同一条目中的 `DisplayName` / `Description` 会被直接加入伤害行，`row()` 只保留最高优先阶段，因此界面显示为 `01 伤害结算 · 含文本描述`，不再有独立的 `文本描述` 阶段。
- 受影响示例：`Caustic_Band`（腐蚀指环）、`Titanstring_Bow`、`Spellmight_Gloves`、`Hunters_Mark`、`Enlarge`、`Hex`、`Fire_Bolt`、`Fireball`、`Magic_Missile`、`Divine_Strike`，以及大量 `batch:` 词条。
- 典型对比：
  - `Caustic_Band`：`damage: ...Ring_Passive [Boosts, DisplayName, Description, DescriptionParams] → item: ...Ring`，没有 `文本描述` 阶段。
  - `Dwarven_Thrower`：`damage → link → description → item` 四段分离。
- `README.md` 当前把“若同一条目同时包含结算和说明，二者在首段合并”写成设计规则，这与“从伤害代码开始、到文本描述结尾”的目标直接冲突；需要先明确同一 Stats 条目同时包含代码与文本时的展示策略（拆成两个逻辑阶段，还是显式标注合并）。

### 2. 荣誉模式大量重复同一 ID 的步骤

相关实现：`packages/references/trace-stats.mjs` 中 `add()` 的继承层补行逻辑（约 L56–L75）。

- 当荣誉覆盖层与基础定义同 ID 时，会同时生成两条步骤。
- 荣誉下 **48 个词条**存在重复 ID 步骤；非荣誉下 1 个（`batch:BOOMING_BLADE_DAMAGE`）。
- **11 个词条**出现同一物品两行（荣誉覆盖 + 基础定义），如 `Caustic_Band`、`Titanstring_Bow`、`Ring_of_Flinging`、`ForcefulSneak`、`batch:MAG_OfArchery_Gloves_Passive`。
- 描述重复示例：`Thorn_Blade` 有两条 `MAG_Thorn_Blade_Passive`（基础定义 + 荣誉 `using` 行）；`Firestoker`、`Dragons_Grasp`、`Crimson_Mischief`、`Blooded_Greataxe` 等同样重复。
- 伤害与描述都被拆成多份，例如 `DivineSmite` 荣誉下变成 **21 步**：14 条 `damage`（覆盖层和基础层各一份）加 6 条 `description`（`Interrupt_Smite_Divine` 系列重复）；`DivineSmiteLow`、`DivineSmiteReaction`、`Thunderous_Smite`、`BanishingSmiteMelee` 也重复。
- `batch:BOOMING_BLADE_DAMAGE` 非荣誉下 `BOOMING_BLADE` 描述出现两次，来自 Gustav 与 GustavX 两个文件版本；当前只按路径去重，不按逻辑条目去重。

### 3. 多形态/多等级条目被平铺，不是一条链

相关实现：`packages/references/trace-stats.mjs` 的 `trace()`（约 L110–L194）与最终排序（约 L246–L258）。

- 每个命中的起点都被追加为 `damage` 行，最终只按阶段分组排序，同阶段内没有变异体、等级或元素分组关系。
- 非荣誉下 31 个词条有多个 `damage` 步骤，例如：
  - `DivineSmite`：10 个伤害条目平铺；
  - `Arrow_of_Lightning`：4 种元素箭；
  - `Markoheshkir`：6 种元素调谐，总计 17 步；
  - `Elemental_Affinity%3A_Damage`：5 种元素技术条目；
  - `ActiveSneak`：近战/远程两份；
  - `batch:ELEMENTAL_WEAPON_ACID`：10 个条目；
  - `batch:Interrupt_DivineStrike_Cold`：9 个条目（荣誉下 18 步）。
- 当前呈现更像“变体集合全部打印”，而不是带主从关系的单条引用链。

### 4. 物品反查规则会漏掉或放弃物品代码

相关实现：`packages/references/trace-stats.mjs` 的 `trace()` 中物品归属判定（约 L92–L109）。

- 只有反向授予关系满足 `owners.size === 1` 且没有独立文本时，才追加物品步骤。
- 只有 **77 / 78 个词条**有 `item` 阶段；117–118 个词条没有。
- 18 个词条因多个物品候选而全部丢弃，例如 `Hunters_Mark`（2 个候选）、`Dolor_Amarus`（4 个）、`Phalar_Aluve_Shriek`（2 个）、`Lightning_Charges`（7 个）、`Gaping_Wounds`（134 个）、`batch:BLEEDING`（141 个）、`batch:BURNING`（12 个）。
- 另有 14 个词条属于“有物品归属，但某个文本条目独立”而被 `independent` 标志整体否决；其中：
  - `batch:CRUSADERS_MANTLE_AURA` 只有一个归属 `MAG_Radiant_CrusaderMantle_Cloak`，仍未显示物品代码；
  - `batch:ACID_ARROW` 只有一个归属 `MAG_BasicEnchanted_Quarterstaff`，仍未显示物品代码。
- 多数物品 `item` 行只带 `PassivesOnEquip` 字段；根模板关联只出现在 3 个词条中：`Dwarven_Thrower`、`batch:MAG_GIANT_SLAYER_STRENGTH_BONUS`、`batch:MAG_FIRE_ALWAYS_DIPPED_FIRE`。

### 5. 根模板解析覆盖有限

相关实现：`scripts/extract/root-templates.py`。

- 当前仅支持 LSF v7、未压缩、metadata 为 0 或 2 的模板文件。
- 只读取 `GameObjects` 的 `Stats` / `DisplayName` / `Description` / `MapKey`。
- 只读取 `StatusList.Object` 这一种引用形式，未覆盖压缩/其他版本 LSF、LSX 及其他模板引用结构。
- 对 `data/records.json` 的统计：
  - 非 superseded 物品 ID 共 3139 个，有 `RootTemplate` 的 2704 个；
  - 能从根模板取到文本的 2443 个（约 90%），**261 个有 `RootTemplate` 却没取到模板文本**；
  - 有 `templateStatuses` 引用的物品 ID 仅 111 个；
  - 当前导出明细中的 163 个物品 ID 中，151 个没有任何 `templateStatuses`，18 个没有模板文本（多数是 `_Ring_Magic`、`_BaseWeapon` 这类抽象基类）。
- “矮人投手”的物品链恰好依赖这条窄解析路径，根模板解析不完整会直接限制同类物品链的自动生成。

### 6. 引用索引是字段白名单 + 正则，不是完整 Functor 解析

相关实现：`packages/references/index.js` 中字段正则、伤害/授予/条件判断（约 L40–L93）。

- 全量 Stats 扫描发现以下字段存在伤害或授予调用但不在当前字段覆盖范围内：
  - `WeaponFunctors`
  - `OnTickSuccess` / `OnTickFail`
  - `OnApplySuccess` / `OnApplyFail`
  - `ToggleOnFunctors` / `ToggleOffFunctors`
  - `OriginSpellSuccess` / `OriginSpellFail` / `OriginSpellProperties`
  - `ThrowableSpellSuccess` / `ThrowableSpellProperties`
  - `Success` / `Failure`
- 对当前 195 个图谱词条，真实影响包括：
  - `batch:MAG_BansheeBless_Passive` 的 `WeaponFunctors`；
  - `ThrowableSpellSuccess` 的授予边（涉及 `Throw`、`HuntersMarkThrow`、`Dwarven_Thrower`、`Elemental_Cleaver`）。
- 其余命中大多是 `Tooltip*` / `DescriptionParams`，这些本就应排除。
- 条件引用只匹配 `HasStatus` / `HasPassive` / `SpellId`，不识别否定条件及其他条件函数；引用链不是基于完整语法树生成。

### 7. 生成逻辑包含多处硬编码特例

相关实现：`packages/references/trace-stats.mjs`、`packages/references/index.js`、`packages/graph/localized-groups.js`、`data/graph/sources.json`。

- `routeTo()` 只返回 BFS 找到的第一条最短路径，同一条目的其他分支不会保留。
- 跳过逻辑根据 `variant`、`independentHit`、`explicitDescriptions` 决定是否忽略伤害起点，规则不透明。
- 容器法术只处理 `ContainerSpells`。
- 回合文本补链只在 `DescriptionParams` 缺失且文本匹配 `\[\d+\]回合` 时，才检查 `Passives` + `StatsFunctors`。
- `descriptionEntries()` 用 `RootSpellID`、`SpellSlotsGroup`、继承关系等启发式筛选文本条目。
- `localized-groups.js` 另有独立的参数格式化和文本去重逻辑，与 trace 的文本条目选择不是同一套解析结果。
- `data/graph/sources.json` 与 `data/rules/rider-groups.txt` 仍是手工清单；当前 195 个词条 = 72 个常规 + 123 个 `batch:`，批量归类共 137 处放置。
- `docs/audits/effective-riders.tsv` 中仍有 2447 条 `unclassified`（包含 NPC、系统条目等，不全是遗漏，但说明尚未由代码自动收口）。

### 8. 界面层只高亮伤害阶段字段

相关实现：`src/entry-details.js` 的 `appendTrace()`（约 L107–L118）。

- 只有 `stage === "damage"` 的字段会被传入高亮；`link`、`description`、`provider`、`item` 阶段虽然记录了 `field` / `target` / `handle`，渲染时传空数组，不显示引用字段的关联高亮。
- 因此即使数据层存在引用边，界面也难以看出“哪一行代码把上下一步接起来”。

### 9. 现有测试只验证弱约束

相关实现：`tests/references.test.mjs`。

当前测试只检查：

- 第一步是 `damage` 且含伤害函数；
- 阶段顺序不倒退；
- 路径唯一；
- 有连接图；
- 对 `Dwarven_Thrower`、`LightningDischarge` 等少数词条断言固定 ID 列表。

没有检查：

- 是否存在独立的 `description` 阶段（合并进伤害首段也能通过）；
- 是否有重复 ID 步骤（荣誉下 48 个词条重复也能通过）；
- 单一归属物品是否真的追加了 `item`（`CRUSADERS_MANTLE_AURA` 等不显示也能通过）；
- 多伤害变体是否应分组、同阶段内因果顺序是否正确；
- `link` 步骤是否为空占位；
- 一个词条的链是否真的按“伤害代码 → 文本描述 → 物品代码”完整走通。

## 建议的修复方向（尚未实施）

1. **Stats/Functor 语法解析层**：解析所有 functor 字段及 `ApplyStatus` / `AddPassive` / `UnlockSpell` 等调用的目标，统一产出 `damage`、`grant`、`check` 边，替代字段白名单正则。
2. **有效定义与图层合并**：荣誉覆盖只作为基础定义的字段覆盖注解，不把同一逻辑条目拆成多条展示行；同一 ID 跨包版本按有效定义合并。
3. **显式阶段模型**：明确区分“伤害代码”“关联定义”“文本描述”“来源引用”“物品定义”；对同一 Stats 条目同时包含伤害与文本的情况制定统一展示策略。
4. **物品归属与根模板**：补全根模板格式及 `StatusList` 之外的引用结构；对单物品来源稳定追加物品，对多候选来源给出候选或明确说明，而不是静默丢弃。
5. **黄金链测试**：按词条类别断言阶段完整性、无重复 ID、无空引用步骤、单物品归属存在，以及多形态条目的分组顺序。

## 后续进展（2026-12-22，第一轮自动引用链改造）

本轮针对审计中的“生成链依赖手工清单/旧启发式”问题做了基础重构，尚未解决阶段合并、图层重复和界面高亮等问题。

### 已完成

- **双向引用图纳入 `using` 继承边**（`packages/references/index.js`）
  - 每条继承边 `kind: "inherit"`、`field: "using"`，记录声明 `using` 的 PAK Stats 文件/行号以及父条目有效定义的位置。
  - `referencesOf`、`locate`、`codeAt`、`path` 均支持双向查询继承边；例如 `Projectile_ArrowOfDragonSlaying --using--> Projectile__ArrowOfXSlaying`。
- **`trace` 改为图驱动自动发现**（`packages/references/trace-stats.mjs`）
  - 新签名 `trace(index, primary, { seedUse })`，不再接收 `textIds`，也不读取 `sources.json` 或 `localizationEntries`。
  - 新增 `discoverTexts()`：从种子条目与引用图自动选择文本代表、去重同名能力、利用跨词条种子频次过滤通用共享动作（如通用 `Throw_Throw`），并过滤由伤害状态通过 `Passives` 附带的辅助被动。
  - 变体与使用关系直接由引用图的继承边生成：`inheritRoute` 判断伤害起点是否继承文本端点，并输出对应 `using` 步骤；箭矢示例的 `description: Projectile_ArrowOfDragonSlaying [using → Projectile__ArrowOfXSlaying]` 即由该边自动生成。
  - 来源继续由 `sourceRoutes()` 自动发现：保留全部物品归属与法术/技能来源，且来源检索使用所选文本组内的全部条目，避免荣誉模式丢失技术状态对应的物品来源。
- **移除手工 `localizationEntries`**
  - 从 `data/graph/sources.json` 删除全部手工 `localizationEntries` 字段（14 个词条）。
  - `scripts/export/export-stats.mjs` 的 `localization` 改为由 `discoverTexts()` 自动生成；`packages/graph/stats.js` 不再回退读取 `source.paths`。
  - `data/graph/sources.json` 目前只保留“词条 key → 候选种子条目 ID / Wiki 链接”的目录用途；它不再决定文本条目、变体或来源。
- **数据与测试**
  - 用本机缓存的 PAK 解析数据重新生成 `data/graph/entry-details.json`，重新构建页面。
  - `tests/references.test.mjs` 新增继承边双向定位、无 `localizationEntries` 断言，以及 `Dwarven_Thrower` / `Hex` / `Markoheshkir` / `Arrow_of_Dragon_Slaying` / `ForcefulSneak` 的自动文本选择断言；`npm test` 17 项全部通过。

### 本轮后的指标（与本审计基线对比）

- 词条总数仍为 195；来源覆盖：
  - 有物品来源：111 / 112（非荣誉 / 荣誉）
  - 有法术/技能等非物品来源：54 / 54
  - 两者皆无（多为自身即来源的法术/技能）：57 / 56
  - 多物品词条：26 / 38；最多物品来源：141 / 151
- 仍需解决的结构问题：
  - 同一 Stats 条目同时包含伤害代码与文本描述时，当前合并为首段 `01 伤害结算 · 含文本描述`（177 / 148 个词条）。**按 2026-12-22 澄清后的标准，这属于可接受展示，不再计为缺陷**；没有独立 `description` 阶段（162 / 137）本身也不代表缺失。
  - 多个 `damage` 步骤：33 / 36 个词条，最多 10 个
  - 空 `link` 占位步骤：3 个词条
  - 荣誉覆盖层与基础层同 ID 的步骤（非荣誉 2、荣誉 57 个词条）以及 `using` 继承步骤均视为有效引用链，不再计为缺陷。
  - 多伤害变体已接入标签页（两种模式各 24 个词条）：标签栏位于详情浮窗顶部，切换时同时更新技能描述和引用链代码。默认展示排序后的首个变体；法术环位按低环优先，元素差异按 PAK 行号排序，数字档位按档位升序；专属步骤随标签切换，公共步骤在各标签中保留。新增覆盖 `Swarmkeeper`、`batch:HUNTERS_MARK_SWARM_BEE`、`batch:ArcaneShot`、`Sneak_Attack`（含荣誉重击变体）；容器步骤 `ArcaneShot` 作为公共步骤保留。标签名使用游戏内汉化；同名变体用游戏描述自动提取的差异文本区分，多描述单组按标签顺序或差异词匹配到对应变体。每个变体优先从自身条目读取本地化文本、`DescriptionParams` 与 `TooltipDamageList` 计算加成，修复了主动至圣斩 1–3 环基础光耀伤害未随环位变化的问题（2d8 / 3d8 / 4d8），反应至圣斩描述参数也随环位变化。
- 荣誉覆盖展示已合并（`src/entry-details.js` / `web/pages/damage-graph/graph.css`）：同一 ID 的荣誉覆盖步骤与基础定义步骤在渲染前合并为单个折叠块，折叠行只展示荣誉文件的 PAK 路径，展开后通过 `stats.get(id, { honour: true })` 展示合并后的有效字段表；荣誉记录显式声明的字段（含显式清空的 `Passives ""`）标记为 `origin-override`，左格使用 `#ffe8cc` 底色、`#8a3f0c` 字色和加粗样式，其余继承字段标记为 `origin-inherited` 并保持原有左格样式。跨阶段的同 ID 基础步骤也并入荣誉条目所在阶段，移除“荣誉覆盖 / 基础定义（继承）”分块标题；测试覆盖了 `GAPING_WOUND`、反应至圣斩与 `Titanstring_Bow` 的合并字段、折叠路径和左格样式差异。
- 荣誉引用链过滤失效种子（`scripts/export/export-stats.mjs`）：`filterModeSeeds` 对每个词条比较标准模式与当前模式的 `grant` / `inherit` 可达性，过滤掉标准模式仅靠其他种子可达、但荣誉覆盖清空对应引用字段后失去链接且没有外部授予来源的辅助种子。`Gaping_Wounds` 荣誉下因此不再出现 `GapingWound_Passive` 和 `GAPING_WOUND_DAMAGE`，`Phalar_Aluve_Shriek` 荣誉下不再出现 `MAG_SingingSword_Bane_ThunderDamage_Passive`；两者非荣誉模式仍保留，并已补充断言。
- 物品定义步骤超过 10 条时整段隐藏（`src/entry-details.js`）：避免 `Gaping_Wounds` 等词条平铺上百个物品定义；10 条及以下保持原展示，已补充浏览器断言。
- 伤害识别忽略 `AI_ONLY:` 片段（`packages/references/index.js`）：`isDamageClause` 按分号拆分 functor 并跳过带 `AI_ONLY:` 的片段，避免把仅 AI 侧触发的伤害当作玩家伤害来源。非荣誉 `Gaping_Wounds` 的 `damage` 阶段因此只保留 `GAPING_WOUND_DAMAGE`，`GAPING_WOUND` 仅作为提供来源引用中的状态载体出现；荣誉模式仍保留合并后的 `GAPING_WOUND` 伤害步骤。
- 字段高亮弱化基础武器伤害（`src/entry-details.js`）：同一记录的激活字段若包含非基础武器伤害，则不再高亮 `DealDamage(MainMeleeWeapon/MainRangedWeapon/Offhand...Weapon/ThrownWeapon/...)` 片段，只保留该能力的重点伤害。例如 `Projectile_ArcaneShot_BurstingArrow` 的 `TARGET:DealDamage(MainRangedWeapon, MainRangedWeaponDamageType)` 不再加粗，重点高亮 `ARCANEBURSTING_DAMAGE` 的 `DealDamage(2d6,Force...)`。
- 伤害阶段同时高亮目标引用片段（`src/entry-details.js`）：例如 `AURA_OF_HATE.AuraStatuses` 的 `IF(not Self() and (Tagged('UNDEAD') or Tagged('FIEND'))):ApplyStatus(AURA_OF_HATE_BUFF)` 会加粗并可跳转到 `AURA_OF_HATE_BUFF`，说明后者是灵光施加的派生状态。
- 猩红诡计拆分为两个能力：`Crimson_Mischief_Vicious`（猩红残暴 7 穿刺；标准来自 `MAG_TheCrimson_Vicious_Passive.StatsFunctors`，荣誉来自 `Honour/Weapon.txt` 中 `DefaultBoosts` 的改写条件）与 `Crimson_Mischief`（弱肉强食：标准为 `DefaultBoosts` 中目标生命 ≤50% 时的 `WeaponDamage(1d4, Piercing)`，名称与描述来自 `MAG_WYR_Orin_Bhaalist_Dagger_Passive`，来源挂在武器 `PassivesOnEquip`）。荣誉模式 `Honour/Weapon.txt › MAG_TheCrimson_Shortsword.DefaultBoosts` 被改写为优势时 `WeaponDamage(7, Piercing)`，原 1d4 腿被整段覆盖；该被动在荣誉模式不生效（bg3.wiki 的 `Crimson_Mischief` 页面也记录为已知 bug），因此荣誉图只展示实际生效的“猩红残暴”。`sources.json` 支持可选的按模式 `seeds`，让荣誉 `Crimson_Mischief_Vicious` 通过武器种子把被动文本与荣誉武器伤害组合在一起；`flatWeaponBonus` 支持匹配带条件前缀的 `WeaponDamage(...)`。标准/荣誉图上的“攻击加成”与标准“被动”分别挂载对应能力，测试覆盖两者不再混在同一条引用链。
- 新增左侧多级伤害来源侧边栏（`src/sidebar.js` + `index.html` + `web/pages/damage-graph/graph.css` + `src/main.js`）：按最终来源分类，使用 `data/graph/source-categories.json`（`scripts/export/classify-sources.mjs` / `npm run sources:classify` 生成）映射全部 196 个词条，分类标签优先使用游戏内本地化文本。顶层为 `物品`（子组 `箭矢` / `毒素` / `涂层` / `灵药`）、`装备`（子组 `近战武器` / `远程武器` / `盾牌` / `头部` / `披风` / `护甲` / `手套` / `靴子` / `护符` / `戒指`）、`法术`（子组 `戏法` / `1环` / `2环` / `3环` / `4环` / `5环` / `6环`，戏法不再标注“0环”）、`职业`、`专长`、`状态`、`通用`。顶层与子组默认折叠，搜索时自动展开匹配分组；`物品` / `装备` / `法术` 使用两级可折叠结构。可学法术按 `SpellData` 的 `SpellSchool` + `IsSpell` + `Level` 分环；专长包含巨武器大师、神射手、酒馆殴斗者。分类器结合本地化文本精确匹配（忽略末尾空格与“的”）、引用图 `sourceRoutes` 物品归属、模板技能与使用状态处理异名，并强制校验**所有归入物品/装备类目的词条，其代码必须直接或经引用图包含物品定义**。根模板解析新增 `OnUsePeaceActions` / `OnUseActions` 中 `Attributes.StatsId`，将物品使用效果挂回物品定义；仍缺少直接引用的 4 个批处理来源在 `rider-groups.txt` 中补入对应物品 ID（`DIPPED_POISON`→`Solution_Toxin_Basic`、`POISON_SERPENT_VENOM_DIPPED`→`OBJ_SerpentVenom`、`POISON_PURPLE_WORM_DIPPED`→`OBJ_PurpleWormPoison`、`MAG_SHA_SELUNE_BLESSING_MOONMOTE_ALLY`→`MAG_SHA_SeluneBlessing_Spear`）。当前分类计数：箭矢 4、毒素 8、涂层 2、灵药 1、近战武器 44、远程武器 3、盾牌 1、头部 2、披风 2、护甲 7、手套 17、靴子 1、护符 4、戒指 6、法术 0–5 环共 36（其中戏法 7）、职业 40、专长 4、状态 11、通用 3。侧边栏条目显示名由 `source-categories.json` 的 `names` 映射提供（每个 key 对应原文名称列表），优先保留已在游戏内本地化文本中命中的原名；对规则/批处理里拼接的说明性标签（如 `闪电充能 +1`、`闪电充能 · 满层放电 1d8`）改用游戏内该条目的 `DisplayName` 原文 `闪电充能`。同一分类内相同原文去重（如两个闪电充能来源合并展示一行），多形态条目不拼接而是拆分为各自原文条目（如 `强力魔法` 与 `奥术蓄能` 分行）；归入 `法术` 分类的条目强制取对应可学法术的原文名称（如 `轰鸣剑伤害`→`轰鸣剑`、`Enlarge`→`变巨术`），不直接使用状态/效果名。支持名称 / ID / 关键词多词检索；点击来源条目打开浮窗，浮窗不展示代码段，按伤害起点列出附伤机制（如博德安的巨人杀手为“巨人杀手”与“巨人形态”），并将侧栏同分类同名去重时合并的多个来源键并入同一浮窗展示；轰鸣剑因此显示“移动时雷鸣伤害（1 / 5 / 11 级：1d8 / 2d8 / 3d8）”与“命中时雷鸣伤害（戏法升级，5 / 11 级：1d8 / 2d8）”两种机制；每个机制带“高亮”按钮，点击后关闭浮窗并在主图按节点与通道定位高亮对应链路、同步高亮侧栏行；模式切换时重建目录并重置选中状态；`#stage` 包裹画布以便侧栏占位后画布自适应缩放，窄屏改为上下布局。
- 根模板解析补全（`scripts/extract/root-templates.py` / `scripts/extract/extract-details.py`）：模板改为按 Stats 的 `RootTemplate` UUID 与模板 `MapKey` 配对，不再依赖 GameObjects 节点的 `Stats` 字段；文本字段缺失时沿 `ParentTemplateId` 递归继承 `DisplayName` / `Description`，并把证据路径指向实际提供字段的父模板文件；`StatusList`、`Attributes.SkillID` 与使用动作 `Attributes.StatsId`（`OnUseActions` / `OnUsePeaceActions`）也按模板 UUID 归属到物品，同一 UUID 的多个模板变体引用会合并保留。当前导出物品中仅剩 `_Foot`（全零 RootTemplate）没有模板文本，`MAG_TheClover_Scimitar`（苜蓿）、`MAG_Surgeon_Bonesaw`（骨锯）、`MAG_JusticiarArmor_Gloves`（暗夜法官手套）、`ARM_Robe_Body_1`（简易长袍）、`WPN_Dagger_Shar`（匕首）均已通过继承/UUID 配对取回文本，并有测试覆盖。
- 扩展 functor 字段解析（`packages/references/index.js`）：`functorFields` 新增 `WeaponFunctors`、`ThrowableSpellSuccess/Properties`、`OnApplySuccess/Fail`、`OnTickSuccess/Fail`、`ToggleOn/OffFunctors`、`OriginSpellSuccess/Fail/Properties`、`Success`/`Failure`，按与现有 `SpellSuccess`/`StatsFunctors` 相同的规则建立 grant / check 边。测试覆盖女妖之弓 `WeaponFunctors → FRIGHTENED`、灾祸短剑 `WeaponFunctors → BANE`、轻语巨剑/匕首/镰刀 `WeaponFunctors → SILENCED`、投掷 `ThrowableSpellSuccess → PRONE_AFTER_THROW`、心灵遥控 `ThrowableSpellProperties → TELEKINESIS_TECHNICAL`；导出引用链中 `MAG_Fire_Heat_Convergence_Passive.ToggleOnFunctors` 也已出现在 provider 阶段。
- 界面已接入所有阶段的关联字段高亮（`trace-field`）与目标 ID 代码片段点击跳转，可展开并定位同一引用链内的目标条目定义；只对引用图已识别的阶段和字段生效。
- 模板证据的结构化引用目标（`StatusList.Status.Object`、`Attributes.SkillID`，以及后续可通过 `relations` 数组扩展的其他模板字段）也会高亮并可跳转到链内目标；根模板解析器目前仍只产出已支持字段的引用。
- 剩余已知缺口（不影响大部分词条展示）：多伤害词条中，标准模式有 6 个、荣誉模式有 10 个尚未自动识别为变体或合并（标准：`Divine_Strike`、`ForcefulSneak`、`CRUSADERS_MANTLE_AURA`、`MAG_GIANT_SLAYER_STRENGTH_BONUS`、`MAG_CQC_ARCANE_CHARGE`、`ARCANEBURSTING_DAMAGE`；荣誉模式另含 `Thunderous_Smite`、`BanishingSmiteMelee`、`Target_Smite_Blinding`、`Target_BoomingBlade_ClassSpell` 等层级重复），3 个词条仍有未高亮字段的 `link` 连接步骤，functor 条件表达式仍不是完整语法树解析，`sources.json` 的种子目录与 `rider-groups.txt` 仍是手工词条清单，黄金链测试未补齐。
  - `AURA_OF_HATE_BUFF` 属于特例：`AURA_OF_HATE` 与 `AURA_OF_HATE_BUFF` 是同一技能面向自身与附近邪魔/不死生物的两个状态，增伤机制完全相同（均为 `CharacterWeaponDamage(max(1, Cause.CharismaModifier))`），不是多效果或变体关系；当前保留两个伤害卡并通过 `AuraStatuses` 目标引用加粗/跳转说明派生关系，不纳入多效果链改造。
- 目标标准澄清：
  - 引用链不强求把同一条目的伤害代码和文本描述拆成两个阶段；同一条目的文本直接并入该段并标注“含文本描述”即可。
  - 荣誉覆盖层与基础层允许同 ID 重复展示，`using` 继承步骤本身也是有效引用链。

## 待验证 TODO

- [ ] 开放伤口 `GAPING_WOUND.TickFunctors` 的 `AI_ONLY:DealDamage(1,Piercing)` 是否表示敌人被玩家挂上该 debuff 后，会在过回合时跳 1 点额外穿刺伤害（类似燃烧）。
- [ ] 若会跳伤，验证该额外伤害能否触发生死离别等其他附伤；再决定这类 AI 侧跳伤是否应纳入引用链展示与来源统计。
