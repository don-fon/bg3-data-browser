# 数据查询与伤害联动图

数据查询和伤害联动图共用同一目录、搜索框和详情区。离线使用请保留 index.html 和同级的 bg3-assets/。

## 描述中的动态参数

浅蓝底标出译文中由 [1]、[2] 等占位符替换的片段。悬停、点击或用键盘聚焦可查看占位符和渲染时使用的参数，等级成长值同时显示成长表。固定文字和原文数字保持原样。标记独立于纯文本，不影响搜索。

代码表格中的 DisplayName 和 Description 沿用 ActionType 和标签名的注释样式，在原始句柄下方另起一行显示对应译文，保留 [1]、[2] 等占位符。优先显示简中译文，缺失时显示英文原文，保留 %%% EMPTY 等占位文本。两者均缺失时仅显示原值。英文回退只用于代码注释。刷新物品、召唤物与地表数据后，运行 `python scripts/extract/template-annotations.py <Data目录>` 补齐模板注释。

## 关键词与表达式

两种搜索模式分别保留输入。表达式默认用条件组编辑。每组选择「且」或「或」，逐条选择字段和匹配方式，手写正则或完整值。字段框留空时推荐 11 个常用字段，DisplayName 和 Description 排在最前，输入后可搜索当前模式的全部 Stats 字段。用「＋ 条件组」嵌套另一组逻辑。点击右上角的展开按钮可在大窗口中编辑。手机上在结果区首次上滑只收起编辑器，再次上滑浏览结果，点「表达式」可手动收起或重新展开，保留当前条件和编辑模式。

「纯文本」和「条件组」可双向切换。手写表达式先按括号分组，再按且优先于或的规则还原。语法错误时保留原文并提示。空白行不参加查询。

点击伤害联动图里的「…」会切到表达式并填入可编辑的条件。表达式逐条匹配，结果按目录入口合并可相互切换的变体，数量按合并后的条目统计。全部命中显示「6 变体」，部分命中显示「命中 3/6」。点击打开实际命中的变体，详情页仍可切换全部变体。不同目录分类和无法从变体选择器返回的容器保留独立入口。使用同一 Stats 的物品模板也可查到。只展示查询命中的结果，不额外列出联动图中的代表词条。

联动图的预填表达式仅使用来源字段与正则或完整值匹配。主手攻击对 SpellSuccess 和 SpellProperties 使用同一正则，排除紧跟 GROUND: 的 DealDamage，保留 TARGET: 和无前缀的调用。三等伤害段的投掷和法术·武器也共用这两个来源字段，分别按投掷类型和法术武器攻击条件筛选。预设允许多查。例如二等伤害段的「其他」不检查引用方，因此也会查到开放伤口和满层放电的伤害状态。关联入口按实际命中的分句显示。

表达式区分大小写。用 `=` 匹配 JavaScript 正则，`==` 匹配完整文本，`!=` 排除正则。字段缺失时也满足排除条件。用两侧留空格的 `&&`、`||` 组合条件，先算且。分组括号内外留空格，正则内的括号按原有语法书写。

DisplayName 和 Description 匹配代码表格中的译文，保留 [1]、[2] 等动态占位符。缺少简中译文时沿用英文注释。正则只查译文，== 还可匹配完整原值，包括原有的分号和版本号。模板优先使用自身或父模板的有效字段，字段缺失时才使用关联 Stats 的值。

| 查询示例 | 含义 |
| --- | --- |
| `DisplayName == 魔法飞弹 && Description = 发射\[2\]支` | 名称完全匹配且描述含字面占位符 [2] |
| `DisplayName == hdce0f954gce7dg453cgb13bg84aad910f1ea;2` | 匹配含版本号的原始句柄 |
| `SpellSuccess = DealDamage\(.*ImprovisedWeapon` | 在继承后的完整字段中查找正则 |
| `DealDamage[1,11] = \bMain(Melee\|Ranged)?Weapon\b` | 第 1 或第 11 个参数包含主手武器字段 |
| `ApplyStatus[1] == BURNING && ApplyStatus[字段] == SpellSuccess` | 在 SpellSuccess 中施加 BURNING |
| `ApplyStatus[语句] = HasStatus` | ApplyStatus 所在分号分句包含 HasStatus |
| `( Level == 1 \|\| Level == 2 ) && SpellType == Target` | 一环或二环的目标型技能 |
| `引用方.ApplyStatus[1,3=0].StatsFunctorContext == OnDamage` | 第 1 个参数引用当前词条，第 3 个参数为 0，调用者的 StatsFunctorContext 为 OnDamage |

函数参数按原始位置从 1 开始计数，包含空参数及 SELF 等目标参数。嵌套调用中的逗号不占外层位置。同一组且条件中的同名函数必须命中同一次调用。多个参数位置用逗号分隔，正向满足其一即可，排除则所有指定位置都不能匹配。

按模式懒加载 Stats 字段和函数索引，匹配超过两秒会停止。模板仅额外索引 DisplayName 和 Description。查询不依赖联动图分类。构建时反向用图校验每个「…」的预设，核对该行所有成员对应的分句，并对比全量结算词条集合，漏查时中止构建。

## 移动端导航

宽度不超过 760px 时，数据查询首页先打开全屏目录，带 id 的词条链接直接显示详情。详情顶部的「目录」按钮可重开目录，「返回」回到原词条。目录保持搜索词、展开项、已加载的列表和滚动位置，切换视图不增加面包屑。浏览器前进与后退可切换视图。桌面端同时显示目录与详情。

## 分类浏览

向下浏览时，当前路径的各级分类标题依次固定在目录顶部。点击任一级标题即可收起该分支。滚入下一分类后，标题随之切换。搜索结果也使用相同的交互。

数据查询按物品模板和非物品 Stats 定义独立列出词条，分类由 packages/entities/definition-paths.mjs 读取相应规则下的有效字段。首页顺序为物品、武器、防具、动作、被动、反应、状态。联动图仍按玩家获得效果的来源分类。

| 定义 | 目录字段 |
|---|---|
| Object | 物品按侧栏一级子分类的顺序取首个匹配项。营地补给（SupplyValue > 0，按模板继承链细分食物、饮品和其他）、涂层（UseConditions = HasCoatableWeapon()）、药水（ItemUseType = Potion）、炼金材料（有效模板标签 ALCH_INGREDIENT 或 ALCH_EXTRACT）、卷轴（继承 _MagicScroll）、魔杖（继承 _Wand）、箭矢（Arrow）、爆炸物（ProjectileSpell、ExplosionProjectile 或 ItemProjectileSpell 引用有效技能，或 ConstellationConfigName = Grenade）、读物（Book，有 Recipe 时归配方）、染料（DYE）、钥匙（KEY）、容器（继承 _Container 或可拾取且有 OpenClose）、其他。判断和排序共用 definition-paths.mjs 的 itemOrder。动作读取有效模板的 OnUsePeaceActions。悬浮提示只列当前分类的条件，省略父级条件。「其他」类不显示提示。 |
| Weapon | 有效 Slot 为 Melee Main Weapon 或 Ranged Main Weapon 时分别归近战、远程。沿 Stats using 链找到直接继承 _BaseWeapon 的定义，按其 ID 归入武器类型。猩红诡计归短剑，暗夜法官弯刀归弯刀。无对应类型时归其他。 |
| Armor | Slot，身体按有效 ArmorType 区分重甲、中甲、轻甲、无甲（None）。头部、手套、靴子按有效 Proficiency Group 区分重甲（HeavyArmor）、中甲（MediumArmor）、轻甲（LightArmor），未填写或显式清空归无甲。空分组不显示。 |
| Spell | SpellFlags 含 IsSpell 时按 Level 分环，其他按 SpellType |
| Passive | Properties 含 IsToggled 优先，其次按 StatsFunctorContext 事件，再区分有 Boosts 的常驻被动和其他被动 |
| Interrupt | InterruptContext |
| Status | StatusType |

