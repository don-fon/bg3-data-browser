# 效果来源与正常游戏可用性

基线为 `master@f3e1c32` 之后的工作区，包含职业解析和本轮可用性筛选。当前有 263 个分类键、146 条批量放置规则。一个能力可以按模式和攻击方式分多行，不能把两者相加当作能力数。

## 怎样判断一条来源

先查 [Stats 与模板引用链](../../packages/references/index.js)，再查授予途径。Wiki 可协助排查未开放内容。伤害机制仍以本机 PAK 和引擎证据为准。只有定义、名称或图标，不能证明玩家能获得该能力。

| 场景 | 浮窗规则 | 核对入口 |
| --- | --- | --- |
| 武器和装备 | 显示授予能力的装备。多武器按简中名去重，优先展示直接继承 `_BaseWeapon` 且未标稀有度的武器。 | [来源展示](../../data/graph/entry-details.json) |
| 法术 | 显示戏法或环位，避免将施法卷轴误列为唯一来源。 | [来源分类](../../scripts/export/classify-sources.mjs) |
| 职业能力 | 切换变体时按当前伤害段查职业、子职业。多职业可选时并列，基础职业已可选时省略重复的子职业。 | [职业引用路径及 UUID](../audits/class-origins.tsv) |
| 状态 | 继续追溯施加状态的动作、装备、物品或剧情。侧栏仍可用「状态」分组。 | [剧情脚本与行号](../research/damage/story-origins.txt) |
| 其他途径 | 角色专属能力和夺心魔能力单独标注。无法确定时保留待核实结论。 | [职业来源显示](../../packages/graph/class-origin.js) |

[职业解析器](../../scripts/extract/class-grants.py) 按成长表 UUID 关联职业定义，解析直接被动、解锁法术和可选列表，再由 [导出器](../../scripts/export/export-classes.mjs) 反查授予链。普通条件检查、通用父条目和装备授予不会单独用来推断职业。静态关联不能证明运行时伤害会触发另一段伤害。

## 收录与复查

- [排除清单](../../packages/entities/unavailable.mjs) 使用完整 Stats ID。保留原始记录和排查证据。共享能力只过滤不可用的授予者，若没有正常来源则一并移出图谱、侧栏和搜索。
- 本轮从 279 个分类键中移出 16 个。黯蚀攻击属于未开放内容，匕首投掷者仅追到九指基恩。枯萎之刃和突刺攻击在已查范围内未发现玩家解锁途径，暂不展示，后续发现正常途径可重新收录。
- 计数只反映当前引用链和排除清单。韧性从 40 种调整为 36 种，剑柄打击从 38 种调整为 34 种。新补丁可能改变可用性，尚未逐件实机验证。
- 非批量条目同时检查 [图谱规则](../../packages/graph/rules.js)、[合并成员](../../web/pages/damage-graph/graph-view.js) 和 [武器技能清单](../../data/rules/weapon-skills.json)。保留 [手工分类与名称校正](../../data/rules/reviewed-categories.json)，其中名称为 null 时沿用图谱标签。

## 刷新与验证

在项目根目录运行以下命令。初次使用先按 [项目说明](../../README.md) 安装依赖。

```powershell
$data = "D:/SteamLibrary/steamapps/common/Baldurs Gate 3/Data"
npm run stats:refresh -- "$data"
npm run sources:classify
python -X utf8 scripts/extract/class-grants.py "$data"
npm test
```

第一步会使用已有分类生成职业索引。重新分类后再运行一次职业解析，确保新增职业条目也进入索引。仅调整收录规则、且已有同版本的完整本机缓存时，可将第一步替换为 `node scripts/export/export-stats.mjs --scan`。

验收时检查两种规则、搜索结果、成员和变体切换、装备计数及共享来源。当前 30 项自动测试通过。脚本中的剧情来源说明需在剧情数据变化时重新核对。
