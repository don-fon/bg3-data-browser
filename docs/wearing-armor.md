# 无甲防御与 WearingArmor

Shared.pak 下 Public/Shared/Stats/Generated/Data/Passive.txt:1630 的 UnarmouredDefence_Barbarian 检查 `not WearingArmor(context.Source)`。Public/SharedDev/Stats/Generated/Data/Passive.txt:1694 的 UnarmoredDefense_Monk 还要求 `not HasShieldEquipped(context.Source)`。两者在 OnEquip 和 OnCreate 检查。

## 防御护腕

Gustav.pak 下 Public/GustavDev/Stats/Generated/Data/Armor.txt:2198 的 UNI_ARM_OfDefense_Gloves 通过 PassivesOnEquip 引用同目录 Passive.txt:3197 的 MAG_OfDefense_Gloves_Passive。护腕继承 ARM_Gloves_Leather，未配置护甲熟练组或 ReallyArmor。两种规则下被动都在 OnEquip 和 OnCreate 检查 `not WearingArmor(context.Source) and not HasShieldEquipped(context.Source)`，通过后提供 `AC(2)`。条件与武僧无甲防御相同，加值可与无甲防御公式并用。

## 本地静态证据

bg3_dx11.exe SHA256 96c77045bd06acf4821a0e3c7a44938b51adba19b41d696289693878177c2791，地址为 RVA。

- 0x1092794 注册回调 0x10B2520，0x10927C8 关联字符串 WearingArmor。单参数路径经 0x10A80C0、0x10B57B0、0x10D3480 到 0x115DFE0。
- 0x115E096 调用 0x1064590，0x1064663 安装逐件检查回调 0x107D970。命中任一条件即在 0x107D9CB 写真并停止。
- 0x107D9AA 和 0x107D9B9 检查并取组件，0x107D9C3 执行 test [rax], 0x800000。未命中时 0x107D9EE 取另一组件，0x107D9FA 执行 test rax, 0x809000。
- 对照 Shared.pak 的 Public/Shared/Stats/Generated/Structure/Modifiers.txt 和 Base/ValueLists.txt，位序从 1 开始。Flags 的 AttributeFlags 第 24 位是 ReallyArmor（727 行）。Proficiency Group 的 ProficiencyGroupFlags 第 13、16、24 位是 HeavyArmor、LightArmor、MediumArmor（1472、1475、1483 行）。该回调不比较 ArmorType。

## 第 89 项玩家实测

精灵锁甲和黯狱护甲均可叠加防御护腕，均不能与武僧或野蛮人的无甲防御叠加。穿黯狱护甲时野蛮人狂暴受阻。护腕提供固定加值，无甲防御提供替代公式，仅凭最终 AC 不能断言 WearingArmor 返回真。

身体防具按有效 ArmorType 归档。精灵锁甲为 ChainShirt（中甲），黯狱护甲为 Plate（重甲）。常规目录仅这两件改变，另有非常规 TWN_TollCollector_ArmorPart_Torso 的熟练组是 HeavyArmor，按 ChainShirt 归中甲。头、手、脚继续使用熟练组。

### 博德安之盔

玩家确认游戏内装备面板显示「中甲」。关卡实例 `S_WYR_HelmetOfBalduran` 引用的 Stats `MAG_WYRM_OfBalduran_Helmet` 有效字段为 `ArmorType = Plate`、`Proficiency Group = MediumArmor`。目录按熟练组归入「防具 → 头部 → 中甲」，与面板一致。本次仅核对面板显示。

## 狂暴受阻只检查身体槽

Shared.pak › Public/Shared/Stats/Generated/Data/Passive.txt 中，Rage_Armour_Message 在 `HasHeavyArmor(context.Source)` 时施加 RAGE_ARMOUR_MESSAGE，Rage_Rage_Boosts 的 BoostConditions 使用反向判断。Shared.pak › Mods/Shared/Scripts/thoth/helpers/CommonConditions.khn:1133 的 HasHeavyArmor 调用 GetActiveArmor(entity)，只比较返回装备的 ArmorType 是否为 RingMail、ChainMail、Splint、Plate。

DX11 的 0x1094210 注册回调 0x10B2D60，0x1094230 关联 GetActiveArmor。经 0x10A8D20、0x10B8870、0x10C0F10 到 0x1085DA0。0x1085E2B 执行 `mov r9b, 1`，0x1085E73 调用 0x1104E90。0x1104EAF 把槽位存入 edi，0x1104F92 和 0x1105042 都按 di 匹配槽位键。Shared.pak › Public/Shared/Stats/Generated/Structure/Base/ValueLists.txt:682–683 的 Itemslot 定义 Helmet = 0、Breast = 1。头盔、手套、靴子均不参与此判断。此结论来自代码，未做头部单件实测。

## 边界

Public/GustavDev/Stats/Generated/Data/Armor.txt:945、1322 的 MAG_PHB_ElvenChain_Armor 和 MAG_Infernal_Plate_Armor 显式清空 Proficiency Group，继承后未见 ReallyArmor。两者挂载的 MAG_FlexibleArmor_Defense_Passive（同目录 Passive.txt:4659）另行处理防御战斗风格。按静态字段推断，这两件单独穿戴不会命中上述测试。尚未直接读取运行时组件或核实最终 AC 公式选择。无甲防御使用 ACOverrideFormula，不能据此把体质或感知调整值直接加到装备 AC 上。