物品、武器、防具以有效 RootTemplate 的 MapKey 为页面标识，URL 使用 `id=template:<UUID>`。LSF 的 Name 是代码名。中英文名、图标和描述取模板的有效字段。先沿 TemplateName 或 ParentTemplateId 解析继承，再沿 Stats 读取对应规则的定义。没有 Stats 的模板仍可查阅。只有名称、描述、类型、Stats、使用动作、授予内容、分类和可见性相同的记录才在目录去重，各自 UUID 仍可直达。

威能树、职业、种族、剧情奖励等只有文件证据的来源，与可跳转词条共用「来源」行。点击文档图标所在的来源按钮，就地展开文件路径与代码，再次点击收起。描述区不重复显示来源。

物品、武器、防具模板页在代码名复制按钮旁显示终端图标，悬停可查看「复制 SE 脚本」说明。点击只写入剪贴板。在主机 SE 服务端控制台执行时，GetReservedUserID(GetHostCharacter()) 取得主机用户，GetCurrentCharacter 取该用户正在操控的角色，TemplateAddTo 将 1 件物品加入背包并显示通知。关卡实例标注「原模板」，使用 TemplateName，不携带实例覆盖或移动原物品。独立 Stats 页不猜测对应模板。

召唤物、被动、技能页沿用同一复制按钮。执行时按主机当前操控角色结算。召唤物用模板 MapKey 调用 CreateAtObject，再用 AddPartyFollower 加为随从，不复现原法术的专注、时限和附加效果。被动使用 AddPassive，技能使用 AddSpell 并包含容器子技能，两者均使用当前选中变体的代码名。

搜索物品 Stats ID 或打开旧 Stats 链接进入独立的 Stats 代码页。「引用模板」列出所有引用它的模板与实例，包含非常规项。Stats 内的 RootTemplate 只链接原始目标，不能据此推断名称或技能。模板页先展示 LSF 表，底部 Stats 行默认展开，点击代码表头的 ID 打开独立定义。TemplateName 和 ParentTemplateId 默认收起。引用关系不计入来源与派生。装备授予使用 Stats 的直接字段，模板授予使用当前有效动作和脚本。StatusList 是物体自身的状态，不据此给持有者添加技能。

刷新时由 extract-details.py 生成 item-roots.json 和 templates.json。目录依据关卡内可拾取的实例、剧情脚本向玩家直接授予的 TemplateAddTo 和 ToInventory，或双向绑定的 Stats 在宝藏表中的 I_ 引用和关卡内允许搜刮的持有者装备组。排除已知不可用项和技术模板。没有此类证据的仅在搜索和代码跳转中可见，标为「非常规」。静态证据不能保证剧情可达，间接脚本和动态掉落可能漏收。关卡实例覆盖名称、说明、图标、Stats 或动作时保留独立记录。例如 Act1b_CRE_Lance.txt 将 S_CRE_BloodOfLathander 放入玩家背包，实例显示「洛山达之血」，父模板名称单独保留。

毛绒熊 S_HAG_TeddyBear（0e4de985-41ac-4f39-ae7d-18ac41e6860a）在 Gustav.pak › Mods/Gustav/Levels/WLD_Main_A/Items/_merged.lsf 单独声明 OpenClose，引用 LOOT_GEN_Toy_TeddyBear_A_Clean（1ac45157-d063-4314-8832-c50062a885dd），共用 Toy_TeddyBear_Clean。扫描 Shared、Gustav、GustavX 的关卡 Items，28 个同名实例中仅此一个带 OpenClose。一桶鱼由 DEC_HAR_Bucket_Fish_A 定义动作，Stats 为 OBJ_Bucket。小袋子已有 OBJ_Bag。

刷新 Stats 会生成 `.stats-cache/template-audit.json`，按规则记录有效 RootTemplate、正向模板的 Stats、继承链与直接反向候选。见[完整名称对照清单](../audits/template-name-audit.md)。标题及引用依据模板本身解析。

已修正的误分类中，OBJ_Wall_Of_Stone 是石墙术生成墙段的属性定义。Shared.pak › Public/SharedDev/Stats/Generated/Data/Spell_Wall.txt 的 Wall_WallOfStone 以 ItemWall = WallOfStone 引用 Public/SharedDev/ItemWallTemplates/ItemWallTemplates.lsx。其中 HighLeft 指向 VFX_Static_Wall_Spell_Stone_A_HighLeft_A（12daecf2-d13f-4b61-ae70-728336c6c7dd），模板 Stats = OBJ_Wall_Of_Stone。Object.txt 中该定义继承 OBJ_GenericImmutableObjectHeavy，Vitality 30、Armor 15，力场和雷鸣易伤。其 RootTemplate 与 OBJ_Scroll_WallOfStone 共用 d13587f4-a1f4-4833-bd1e-da1c7951d680，后者才是 LOOT_SCROLL_WallOfStone 的 Stats。仅以 LearnSpell 兜底会把墙段当作卷轴。两套目录另有 OBJ_Scrolls_FindFamiliar、UND_Wand_Fireballs_Snapped、UNI_TWN_Scroll_FleshToGold 的模板 Stats 为空或不同，不能仅凭不一致判错。

在侧栏悬停子分类或用键盘聚焦时，只显示当前层级的字段和条件。浏览时即使唯一子类已折叠，也以可见分类为准。「其他」「其他环位」均不显示提示。按 Esc、移开指针或滚动可关闭提示。

多个事件分别列出同一定义，父目录与总数按目录入口去重。浏览时各层自动省略唯一子分类，保留其下全部词条与分支。检索时保留完整分类路径，即使只命中一条定义也展示所有层级。每组先展示 50 个词条。搜索时展开命中分组，清空后恢复原有折叠状态。查询字段为中英文名称、代码名、描述和物品模板 UUID。同分类词条按侧栏显示名的中文拼音排序，数字按数值比较，同名再按代码名和内部 ID 排序。搜索时先分完全匹配、名称匹配、代码名匹配、描述及组合匹配，再在每组中展示分类树。同一目录入口仅保留最佳匹配变体。空格分隔的关键词必须在同一词条内全部出现，顺序不限，可跨名称、代码名和描述。整句仍参与完整名称和代码名匹配。

来源与分类独立。职业、种族、专长与威能用于来源核查，不作为目录。保留原始归属路径用于数据审计。离线行的第 14 号索引保留来源分类，第 22 号索引是查询目录路径数组。NPC 装备排查见 [装备来源排查](../research/equipment/npc-equipment.md)。

升环与授予关系在同一个队列中遍历，隐藏中间节点可继续传递引用。详见[升环与后续效果审计](../audits/upcast-audit.md)。

### 「物品 → 其他」候选分类（待定）

