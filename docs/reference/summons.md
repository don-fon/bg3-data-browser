# Summon 召唤物路径

数据查询页在「派生」和原始 Summon 首参提供入口。「来源」按直接关系返回。物品沿用已有模板页，角色以 template:UUID 为独立页，展示选取的 RootTemplate 字段、技能组、装备组和 Character.txt 的 Stats 继承链。召唤参数中施加给召唤物的状态仍挂在施法词条。目录中的角色沿常规施法者的直接召唤路径判定，详见[常规来源审计](../audits/visibility-audit.md)。

来源列表只接受已收录的角色 RootTemplate。Character.txt 的角色 Stats 仍供字段继承、技能和被动解析，不单列为来源。以 AttackOfOpportunity 为例，两套规则均保留 70 个常规召唤物模板。

## 角色头像

按角色模板继承链查找 Icon，按完整文件名匹配 Shared.pak、Gustav_Textures.pak、Game.pak 等包的 GUI/Assets/Portraits/*.DDS。scripts/extract/assets.py 将头像合入 Summon-Portraits.webp，沿用目录、详情、关系栏的图标索引。以土元素为例，图标由 BASE_Unique_Elemental 提供。角色模板头像不包含运行时外观变化。

## 构建与复核

运行 `npm run stats:refresh -- "<游戏 Data 目录>"` 后构建。已有其他缓存时，可先单独运行 `python -X utf8 scripts/extract/summons.py "<游戏 Data 目录>"`，再运行 `npm run build` 和 `node --test tests/summons.test.mjs`。

构建后运行 `node scripts/audit/audit-summons.mjs`。本地 `.stats-cache/summons-{honour,standard}.json` 逐条保留分句、模板链、技能偏移、Stats 路径和基础属性。只统计效果字段中显式的 Summon 调用，排除 AI_ONLY，不统计同名条件 Summon()、SummonInInventory 或剧情生成。

## 土元素

Target_ConjureElemental_Elemental_Earth 的 SpellProperties 调用 Summon，首参为 2ad47124-e41a-460e-b97a-f8e9efd32ed8。

- Shared.pak › Public/SharedDev/RootTemplates/_merged.lsf 的 Elemental_Earth_ConjureElemental 直接指定 Stats 为 Earth_Elemental。父模板 784f37f1-0330-41fd-9b63-5da77eeeaa31（BASE_Elemental_Earth）提供中文名「土元素」，继续继承 BASE_Unique_Elemental 与 BASE_Unique。
- Shared.pak › Public/SharedDev/Stats/Generated/Data/Character.txt 的 Earth_Elemental 继承 _Elemental，再继承 Shared 下的 _Base。力敏体智感魅依次为 20、8、20、5、10、5，Armor 为 18，Vitality 为 126，Movement 为 9。均为基础字段，难度和增益可能改变战斗数值。
- 下列 Skill 字段都来自召唤物本身。偏移为解压后的 LSF 属性数据偏移。技能 ID 可以直接打开数据查询，目录可见性另算。

| 技能 | Stats ID | 偏移 |
|---|---|---:|
| 撤离 | Shout_Disengage | 2922843 |
| 躲藏 | Shout_Hide | 2922896 |
| 元素扭曲 | Target_MistyStep_Elemental_Earth | 2922944 |
| 撼地锤击 | Shout_SeismicStrike_Elemental_Earth | 2923014 |
| 泥泞猛击 | Target_Slam_Elemental_Earth | 2923087 |
| 多重攻击 | Target_Multiattack_Elemental_Earth | 2923152 |

## 范围与限制

页面还解析 `SummonInInventory`，两套规则均因此新增 23 个常规物品模板，包括神莓、火焰刀、契约武器与变化师之石。以下统计只计算 `Summon`。

两套规则的常规定义各有 244 个，367 处调用，涉及 154 个不同的 UUID。其中 110 个为角色，都能解析 Stats，104 个能解析中文名称。另 44 个是物品，不能套角色面板。所有常规 UUID 均找到模板。含非常规定义时，荣誉 198 个、非荣誉 194 个 UUID，各有同一个未解析项 Target_LOW_DiabolicalThrall 的 1f01da1b-06a9-4b04-a83e-4d6854ea9e1a。

- 荣誉全部调用共解析 142 个角色、55 个物品，非荣誉 141 个角色、52 个物品。无中文名回退到模板代码。未找到模板只显示 UUID 和原始调用。
- 77 个常规定义有多处调用。Target_InvokeDuplicity 按种族和性别等条件选模板。相同 UUID 可合并展示并保留所有分句，不能把分支数当作召唤数量。
- 61 个常规角色模板直接列出技能，共 136 个不同 ID，全部可链接。17 个角色仅父模板列出技能，静态解析取最近的 SkillList，显式空列表阻断继承。SpellSet 和 Equipment 各自独立取最近声明。未逐项在游戏内验证继承、条件可用性和装备组实际抽取结果。
- 技能和被动取自 SkillList、SpellSet.txt 的 add spell 和角色 Stats 的直接授予。装备按 Equipment.txt 的 add equipment entry 指向精确的 Stats，保留该装备的直接授予，避免任选同 Stats 的另一个物品外观。例如 Bipedal_Elemental_Azer → EQP_Azer 中的 WPN_Warhammer_Azer → Shout_Overheat_Azer。
- BASE_Spiritual_Weapon 声明 Equipment 为 EQP_SpiritualWeapon。已扫描本机 pak 的 Stats/Generated 文本，未找到同名组，涉及六种常规灵体武器。页面保留该字段并注明缺少组定义，已知技能仍按模板和 Stats 展示。
