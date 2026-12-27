# 物品触发的地表与云雾

在代码查询目录的「地表」中浏览，或搜索中文名、英文名、模板名和 UUID。每个地表以 LSF 的 Name 作为独立路由，例如 `#mode=honour&id=SurfaceDrowPoisonCloud`。物品模板中的 SurfaceType 和 Stats 中的类型参数都可以点击，面包屑保留访问记录。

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

目录「地表转化」列出全部 13 种非 None 操作，按原始枚举名展示，可搜索 Electrify 或 SurfaceChange(Electrify)。路由使用合成 ID `SurfaceChange_Electrify`。由技能派生、代码参数、地表的「转化操作」和「来源」跳转。操作页沿用来源列表及语句速览，保留有效定义中的升环、重施、非常规词条，按当前规则的直接调用者去重。物品引用有效 Stats 时显示物品页。调用可能有前置条件，数量不代表独立法术数。

「受影响地表」复用单格判定，省略不变项，空层排在末尾。「地表相遇」仅列合并时实际调用该操作的有序组合。Electrify 的 7 组接触与 5 个单格变化分别统计。水和蒸汽云变为带电形态，三种毒素表值为零。加上状态字段后非荣誉 46 个直接来源，荣誉另有 Projectile_ChainStaticBolt 和 Projectile_ChainStaticBolt_Explosion。未追踪引擎或剧情脚本直接发起的操作。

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

### 验证与边界

运行 `python -X utf8 evidence-roll/surface-propagation.py`。复用固定哈希的 DX11 程序和 5476 组单格合并。Unicorn 执行规则初始化、邻格筛选、队列及迭代器。13 × 74 组判定中 183 组可被迭代器选中（此处不额外排除 Chasm，区别于 CanTransformSurface）。对这 183 组逐一检查三连格、空隙和孤立格。

`surface-propagation.json` 的 contact 按 [邻格、邻格、新格、新格] 布局，第二格作为起点，selected 为从 0 起算的入选位置，outputs 是邻格、新格各自的转化表值。不同实例同层有向匹配中，Ignite 100 组有 90 组选中格子，Electrify 14 组有 6 组选中格子。普通血液可满足邻接筛选，但 Electrify 表值仍为血液。标记 1 包括编号 2、5、39，未含 40。因此两个不同普通蒸汽云实例可能触发带电，反向新铺普通云邻接带电云未通过该筛选。此现象待实测。

模拟替代内存管理、随机选取、场景几何与实例查询，按合并结果构造边界，使用表值模拟回写。没有运行完整关卡调度、多层冲突、持续时间、障碍物或脚本。入选不保证最终写回，尤其零值不直接判作游戏内清除。

## 地表相遇与转化

详情页由 `.content` 统一控制区块间距，卡片不单独设置外边距。地表与转化操作页的判定依据通过标签栏右侧的信息按钮展开，切换标签时收起。地表描述下方显示交互，再显示关联状态预览和代码。没有描述时直接显示交互。页面把碰撞合并、主动操作、主动操作的反向索引分开。「地表相遇」仅展示默认规则的例外。74 种类型的 2,701 对不同地表中，有 2,180 对仅保留后铺的地表，省略这些组合的名单。4 种无例外地表只显示默认规则。根据交换先后是否改变最终结果分成「不区分顺序」与「区分顺序」，空分区隐藏。按始终覆盖对方、始终被对方覆盖、共存合并展示。其他转化按结果分组，仅在先后顺序影响结果时分行。不区分顺序时左侧任选其一。区分顺序时按「先铺 + 后铺 → 结果」逐行显示，右侧加号表示同时输出。示例为 SurfaceOil 遇 SurfaceFire，返回 SurfaceFire 和 SurfaceExplosionCloud。「来源」标签页集中展示直接创建、转化和相遇生成当前地表的组合。交换输入后结果相同的组合只列一次。保留的原有地表不算新生成，双层输出保留完整结果。