基于 `abf93a9` 的常规目录，按侧栏分组去重，荣誉与非荣誉各有 694 项归入「其他」。以下仅记录调研结果，尚未启用。若采纳，建议在现有具名分类之后、「其他」之前匹配，保留已有归类。

首批候选在这 694 项中互不重叠，合计 287 项。若全部采纳，「其他」预计剩余 407 项。

| 候选分类 | 项数 | 判断依据 |
| --- | ---: | --- |
| 画作 | 89 | Stats 继承链含 `OBJ_PaintingCanvas` |
| 瓶罐 | 38 | Stats 继承链含 `OBJ_Bottle` |
| 文书 | 35 | Stats 继承链含 `_Book` |
| 身体部位 | 26 | Stats 继承链含 `_BodyParts` |
| 腐烂食物 | 21 | `ObjectCategory = RottenFood` |
| 宝石 | 19 | RootTemplate 继承链含 `BASE_LOOT_Gem` |
| 蜡烛 | 18 | 有效标签 `CANDLE` |
| 工具 | 16 | Stats 继承链含 `_Tool` |
| 玩具 | 13 | Stats 继承链含 `_Toys` |
| 实验器皿 | 12 | Stats 继承链含 `OBJ_Laboratory_Glass` |

另有四类备选，数量均按原始 694 项独立统计。焚香与厨具重叠 2 项。

| 候选分类 | 项数 | 判断依据 |
| --- | ---: | --- |
| 厨具 | 41 | Stats 继承链中有 ID 以 `OBJ_KitchenwareGeneric` 开头 |
| 杯具 | 22 | Stats 继承链含 `OBJ_Cup` |
| 骨骼 | 12 | 有效标签 `BONE` |
| 焚香 | 9 | 有效标签 `INCENSE` |

决定前需核对的边界如下。

- `_Book` 也匹配大量读物、卷轴和容器。剩余文书包括银行通行证、悬赏海报和机械图纸等没有阅读动作的物品。
- 瓶罐与染料、炼金材料重叠。玩具与意外泰迪熊、可储物的毛绒熊重叠。画作与读物、腐烂食物与营地补给也有交集。
- 工具包含破损鲁特琴和战鼓，骨骼包含埃赛尔婶婶的护符。分类名与实际用途可能不完全一致。

## 归属和直接关系

同名来源、唯一来源和物品授予路径由生成器保留作审计。目录和搜索结果中，同名词条用代码名区分，不再追加职业或来源名称。目录中不再折叠到来源。搜索「七彩喷射」可以分别找到动作与状态，点击任一条目直接查看该定义。

「引用」展示当前有效代码直接检查的 HasStatus、HasPassive、SpellId（含否定条件）及单独记录的调用。物品 RootTemplate 的 StatusList 直接挂载到物品自身，从物品的「派生」或模板表的 Object 值打开，状态的「来源」反查常规模板，保留技术状态的非常规标识。条件引用不参与来源推导、变体合并和目录解锁。「被引用」按实际 ID 反查常规页面，物品显示具体模板，跳过未确认可用的调用者。两行各自超过 4 项时折叠，超过 12 项可筛选。来源、引用、被引用等长列表展开后各项均显示代码名，名称已包含同一代码名时不重复。短列表保留同名消歧。可筛选时默认只显示漏斗按钮，点击后显示输入框和计数。再次点击、按 Esc 或收起列表会清空筛选。它们不扩展到间接引用。

「引用」和「被引用」中的眼睛按钮可在原页查看引用方的代码名、字段与命中的原始分句。速览紧随选中项所在行。若该项已展示引用方代码名，速览省略重复标题。速览按字段合并标题，分句逐条展示，加粗完整匹配的被引用 ID。再次点击眼睛、点击关闭或按 Esc 可收起。更改筛选词会清除当前速览。已列为派生的状态不再重复列为引用，状态页面已列为来源的词条也不再重复列为被引用。按实际显示的词条 ID 去重，保留底层引用和伤害证据。物品挂载速览只展示 StatusList 中的 Object 值。例如荣誉下猩红诡计挂载 MAG_THE_CRIMSON_VICIOUS，同时在 WeaponDamage 条件中检查该状态。点击词条名仍进入完整定义。

被引用页还会显示直接引用方的伤害联动链接。仅当同一有效字段的同一分句正向检查当前 ID 且匹配联动图伤害证据时，才取该分句的伤害值和属性。本页伤害保留在说明区。引用方的伤害在独立于关系表的说明区展示，按伤害分区、字段名和原始检查语句分组，忽略分句序号差异，优先跳转到图中的具体词条。伤害在前，下方以「适用于」列出去重的名称，悬停显示具体代码名。「被引用」只负责导航和速览。否定检查、单纯调用和模板挂载只提供速览，不传递链接。不会沿引用链递归。

例如矮人投手 → 引用 → MAG_DWARVEN_THROWER_TECHNICAL → 被引用 → 投掷（Throw_Throw）。反向从投掷的「引用」也可以进入技术状态，再返回物品。荣誉与非荣誉分别读取各自的有效字段。

详情中的「来源」与「派生」共用同一组导航行，空行省略。「来源」只列当前定义的直接上游，按页面 ID 去重并排除自身。来源点击后打开实际授予的具体定义，不跳至系列根、最终物品或职业。相同名称的来源显示代码名以区分环位和分支。经确认的状态路径中，若紧邻的上游是隐藏辅助定义，仍可逐步打开并显示「非常规」。召唤物标记只随直接召唤关系显示。搜索归属、变体切换和面包屑独立于来源列表。

例如从玛科赫什基的马友夫强酸箭逆向查看，依次进入克雷斯卡的强酸浸润、极致灾难、克雷斯卡的恩惠、玛科赫什基。武器掉下先进入具体环位的命令术：丢弃，再查看对应的命令术。

## 收纳条件与物品标签

Shared.pak › Public/Shared/RootTemplates/_merged.lsf 中 CONT_GEN_AlchemyPouch 的 ContainerAutoAddOnPickup 为 true，ContainerContentFilterCondition 为 `Tagged('ALCH_INGREDIENT') or Tagged('ALCH_EXTRACT')`。查询页按这两个标签分为原材料和提取物，保留药水之后的匹配顺序。分类表达的是小袋收纳条件，不能据此推断物品一定有配方。

