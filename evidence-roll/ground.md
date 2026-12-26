# GROUND:DealDamage 的位置分支

本机 DX11 静态分析。地址均为 RVA，函数名以描述代称。[机器码、字符串、跳转表和反汇编](ground.asm) 可用 `python -B evidence-roll/ground.py` 复现，沿用 evidence-ice/core.py 的 SHA256 校验。

## 分发

1. 1A3604 → 1A366D → 113DC25 对应 GROUND，113DC44 返回 0x10。1A5F04 → 1A5F6D → 113DFB1 对应 TARGET，113DFD0 返回 1。103981C 调用前缀解析并按位或，103968D 对零或只有 0x6000 范围内标志的结果补 3。10398EE 的输出在 103AECD 取回，103AF5C 写入 functor+0x38。单独的 GROUND 不补 TARGET。
2. 2AE065C、2AE09E3、2FB5A1B 都把 0x10 放在调用前的 rsp+0x28。2ADAB70 从 rbp+0x3F8 取出并转交 2ADB120，后者从 rbp+0x68 取出，写入上下文 +0x10（类型 2）。+0x98 保存实体引用，+0xA8 保存三个 32 位坐标分量。
3. 36DB972 先做集合检查，36DB9C3 逐条调用。36DA51A 读取 functor+0x38，与上下文 +0x10 按位与，交集为空则退出。另有 bit 13 和 +0x46 标志检查。+0x46 低三位在 1039287 初始化清零，低两位非零时另走 36DB676，本文只讨论普通分支。
4. [DealDamage 类型值 13](../evidence/README.md)。36DA547 取类型减 2，36DB80C[11] = 6，36DB7B8[6] → 36DAE30。36DA0E4 将位置地址放入 R13，36DAE77 将它作为 R9 传入 36EBD20。对照实体路径 36D7374，类型减 1，36D9598[12] → 36D86B8 → 36E9FD0，36EA141 检查 R9 中的实体句柄。

## 位置处理 36EBD20

- 36EBEEC 调用 36E9B30。XMM7 初值 0，在 E4FB80 成功时由 1178E20 提供高度。36E9B85 读取 4B5BB4 注册的 DamageTerrainOffset。36E9BA2 至 36E9BAA 判断高度加偏移是否严格大于位置的第二分量。未通过则走清理分支，36EC170 跳到尾声。
- 通过后 36EC39B、36EC467 准备和计算伤害。36EC4DD 读每个 8 字节记录的 +4 类型。对照 2A7FC2E、2A7FCBA、2A7FCCE，钝击为 3，火焰为 7，闪电为 8。仅 7 和 8 在此循环分别以 DL=1、3 调用 2CD50A0，R8 是坐标。其余走 36EC628 继续循环。不能把跳过该调用解读为整个函数无效果。
- 36EC6BA 再以 0x10 构造位置上下文，36EC6C3 引用无效句柄常量。36EC704 通过索引 60DA328 取得 esv::PassiveSystem（324B99、324C28）。来源引用通过校验后，在系统 +0x80 的队列追加记录，步长 0x350，36EC81C 保存句柄，36EC854 写入上下文。入队不证明特定 OnDamage、OnDamaged 或 DamageBonus 生效。

## 页面解释边界

投掷 Throw_Throw 的 SpellProperties 中 GROUND:DealDamage(1,Bludgeoning) 表示位置处理。不能把这个 1 算作命中角色额外受到的钝击。SpellSuccess 中的 TARGET 分句应单独判断。Target_MainHandAttack 和 Target_Dip 也有位置分句。当前本地两套目录按分片中与目录 ID 同名的原始定义、字段值直接包含 GROUND:DealDamage 统计，荣誉 56 个 ID，非荣誉 54 个 ID，均在 SpellProperties。数量不含仅继承出现的子项，也不含 GROUND:IF(...) 等非连续写法。

本次未做运行时追踪。未确认被动队列下游的逐项触发、地表次生效果和特殊改向分支。不能据此断定所有带 GROUND 的组合都不会波及角色。
