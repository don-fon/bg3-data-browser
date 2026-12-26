# Summon 召唤物展示评估

构建后运行 `python -X utf8 evidence-roll/summons.py "<游戏 Data 目录>"` 和 `node evidence-roll/audit-summons.mjs`。本地 `.stats-cache/summons-{honour,standard}.json` 逐条保留分句、模板链、技能偏移、Stats 路径和基础属性。只统计效果字段中显式的 Summon 调用，排除 AI_ONLY，不统计同名条件 Summon()、SummonInInventory 或剧情生成。

## 土元素

Target_ConjureElemental_Elemental_Earth 的 SpellProperties 调用 Summon，首参为 2ad47124-e41a-460e-b97a-f8e9efd32ed8。

- Shared.pak › Public/SharedDev/RootTemplates/_merged.lsf 的 Elemental_Earth_ConjureElemental 直接指定 Stats 为 Earth_Elemental。父模板 784f37f1-0330-41fd-9b63-5da77eeeaa31（BASE_Elemental_Earth）提供中文名「土元素」，继续继承 BASE_Unique_Elemental 与 BASE_Unique。
- Shared.pak › Public/SharedDev/Stats/Generated/Data/Character.txt 的 Earth_Elemental 继承 _Elemental，再继承 Shared 下的 _Base。力敏体智感魅依次为 20、8、20、5、10、5，Armor 为 18，Vitality 为 126，Movement 为 9。均为基础字段，难度和增益可能改变战斗数值。
- 下列 Skill 字段都来自召唤物本身。偏移为解压后的 LSF 属性数据偏移。技能 ID 可以直接打开代码查询，目录可见性另算。

| 技能 | Stats ID | 偏移 |
|---|---|---:|
| 撤离 | Shout_Disengage | 2922843 |
| 躲藏 | Shout_Hide | 2922896 |
| 元素扭曲 | Target_MistyStep_Elemental_Earth | 2922944 |
| 撼地锤击 | Shout_SeismicStrike_Elemental_Earth | 2923014 |
| 泥泞猛击 | Target_Slam_Elemental_Earth | 2923087 |
| 多重攻击 | Target_Multiattack_Elemental_Earth | 2923152 |

## 范围与展示建议

两套规则的常规定义各有 231 个，353 处调用，涉及 144 个不同的 UUID。其中 101 个为角色，都能解析 Stats，95 个能解析中文名称。另 43 个是物品，不能套角色面板。所有常规 UUID 均找到模板。含非常规定义时，荣誉 198 个、非荣誉 194 个 UUID，各有同一个未解析项 Target_LOW_DiabolicalThrall 的 1f01da1b-06a9-4b04-a83e-4d6854ea9e1a。

- 建议在召唤技能描述后提供召唤物入口，按模板区分角色和物品。无中文名回退到模板代码。未找到模板只显示 UUID 和原始调用。
- 76 个常规定义有多处调用。Target_InvokeDuplicity 按种族和性别等条件选模板。相同 UUID 可合并展示并保留所有分句，不能把分支数当作召唤数量。
- 55 个常规角色模板直接列出技能，共 130 个不同 ID，全部可链接。13 个角色仅父模板列出技能，未验证技能列表的继承与空列表覆盖规则。其余角色需另查被动、装备与脚本。不要把父子模板技能简单相加，也不要把没有直接 Skill 字段解释为无技能。
- 建议关系保持两步，召唤技能 → 角色模板 → 角色技能。技能页来源指向具体角色模板。此项仅评估，未新增角色页面或更改目录。
