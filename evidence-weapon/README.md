# 武器伤害段与 ExecuteWeaponFunctors

对象为本机 bin/bg3_dx11.exe，RVA 均为十六进制，基址 0x140000000。见 [校验结果](verify.log) 与 [PAK 原始条目](pak.txt)。以下是从 x64 手工还原的控制流，函数和局部变量名按用途命名。未恢复厂商源文件，未在游戏中逐段计数。

## DealDamage 的来源

[1040910](01040910.asm) 从第一个参数取表达式，1040AE5–1040C7E 用 [103DC30](0103DC30.asm) 的 1–10 号字符串查找来源并写入 +49。第十一个参数在 1040982–104098E 经 [103DA10](0103DA10.asm) 写入 +4A。第二参数的类型另行解析到 +4B 或 +48。因而只看伤害类型或紧邻函数无法分类。实际例子见 Target_PolearmMaster_BonusAttack。

[36EA45A](036E9FD0.asm) 优先取 +4A，若为零则取 +49，传给 [36E7B40](036E7B40.asm)。[36E8D9A](036E8AF0.asm) 另行计算标志，不能把两个过程合成同一个条件。

~~~cpp
auto source = explicitSource != 0 ? explicitSource : expressionSource;
auto weapon = [](int x) { return (x >= 1 && x <= 7) || x == 9 || x == 10; };
if (weapon(expressionSource) || weapon(explicitSource)) flags |= 0x40;
if (expressionSource == 8) flags |= 0x200;
~~~

第一张表位于 36E9404，第二张在 [103DEF0](0103DEF0.asm) 内的 103DF14。36E8DC7 设置 0x40，36E8DE8–36E8DF7 设置 0x200。36E9381–36E93B2 将标志传给 [1070E50](01070E50.asm)。表值见 [verify.py](verify.py)。这证明来源区分，尚未证明单个位就足以让某个 Boost 生效。第七、第八参数处理与来源区分相互独立。

## 长柄重击能读取 WeaponDamage

`Target_PolearmMaster_BonusAttack` 的两条伤害以 1d4 和属性调整值起算，第 11 参数均为 MainMeleeWeapon。武器有效时，两条均能进入 WeaponDamage 加值查询，归一等。可运行 `python evidence-weapon/weapon-boost.py` 在相同版本的 DX11 文件上[复核指令和名称表](weapon-boost.py)。

1. 36EA45A 选择显式来源 3。36E7B40 通过 41EE640 和 41EE740 选择槽位 3，第一份结果写入调用方的 `[rbp+710]`。36EA960 将该对象地址放入 `[rsp+48]`，36EA9A6 调用 36E8AF0。
2. 36E8B31 取得上述地址，36E92A3 至 36E92AA 取出句柄。36E9381 和 36E9373 分别把结算标志和句柄地址作为参数交给 1070E50。10715B9 检查标志第 6 位，10715C0 至 10715D6 检查句柄，满足条件后由 1071609 调用 1073930。
3. 1073A25 → 10635E0，10636E3 → 107A4D0，107A4F9 选择 0x2B，107A501 调用 11398F0，1139930 按该编号检查加值列表。
4. 18B3C4 引用字符串 WeaponDamage，18B42D 写入 5FC2BE8。F84856 读取同一位置，F8485D 写入调用栈偏移 160。F850F0 内 F8530B 读取偏移 168（含返回地址），F85313 写入表偏移 158。每项 8 字节，索引为 0x2B。

这里只确认查询路径。具体装备是否带有该加值、条件是否成立、最终掷骰数仍需分别判断。

## 投掷与蘸取火焰

两种规则下 DIPPED_FIRE.Boosts 都使用 `WeaponDamage(1d4, Fire)`。Throw_Throw.SpellSuccess 仅对有 Thrown 属性的物品使用 `DealDamage(ThrownWeapon, ThrownWeaponDamageType)`。扫描两套有效技能的 SpellSuccess 和 SpellProperties，每套 31 处分句使用这一写法，均无显式武器来源覆盖。

- ThrownWeapon 编号 9 在 36E8DC7 设置 0x40。36EA464 选取来源，41EE698 的索引 8 跳到 41EE689，返回槽位 8。
- 41EE771 初始化无效句柄 0xFFC0000000000000。41EE90C 的槽位 8 直接跳到 41EE8D4，未取武器。41EE8D9 保存该值，F0E1F4 和 F0E203 将其复制到结果开头。
- 36E92A3 取出句柄。10715CA 至 10715D1 检查高位，0xFFC0000000000000 右移 54 位为 0x3FF，大于 0x40，跳至 107160E，绕过 1071609 的 WeaponDamage 查询。投掷武器段因此不连到蘸取火焰。另写在投掷技能中的伤害与 EntityThrowDamage 单独判断。

以上为本机 DX11 静态核对，未做游戏内掷骰对照。

## 灵体武器与火焰刀打击

