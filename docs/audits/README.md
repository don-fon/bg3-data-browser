# 数据审计

[项目文档](../README.md) · [游戏机制研究](../research/README.md)

## 词条来源与可见性

- [常规来源](visibility-audit.md) · [通用目录](general-review.md) · [复核明细](general-review.csv)
- [状态来源](status-origin-audit.md) · [状态系列](status-relations.md) · [非常规状态与技能组](status-review.md)
- [职业授予明细](class-origins.tsv) · [缺失来源](missing-sources.md)

## 模板与变体

- [模板名称差异](template-name-audit.md) · [引用链历史审计](reference-chain-audit.md)
- [升环与后续效果](upcast-audit.md) · [可见性明细](upcast-visibility.tsv) · [待核查明细](upcast-unresolved.tsv)

## 伤害与联动

- [图谱收录和渠道](graph-audit.md) · [伤害条件清单](damage-conditions.md)
- [附伤批量扫描](rider-review.md) · [生效分句明细](effective-riders.tsv) · [浮窗原文复核](popup-text-review.md)

在项目根目录执行以下命令，检查两份伤害报告是否与当前构建一致。

~~~sh
npm run build
npm run audit:graph -- --check
node scripts/audit/audit-conditions.mjs --check
~~~

去掉 --check 会重写对应报告。运行 npm run audit:visibility 可更新状态系列和通用目录明细。