刷新 Stats 时从 Public/*/Tags/*.lsf 建立 UUID 与 Name 的映射，模板 Tags → Tag → Object 旁注名称。读取本层或最近父层的 Tags，显式空列表清空。青足龙蛇鳞片通过 BASE_CONS_Alchemy 继承 ALCH_INGREDIENT。分类依据取模板标签，Stats 码名、ObjectCategory 均不作兜底。

两套规则按常规目录去重后均为原材料 81、提取物 63。与旧规则相比，从其他加入 11 项，紫萤石碎片移至其他。钥匙和染料同样按有效模板标签匹配，其他标签仅供对照。

营地补给先按 SupplyValue > 0 筛选，再检查完整 RootTemplate 继承链。即使父模板的所有字段均被覆盖，也保留其名称用于分类。包含 BASE_CONS_Food 的 141 项归食物，包含 BASE_CONS_Drink 的 64 项归饮品。其余 6 项为补给包、沉重的补给包、蓝帽子、一捆辣根、辣根和纽吉怪肉卷。

| 条件 | 与当前目录对照 |
| --- | --- |
| CONT_GEN_Keychain 的 KEY | 从其他移入钥匙，共 237 项 |
| UNI_CONT_GEN_LetterBox 的 BOOK 且无 SCROLL | 809 项中 772 项为读物，36 项为其他，1 项为卷轴 |
| CONT_GEN_CampSupplySack 的 IsSupply() | 不是标签检查。FOOD 仅覆盖 211 项补给中的 69 项，还匹配 26 项其他 |
| ARROW | 9 项与箭矢完全一致 |
| SCROLL | 比卷轴少已署名的贸易签证，多褪色的反转卷轴 |
| DYE | 共 42 项，含 BASE_LOOT_Dye 和除色剂 |
| COATING | 19 项涂层中漏掉翼龙毒素 |
| POTION | 66 项药水中仅匹配 16 项，另有 6 项非药水 |
| EXPLOSIVES 或 GRENADE | 55 项爆炸物中匹配 23 项，另有 4 项非爆炸物 |

## 物品脚本

刷新 Stats 时，scripts/extract/item-scripts.py 从 Engine、Shared、Gustav、GustavX 和补丁包的 Content 资源中建立 UUID → SourceFile 索引，并保留 itemScript 的 USING 引用、EXTERN 默认值及行号到 data/item-scripts.json。资源路径不限于 Assets/Scripts。旧缓存需先运行 npm run stats:refresh。

packages/entities/item-scripts.mjs 区分关卡实例的空 Parameters、缺失 Parameters 和清空 Scripts，见[读取证据](../research/equipment/barrel-scripts.md)。原始树保留本地字段，父模板展开时只补缺少的参数。EXTERN 按当前文件优先、递归访问 USING 的顺序补缺，循环引用只访问一次。此处解析声明和模板绑定，不模拟脚本事件或后续赋值。未经识别的脚本保留 UUID 与显式值。

## 联动图可见性

Stats 代码表在每个定义内依次排列机制和实际效果、名称图标与说明、动画与视觉特效、音效资源。`TooltipDamage` 等提示字段随说明展示，`SoundSize` 和 `SpellSoundMagnitude` 保留在机制区。状态的机制字段按状态规则、施加、持续效果、周期触发、移除排列。缺少组内首字段时，其余成员仍按所属阶段排列。同一阶段或未指定次序的分区内每组占用最早出现的成员位置，例如 `TickType` 紧接 `TickFunctors`，随后是 `OnTickRoll`、`OnTickSuccess`、`OnTickFail`。施加、移除、叠层、加值、被动触发、掷骰结果和描述参数也按组相邻显示。荣誉覆盖、基础及各级继承定义各自排序，不跨表移动字段。排序只用于展示。

其他 Stats 定义按 PAK 的 `type` 选择阅读顺序。顺序不表示引擎执行时序。未指定位置的机制字段保留相对顺序，放在说明字段之前。RootTemplate 的嵌套表格维持原有顺序。

| 定义 | 机制字段顺序 |
| --- | --- |
| SpellData | 基础属性 → 技能关系 → 使用限制 → 消耗与冷却 → 目标选择 → 直接效果 → 掷骰与结算 → Origin 与 Throwable 各自的目标条件和结算 |
| PassiveData | 基础属性 → 启用条件 → 持续加值 → 事件触发 → 开关效果 |
| InterruptData | 基础属性 → 启用条件 → 触发条件 → 消耗 → 执行效果 |
| Weapon、Armor | 装备属性 → 基础数值 → 加值 → 装备能力 → 物品信息 → 价值与生成 |
| Object | 类别 → 使用条件 → 使用效果 → 物理属性 → 价值与生成 |

多条伤害按等级分组，左侧伤害值跳转联动图，右侧条件悬浮可查看原始表达式。条件中引用的状态、被动、技能显示游戏名称和可用图标。无名词条仅在直接来源唯一且为武器或防具时借用装备名称与图标，否则保留代码名。悬浮显示原始 ID，点击进入该 ID 对应词条。引用当前页时只展示，不重复跳转。所有行默认可见，不按条数折叠。整页只有一条伤害时使用紧凑标签。自身效果与以当前词条为条件的效果分区展示，两区共用相同的伤害等级表格。条件触发区每行通过图标和名称链接到适用词条，悬浮可查代码名。同一行的同名词条可展开按代码名选择。状态分句按施加、周期、移除分别展示，相同数值在不同时机各保留一行。周期时机使用有效 TickType，缺省值见[指令验证](../research/damage/tick-type.md)。标签表示当前字段的执行时机，不追溯上游事件。

伤害链接按 `packages/damage/node-names.js` 的节点顺序排列。本级和继承字段一起排序，同一节点保留原分句顺序。同一节点内每条伤害语句各占一条链接，即使数值、属性和条件都相同也保留重复次数。以当前词条为条件的伤害同样逐条列出适用范围。代码表仍按定义分区。

存在派生伤害时，自身与派生伤害在描述下方连续排列，左侧是机制和数值，中间是条件，右侧仅在派生行显示可跳转的实际词条。派生伤害沿当前可点击的派生关系逐层查找，包含物品说明里的技能、召唤物和地表。展示下游定义自身的伤害，也展示以该定义为条件的伤害，标明适用的技能或其他词条。例如闪电混语通过 MAG_LIGHTNING_THROW 展示投掷的 1d4 闪电伤害。派生伤害的「适用于」列表在条件下方换行。仅取检查该定义的伤害语句，不继续追踪引用方的其他效果。同一语句优先展示直接伤害，多个条件命中时只列一次。生物、物品、武器、防具和召唤物装备页遇到生物技能、UnlockSpell 解锁的主动技能或反应时，停止追踪该路径，包括后续状态。保留物品直接使用、投掷、打碎和自动触发的效果，包括卷轴、箭矢和炸弹。其他路径独立判定，技能与反应详情页、来源和派生栏不受影响。按定义去重，保留同一定义中的独立分句、伤害条件和时机。被动的 StatsFunctors 还显示生效的 Conditions。地表已预览的直属状态不重复展示。默认列出前五个词条，更多可展开。点击词条打开定义，点击机制打开联动图。派生所需的上游条件仍以各步代码为准。

详情页切换规则时保留当前词条，按新规则重新计算自身与派生伤害。例如猩红诡计的 7 穿刺，在荣誉下位于武器，在非荣誉下位于猩红残暴被动。

当前词条的可见伤害链接（含被引用转发）按伤害段或加值类型、数值、伤害属性共同判断。只有一种组合时省略条件，仍保留重复伤害段及适用技能。多种组合时显示各自的条件。展开或收起代码不影响判断。省略条件不代表无条件触发，原始判断仍可在代码中查阅。

伤害链接的条件译文用 `<值>` 标出代码名和枚举值，如 `来源具有<矮人>标签`、`目标具有<BURNING>状态`、`目标体型为<小型>或<中型>`。状态集合保留 `{A, B}`。未译表达式、原始公式、代码表和悬浮原文不做文本替换。

[伤害条件清单及原文对照](../audits/damage-conditions.md)遍历两套规则下的所有有效 Stats 字段（包括继承、隐藏和未上图的定义），调用 `classifyDamage` 检查每条可执行伤害分句，含待核实及状态组。已上图证据另行核对。匹配不代表自动上图。[非常规语法对照实验](../research/damage/functor-syntax/README.md)覆盖双冒号、逗号连接的 IF 和 Cast2 内提前闭合的调用。原始字段保留不变。未验证的多条件语法仍回退到原文。独立条件和掷骰只统计语法，不计入翻译覆盖率。修改映射后运行 npm run build 和 node scripts/audit/audit-conditions.mjs，复核差异。测试通过 --check 核对清单。

`packages/damage/conditions.js` 解析伤害分句的 IF，保留 not、and、or 优先级、嵌套调用和参数顺序。悬浮条件可看原文。按调用签名翻译，未知调用原样保留，语法不完整则整句回退。未指定对象时不补写主语。独立的 Conditions、SpellRoll、TargetConditions 等字段不合入 IF。链接下方展示的是分句条件，不能据此推断发动技能的全部要求。

技能说明已列出要求时，联动链接用短句指代该判定。对决、巨武器大师、神射手仅在参数为 context.Source 时使用“来源满足＋技能名”。脆弱诅咒保留来源与目标，IsClericCantrip 直接列出圣火术、亡者丧钟和肌腱爆裂三个法术名，法术威力不等同于 IsSpellAttack。详见 CommonConditions.khn 第 357、1442、1665 行。说明未列出的距离、状态限制、资源、豁免 DC 等仍按代码展示。

[枚举集合规则](../../packages/damage/condition-enums.js)仅改写展示树。相同实体、相同字段在同一逻辑层按 and 取交集、or 取并集。体型、命中记录攻击类型、法术学派可取补集。空集显示无满足条件的值，全集显示不限。能对应常用攻击类别时优先显示类别名。原始分句、链接分组和条件悬浮原文保持不变。[枚举依据及适用边界](../research/damage/condition-evidence/README.md#枚举集合)记录了不宜取补集的情况。

核对依据为 Shared.pak 内 Mods/Shared/Scripts/thoth/helpers/CommonConditions.khn。第 31–38 行体型比较排除 Size.None，故否定“大型及以上”包括 None。第 174–238 行区分攻击类型，第 492–535 行涉及伤害与生命值，第 565–578 行涉及戏法和法术。第 826–860 行按已造成的伤害量判断属性，区别于 SpellDamageTypeIs。第 1268 行检查回响持续值，第 1555 行合并不死生物与邪魔，第 1665 行 SpellAttackCheck 检查 SpellRoll 字串和标记。单独的 Tagged 只译对应标签。[九种条件的脚本与程序证据](../research/damage/condition-evidence/README.md)列出参数表、RVA 和复核步骤。未核实的新参数组合保留原调用。详情页及被引用转发的伤害链接忽略 SpellFail、OriginSpellFail、Failure、OnApplyFail 和 OnTickFail 字段。代码高亮和审计保留全部证据。保留成功分支内的豁免失败条件。荆雹术的 SpellSuccess 中，若 SHIELD_MASTER 和反应资源构成互补的全伤、半伤分支，伤害链接只显示无条件的全伤骰值。原始条件与减伤代码仍可查阅。

数据查询详情的每个联动链接都展示对应伤害值和属性。`packages/damage/label.js` 解析有效字段中与该链接匹配的伤害分句。本页自身链接按当前规则下的有效定义生成，默认包含继承分句，排除已被覆盖或显式清空的父级字段。展开 using 可查看对应的加粗代码。分句条件由下述解析器处理。同一字段中重复执行的相同 DealDamage 逐次列出，包括 Cast2 等后续攻击。必杀箭的两段和疾风连击的两击各写两次。不同 IF 条件分开显示，命中与未命中分支中同一条件的同一伤害只保留一份。同一条件下相同数值的多种属性并列，同一链接的不同数值用间隔号分开，不表示伤害合计。等级变化取 LevelMap 的数值，动态武器类型显示「随武器」或具体武器来源。伤害参数没有指定属性时显示「类型未指定」。明确以 HasPassive 为条件且该被动有自身链接的分句只归入对应来源，例如[追猎手套与反应偷袭](../research/sneak-attack/README.md)。

构建时按荣誉、非荣誉分别复用查询页的授予路径和默认可见词条。联动图要求至少一条可达的实际伤害分句，以及一个默认可见的查询入口。技术状态和实际生效的继承字段可作为玩家能力的执行证据，不能仅靠同名物品或人工收录建立入口。图中示例和反向链接共用此结果，隐藏变体不会随可见变体一起列出。查询页搜索仍可查看非常规定义。

两种规则均排除旧涂层 DIPPED_POISON、POISON_SERPENT_VENOM_DIPPED、POISON_PURPLE_WORM_DIPPED、POISON_WYVERN_DIPPED，保留对应的 ALCH_TOXIN 后续伤害。奥术蓄能保留 MAG_GISH_ARCANE_CHARGE，移除不可达的 MAG_CQC_ARCANE_CHARGE 变体。按当前规则的可见联动词条判断重名。只有同名来源还存在另一种伤害时，图谱和查询页的反向链接才保留「·后续伤害」。历史图谱键仅供兼容旧链接。静态可达性不保证物品实际投放，也无法判定同 UUID 的多模板在运行时如何覆盖。

### 从代码判定伤害分区

`packages/damage/match.js` 的 `classifyDamage` 接收有效字段、分句、Stats 定义和按当前规则建立的状态来源索引。返回一个分区，或明确的待核实原因。每条分句按 Stats ID、字段和分号序号计数。分类不读取图谱词条名或原有节点。

- 加值按函数全名区分。解析 `DealDamage` 时跳过目标前缀，嵌套函数中的逗号不占参数位置。第 7、8 参数决定限制，第 11 参数与第 1 参数的表达式决定来源。详见[引擎来源字段和校验脚本](../research/weapon/README.md)。
- 武器表达式中加骰、取最大值或除以 2 均保留武器来源。第二参数仅表示伤害类型。长柄重击的两种条件通过显式来源识别。放血的主手伤害归一等，独立的 1d6 黯蚀伤害归二等，图中放血的附伤链接只引用后者。
- 每条有效 `DealDamage` 先判伤害段，再定位攻击渠道。武器来源归一等。其余分句检查第 7、8 参数，两者均为 true 归四等，仅第 7 参数为 true 归三等。随后检查 OnDamage 或 OnDamaged，分别进入触发伤害段的同名分区。其余归二等。第 9 参数不参与限制判定。
- SWAP 只改变结算对象。例如腐蚀报复监听 OnDamaged，归触发伤害段。艾嘉西斯之铠监听 OnAttacked，归二等的 DealDamage(SWAP)。荣誉下的轰鸣剑移动伤害、爆裂箭爆炸和移位坠落附伤均有双重限制，归四等。详见[事件掩码](../research/shriek/README.md)。
- 仅在自动链接中出现的二等投掷和三等徒手仍可沿对应渠道计算。没有对应攻击渠道的分句保留分区定位，不能因缺少示例改变伤害段。
- 状态施加、移除、周期结算等在单独的状态组审计。OnApplyFunctors 反查直接 ApplyStatus，只有本次规则下的直接入口一致且属于 OnDamage 或 OnDamaged 的零持续时间施加才作为即时触发处理。普通燃烧和满层闪电放电因此分开。混合路径不推断。这个规则只覆盖 Stats 中可追溯的直接调用。
- 图谱目录保留收录范围、显示顺序、名称和攻击渠道。先按可见性、引用链和渠道选出相应效果，再按实际分句生成节点、连线与查询页链接。一个能力可有多条分句，同一分句只归一处。非荣誉追猎手套的主动偷袭附伤与反应追加分别定位到触发伤害段和二等伤害段。节点表示静态分组，不能用来保证实战触发次数。

两种模式各有 6 条 SWAP 反伤从二等移入 OnDamaged。非荣誉下移位坠落附伤也进入 OnDamaged。两种规则完整分区统计见[条件清单](../audits/damage-conditions.md)。

此外，两种规则均补入原先漏掉的 `Zone_MAG_Automaton_Human_Steelwatcher_HellfireCleave` 的 SpellFail 半伤。固定零伤害归二等，不显示链接，也不推断它们能否触发加值或事件。每套规则隐藏灵魂释放两处、火炬菇爆炸的 SpellFail 和剧情徒手打击的 SpellProperties 各一处，具体代码与位置见[清单](../audits/damage-conditions.md)。动态表达式在实战中可能取零的情况不在此列。

## 联动图链接

联动图节点和详情链接共用 packages/damage/node-names.js。中文主标题依次为一等至四等伤害段、触发伤害段、限定伤害加值和泛型伤害加值，各组保留公式副标题。详情链接只显示当前规则下的目标节点名，具体伤害词条名保留在悬浮提示和无障碍标签中。移动、回合和状态伤害归入二等伤害段，保留触发时机。内部仍用 status 公式核对证据。

联动图与查询页共用 packages/damage/match.js 的伤害函数匹配规则。被引用页通过引用方的分句证据继承链接，规则见上文。本页自身的定向链接还要求当前模式证据链的 damage 阶段命中实际生效的定义路径、字段和行号，且可见分句符合该节点的公式。多个附伤共用字段时按目标 ID 区分分句。收起继承字段不影响链接。未被具体图谱词条覆盖的有效分句按自动分区补充节点链接，展示相同的条件、伤害值及属性。点击后定位对应节点，不推断攻击渠道，也不把非常规内容加入图谱目录。基础索引第 9 项为原有词条链接，第 25 项为补充节点链接（从 0 计数）。审计合并两者并按字段和分句位置去重。固定零伤害仍排除。联动图总览入口仅保留在顶部导航。

例如 Target_HeatMetal 的 Character() 分句链接到二等伤害段。伤害链接省略 `max(数字, 表达式)` 的下限提示和 SpellProperties、SpellSuccess 等字段名。不同字段的伤害值不同时分开显示，原始公式和字段名保留在代码表中。纯 GROUND 的 DealDamage 只保留原始代码，不生成联动链接。按继承后的有效字段逐分句检查，包含 CastOffhand、CastN、AI_IGNORE 和 IF 条件。同字段的 TARGET 伤害独立处理。Target_Dip 的 GROUND 主手攻击不再链接到一等伤害段。见[位置伤害反汇编](../research/damage/ground.md)。DIPPED_FIRE 的 Boosts 中 WeaponDamage(1d4, Fire) 才能定位该节点。血钱的额外熟练加值段第七、八参数为 true、false，两套规则均归入 DealDamage(ExcludeDamageBonus)。

## 夺心魔威能

威能树作为来源证据保留。能力、反应和状态分别按自身定义归类。旧链接携带的 ability 仍可定位到具体威能。

## 词条关系展示

详情页的变体和相关词条均按当前选中的 Stats 定义计算。相关词条只取直接授予、施加或调用的可见定义，排除自身和已在变体中展示的同系列项。若可见候选中一项又授予另一项，当前定义也有直接授予代码时保留两项，否则只展示前者。相互引用的候选保留并列入口。物品模板直接授予的技能和状态也保留并列入口，避免投掷技能覆盖独立使用效果。此去重仅影响相关词条列表，代码与来源仍保留全部直接引用。装备、技能、被动、反应与状态使用同一规则。例如自然陷阱直接授予飞行陷阱和摔绊，飞行陷阱只施加捕获。「派生」直接列出下游词条。同组来源按详情页可切换的变体合并，无法从变体切回的技能组保留独立入口。详见[双向关系核查](../reference/relations.md)。来源筛选仍匹配组内所有直接来源。「来源」不超过 3 项时全部显示，4 项起默认折叠为「首个来源 等 N 个」，展开后超过 12 项时可筛选。所有可折叠的关系列表使用固定标题行，展开后图标、名称、总数和按钮位置保持不变，箭头指示开合。词条在标题下方等宽排列，窄屏自动改为单列。当前页面内所有词条共用「来源」的展开状态，切换词条时筛选文字清空，刷新页面后默认折叠。

## 词条访问记录

面包屑位于详情滚动区之外。侧栏选择或新链接只设定起点，单项时隐藏。点击相关词条或来源后，记录实际访问的词条及其页面上下文。不会补入未访问的授予链节点。每个面包屑显示所选定义的游戏原名，重名时也不使用作用说明替代。名称下方用小字单独显示类型，不受是否重名或当前选中位置影响。鼠标悬停或键盘聚焦访问记录时显示完整 Stats ID，按 Esc 收起。访问记录使用单行图标导航，当前项高亮并在横向溢出时自动滚入可视区。详情标题、图标和类型取自选中的具体定义。标题下方显示可点击复制的模板代码名或 Stats ID，悬停可查看完整值。英文名仅用于检索。侧栏副标题显示词条的 Stats ID，仍支持英文名搜索。法术（含戏法）标题区省略职业列表。职业能力保留职业标注。标题区不显示「来自」按钮。来源列表与访问记录独立展示。

点击先前的记录会移动当前位置并保留后续记录。再次访问同一 Stats ID 会复用已有位置，避免循环。退回后打开全新的词条会替换当前位置之后的记录。切换环位、分支或规则更新当前选择。刷新和浏览器前进后退使用当前历史项的记录。点击侧栏结果始终清空此前路径，即使选择的是同一词条。

## 状态变体与衍生效果

[逐组清单](../audits/status-relations.md) 由 `npm run audit:visibility` 生成。荣誉 112 组候选中拆分 55 组，非荣誉 113 组中拆分 56 组。各有 57 组保持完整。差异来自开放伤口，非荣誉通过被动施加独立伤害状态，荣誉直接使用 DamageTakenBonus。

`packages/entities/status-relations.mjs` 在候选系列内沿实际授予路径核对，经过中间被动、技能、反应和状态，遇到同组下一项时记录路径。更长的连续阶段按相邻段列出。并行效果结合 StackId、StatusType、TickType 和 ApplyStatus 的 SELF 参数区分。例如守护之链区分施法者与目标，哈达之饥渴区分回合开始和结束。月华之光的光环和施加者状态各自保留 2 至 6 环。状态切换、首次豁免和逐回合阶段单独展示。归类依据是静态定义，不能单凭触发路径断定实战必定触发。

闪电充能直接提供常驻加伤与闪电爆发两个被动，进入闪电爆发后才显示满层放电 1d8。离线目录不再生成或存储旧版作用别名字段 `role`。派生词条标签始终显示游戏名称，即使重名也不追加作用、变体或 ID。类型单独显示，悬停可查看 Stats ID。

## 来源审计

通用、职业、专长等旧分类保留在构建期的审计数据中。

`packages/references/index.js` 区分解锁和有前置条件的自动施放。若 `IF(HasPassive('X', context.Source)):UseSpell(Y,…)` 所检查的被动 X 已通过 `Boosts` 直接解锁 Y，自动施放记为 `call`，保留代码引用且不增加来源数。例如「野兽面貌：蜜獾」按已选兽心自动施放狂暴，五种狂暴分别归入对应的兽心。其他 `UseSpell` 沿用原有来源追踪。

[逐条复核结果与依据](../audits/general-review.md) 包含两套规则的目录清单。通用动作按最终来源页面核对，职业、起源角色、种族与夺心魔威能按实际授予数据归类。

## 附属状态

[状态来源核查记录](../audits/status-origin-audit.md) 列出隐藏职业被动、召唤物、剧情脚本、地表和缺少玩家授予证据的条目。

状态按 StatusType 列出。可通过「来源」和「派生」逐级追踪。完整授予路径仍用于静态可见性和证据核对。

例如仇恨灵光的 Shout_AuraOf_Hate 先施加 AURA_OF_HATE，再通过 AuraStatuses 施加 AURA_OF_HATE_BUFF。详情中将两者分别标为「光环」与「范围效果」。

物品、武器和防具先以纯文字展示直接被动的名称与游戏说明，再列出主动技能的图标与名称，省略跳转箭头，最后展示物品自身原文。点击被动名称或主动技能直接进入对应词条，面包屑可返回物品。技能代码仅在技能页展示。已展示的被动和主动不在「派生」重复列出，状态、反应等其他关系仍按原规则展示。不递归展开下级效果。

物品详情首先显示模板 Name（缺失时显示 UUID），再显示来源文件路径，下方为嵌套内容。按生效 UUID 匹配 LSF，列出 GameObjects 标识、使用与破坏动作、状态列表及脚本参数，按 LSF 父节点索引生成嵌套表格。本体与父模板均省略固定的 GameObjects 标题行。分组键（OnDestroyActions、OnUsePeaceActions、Scripts、Parameters）及 Attributes 固定在左列，右列嵌套子表。集合中的 Action、Script、Parameter、Status 在子表顶部跨列显示，普通属性固定左键右值，同名兄弟分别编号，编号仅用于阅读。每个 Action 的 Attributes 和每个 Script 的 Parameters 分别归入对应父节点。此版本需刷新 Stats 缓存。模板直接引用的状态、技能 ID 可跳转。本级与继承表格中的 ActionType 在原始编号右侧以浅色小标签显示[游戏枚举名](../reference/action-types.md)，未知编号只显示原值。RootTemplate 表尾的 ParentTemplateId 行保留直接父模板 UUID，点击整行可展开或收起逐级继承的字段。默认收起，切换词条或规则时重置。无可展开字段时该行只展示原值。继承字段按来源模板名与 PAK 路径展示。MapKey、Name、ParentTemplateId 只标识模板，不继承。普通字段和同名列表按最近声明展示，保留组内所有动作，显式空组显示为 []。缺失、循环或同层多来源的父模板停止追踪并提示。此规则用于查阅定义，不模拟引擎执行。需要刷新 Stats 生成 data/templates.json。同一 UUID 对应多个文件时，物品表与授予关系均取 Stats 层级最高的模板，同层按文件读取顺序取首项。翼龙毒素实测显示「浸染翼龙毒素」且命中后目标豁免失败获得状态，符合 SharedDev 的 TOXIN_WYVERN → TOXIN_WYVERN_DIPPED → Toxin_Wyvern_Passive → ALCH_TOXIN_WYVERN_CONDITION（体质 DC 15，继承 ALCH_TOXIN_BASIC_CONDITION 的 TickType=EndTurn，目标回合结束时由 TickFunctors 结算 1d8 毒素）。Shared 的 POISON_WYVERN_DIPPED（3d6）只保留为历史证据。未匹配到模板时仅保留 Stats 原始 UUID。旧缓存需刷新 Stats 后重建页面。

RootTemplate 表格按字段名统一安排属性和子节点，同名节点保留原序。配置名和配置参数在同一来源内相邻显示，继承来源仍分开展示。RootTemplate 保留 ConstellationConfigName 和 ConstellationConfigGlobalParameters 的原始嵌套结构。仅当有效配置名为 Grenade 时，按同一 ConstellationConfigParameter 下的 Name = Projectile 和 Value → Scalar → Scalar → String → String 解析技能。GRN_StrangeLoot_B 指向 Projectile_VacuumBulb，实际效果见 Shared.pak 的 Public/Shared/Stats/Generated/Data/Spell_Projectile.txt 第 3209 行。Mods/Shared/Scripts/constellations/node/Grenade.cln 第 49 行调用 ExplodeProjectileAt。没有显式 Projectile 参数和独立 ProjectileSpell 时，从 Mods/Shared/Scripts/constellations/config/Grenade.clc 读取 Projectile 默认值，标注来源，不回填原始表格。刷新 Stats 后重新构建即可更新。

物品模板还会从 Scripts 下的 Parameter 节点按同一节点的 MapKey 和 Value 读取 ProjectileSpell，并保留模板 UUID、来源文件及偏移。简易毒素通过物品破碎技能或涂层被动施加目标状态。地表蘸取仍在蘸取技能下展示。轰鸣剑的移动与移动法术触发分开保留，轰鸣剑伤害在技能详情切换等级。此前版本的缓存需重新运行 stats:refresh 后才能包含模板参数。

## 同源变体

保留已识别的技能组容器入口。其余变体优先展示职业或子职业升级表直接授予、或经其法术与被动列表可选的定义。同等条件按原分支和低环顺序选择。间接来源不参与优先级判断。轰鸣剑默认打开 Target_BoomingBlade_ClassSpell，Target_BoomingBlade 与 Target_BoomingBladeEx 缺少独立的玩家授予证据，搜索时作为非常规定义提供。普通投掷同样与熊地精、法师之手的专用投掷分列。

变体名按当前分支和环位分别生成。元素武器的五种元素各自使用「基础」「2」，切换元素保留当前选择。纯编号系列按实际编号显示，能通过游戏名称区分的选项优先保留原名。完整 Stats ID 仍可悬停查看。

查看诱捕攻击时选择近战、远程和环位。进入捕获后只保留捕获自身的一至六环。切换状态变体不会改写访问记录中的上一项。要重新选择施放方式，可从面包屑返回技能。

诱捕攻击在两套规则中都以 SpellSuccess 中的 ApplyStatus 为准。近战三、四环均施加 ENSNARING_STRIKE_2，远程三、四环分别施加 ENSNARING_STRIKE_3 和 ENSNARING_STRIKE_4。技能组定义保留在代码区，不与具体施放方式并列。

- 同系列的升环、分支、变体在同一分类内保留一个入口，升环按基础环位浏览。动作和反应、法术和非法术分开列出，详情仍可切换系列。精确搜索 Stats ID 直达对应定义。
- `packages/entities/variants.mjs` 按规则集和物品来源集合限定分组范围。`using` 继续解析有效字段，继承关系本身不产生变体。代码名前后缀只辅助生成显示标签和排序。
- `packages/entities/variant-links.mjs` 检查 RootSpellID、SpellContainerID、ContainerSpells、InterruptPrototype，以及反应中 UseSpell 和 CreateExplosion 的实际目标。共同授予候选须来自同一升级记录、列表或解锁被动，并核对游戏名称、近远程形式、图标或专用资源。详见[主动与反应核查](../reference/reaction-variants.md)。
- 状态沿实际授予关系经过被动和中间状态查找动作来源。直接施加和间接触发分开核对。不同阶段不能因有共同下游而合并。状态分组完成后，再按各档分别授予的反应或被动配对，例如吟游激励。
- 环位主要读取实际法术位消耗。能唯一确认来源环位时，状态沿用对应施法环位。有明确环位的状态系列中，多环共用定义按最低适用环位排序并列出适用环位。若来源环位和同系列的其他环位定义均能确认编号，则使用定义自身环位。例如捕获的二环定义也被近战三、四环调用，仍排在一环之后，实际施加结果按数据查询。基础描述参数未随升环改变时，用基础 TooltipDamageList 中唯一匹配的伤害位置读取当前变体的对应数值。原始 PAK 表格保留未改动字段。实际战斗中依赖条件、资源或角色属性的数值仍以游戏结算为准。
- 默认过滤缺少职业及授予来源的部分地区、NPC 和测试变体。输入关键词可以查看非常规定义。此过滤是静态推断。

## 物品授予的主动和被动能力

普通版、物品专属版和状态分别按实际类型列出。例如「马友夫强酸箭」的普通法术、马友夫初始法杖版和玛科赫什基版均有独立入口。模板的 OnUseActions 和 OnUsePeaceActions 直接引用归入「使用效果」，状态展示游戏说明，缺少说明时只保留名称跳转。Scripts 的有效参数中，ProjectileSpell 归入「投掷效果」，ExplosionProjectile 和 ItemProjectileSpell 归入「爆炸效果」。爆炸的触发条件需查具体脚本。技能通过图标和名称跳转。效果名后标注效果类型，说明另起一行与名称左对齐，原文空行按段间距展示。各组内按 ID 去重，之后展示装备被动、主动和物品自身描述。已展示的定义不重复列入「派生」。

## 使用

- index.html 支持按简体中文名、英文名、代码名或游戏描述搜索。例如从生离死别进入旋律，再选择歌唱或尖啸。
- 空搜索仅列常规目录。输入有效关键词后，搜索范围自动扩展到所选规则的全部已解析 Stats 定义，包括 NPC、内部辅助和已知未开放内容。搜索结果在名称后标明「非常规」，长名称截断时保留标签。详情标题区也显示该标记。清空搜索保留当前详情，目录恢复常规范围。默认列表依据职业授予、已审校图谱条目、物品根模板及其授予关系推导，按 ID 排除已知不可用条目。规则见 packages/entities/export.mjs 和 packages/entities/unavailable.mjs。静态引用不能证明物品实际投放或正常流程一定可达，可能有误收和遗漏。代码内引用和直接链接保留原始 ID，便于核对。
- 默认只显示当前 ID 的定义，荣誉覆盖在同 ID 基础定义前。using 位于定义末尾。可展开时仅通过展开后的来源 ID 跳转父级，沿用访问记录。同 ID 的 using 直接定位到下一层。没有可展开字段时仅保留跳转。有继承字段时点击 using 行在同一张代码卡片内按 PAK 来源连续展示仍生效的父级字段，各层用细线分隔，表头与父模板一致，先展示代码名，再展示 PAK 文件路径，只在荣誉覆盖层右侧显示「荣誉覆盖」。已覆盖或显式清空的字段不再从父级重复展示。点击来源 ID 可查看该层原始定义。切换词条后默认收起。相关实现通过点击直接相关词条逐级查看，不在详情中递归展开。授予关系不等于伤害触发关系。
- 手机总览的二等伤害段展示魔能爆和元素箭爆炸，泛型加值展示泰坦弦弓和无情光芒之戒。荣誉三等展示至圣斩反应和闪电混语投掷，四等展示偷袭反应和轰鸣剑命中。非荣誉三等展示闪电混语和元素战刃的投掷效果，触发伤害段展示剜肉手套和生离死别。展开节点可查看猎人印记等其他示例。
- 目录打开伤害联动总览。每个机制标题提供一个联动入口，伤害值以粗体分行显示。自身效果与以该状态为条件的效果分别分组。点击标题后，按每条伤害的公式和渠道独立计算上下游链路，再合并高亮结果。非默认示例只在本次定位时补入。高亮只决定链路与选中范围。已有示例的名称、图标和跳转目标与总览一致，远近合并项沿用同一代表词条。只有没有图谱示例的临时项才使用代码所属词条。例如投掷的三等伤害段中，猎人印记、矮人投手、元素战刃和闪电混语分别跳转到各自词条。点击节点或分类切换高亮，点击图中空白处或按 Esc 清除高亮，点击顶部来源词条旁的机制名称可重新高亮该组链路。通过面包屑或浏览器后退返回原词条，恢复本次访问的滚动位置。
- 伤害和说明中的 `LevelMapValue(...)` 统一显示为带点状下划线的「等级成长值」。悬浮或键盘聚焦时展示原表达式和表内各级的值，保留原表列出的等级。不同成长表仍独立判定伤害条件。缺失成长表时保留原表达式。
- 定位链接保留来源词条、实际代码所属定义、字段与分句位置、节点、公式及渠道。刷新或分享时从当前规则的目录重新解析，切换规则时联动图回到新规则的总览，面包屑中的联动图也清除旧高亮。浏览器后退仍能恢复原规则的定位。分享链接不携带原浏览器的滚动位置。
- 查询页地址示例为 index.html#mode=standard&id=Shout_MAG_Harpers_SingingSword_Shriek。旧链接的 ability 优先解析为具体 Stats ID。内嵌总览地址为 index.html#mode=standard&id=damage-graph。点击图中示例打开代码详情，面包屑按访问顺序去重，返回联动图可恢复入口高亮。

## 维护

1. 使用 Node.js 24，运行 npm ci 和 npm run build。离线文件生成到 dist/。仅刷新游戏数据时需要 Python 和游戏安装文件。
2. scripts/extract/assets.py 读取根模板、图集 UV 和英文名称。图标来自本机安装文件，缺失时查询页显示类型首字。英文名按 DisplayName 句柄关联。详情标题下方统一展示代码名。
3. packages/stats/store.js 负责有效字段和继承，packages/references/index.js 提供正反向引用，packages/damage/rules.js 维护图谱规则。分析脚本和网页共用这些模块。
4. packages/entities/export.mjs 生成规则索引、图谱映射及按 120 个 ID 划分的代码脚本。浏览器按需加载条目与父定义所在分块。图谱沿用原有渲染和布局，查询页使用 Vue、TypeScript 和 Vite。共享图标定位及链接在 web/shared/display.ts。
5. npm run typecheck 和 npm test 检查类型、两套规则、离线导航、隐藏内容、物品切换与移动端宽度。测试不启动游戏。

### 不再消耗法术位的升环动作

同一技能组中，若后续技能及其 RootSpellID 指向的基础技能均无施法位费用，且基础 Level 有效、升环 PowerLevel 更高，则按 Level 和 PowerLevel 展示同一行环位。ConcentrationSpellID 只指向基础条目时不再将其单独划为再次施放分支。此处环位代表原法术的施放环位，不表示再次消耗法术位。无基础 Level 的法术位恢复类动作不套用此规则。

两套规则均检查 Target_HeatMetal_Reapply（二至六环）、Target_CallLightning_LightningBolt（三至六环）和 Target_Moonbeam_Move（二至六环）。后续动作与首次施法保持各自独立的词条。
