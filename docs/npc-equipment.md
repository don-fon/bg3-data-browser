# NPC 装备来源排查

基于 22c83f2 构建的荣誉与非荣誉目录，默认可见的武器、防具各模式均为 1,293 个 Stats ID，两组 ID 一致。此前隐藏的收费员部件不计入。以下 12 件均未确认正常获取途径，荣誉和非荣誉下按具体 Stats ID 从默认目录及联动图排除。输入名称或代码名即可查询标为「非常规」的原始定义。若后续确认某个版本可获取，单独恢复该 ID。

## 检查方法

读取 Shared、Gustav、GustavX 包的 Public/*/Stats/Generated/Equipment.txt，反查装备组。在 Public/*/RootTemplates/_merged.lsf 中沿 ParentTemplateId 补齐角色模板的 Equipment、IsLootable 和 IsEquipmentLootable。筛选已匹配的持有者均有至少一个搜刮开关明确关闭、且 TreasureTable.txt 未找到直接 I_物品ID 引用的装备。共 12 件。

再搜索 Levels/*/Items 下 LSF、LSX 和 Story 下 TXT、Lua、OSI 中的 Stats ID 和物品模板 UUID。匹配仅代表有引用，多个 Stats 可共用模板。无匹配也不能排除间接脚本、关卡实例覆盖、缴械或背包转移。

## 六件有较强证据的候选

以下各组均有角色模板匹配，已匹配角色的 IsEquipmentLootable 为 false，未检出上述地图物品与剧情直接引用。

| Stats ID | Equipment | 角色模板示例 |
|---|---|---|
| ARM_WoodWoad_Shield、WPN_Club_WoodWoad_Conjure | EQP_WoodWoad_Conjure | WoodWoad_Dryad_ConjureWoodlandBeings |
| LOW_RamazithsTower_Nightsong_Silver_Shield、LOW_RamazithsTower_Nightsong_Silver_Sword | EQP_LOW_RamazithsTower_Shard | LOW_RamazithsTower_Nightsong_Deva |
| WPN_Mace_Deva | EQP_Deva | Deva_Male_PlanarAlly |
| WPN_Ogre_Club | EQP_Ogre_Club | Ogres_Female_A_NotMessingAround |

WPN_Club_WoodWoad_Conjure 和 WPN_WoodWoad_Club 共享物品模板，仅前者符合该筛选。

## 另外六件

- WPN_Gnoll_Bow、WPN_Gnoll_Spear、WPN_Redcap_Sickle 和普通武器共用模板，关卡物品有匹配。
- WPN_Watcher_Greatsword 在 CTY_Main_A 存在引用，角色模板禁用的是 IsLootable。
- WPN_Gnoll_Sword、WPN_Gnoll_Flind_Flail 各有一个装备组无法对应到角色模板，前者还匹配 SYS_EQGeneration_NonEQ_A。

该筛选不覆盖未设置搜刮开关、只在关卡配置、无装备组或有混合持有者的 NPC 装备。
