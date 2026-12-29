# RootTemplate 的 ActionType

指 Action 节点的动作类型。以下原名来自本机 bg3.exe，数字取自枚举值表。中文为用途解释。两列计数为 Shared、Gustav、GustavX 的 Public/*/RootTemplates/_merged.lsf 中直接声明的动作数，按 UUID 取最后一个模板，未展开父模板，包含场景物件和未使用模板。零表示本次扫描未见，不能据此断定引擎未实现。

|编号|原名|用途与参数|OnUsePeaceActions|OnDestroyActions|
|---:|---|---|---:|---:|
|0|None|无动作|0|0|
|1|OpenClose|打开或关闭对象，如容器|93|0|
|2|Destroy|销毁对象，见可破坏绳索|1|0|
|3|Teleport|传送，指定 Source、Target 等|39|0|
|4|CreateSurface|按类型、半径、持续时间创建地表|1|117|
|5|DestroyParameters|配置破坏后的替换模板、特效与淡出|0|1722|
|6|Equip|装备物品（按名称解释）|0|0|
|7|Consume|使用物品，可按 StatsId、StatusDuration 施加状态，Consume 控制消耗|297|0|
|8|StoryUse|交由剧情逻辑处理使用事件|1200|0|
|9|Door|门式交互，可配置暗门或脚本控制|6|0|
|10|CreatePuddle|按格数、增长间隔等生成扩散地表|1|18|
|11|Book|按 BookId 阅读文本|1071|0|
|12|UseSpell|使用 SkillID 指定的技能|165|0|
|13|SpellBook|法术书交互（按名称解释）|0|0|
|14|Sit|坐下|16|0|
|15|Lie|躺下|78|0|
|16|Insert|插入物品，配置 InsertSlots|10|0|
|17|Stand|站立或起身（按名称解释）|0|0|
|18|Lockpick|开锁|1|0|
|19|StoryUseInInventory|背包内的剧情使用入口|7|0|
|20|DisarmTrap|解除陷阱|1|0|
|22|StoryElementUI|显示剧情元素界面（按扩展器名称解释）|0|0|
|23|Combine|组合物品，包括染色，配置 CombineSlots、IsBase 等|28|0|
|24|Ladder|攀爬梯子|45|0|
|26|PlaySound|播放 ActivateSoundEvent 指定的音效|5|2449|
|27|SpwanCharacter|生成角色（原名拼写如此，按名称解释）|0|0|
|28|Constrain|施加约束（按名称解释，具体对象待核实）|0|0|
|30|Recipe|关联 RecipeID 指定的配方|20|0|
|31|StoryUseInInventoryOnly|仅限背包的剧情使用入口，见寄生虫标本|2|0|
|32|Throw|投掷，支持 FallbackPreviewRadius|27|0|
|33|LearnSpell|学习 SpellId 指定的法术|111|0|
|34|CloseUI|关闭界面（按名称解释）|0|0|
|35|StoryFallback|剧情后备处理，见 BASE_PUZ_TeleporterHole，触发时机待核实|3|0|

## 复核依据

- bg3.exe SHA-256 为 `0df32923e017924500ffb0cf7434075fb0dbc9bec8d17c24e08147674e5990d8`。文件偏移 0x5554B00 起为 33 个 16 字节的字符串视图（地址、长度），0x5554D10 为 ls.thoth.shared.ActionType，0x5554D30 起为对应的 33 个单字节值。Stand 在 Insert 前，必须按值表配对。21、25、29 无表项。
- BG3ScriptExtender.dll 33.0.0.0 的 ActionDataType 在文件偏移 0x917A60，每项 32 字节，值在项内 +16。0、22、27、31、34、35 分别写作 Unknown、ShowStoryElementUI、SpawnCharacter、Unknown31、Unknown34、Unknown35。采用游戏原名。
- 使用 scripts/extract/root-templates.py 的 parse 解析模板。物品统计从当前两套目录中取常规物品，沿 ParentTemplateId 找到首个 OnUsePeaceActions 组后停止。两套输入一致。先分出营地补给、炼金材料、容器，再统计有动作的 703 件物品，其中 122 件继承动作。原先的 711 件包含 8 件显式声明空组的物品，现按最近声明为准，空组不向上取动作。共出现 17 种编号，组合为 11+30（18 件）、12+33（110 件）、8+4+10（1 件），其余为单动作。按动作分类应保留组合信息。
