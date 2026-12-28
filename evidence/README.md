# 投掷附伤与生死离别 · 尖啸

**非荣誉下，代码支持普通命中、造成正伤害、非重定向的投掷附伤直接触发尖啸。** 不要求先触发手套或闪电放电。结论为本机 DX11 版静态分析，尚未在实际战斗中逐段计数。第七参数不会单独阻止目标侧被动。图的边表示具备触发路径，不能据此把箭头数当成单次投掷的实际触发次数。

分析对象为 bin/bg3_dx11.exe，SHA-256 为 96c77045bd06acf4821a0e3c7a44938b51adba19b41d696289693878177c2791，映像基址 0x140000000。以下均使用十六进制 RVA。函数名和变量名是根据指令还原的语义。未将这些地址套用到 Vulkan 版。

## 一、数据入口

- [Throw_Throw 原文](Shared_Shared_Throw_Throw.txt) 的 SpellSuccess 逐项检查 HUNTERS_MARK、MAG_DWARVEN_THROWER_TECHNICAL、ELEMENTAL_CLEAVER_*。它们的 DealDamage 参数末尾都是 `...,0,,true)`，共七个参数。矮人投手有两种伤害量分支。三者不一定能同时满足装备和状态条件。
- [非荣誉状态](Gustav_GustavDev_MAG_HARPERS_SINGING_SWORD_BANE.txt) 挂载[尖啸被动](Gustav_GustavDev_MAG_SingingSword_Bane_ThunderDamage_Passive.txt)。它监听 OnDamaged，要求 Hit 且通过[非重定向检查](Shared_Shared_IsRedirectedDamage.txt)，再执行 DealDamage(1d4, Thunder, Magical)。[荣誉状态](Gustav_Honour_MAG_HARPERS_SINGING_SWORD_BANE.txt) 清空了该被动，另用 DamageTakenBonus。此处的证据不推导荣誉版触发次数。
- [提取程序](q9.py) 和 [原始日志](q9.log) 记录包名、条目、数据文件偏移及解压文件 SHA-256。使用 UTF-8 重新导出的相关数据块已与重新提取结果逐字节比对。未保存整包副本。

## 二、参数与分发