直接创建按技能、被动、状态等词条类别分组。物品按继承解析后的 SurfaceType 所在动作区分，OnDestroyActions 归入「打碎物品」，OnUsePeaceActions 归入「使用物品」。每组按物品页面去重。原始模板的 136 处字段包含销毁 134 处和水泵使用 2 处。计入继承后两套规则各得到 265 条销毁关系与 1 条使用关系。保留非常规来源并标注，常规来源排在前面。没有转化编号的地表仍可查直接来源。

`Surface Change` 枚举没有独立的本地化句柄。「枯水术」是技能 `Target_DestroyWater` 的简中名称，操作仅显示 `DestroyWater`。转化表仅展示 `SurfaceChange(DestroyWater)`，技能另行执行 `RemoveStatus(WET)`。

### 代码与证据

- Shared.pak › Public/Shared/Stats/Generated/Structure/Base/ValueLists.txt 的 Surface Type 与 Surface Change 给出编号。地表模板的 SurfaceCategory 沿 ParentTemplateId 继承。DX11 RVA 0x1722F4 注册属性名，0xF75CB2 至 0xF75CF6 读写模板偏移 +0x112。构造函数 0xF74E20 在 0xF74F34 将 +0x110 起四字节清零。无显式或继承值按 0 处理。
- 0x302ACB3 将原格与新铺类型传入 0xFC6490。地面、云雾分别比较，若不同，取 0x552BDD0 + 6 × (新类别 × 16 + 原类别)。前后三字节分别描述地面和云雾，依次为来源选择（0 新、1 原、2 固定）、固定编号、转化操作。0xFC63A0 处理锁定和同层冲突。模拟输入只含单层，锁定位 62 和 63 清零。
- 0xFC6708、0x2FB0CD4 和 0x3005471 读取 0x5EEF020 + 8 × (操作编号 × 75 + 地表编号)。64 位值的位 24–31 表示地面，32–39 非零时加 38 得云雾编号。7 条点燃规则同时输出两层。CanTransformSurface 的单格循环 0x30053C4 跳过空层和 Chasm。13 × 74 组中 182 组通过，其中 147 组表值为零。页面以「空层」标记零值，不推断相应技能能清除任意目标。
- 先按下文更新地表缓存，再执行 `python -X utf8 evidence-roll/surface-transforms.py`。脚本依赖 Capstone、Unicorn 与本机游戏，校验程序 SHA256 和操作名后写出[表数据](../evidence-roll/surface-transforms.json)及[反汇编](../evidence-roll/surface-transforms.asm)。例行构建使用版本库中的表。模拟逐格验证操作，按原有编号、新铺编号升序拼接 5,476 个结果的地面与云雾编号字节，测试核对前端输出的 SHA256。
- 87 个模板中 74 个有对应编号。另 13 个不显示转化区，不按近似名称套用。此处验证的是合并函数和转化判定，不覆盖周围格扩散、技能顺序、实际放置限制和游戏战斗日志。

## 覆盖与限制

Shared、Gustav、GustavX 和补丁包共 87 个名称唯一的地表模板，关联 68 个不同状态。各模式有 47 个能追溯到常规词条直接创建，其他 40 个按非常规处理，搜索可达。此口径未覆盖关卡预置和脚本动态生成。4 个缺少汉化名的模板使用代码名。

物品缓存 136 处非空 SurfaceType 涉及 24 种类型，全部解析。Stats 显式参数先按模板名匹配，缺少 Surface 前缀时补齐。大小写不同仅允许唯一候选，保留原始拼写。两套规则各有 10 处 None，未绑定地表。SurfaceChange 按操作名跳转。SurfaceClearLayer 未指定唯一模板，不作猜测。ApplyTypes 位标记、负数 Duration 和实际触发顺序未实测，页面保留代码值。

运行 `npm run stats:refresh -- "$data"` 会重建索引。已有 templates.json 时也可单独运行 `python -X utf8 evidence-roll/surfaces.py "$data"`，随后执行 `npm run build` 和 `node --test tests/surfaces.test.mjs tests/explorer.test.mjs`。
