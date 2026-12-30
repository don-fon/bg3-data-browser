# 关卡角色、出场位置与物品

[文档索引](../README.md) · [召唤物](summons.md) · [物品获取途径](../guides/explorer.md)

这份笔记记录从物品反查角色时核对过的游戏数据。依据是本地解包和两套规则的页面测试。剧情分支、角色是否存活以及当时能否交易，需要结合存档判断。

## 从哪个 ID 开始

- **关卡角色实例**　从 Levels 和 Globals 下的 `Characters/_merged.lsf` 读取。用实例 UUID 对接剧情脚本、对话参与者和物品持有者。保留实例名和所属关卡，同名角色可能有多个实例。
- **角色模板**　实例的 `TemplateName` 指向 RootTemplate，再沿 `ParentTemplateId` 查父模板。实例覆盖优先。读列表时区分缺失和显式空列表，后者会截断继承。显示名从继承到的 `DisplayName` 句柄查中文本地化。
- **角色 Stats 与召唤物**　保留模板到 Stats 的关联。多个实例可以共享模板或 Stats。现有召唤物目录有独立的收录范围，新增关卡角色索引时应避免把全体 NPC 都加入借机攻击等通用技能的来源。

[模板解析](../../scripts/extract/root-templates.py) 读取实例和触发器。[提取入口](../../scripts/extract/extract-details.py) 的 `remember` 将实例暂存在 `placed`。现有 [位置数据](../../data/item-locations.json) 以物品 UUID 为键，`holders` 从外到内记录类型、显示名、内部名、实例 UUID。可以反查角色所涉物品，但没有关联物品的角色不会出现在这份索引里。

## 位置要保留哪几份

建议角色页分别保存初始位置、出场点、移动目标和交易位置，每条附脚本名、触发器 UUID 和适用条件。当前物品页只选一处展示，提取时可能覆盖内存中的初始坐标。将来导出角色时应在覆盖前保留原值。

[区域解析](../../scripts/extract/subregions.py) 的 `locate` 负责子关卡换算和区域命名。游戏向量顺序是 X、高度、Y。荒野关卡的 `CameraLock_Asylum` 是剧情暂存区。位于这里的角色可能要等剧情触发才进入可到达区域。

### 已接入的规则

1. **出场调用**　[appearance_points](../../scripts/extract/item-locations.py) 读取 `AppearAt`、`AppearOutOfSightTo` 及其 `PROC_` 形式。支持直接给出 UUID，或在同一规则的正向 DB 条件中按变量找出角色列与出场点列，再回查同文件的事实行。仅在角色初始位于暂存区、候选唯一、同关卡且目标在暂存区外时采用。
2. **商人出场**　开启交易的脚本里若同一角色有唯一的 `TeleportTo` 目标以 `_BasePos` 加 UUID 命名，且与暂存区角色同关卡，交易记录使用该点。奥米伦的 `Act1_UND_SocietyOfBrilliance.txt` 同时有 BasePos、TeleportPos 和 OffPos。BasePos 指向黑檀湖洞穴，X 112.26，Y -87.69。这条规则只更新交易位置。

### 林地门前的袭击者

`Act1_DEN_RaidingParty.txt` 中的关键关系如下，省略 GUID 和无关参数。

```text
DB_DEN_RaidingParty_RaidingGoblins(S_DEN_GoblinRaider_Captain, S_DEN_GoblinRaiderPos_008, S_DEN_GoblinRaiderAppearPos_004)
DB_DEN_RaidingParty_RaidingGoblins(_Goblin, _MovePos, _AppearPos)
PROC_AppearOutOfSightTo(_Goblin, _AppearPos, ...)
PROC_CharacterMoveTo(_Goblin, _MovePos, ...)
```

扎'克鲁格在 X 193.79、Y 416.10 出场，随后跑向 X 207.83、Y 425.01。物品页取前者。脚本另有调试战斗直接传送至移动目标的代码，应排除。全组 8 名袭击者复用同一规则。回归样例为手套模板 `d22e2679-aff0-4244-9ed2-7aac981b82cf`。

### 已找到、尚未通用解析的线索

| 角色 | 脚本线索 | 后续处理 |
| --- | --- | --- |
| 波尔 | `Act1_UND_KuoToaGod.txt` 多次传送至 `S_UND_KuoToaGod_GodAppearPoint`，溃烂洞穴 X -414、Y 288 附近 | 同一目标按 UUID 去重，核对出现事件 |
| 威尔 | `S_DEN_WyllRaidStartingPos` 和 `S_DEN_WyllJumpToPos` | 区分初始站位、跳跃落点和其他章节 |
| 守墓人 | `S_CHA_Crypt_JergalAppearPos` 位于阴暗墓穴 | 保留其他剧情路线和后续地点 |
| 卡扎多尔·扎尔 | 仪式厅有 DefaultPos、SpawnPosition 和 AsylumPos | 区分默认站位、剧情移动和暂存 |
| 拉斐尔、米佐拉、塞莱瑞塔斯·菲尔 | 多处剧情落点 | 按章节和事件分组，避免凭脚本扫描顺序选择 |

当前解析没有执行完整的 Osiris 规则。跨文件传参、多表联查、动态目标以及不同分支的时序仍需单独追踪。

## 角色与物品的关系

| 关系 | 数据依据 | 容易误判之处 |
| --- | --- | --- |
| 随身携带 | `ItemList` 的 UUID 或 TemplateID，递归追踪外层容器 | 所有权和拾取犯罪不能证明物品在角色身上 |
| 装备 | 继承的 `Equipment` 与 Equipment.txt | 当前提取还检查 IsLootable 和 IsEquipmentLootable。若要展示完整穿戴，应在过滤前保留装备 |
| 固定掉落 | `Treasures → TreasureItem.Object`，递归解析固定子表 | 复仇侍卫的 `UND_KC_AdamantineGolem` 给出头骨盔。装备可搜刮标志不决定独立掉落 |
| 出售 | `TradeTreasures`、TRADER 标签、`SetCanTrade` 和 `PROC_SetCustomTradeTreasure` | 布雷姆的特殊交易另换货表。商人保留随机候选，初始和剧情货表的并集不保证同时有货 |
| 剧情获取 | 对话 setflags → FlagSet → TemplateAddTo 或 ToInventory | 角色组可通过 SpeakerGroups.lsf 的 OverwriteSpeakerUuid 追踪到代表角色。对话参与者不一定是发放人。独立实例只记在实例页 |
| 任务相关 | [任务奖励解析](../../scripts/extract/quest-rewards.py) 追踪任务步骤、对话标记与参与者 | 参与对话不证明是发奖人。物品页只保留首位及「等」，角色索引应从压缩前的参与者集合建立 |

[物品位置解析](../../scripts/extract/item-locations.py) 分开处理荣誉和非荣誉的货表。非商人来源过滤一次性随机池，玩家自选的固定候选由 QuestRewardOptionalTables 和 QuestRewardCount 单独判定。

## 复核

按[数据刷新指南](../guides/refresh.md)准备依赖。仅更新位置时运行 `python scripts/extract/extract-details.py "<游戏 Data 目录>" --locations-only`，再运行 `npm run build` 和 `node --test tests/item-locations.test.mjs tests/docs.test.mjs`。这条路径只刷新物品相关数据，尚未输出完整的角色索引。
