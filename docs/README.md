# 项目文档库

本目录集中存放项目级设计、审计与重构文档。机制静态逆向证据和人工复核记录仍保留在原目录，避免与设计文档混放。

## 文档索引

- [伤害图谱收录与攻击渠道复核](graph-audit.md)

- [升环与后续效果审计](upcast-audit.md)

- [代码查询、隐藏内容与联动图跳转](explorer.md)

- [效果来源、正常游戏可用性与刷新流程](effect-origins.md)
- [冰刃术与攻击判定的反汇编证据](../evidence-ice/README.md)
- [武器伤害段与 ExecuteWeaponFunctors](../evidence-weapon/README.md)

- [项目原则与约定汇总](principles.md)（2026-12-24；分区整理总则、伤害机制判定、有向图原则、侧边栏原则、浮窗展示、解析工程及反复强调的禁止事项）
- [引用链代码展示审计与问题清单](reference-chain-audit.md)（2026-12-22，基线 `master@7bab925`；文末含第一轮自动引用链改造进展）
- [项目 README](../README.md)
- [附伤机制静态逆向证据](../evidence/README.md)
- [批量归类复核记录](../evidence-roll/rider-review.md)
- [浮窗原文核对记录](../evidence-roll/popup-text-review.md)
- [早期引擎命中分析](../engine-hit.md)

## 维护约定

- 改动功能、数据规则、构建流程或验证结论时，同步更新对应文档、索引与统计。机制复核保留原始证据，并注明未验证的部分。
- 当前主线以 `af827a9` 为初始基线。整理前的历史保留在 `backup/master-before-squash-6a02b28`。早期审计引用的 `7bab925` 属于旧侧栏分支。

- 新增项目级设计、审计、重构计划写入 `docs/`。
- 具体机制证据和复核记录继续留在 `evidence*/` 目录。
- 文档中的分支、提交与统计数据应注明基线，避免与后续代码状态混淆。
- 分支 `backup/sidebar` 上的侧边栏改动不属于引用链审计范围。
