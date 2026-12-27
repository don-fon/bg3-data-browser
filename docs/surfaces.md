# 物品触发的地表与云雾

在代码查询目录的「地表」中浏览，或搜索中文名、英文名、模板名和 UUID。每个地表以 LSF 的 Name 作为独立路由，例如 `#mode=honour&id=SurfaceDrowPoisonCloud`。物品模板中的 SurfaceType 和 Stats 中的类型参数都可以点击，面包屑保留访问记录。

- 来源列出当前规则的直接创建者。生成链接来自物品有效模板的 SurfaceType，或有效 Stats 中 CreateSurface 的第三个参数。荆棘丛生保留旧归因证据，导航按技能、地表、状态逐步跳转。
- 施加、移除按 StatusData 中 Remove 分开。关联状态只预览施加项，沿用状态页的自身伤害与条件触发伤害，保留触发时机。预览列出状态定义，不保证地表能触发其中每个分支。SurfaceFire 与 SurfaceHellfire 另标出 DontTickWhileOnSurface。
- 引用与被引用支持 Surface、InSurface、IgnoreSurfaceCover 的显式参数，可查看引用语句。忽略遮蔽只作为引用，不能由此推断伤害触发。
- 点击 ParentTemplateId 展开原始父层定义，可由模板名跳至独立页面。简体中文、英文和图标沿模板链读取。

## 卓尔毒药

`CONS_Poison_Drow`（`f528a334-bdb3-4cf1-b74c-0e08942daeb1`）的 OnDestroyActions 指定 `SurfaceDrowPoisonCloud`。在 `Shared.pak › Public/Shared/RootTemplates/_merged.lsf` 中按 Type 等于 surface 且 Name 完全相同定位，MapKey 为 `e7e6d7dd-043d-4d05-bf03-bfe77b664e22`。

- RollConditions 为 `Character() and not SavingThrow(Ability.Constitution, 13, AdvantageOnPoisoned())`。要求是角色且未通过 DC 13 体质豁免。
- StatusData 的 StatusId 为 `POISON_DROW_CONDITION`，AffectedByRoll、ApplyToCharacters 为 true，ApplyToItems 为 false。
- 父模板 SurfacePoisonCloud 的条件含 SourceSpellDC(11)。页面按层显示原始定义，不把父模板的 POISONED 追加进子模板的状态列表。
- 另一个模板 SurfaceDrowPoison 指向 POISON_DROW。仅凭相似名称会把毒云和地面液体混淆。

## 覆盖与限制

Shared、Gustav、GustavX 和补丁包共 87 个名称唯一的地表模板，关联 68 个不同状态。各模式有 47 个能追溯到常规词条直接创建，其他 40 个按非常规处理，搜索可达。此口径未覆盖关卡预置和脚本动态生成。4 个缺少汉化名的模板使用代码名。

物品缓存 136 处非空 SurfaceType 涉及 24 种类型，全部解析。Stats 显式参数先按模板名匹配，缺少 Surface 前缀时补齐。大小写不同仅允许唯一候选，保留原始拼写。两套规则各有 10 处 None，未绑定地表。SurfaceChange、SurfaceClearLayer 等操作未指定唯一模板，不作猜测。ApplyTypes 位标记、负数 Duration 和实际触发顺序未实测，页面保留代码值。

运行 `npm run stats:refresh -- "$data"` 会重建索引。已有 templates.json 时也可单独运行 `python -X utf8 evidence-roll/surfaces.py "$data"`，随后执行 `npm run build` 和 `node --test tests/surfaces.test.mjs tests/explorer.test.mjs`。
