# 项目文档库

本目录集中存放项目级设计、审计与重构文档。机制静态逆向证据和人工复核记录仍保留在原目录，避免与设计文档混放。

## 文档索引

- [引用链代码展示审计与问题清单](reference-chain-audit.md)（2026-12-22，基线 `master@7bab925`；文末含第一轮自动引用链改造进展）
- [项目 README](../README.md)
- [附伤机制静态逆向证据](../evidence/README.md)
- [批量归类复核记录](../evidence-roll/rider-review.md)
- [浮窗原文核对记录](../evidence-roll/popup-text-review.md)
- [早期引擎命中分析](../engine-hit.md)

## 维护约定

- 新增项目级设计、审计、重构计划写入 `docs/`。
- 具体机制证据和复核记录继续留在 `evidence*/` 目录。
- 文档中的分支、提交与统计数据应注明基线，避免与后续代码状态混淆。
- 分支 `backup/sidebar` 上的侧边栏改动不属于引用链审计范围。