1. [枚举注册](0108F1B0.asm) 108F4E5、108F4EF、108F600 分别关联值表 5542DA0、名称表 5542220 和逐字节取值。DealDamage 位于索引 10，类型值为 13。注意名称序号与类型值不同。
2. [构造器](010407B0.asm) 10407B6 传入 0x0D，[基类构造](01039230.asm) 1039284 将它存入对象 +45。10407C0 加载虚表 55310D8，第二个指针指向[参数解析器](01040910.asm)。10409D9 至 10409F4 把参数数组 +70 的第八项解析到 +5F，10409FA 至 1040A15 把 +60 的第七项解析到 +5E。可对照[官方参数定义](https://docs.baldursgate3.game/index.php?title=Functors:DealDamage)。
3. [分发表之一](036E4DB0.asm) 36E57C2 读取 +45，减一，用 36E6AA8 和 36E6A58 两张表定位到 36E5E94。36E5EA2 复制命中记录，36E5F6F 提供备用 HitWith 值 2，36E5FC8 调用[通用伤害例程](036E9FD0.asm)。另有[事件类型 0 分发](036D6940.asm) 36D7374 经表 36D9598 索引 12 到 36D86B8，36D8784 也调用同一例程。这些是静态可达入口，没有把某一次实战投掷绑定到唯一调用栈。
4. 通用例程在 36EA9A6 调用[伤害计算准备](036E8AF0.asm)。36E8D19 把 +5F 写入命中记录 +188，36E8D70 至 36E8D82 根据 +5E 设置局部计算标志 0x800。36E93B2 调用[计算函数](01070E50.asm)，1071A85 测试第 11 位并决定是否跳过一段计算。该标志与后文被动事件掩码属于不同字段。

## OnAttacked 与 OnDamaged 的派发时机

事件名称表 5542940 和 64 位值表 55420B0 中，索引 17 为 OnAttacked（0x10000），索引 23 为 OnDamaged（0x400000）。

- 360C0B0 的一条路径在 360C3FC、360C4BA、360C539 调用效果分派 36D96A0。DealDamage 可由 36D6940 在 36D8784 进入 36E9FD0，在该调用内按结算值选择 OnDamaged 或 OnDamagedPrevented，见下节。
- 外层在 360CDE7 设置 OnAttack，在 360CF03 设置 OnAttacked，360CF1C 调用 3013EE0。另一路径 36F6B8F 设置 OnAttacked，36F6BAB 调用 32BD110。这些调用位置不能直接当作所有被动最终执行的顺序。
- ArmorOfAgathys 监听 OnAttacked，另要求近战攻击、Hit 且非投掷。MAG_FlamingFist_BlazingRetaliation_Passive 同样监听 OnAttacked，却要求 IsMiss() 或 IsCriticalMiss()。不能从事件名推断已经命中或扣血。

## 三、Hit 和 OnDamaged

- [伤害标志注册](0108B950.asm) 关联 5545290 与 55453B0。Hit、Dodge、Miss、Critical 依次为 1、2、4、8。[HitWith 注册](0108B430.asm) 关联 5544F50 与 5544E50。Redirection 为 7。[事件注册](0108EC90.asm) 关联 5542940 与 55420B0。OnDamage 为 0x20000，OnDamaged 为 0x400000。
- [HitWith 读取](010CAFE0.asm) 10CB0A1 使用 +4C。[命中标志检查](0115EF60.asm) 115EF9F 对 +2C 做按位测试。[复制函数](00F10E80.asm) F10F3F、F10FAA、F10F6D 分别复制 +2C、+40、+6。+6 与 +4C 不能混用。
- [通用伤害例程](036E9FD0.asm) 使用 rbp+560 为本地记录，+58C 为记录内的标志。36EA65D 到 36EA665 在没有 Dodge 和 Miss 时写入 Hit。36EA66B 到 36EA680 优先保留已有 HitWith。36EB025 到 36EB037 有覆盖标志的分支。36EB1CB 到 36EB21F 还检查额外对象的标志和记录 +6 是否等于 10，某些路径会跳过分发。该对象由 36EA1A0 查询，与第七参数的局部计算标志不能等同。
- 36EB225 对结算字段做有符号正数判断。来源侧在 36EB26C 到 36EB315 选择 OnDamage 或 OnDamagePrevented。目标侧在 36EB412 到 36EB44C 选择 OnDamaged 或 OnDamagedPrevented。后者不是尖啸监听的事件。以下为简化伪代码，省略分支、对象构造及容器管理。

```cpp
if (!(hit.flags & (Dodge | Miss))) hit.flags |= Hit;
// 结算，可能修改伤害值、标志或提前返回
bool positive = hit.damage > 0;
event.context = positive ? 0x20000 : 0x8000000000;
// 来源侧另有有效性检查
event.context = positive ? 0x400000 : 0x10000000000;
enqueue(target, event);
```

## 四、是否会被合并

[3013EE0](03013EE0.asm) 先判断实体有效性，3013F7F 至 3013FE6 增加元素数、按 0x350 步长写入一条事件并初始化 +348 为零。该函数没有按同一次攻击合并伤害的判断。[32B9620](032B9620.asm) 32B9840 至 32B985B 逐条处理，另有 32B9BEE 调用。32B96D0 在特定条件下会把整批的 +348 置一。

[32B9D10](032B9D10.asm) 32B9F18 至 32B9F33 读取队列项 +18 的事件掩码。+9E 非零时 btr 清除第 17 位，等价于只移除 OnDamage，保留 OnDamaged。+9E 是事件 +96 再加队列头 8。对照 36EB336 与[复制函数](02329DE0.asm) 2329E60。32BA195 用筛选后的掩码测试被动字段 +C0，32BA1A2 检查 +348，32BA1B0 检查额外属性。32BA51A 进入[被动处理](032B1CB0.asm)，可能在 32B23E4 进入[类型分发](032C1B10.asm)。+218 的另一处检查不能替代 +C0。

这些指令支持每个符合条件的独立伤害段分别成为触发来源。尚未通过运行时跟踪排除所有批次抑制、嵌套事件限制、免疫或零伤害情形。没有把手套或满层放电必然额外触发尖啸写进图里，也没有把尖啸递归视为成立。

## 五、复核与留档

- [校验脚本](verify.py) 使用 Python、capstone 5.0.7、lz4 4.4.5。在项目目录执行 `python -X utf8 evidence/verify.py`。可通过 BG3_ROOT 指向相同版本的游戏目录。[校验输出](verification.log) 记录关键字段、分发表及字节核对结果。
- [core.py](core.py) 读取 PE 和异常展开表。每个 .bin 对应同名 .asm 的原始区间，文件名是起始 RVA。table-*.dat 保留关键表的字节。线性解码可能将跳转表或填充识别成指令，本文只引用具体代码分支。q*.py 与 q*.log 是探索过程，含排除掉的候选和重复检查。复跑探索脚本请用副本，以免覆盖留档。
- before 和 after 保存修改前后的网页、相关源码及测试。图依据直接邻居集合合并非荣誉的 OnDamage 与 OnDamaged，两个标题仍分别存在。选择受限投掷节点后，尖啸直接可达。若要验证次数，可在同一存档对同一目标逐次切换猎人印记、矮人投手、元素劈砍，排除其他装备、暴击和坠落伤害，对照每次实际命中的正伤害段及尖啸 1d4 事件。[浏览器测试](browser.log) 仅验证前端。
