# 物品触发的地表与云雾

在代码查询目录的「地表 → 地面」或「地表 → 云雾」中浏览，或搜索中文名、英文名、模板名和 UUID。每个地表以 LSF 的 Name 作为独立路由，例如 `#mode=honour&id=SurfaceDrowPoisonCloud`。物品模板中的 SurfaceType 和 Stats 中的类型参数都可以点击，面包屑保留访问记录。

- 目录与搜索按 Surface Type 分层，1–38 为地面，39–74 为云雾。无编号时沿父模板查找，仍无编号则按模板名是否含 Cloud 归档。此回退仅影响目录，不赋予模板转化规则。
- 来源列出当前规则的直接创建者。物品和技能直接创建的地表与其他效果合并列在「派生」，按词条去重。地表链接来自物品有效模板的 SurfaceType，或有效 Stats 中 CreateSurface 的第三个参数。荆棘丛生保留旧归因证据，导航按技能、地表、状态逐步跳转。
- 地表直接施加的状态列在「派生」，StatusData 中 Remove 为 true 的状态单列在「移除」。关联状态只预览施加项，沿用状态页的自身伤害与条件触发伤害，保留触发时机。预览列出状态定义，不保证地表能触发其中每个分支。SurfaceFire 与 SurfaceHellfire 另标出 DontTickWhileOnSurface。
- 引用与被引用支持 Surface、InSurface、IgnoreSurfaceCover 的显式参数，可查看引用语句。忽略遮蔽只作为引用，不能由此推断伤害触发。
- 点击 ParentTemplateId 展开原始父层定义，可由模板名跳至独立页面。简体中文、英文和图标沿模板链读取。

## 卓尔毒药

`CONS_Poison_Drow`（`f528a334-bdb3-4cf1-b74c-0e08942daeb1`）的 OnDestroyActions 指定 `SurfaceDrowPoisonCloud`。在 `Shared.pak › Public/Shared/RootTemplates/_merged.lsf` 中按 Type 等于 surface 且 Name 完全相同定位，MapKey 为 `e7e6d7dd-043d-4d05-bf03-bfe77b664e22`。

- RollConditions 为 `Character() and not SavingThrow(Ability.Constitution, 13, AdvantageOnPoisoned())`。要求是角色且未通过 DC 13 体质豁免。
- StatusData 的 StatusId 为 `POISON_DROW_CONDITION`，AffectedByRoll、ApplyToCharacters 为 true，ApplyToItems 为 false。
- 父模板 SurfacePoisonCloud 的条件含 SourceSpellDC(11)。页面按层显示原始定义，不把父模板的 POISONED 追加进子模板的状态列表。
- 另一个模板 SurfaceDrowPoison 指向 POISON_DROW。仅凭相似名称会把毒云和地面液体混淆。

## 地表转化操作页

目录「地表 → 转化」列出全部 13 种非 None 操作，按原始枚举名展示，可搜索 Electrify 或 SurfaceChange(Electrify)。路由使用合成 ID `SurfaceChange_Electrify`。由技能派生、代码参数、地表的「转化操作」和「来源」跳转。操作页沿用来源列表及语句速览，保留有效定义中的升环、重施、非常规词条，按当前规则的直接调用者去重。物品引用有效 Stats 时显示物品页。调用可能有前置条件，数量不代表独立法术数。

「受影响地表」复用单格判定，省略不变项，空层排在末尾。转化页的「重叠判定」仅列合并时调用该操作且结果不同于直接铺设新地表的有序组合。比较地面与云雾两层，保留额外生成的层。Electrify 的 7 组中省略 4 组直接覆盖，显示 3 组，与 5 个单格变化分别统计。水和蒸汽云变为带电形态，三种毒素表值为零。加上状态字段后非荣誉 46 个直接来源，荣誉另有 Projectile_ChainStaticBolt 和 Projectile_ChainStaticBolt_Explosion。引擎的邻接触发另列于「邻接来源」。

### 水中火花的两条路径

除 SurfaceChange(...) 调用外，读取有效 SurfaceChange 字段。两套规则各补入 29 个状态（含继承），其中 25 个 Ignite，4 个 Electrify。只在直接的派生边上提供跳转，不跳过技术状态。

