# 项目文档

[返回项目首页](../README.md) · [待办与实测队列](maintenance/TODO.md) · [维护约定](maintenance/principles.md)

## 从这里开始

| 想做什么 | 阅读入口 |
| --- | --- |
| 查词条、追踪代码或打开联动图 | [数据查询与伤害联动图](guides/explorer.md) |
| 确认某个游戏行为是否已记录 | [游戏 Bug](reference/bugs.md) · [机制研究](research/README.md) |
| 排查词条缺失或被标为非常规 | [来源与可获得性](guides/effect-origins.md) · [来源与派生](reference/relations.md) |
| 游戏更新后重建数据 | [从本机 PAK 刷新](guides/refresh.md) |
| 调整伤害分类或验证引擎行为 | [维护联动图](guides/graph.md) · [机制研究](research/README.md) |

## 功能参考

- **物品**　[使用动作与 ActionType](reference/action-types.md) · [书信正文](reference/books.md)
- **角色与技能**　[关卡角色、出场位置与物品](reference/level-characters.md) · [召唤物](reference/summons.md) · [主动与反应变体](reference/reaction-variants.md)
- **地表**　[地面、云雾与转化规则](reference/surfaces.md)

## 数据审计

[审计索引](audits/README.md) 按词条来源、模板与变体、伤害分区组织核查记录。涉及游戏结算的实测和引擎证据另见[机制研究](research/README.md)。

## 维护文档

操作步骤放在 guides，字段和功能说明放在 reference，数据核查放在 audits，游戏机制证据放在 research。更新对应索引及相关测试。自动生成的报告需同步修改生成脚本。

整理前的完整研究日志、一次性脚本和截图保存在本地分支 backup/before-source-cleanup。历史报告中的旧路径和提交编号以报告当时的版本为准。
