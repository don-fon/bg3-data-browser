# context.AttackWeapon.IsValid

本地 DX11 版本由 evidence/core.py 校验。运行 `python evidence-roll/attack-weapon-valid.py` 可打印下列关键片段并在 Unicorn 中复现句柄判断。地址均为 RVA。

- 05ED53C0 的 AttackWeapon 属性指向 010BBC40。010BBC9E 取上下文 +0x38，010C4EBA 复制 8 字节。05ED5E68 的实体 IsValid 属性指向 010BE9C0，010BEA40 调用 010C9BB0。
- 010C9CBF 至 010C9CE6 读取句柄 h 并计算 `(uint64_t(h) >> 54) <= 64 && h != 0xFFC0000000000000`。第二个比较对通过首项的数值冗余。010C9D0A、010FAA73、010C40AB 将结果作为布尔值返回。此段没有查询实体存活、装备归属、物品类型或状态。
- 010947FA 注册 ConditionResult。单参数构造路径 010C4B5A 读取 result 参数，010C4B78 将布尔值传入 01055EA0，01055EDF 写入结果首字节。010AAC5C 的 Result 属性通过 010C40A0 读取它。
- 模拟输入 0、1、0x1000000000000000、0x103FFFFFFFFFFFFF 均通过，0x1040000000000000、0xFFC0000000000000、0xFFFFFFFFFFFFFFFF 均未通过。0 通过不代表游戏缺少攻击武器时传入 0。

Shared.pak › Public/Shared/Stats/Generated/Data/Status_BOOST.txt › BURNING 的 Boosts 首条使用此谓词。MAG_INFERNAL_BURNING 从该定义继承。上述核对只覆盖字段读取和条件包装，不能据此判断引擎在哪些结算阶段填充 AttackWeapon，或从哪些实体收集 WeaponDamage。