- MAG_ChargedLightning_ElectricSurface_Boots 的 StatusOnEquip 指向 MAG_CHARGED_LIGHTNING_ELECTRIC_SURFACE_STARTER。Gustav.pak › Public/Gustav/Stats/Generated/Data/Status_BOOST.txt 中 OnApplyFunctors 检查 Combat()，TickType 为 StartRound，TickFunctors 检查 not Dead() and Combat()。两者均施加 MAG_CHARGED_LIGHTNING_ELECTRIFY_SURFACE_TECHNICAL，其 SurfaceChange 字段为 Electrify，移除条件为 not Combat()。该字段未指定具体接触检查时刻。
- 另一个装备状态 MAG_CHARGED_LIGHTNING_ELECTRIC_SURFACE_BOOTS 在 StartTurn 检查 not Dead() and IsInElectrifiedSurface() and Combat()。Shared.pak › Mods/Shared/Scripts/thoth/helpers/CommonConditions.khn 中 IsInElectrifiedSurface(entity) 默认取 context.Target，依次对 SurfaceBloodElectrified、SurfaceDaggersCloudElectrified、SurfaceWaterCloudElectrified、SurfaceWaterElectrified 调用 InSurface，取逻辑或。此函数按已核对的四项展开，未通用解释任意 KHN 函数。

## 相遇范围与转化传播

**单格合并只处理重叠部分。铺设完成后还有邻格检查，能自动发起 Ignite 或 Electrify。** 此前把单格合并的范围当作最终范围，漏掉了第二步。不能靠相遇表中的操作号推断传播。页面原有的相遇组合仍只表示单格计算。

### 水与带电的水

平坦、无遮挡、同层，旧区域占第 1–3 格，新区域占第 3–5 格。下表用水和电表示普通水与带电的水。

| 先铺 → 后铺 | 单格合并后 | 起始邻格 | 迭代器随后选中 | 预期结果 |
| --- | --- | --- | --- | --- |
| 水 → 电 | 水水电电电 | 第 2 格（水） | 第 2、1 格 | 电电电电电 |
| 电 → 水 | 电电电水水 | 第 3 格（电） | 第 4、5 格 | 电电电电电 |

第二行重叠格保持带电，新出现的普通水从第 4 格开始。它查到第 3 格已带电，迭代器先扩展邻格，再判断当前格能否改变，所以已经带电的起始格仍能引出普通水。两片水只要成为有效邻格就有触发路径。空格断开的水不会仅因同属一次铺设而被选中。火焰和油两个顺序也通过相同布局的检查，表中省略了油点燃时的额外云层。

### 引擎路径

以下 RVA 对应 `evidence-roll/surface-propagation.asm` 和 `surface-transforms.asm`。

1. 0x302ACB3 调用 0xFC6490 合并当前格，0x302AD39 跳过不变层，0x302AFFE 按结果类型收集坐标。0x2FA9450 起按类型提交，0x2FA94FF 调用 0x3028200。0x30283E5 跳过参数 14，否则调用 0x30288D0。普通铺设传 0，转化写回 0x2FB12F4 传当前操作号，0x3028A26 跳过相同操作。
2. 0x2CCECA6–0x2CCF241 初始化 8 条规则。0x30289B8 按 SurfaceCategory 取管理器 +0x70 + 类别 × 16 的列表。0x3028B2C–0x3028C42 枚举八个方向。0x30681C0 经 0x302A6A0 排除同一实例，0x2CD41A0 检查同层邻格，模式 2 比较模板类别，模式 1 比较 0x552C3D0 的标记。通过后把邻格坐标加入列表。
3. 0x3028CD2 检查列表非空，0x3028DAC 创建转化动作或复用已有动作，0x302905A 经虚表调用 0x3050B40 加入起始坐标。0x30505C0 取出坐标，0x3050696 检查已处理数量上限 30000，0x30508C1 先访问邻格，0x30508E6 再检查当前格。回调 0x3051020 用 0x30503E0 比较转化表与原层值，再去重入队。最终写回另经 0x2FB0F49 合并。

