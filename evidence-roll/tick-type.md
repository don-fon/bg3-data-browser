# TickType 缺省值

当前 DX11 版本的状态周期默认值为 0（StartTurn）。先解析荣誉覆盖与 using 继承，只有有效定义仍未指定时才用这个默认值。此结论不改变 OnApplyFunctors 等非周期字段的触发时机。没有周期分句的状态也不能仅凭 TickType 推导出周期伤害。

运行 [tick-type.py](tick-type.py) 可核对本地 Shared.pak、打印对应指令并在 Unicorn 中模拟。evidence/core.py 校验 DX11 SHA-256。以下地址均为 RVA。

- Shared.pak › Public/Shared/Stats/Generated/Structure/Modifiers.txt 第 576 行将 TickType 绑定到同名枚举。Base/ValueLists.txt 第 1006–1010 行依次为 StartTurn 0、EndTurn 1、StartRound 2、EndRound 3。
- 007A16A8–007A172D 以 24 字节步长处理字符串表，每项先放写入地址，再放名称指针和长度。054F8998 的 TickType 对应 05EEDA68，供 01053E85 查询。
- 01053E7D、01053EA4 查询失败时以空返回值跳到 01053EBA。查到时从 01053EAD 读取 32 位字段，01053EB7 用 cmovs 将负值替换为 0。01053EBA 将 AL 写入原型 +0xC5。
- 02FF7035 将状态实例 +0x180 初始化为 0。02FF7698 和 02FFA31B 两处从原型 +0xC5 复制到实例 +0x180。
- 02F73CF1、02F73D61、02F73C11、02F73C81 分别传入 0、1、2、3。02F73B40 在常规分支比较实例 +0x180 与本次阶段。02F73B37 另有标志分支可以绕过比较，周期类型本身不能保证实际结算。

模拟使用合成的元数据查找结果与数值槽。查找失败、-1、0 均得到 0，显式 1、2、3 原样保留。验证范围为原型字段读取、缺省处理和实例写入，未模拟完整 PAK 加载或实战回合调度。
