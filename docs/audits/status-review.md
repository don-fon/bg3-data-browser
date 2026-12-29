# 非常规状态与技能组复核

构建后运行 `node scripts/audit/audit-status-links.mjs`。逐项清单在 `.stats-cache/status-audit-{honour,standard}.tsv`，列出目标、来源、字段、分句和动作。按状态 ID 去重。

| 常规页面直接涉及的非常规状态 | 荣誉 | 非荣誉 |
|---|---:|---:|
| 至少有一次授予或附着 | 453 | 446 |
| 仅检查 | 79 | 79 |
| 仅移除 | 22 | 22 |
| 混合但无明确授予 | 15 | 10 |
| 其他参数 | 4 | 4 |

仅统计常规页面的直接派生、物品 StatusList、有效效果与条件字段。检查包括否定条件。忽略 AI_ONLY 分句和同名标签。其他参数如 SummonInInventory 中的 FLAME_BLADE 只保留引用，不推断实际施加。静态授予包含带条件的路径，不能据此推断玩家一定得到该状态。目录合并后新增的独立入口也可能少于状态数。

若仅凭授予转常规，荣誉 395 条、非荣誉 388 条没有独立名称。其余各有 55 条使用技术命名，1 条有隐藏标志，另 2 条是洛山达之血的 LEVITATE、巫毒娃娃的 LOW_HAG_VOODOODOLL。两者附着于物品，不代表持有者获得能力。

轰鸣剑 Target_BoomingBlade_ClassSpell 的 SpellSuccess#6、SpellProperties#5 会施加 BOOMINGBLADE_BLOCK，RequirementConditions#0 检查它。其 StatusPropertyFlags 同时关闭头顶、日志和头像提示。移除者 BoomingBladeRepeat 本身非常规，未计入常规来源。

建议保留现有目录与搜索规则，允许从具体来源追踪实现。此次仅评估，未批量转常规。