| 操作 | 邻格自动发起 | 迭代器 |
| --- | --- | --- |
| Ignite | 类别 2、8 与 9、15 双向 | 八邻格 |
| Electrify | 类别 5、13 查标记 1，6 查类别 5，14 查类别 13 | 八邻格 |
| Douse、Deelectrify、Freeze、Melt、Vaporize、Condense、TurnHellfire、UnturnHellfire | 此表未注册 | 八邻格 |
| DestroyWater、Clear、Daylight | 此表未注册 | 仅传入的坐标，0x2FB1A2B 分流到 0x3050DE0 |

转化页的「邻接来源」读取 `surface-propagation.json` 中的有向匹配，按原有地表 + 新铺地表逐对展示，区分筛选通过与实际选中转化格。Electrify 额外展示普通云邻接已有电蒸汽的阴性对照。两种云的详情均标注 BG3-008。

### 验证与边界

运行 `python -X utf8 evidence-roll/surface-propagation.py`。复用固定哈希的 DX11 程序和 5476 组单格合并。Unicorn 执行规则初始化、邻格筛选、队列及迭代器。13 × 74 组判定中 183 组可被迭代器选中（此处不额外排除 Chasm，区别于 CanTransformSurface）。对这 183 组逐一检查三连格、空隙和孤立格。