两种模式各有 12 条灵体武器伤害和 1 条 Target_FlameBlade_Attack 使用 MeleeSpellAttack 且没有 IsSpell。前者用 UnarmedDamage + Owner.SpellCastingAbilityModifier，后者用 MainMeleeWeapon。保留[攻击渠道](../evidence-ice/README.md#非法术攻击与泛型加值)，单独按公式追踪限定加值。

1. 普通分句的两个实体引用见 [SELF/SWAP 模拟](../evidence-roll/self-target.py)。36D6A9F、36D6AA7 取上下文 +98，36D8776 将其作为 R8 传入 36E9FD0。36EA00A、36EA25F 至 36EA269 构造来源引用。36EA997、36E8B27、36E92C1 至 36E92C8、36E93A0、1070E8D 将来源传到 1070E50 的 [rbp-58]。这里没有按 Owner 表达式切换加值主体。灵体武器作为施攻者时查灵体武器自身，Owner 只用于公式中的施法属性调整值。
2. 36E8D9A 至 36E8DF7 按公式来源置位。36E8F66 另读攻击类型并在 2–5 间选择槽位，其他值跳到 36E900B。此处分支不清除上述标志。1071150 至 107115C 会在标志含 0x800 时跳过加值，本文分句均未指定排除参数。107160E 至 1071632 校验来源句柄。
3. UnarmedDamage 对应 8，置 0x200。1071683 检查第 9 位，1071690 至 10716FE 取角色数据，107173A 调用 1063150，10631E1 查找 0x74 即 CharacterUnarmedDamage。1071795 将结果交给 1078300。
4. MainMeleeWeapon 对应 3，置 0x40。前文所述 WeaponDamage 查询需要有效武器句柄。1071642 另查第 6 位，107166B → 1073780 → 1073879 → 107A330，107A35E、107A366 查询 0x3B 即 CharacterWeaponDamage，10738DE 交给 1078300。两次查询独立。
5. [复核脚本](character-boost.py) 用名称注册、构造表偏移和查询指令交叉校验两个编号。安装项目所用 Unicorn 后运行 python -B evidence-weapon/character-boost.py。模拟 2 种公式来源 × 10 种攻击类型输入 × 2 种武器句柄有效性，仅运行置位和分支指令。未执行完整伤害流程，具体加值自身的 IF 条件仍须成立。

范围限制：Shout_FlameBlade 生成 WPN_Scimitar_FlameBlade 系列弯刀。荣誉与非荣誉已导出词条的有效 Stats 字段中均未找到对 Target_FlameBlade_Attack 的明确引用。不能把该打击的掷骰结论套用到拿着弯刀发动的全部动作。

## ExecuteWeaponFunctors

[108F1B0](0108F1B0.asm) 的类型注册，5542220 名称表索引 17 对应 5542DA0 的 0x0E。构造分支 [103A26E](01039840.asm) 调用 [1039230](01039230.asm)，初始手位为 0。虚表第二项指向 [1041120](01041120.asm)。单参数匹配 MainHand、OffHand、BothHands 得到 0、1、2，未知单参数写 3 并返回失败。非单参数分支保持初值返回成功。

[36D7374](036D6940.asm) 用类型值减一索引 36D9598。DealDamage 走 36D86B8，ExecuteWeaponFunctors 走 36D881C。后者调用 [37DB2C0](037DB2C0.asm)。以下省略临时对象管理、异常清理与结果复制。

~~~cpp
result = copyInitialResult(context);
for (hand : [MainHand, OffHand]) {
    if (mode != hand && mode != BothHands) continue;
    handle = hand == MainHand ? lookup1105190(context) : lookup1105260(context);
    if (!valid(handle)) continue;
    component = lookupB08E10(world, handle);
    if (!component || !component->list_28) continue;
    if (hand == OffHand) prepareSecondPass(context, result);
    context->field_48 = handle;
    partial = dispatchList36D96A0(component->list_28, context);
    result = merge36E6D20(functor, result, partial);
}
return result;
~~~

37DB3F8 和 37DB4E3 选手位，37DB476 和 37DB574 检查列表。37DB48E、37DB61A 进入 [36D96A0](036D96A0.asm)，36D983D 又调回 36D6940 分发子项。[36E6D20](036E6D20.asm) 在 36E6E21–36E6E41 按键累加数值。另一个分发入口 [36D9E30](036D9E30.asm) 调用 [37DBBA0](037DBBA0.asm)，使用 [36DB850](036DB850.asm)。不推断所有事件都走同一个入口。

该函数执行武器携带的函数列表。不能据此推断同一段脚本里的所有 DealDamage 都获得 CharacterWeaponDamage。图上的箭头是同渠道具备触发路径，不保证每个装备都会生效。投掷还要单独核对 EntityThrowDamage。

## 复核

在本目录依次用 Python 运行 dispatch.py、handler.py、weapon.py、nested.py、expr.py、tokens.py、parse.py、proof.py、verify.py。core.py 固定检查 EXE 哈希。每个 asm 有对应的 bin 指令字节。运行 node pak.mjs 可从本机索引导出 PAK 例子。
