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

## 边界

Public/GustavDev/Stats/Generated/Data/Armor.txt:945、1322 的 MAG_PHB_ElvenChain_Armor 和 MAG_Infernal_Plate_Armor 显式清空 Proficiency Group，继承后未见 ReallyArmor。两者挂载的 MAG_FlexibleArmor_Defense_Passive（同目录 Passive.txt:4659）另行处理防御战斗风格。按静态字段推断，这两件单独穿戴不会命中上述测试。未实测运行时组件或最终 AC 公式选择。无甲防御使用 ACOverrideFormula，不能据此把体质或感知调整值直接加到装备 AC 上。