`surface-propagation.json` 的 contact 按 [邻格、邻格、新格、新格] 布局，第二格作为起点，selected 为从 0 起算的入选位置，outputs 是邻格、新格各自的转化表值。不同实例同层有向匹配中，Ignite 100 组有 90 组选中格子，Electrify 14 组有 6 组选中格子。普通血液可满足邻接筛选，但 Electrify 表值仍为血液。标记 1 包括编号 2、5、39，未含 40。因此两个不同普通蒸汽云实例可能触发带电，反向新铺普通云邻接带电云未通过该筛选。普通云之间的带电已由 [BG3-008](bugs.md#bg3-008--普通蒸汽云相邻时意外带电) 实测确认。新铺普通云邻接电蒸汽的反向筛选仅有模拟证据。

模拟替代内存管理、随机选取、场景几何与实例查询，按合并结果构造边界，使用表值模拟回写。没有运行完整关卡调度、多层冲突、持续时间、障碍物或脚本。入选不保证最终写回，尤其零值不直接判作游戏内清除。

### SurfaceConcentrationTarget

- DX11 的 0x19DA84 引用字符串 0x5546CB0，0x19DAED 写入字段名槽 0x5FC3668。序列化时 0x3029F10 取地表实例 +0xCA，0x302B880 取创建动作 +0xD8，均引用此槽，默认值为 0xFFFF。管理器在 0x2CD0386 用同名字段序列化记录集合。
- 0x302B508 分配记录索引，0x302B592 缓存到动作。0x302B59E–0x302B5D5 仅当实例尚未绑定且动作索引有效时，把地表句柄加入管理器 [+0x1B0][索引] 指向的集合，并写入实例 +0xCA。0x2CD47B8–0x2CD47F6 可将原索引复制给新实例。0x2CD30AF 按索引移除成员，0x2CD2CC2 清理时恢复 0xFFFF。
- 0x30682B3 对比双方索引。两个未绑定值相等，也能通过。模拟同一有效索引 1/1 可合并，1/2、1/0xFFFF、0xFFFF/0 均不合并。这里不能由施法者、法术名或当前是否专注直接推定索引。尚未在关卡中观测普通蒸汽云实际绑定的记录。

### 普通蒸汽云接触带电的前置条件

上一节的 39 → 39 只统计邻接过滤，不代表两团普通蒸汽云必然带电。唯一命中自身类型的有向组合是 39 → 39。原始模板 Shared.pak › Public/Shared/RootTemplates/_merged.lsf 中 SurfaceWaterCloud 和 SurfaceWaterCloudElectrified 的 SurfaceCategory 分别为 13 和 14，DefaultLifeTime 均为 12.0（原始小端 00 00 40 41）。属性注册与读取见 0x172564、0xF75E1F。模板默认值不代表每次创建的实际剩余时间。

- 常规铺设 0x2FA94EF 和转化提交 0x2FB12EF 均打开合并开关。0x30283B9 在 0x30283F2 的邻格触发前调用 0x3029B20。0x3068210 比较同层类型、实例索引 +0xC8 和字段 +0xCA。不同实例但同类型且 +0xCA 相同时进入合并候选。地表实例 +0xCA 是 SurfaceConcentrationTarget，16 位专注记录索引，0xFFFF 表示未绑定。
- 0x3029C57 检查两边 +0x38。均为正或均为负时进入 0x30296E0，0x30299A0 将旧格的实例索引改为新索引。0x302A6E2 会排除同实例。两团剩余时间为 6 和 12 的普通云也会合并。
- 到期与负时长需区分。0x2CD2EC5 跳过负时长。倒计时减至零或以下时，0x2CD2EED 写入 -1，普通蒸汽云（39）在 0x2CD2F0D 立即调用 0x3028420，经 0x3027A40、0x3067A10 清除实例索引和云层位。模拟验证了到期分支和单格清除。人为保留 0 或 -1 的邻格测试不能证明自然到期会触发带电。
- +0xCA 不同或一正一负时，两个相邻格可以保留不同索引。类别 13 的匹配标记 1 含 39 而非 40，故能选中另一团普通云。操作 3 的云层分支 0x2FB0C44 经 0x2FB0F49 合并后在 0x2FB1042 得到写入候选 40。即使无闪电来源也存在这条路径。未证实标记表属于笔误。
- 模拟用原生候选回调、时间判定、单层索引读写和带电检查，替代了场景、对象分配及整片合并循环。未运行游戏关卡和最终表现。建议对比普通云同组、异组及不同时间符号，记录接触前后索引和操作来源。不能凭灭火后出现带电蒸汽的玩家报告断定走了本路径。

### 造水术灭火与新云的时长

- Shared.pak › Public/Shared/Stats/Generated/Data/Spell_Target.txt 的 Target_CreateWater 使用 `GROUND:CreateSurface(4,0, Water)`，二到六环半径为 6、8、10、12、14，时长参数均为 0。SpellFlags 没有 IsConcentration。WET 的 3 回合只管状态。
- 0x1039FF6 构造的虚表 0x5531390 的解析槽 +8 指向 0x10400F0。三个参数通过跳表 0x10402AC 进入 0x10401D3，跳过第四、第六参数，+0x58、+0x59 均保持 0。第二参数在 0x104025D 换算为秒，负值归为 -1，其余乘 6。0x36DAABD 经 0x36D4E60 处理修正，无修正时保留原值。0x37DAC30 至 0x37DACCE 两条绑定路径分别要求 +0x58 或 +0x59 非零。因此普通造水术即使在施法者维持其他专注时也不会通过这两条路径绑定。0x37DACF8 将时长写入动作 +0x88。
- 动作类型 1 经 0x2A6FCB4、0x2A70713 设置虚表 0x57E5218。+0x60 的 0x2FA8BD0 在 0x2FA8FFD 处理单格，0x302ACB3 调 0xFC6490。水与火两个顺序都返回地面 0、云层 39。0x302AD5B 按结果类型排队。0x2FA901A 调 +0x88 的 0x302B360，0x302B64B 经 0x304FF30 传入当前动作时长。0x2CD3D1C 至 0x2CD3D7F 在新建时按结果类型取模板，普通路径下时长为零或模板强制默认时使用模板值。此路径没有把原地表剩余时间或专注索引复制到新云。
- 无额外修正、无既有云层时，火上造水产生默认 12 秒普通蒸汽云。反过来，Shared 同目录 Spell_Projectile.txt 的 Projectile_AlchemistFire 使用 `CreateSurface(3,3,Fire)`，在水上新建云为 18 秒。Gustav.pak › Public/Gustav/Stats/Generated/Data/Spell_Projectile.txt 的 Projectile_PLA_FakeAlchemistFire 使用 `CreateSurface(2,0,Fire)`，同条件为 12 秒。仅凭此定义不能确定沃金休眠地某处火焰的来源。
- surface-propagation.py 分段验证两个顺序的单格结果、参数换算、模板回退及 12/18、18/12 秒邻接。后两组在双方未绑定时都进入合并，未触发带电。模拟提供模板默认值 12、强制默认位 0，未运行完整施法、剧情脚本或存档。负时长属于机制对照，未找到上述三个技能直接生成永久云的证据。

### 沃金休眠地施法前快照

WLD_Main_A 主角在 X -46、Z 548 附近。通过 SE 的 GetHeightsAt、GetTileDebugInfo 按 3 米步长采样 X -100 至 -30、Z 550 至 630，各高度共命中 17 个 Fire 格。引擎版本同 surface-propagation.asm。由 0x36DAAF2 的 RIP 相对地址取得全局指针，依次解引用 +0x90、+0xA8，再读管理器 +0x190 实例表，校验实例 +0xC8 与槽号相同、+0xD0 回指管理器。依据 0x3029926 起的循环，从 +0x130 子区数组逐个读取 +0x10 的格子数组，以 (TileX,TileY,SubgridId) 匹配，不将 SurfaceMetaDataIndex 当作实例号。

| SubgridId | 采样格 (x,y) → 本次实例号 |
| --- | --- |
| 3924437103 | (69,72)、(69,78) → 355，(123,36) → 373，(123,72) → 371 |
| 3924437100 | (1,24)、(1,30)、(1,36) → 373，(19,60) → 368，(19,78) → 366，(25,12)、(31,12) → 324，(31,30) → 376 |
| 2995699255 | (69,66) → 370，(81,66) → 369，(93,78) → 372，(105,18) → 324，(105,36) → 376 |

上述 10 个实例和全关卡其余 46 个普通火焰均为 +0x38 = -1、+0xCA = 0xFFFF。未发现 39、40 型云。该样本采于添加测试资源前，无施法或移动。只能证明初始地表状况，不证明灭火后的云会继承时长或带电。实例号仅适用于该快照。

### 沃金休眠地多次造水后出现带电蒸汽云

玩家报告只反复使用造水术。SE 确认主角未穿靴子，实体句柄与 528、529 的 +0x30 一致。引擎 0x3050011、0x3050040、0x2CD3C1F、0x2CD3CF3 可追踪来源字段。地表读取沿用上一节，原始类型编号、时间、索引及格子区间见 `evidence-roll/waukeen-steam.json`。全关卡此次仅见以下四团蒸汽云，+0xCA 全为 65535，未见 2 或 5 型地表。

| 实例 | 类型 | 格数 | +0x38 | +0x30 |
| --- | --- | ---: | ---: | --- |
| 226 | 普通 39 | 21 | -1 | 无效句柄 |
| 518 | 普通 39 | 9 | -1 | 无效句柄 |
| 528 | 普通 39 | 8 | 6.228 | 主角 |
| 529 | 带电 40 | 141 | 6.495 | 主角 |

子网格 3924437103 的 (126,41) 属于 518，(127,41) 属于 529，直接相邻。518 与 529 下方分别有 4 和 86 格仍为永久火焰实例 1。施法前未见普通蒸汽云。结合原生模拟，可能是无来源的永久火焰重新铺到水上，产生永久云，与主角的限时普通云接触，未能合并而触发 Electrify。快照是在带电后采集，未直接观测永久云的创建调用、两团普通云接触先后或操作发起者。+0x30 属于结果实例，不能单独证明谁发起转化。

### 同一存档在另一片火上单次造水的实时追踪

玩家未读档，在另一片火上只施放一次造水术。施法前已有永久普通云 226（21 格），与上一轮的带电云 529 分离。这次确认了邻接发起带电，不能据此推断全新场景首次造水必然带电。

- 主线程号未核定。以下断点均命中线程 84492。0x2CD3DA7 记录创建水 228、普通云 373（12 秒），返回地址 0x3050045、0x302B670。
- 0x3029C5C 连续 21 次比较新云 373 和旧云 226（-1），均为 39，专注索引均为 65535。由 0x3029C5C 至 0x3029C73 的分支可知异号无法进入合并。次数不等于独立邻格数。
- 约 3.2 毫秒后（相对 373 创建断点，含调试开销），0x2FB19E0 收到操作 3 Electrify，发起实例 373，返回地址 0x3028DB1、0x30283F7，确定来自邻接路径。0x2FB1042 在同一动作上记录 240 次 39 → 40 候选，去重为 137 格。新建带电云 519 的返回地址为 0x3050045、0x2FB1256。
- 最终 519 的 137 格与候选集合逐格相同，覆盖旧云 226 的 20 格。旧云剩下的 (92,38,3924437103) 未在结果内。525 创建晚于带电操作。226 的原始创建过程仍未捕获。
- `evidence-roll/waukeen-electrify.jsonl` 保存本轮断点事件及相关格子采样，按时间排列，动作地址统一代为 action-A。事件前两列为时间戳和事件名。断点第三列为线程，实例元组为索引、类型、时长、专注索引、来源句柄。surface 行为独立轮询，第三列开始为实例元组各字段和格子数组。坐标均为 TileX、TileY、SubgridId。

### 读档复核

同一进程在 19:49:45 进入加载，19:49:56 首次恢复采样，39、40 型列表均为空。全关卡实例表复查为 56 个普通火焰、33 个普通水、0 个普通蒸汽云、0 个带电蒸汽云。对照首次快照，226 的 21 个旧坐标和 518 的 9 个旧坐标均无蒸汽云。上一轮单次造水前存在的永久云不能解释为此档加载时已有。加载期间无有效采样，第一次从空云到永久云的过程仍待观测。

### 读档后永久云首次生成

19:51:28 起出现一系列无有效来源的永久火焰创建。19:51:38.729185 创建永久水 373，约 0.35 毫秒后创建 4 格永久普通云 509。19:51:40.963673 创建永久水 519，约 0.45 毫秒后创建 8 格永久普通云 528。两对均在线程 84492，断点 0x2CD3DA7 的返回地址为 0x3050045、0x302B670，来源 0xFFC0000000000000，时长 -1，专注索引 65535。编号在重载后复用。

509 所在子网格 3924437103 的 (120–123,38) 此前均有永久火焰 518。528 位于 3924437100，创建前最近采样未匹配到火焰。至 19:52:05 未见带电操作。可以确认环境中出现永久云早于本轮带电，尚未定位两次铺水的具体脚本或物件。原始事件见 waukeen-reload.jsonl。

### 焰拳泼水演出与落水点

Gustav.pak › Mods/GustavDev/Story/Dialogs/WorldCinematics/BHVR_WLRD_PLA_ThrowBucketWithWater_{M,F}.lsj 的 synopsis 明确为焰拳提桶泼水。Mods/GustavDev/Levels/WLD_Main_A/Triggers/_merged.lsf 中 BHVR_WLRD_PLA_ThrowBucketWithWater_SceneTrigger7 和 8 的 Transform.Position 如下。通过 SE 的 GetTileDebugInfo 映射到子网格 3924437103，与首次采样的 18 格水面比较。原始格子见 waukeen-buckets.jsonl。

| 演出点 | 引擎坐标 | 格子 | 附近首次出现的水和云 |
| --- | --- | --- | --- |
| 7 | (-60.0132,37.441,607.1135) | (118,42) | 水 373、云 509 |
| 8 | (-70.8683,37.4399,602.2715) | (97,32) | 水 519、云 528 |

两次水面和云的生成相隔约 2.24 秒。演出点是空间线索，非演出启动事件。尚未捕获演出到铺水的调用链，无法仅凭无效来源句柄认定是 NPC 行为。Act1_PLA_TavernInvestigation.txt 的 CreatePuddle 写入 SurfaceFire，不能用作泼水证据。

### 二楼锁箱房间复现基线

Gustav.pak 的 Mods/Gustav/Levels/WLD_Main_A/Items/_merged.lsf 中，S_PLA_TavernInvestigation_DukesRiches 有 LockDifficultyClassID，坐标 (-85.0601,42.8394,630.8421)。SE 实测锁箱对应子网格 2995699255 的 (14,95)，与院外泼水点的 3924437103 不同。19:59:50 前后的地表采样中，二楼所查区域 (x < 53, y ≥ 53) 有永久火焰 356 和 360，未见水或普通、带电蒸汽云。网格不同不能直接推断地表不能跨网格传播。

同包 Mods/Gustav/Story/RawFiles/Goals/Act1_PLA_TavernInvestigation_Surroundings.txt 第 211–221 行，PROC_PLA_Tavern_StartCollapse 启用 PLA_PersistentFlame_003 和 HazardFire01–06，并调用 `CreateSurface(S_PLA_TavernInvestigation_CollapseStartPoint_47f7878f-88fe-4720-ac5d-d6071359af14, "SurfaceFire", 3.0, -1.0)`。Triggers/_merged.lsf 中该点为 (-81.6815,42.8357,627.8894)。若先有水、后铺永久火，需检查能否就地产生永久云。尚未证实该路径实际发生。

### 二楼开门后出现限时云

本次先开门后造水。20:00:59.905 起二楼出现大面积永久火焰。20:01:00.502 依次记录水 356、普通云 535、水 536、普通云 537，均无有效来源。两团云初始均为 12 秒，专注索引均为 65535，随后命中 537 与 535 的合并检查。20:01:00.522 二楼采到 537 共 40 格。不能将同一时段院外子网格的永久云 519 当作二楼的云。

20:02:04.873 造水生成新普通云 535（槽位已复用）与剩余 9.565 秒的 537 发生合并检查。537 消失，535 共 209 格，未见 Electrify。创建断点的 535 有来源，合并后快照的 535 来源为空，不能倒推初始来源。时间为现实时间，游戏计时会暂停。详见 waukeen-upstairs.jsonl。尚未识别开门时两组水与云的具体创建物件或脚本。

### 二楼复燃时永久云后出现并发起 Electrify

20:02:41 起出现新的永久火焰，20:02:43.230 新建永久云 529 与剩余约 4.078 秒的 535 做 6 次合并检查，两者均为普通云且未绑定专注。0x2FB19E0 在 20:02:43.231 收到操作 3，发起方为 529，返回地址 0x3028DB1、0x30283F7。约 0.1 秒后 529 槽位又记录一次创建和一次邻接带电操作。两次动作在 0x2FB1042 分别有 80、237 次 39 → 40 候选。槽位可复用，不能视作同一实例。

二楼 2995699255 首次采到的 529 两格 (29,91)、(31,84) 在带电前分别有水 536、538。20:02:43.622 的带电云 539 覆盖 209 格，与原 535 共 206 格。结合本地火势扩展，支持永久火遇造水残留的水而生成永久云。未直接记录具体火源的创建指令上游。确认这次带电由二楼普通云接触触发，先限时、后永久，顺序与院外相反。见 waukeen-upstairs-electrify.jsonl。

## 地表重叠判定与转化

常规来源沿地表反应继续追踪。相遇要求两种输入地表都可达，转化要求输入地表和调用该操作的词条都可达。新增结果继续参与后续反应及状态派生。只在条件中检查地表不算创建。此判定表示静态路径可达，不保证任意场景都满足施放条件。交互式两端统一显示图标与名称，地面和云雾分类由目录及相遇说明提供。

详情页由 `.content` 统一控制区块间距，卡片不单独设置外边距。地表与转化操作页的判定依据通过标签栏右侧的信息按钮展开，切换标签时收起。地表描述下方显示交互，再显示关联状态预览和代码。没有描述时直接显示交互。页面把碰撞合并、主动操作、主动操作的反向索引分开。地表页和转化页统一使用「重叠判定」，页签不显示数量。地表页的「重叠判定」首行说明未列出的同层组合由后铺的覆盖先铺的，次行标明当前层，用一句话说明跨层共存，完整名单见地表目录。38 种地面与 36 种云雾的 1,368 对跨层组合在两个方向均保留双层。1,333 对同层组合中仅省略保留后铺地表的 812 对。根据交换先后是否改变最终结果分成「不区分顺序」与「区分顺序」，空分区隐藏。地表与状态使用同一张 ReactionTable 表格，顺序只在列标题标明。双地表交互统一按 A + B → 结果逐对展示，包括固定覆盖、重叠生成、转化页重叠判定和邻接来源。邻接结果显示触发判定。不区分顺序时左侧任选其一。区分顺序时按「先铺 + 后铺 → 结果」逐行显示，右侧加号表示同时输出。示例为 SurfaceOil 遇 SurfaceFire，返回 SurfaceFire 和 SurfaceExplosionCloud。「来源」标签页集中展示直接创建、转化和重叠生成当前地表的组合。交换输入后结果相同的组合只列一次。保留的原有地表不算新生成，双层输出保留完整结果。

直接创建按技能、被动、状态等词条类别分组。物品按继承解析后的 SurfaceType 所在动作区分，OnDestroyActions 归入「打碎物品」，OnUsePeaceActions 归入「使用物品」。每组按物品页面去重。原始模板的 136 处字段包含销毁 134 处和水泵使用 2 处。计入继承后两套规则各得到 265 条销毁关系与 1 条使用关系。保留非常规来源并标注，常规来源排在前面。没有转化编号的地表仍可查直接来源。

`Surface Change` 枚举没有独立的本地化句柄。「枯水术」是技能 `Target_DestroyWater` 的简中名称，操作仅显示 `DestroyWater`。转化表仅展示 `SurfaceChange(DestroyWater)`，技能另行执行 `RemoveStatus(WET)`。

### 代码与证据

- Shared.pak › Public/Shared/Stats/Generated/Structure/Base/ValueLists.txt 的 Surface Type 与 Surface Change 给出编号。地表模板的 SurfaceCategory 沿 ParentTemplateId 继承。DX11 RVA 0x1722F4 注册属性名，0xF75CB2 至 0xF75CF6 读写模板偏移 +0x112。构造函数 0xF74E20 在 0xF74F34 将 +0x110 起四字节清零。无显式或继承值按 0 处理。
- 0x302ACB3 将原格与新铺类型传入 0xFC6490。地面、云雾分别比较，若不同，取 0x552BDD0 + 6 × (新类别 × 16 + 原类别)。前后三字节分别描述地面和云雾，依次为来源选择（0 新、1 原、2 固定）、固定编号、转化操作。0xFC63A0 处理锁定和同层冲突。模拟输入只含单层，锁定位 62 和 63 清零。
- [写回逻辑](../evidence-roll/surface-transforms.asm)在 0x302AD39 跳过不变层，0x302AD62–0x302AD81 仅在当前层与新铺类型所在层相同时清除零结果。`merge` 保留原始模拟值，`place` 补回另一层，供相遇、来源与操作页使用。共存只说明单次铺设，不能排除后续技能或邻接效果。
- 0xFC6708、0x2FB0CD4 和 0x3005471 读取 0x5EEF020 + 8 × (操作编号 × 75 + 地表编号)。64 位值的位 24–31 表示地面，32–39 非零时加 38 得云雾编号。7 条点燃规则同时输出两层。CanTransformSurface 的单格循环 0x30053C4 跳过空层和 Chasm。13 × 74 组中 182 组通过，其中 147 组表值为零。页面以「空层」标记零值，不推断相应技能能清除任意目标。
- 先按下文更新地表缓存，再执行 `python -X utf8 evidence-roll/surface-transforms.py`。脚本依赖 Capstone、Unicorn 与本机游戏，校验程序 SHA256 和操作名后写出[表数据](../evidence-roll/surface-transforms.json)及[反汇编](../evidence-roll/surface-transforms.asm)。例行构建使用版本库中的表。模拟逐格验证操作，按原有编号、新铺编号升序拼接 5,476 个结果的地面与云雾编号字节，测试核对前端输出的 SHA256。
- 87 个模板中 74 个有对应编号。另 13 个不显示转化区，不按近似名称套用。此处验证的是合并函数和转化判定，不覆盖周围格扩散、技能顺序、实际放置限制和游戏战斗日志。

## 覆盖与限制

Shared、Gustav、GustavX 和补丁包共 87 个名称唯一的地表模板，关联 68 个不同状态。各模式有 47 个能追溯到常规词条直接创建，其他 40 个按非常规处理，搜索可达。此口径未覆盖关卡预置和脚本动态生成。4 个缺少汉化名的模板使用代码名。

物品缓存 136 处非空 SurfaceType 涉及 24 种类型，全部解析。Stats 显式参数先按模板名匹配，缺少 Surface 前缀时补齐。大小写不同仅允许唯一候选，保留原始拼写。两套规则各有 10 处 None，未绑定地表。SurfaceChange 按操作名跳转。SurfaceClearLayer 未指定唯一模板，不作猜测。ApplyTypes 位标记、负数 Duration 和实际触发顺序未实测，页面保留代码值。

运行 `npm run stats:refresh -- "$data"` 会重建索引。已有 templates.json 时也可单独运行 `python -X utf8 evidence-roll/surfaces.py "$data"`，随后执行 `npm run build` 和 `node --test tests/surfaces.test.mjs tests/explorer.test.mjs`。
