# 三种非常规 Functor 语法的 DX11 模拟

原文、对照输入、条件、参数、未消费尾串、类型字节和游戏 SHA-256 均在 [cases.json](cases.json)。[parser.asm](parser.asm) 保留关键区间的 RVA、字节和反汇编。[simulate.py](simulate.py) 从本机 Stats 索引载入完整字段，断言两套规则的有效值相同。模拟器不启动游戏，不修改 PAK 或 EXE。

## 结果

| 原始定义 | 字段 | 原文 | 对照 | 解析层结论 |
| --- | --- | --- | --- | --- |
| Target_Multiattack_Elemental_Earth | SpellSuccess | 两击四个条件分支。两条 Cast2 分支只有伤害表达式，类型字节均为 0 | 将 Bludgeoning 移入第二击的两个调用，四条类型字节均为 3 | 第二击显式类型丢失。倒地与未倒地仍分别读到 4d4、2d4 加徒手属性调整值 |
| Target_ViciousMockery | SpellFail | 仅第一条 IF 及其 DealDamage 进入分发。第二条 IF 和 ApplyStatus 位于尾串 | 将两个 IF 间的逗号改为分号后得到两条调用 | PotentCantrip 的半伤分支保留，另一分支未通过这条字段施加 SAVED_AGAINST_HOSTILE_SPELL |
| Target_Bite_Wolf_Dire | SpellSuccess | PrimalStrike 分支双冒号 | 换成单冒号 | 两份解析结果一致。两个分支穿刺类型均为 2，魔法标记分别为 0、1 |

恶毒嘲笑另外有四个继承者，分别是 Target_DirtyTrick_Vicious、Target_EPI_DivineViciousMockery、Target_HAG_ViciousMockery 和 Target_LOW_ViciousMockery_Trap。按有效定义统计，三种形式共 8 条分句，按原始字段去重为 3 条。在两套规则的 functorFields 中复查右括号后双冒号、右括号后逗号连接 IF 和圆括号失衡且类型落在调用外这三种形式，未发现其他定义。

## 控制流

1. 01029067 经 01147DB0 进入 01147230。01147755、0114784E 识别方括号。01147A87 在方括号深度为零时处理分号。模拟保留整段 Cast2 的内部文本，先取组名和组体。01029290 的分隔符地址 0549C9B4 指向分号。01029356 和 0102952F 调用 00590310 迭代组内分句，010295F1 对每句调用一次 01039840。
2. 010398B2 调用 00EF8F10 解析调用名和参数。00EF8F7C、00EF8F9D 维护括号深度，首个回到零的右括号结束调用。00EF90F5 和 00EF9134 使用含空格、分号、逗号、冒号及换行符的字符集修剪剩余文本。这解释了双冒号的结果。
3. 首次解析有剩余文本时，01039B4E 登记第一段条件，01039B6C 再读一次调用。此后 01039DB4 调用 0113D080，用名称表范围覆盖尾串所在位置。0103AEDF 分发参数，0103AF53 写入条件索引。没有循环解析第三个调用。完整父函数见 [01039840.asm](../../evidence-weapon/01039840.asm)。
4. 010407C7 初始化类型为 0。01040962 按参数个数分发。一参跳到 01040AC1，二参从 01040A94 进入类型解析。00EEC561 到 00EEC57E 将 Bludgeoning 解析成 3。类型字节 0 只证明未显式指定，不能据此断言游戏实际结算为零、无属性或钝击。

## 复现和边界

安装 Python 的 capstone 和 unicorn 2.1.4，准备项目的 .stats-cache/records.json 与对应版本游戏，在仓库根目录运行：

```powershell
python -B evidence-roll/functor-syntax/simulate.py
node --test tests/functor-syntax.test.mjs
```

Unicorn 在隔离内存中执行 EXE 的分组扫描、分句拆分、调用解析、类型与魔法标记读取。分组写入改为记录组名和内容。内存分配、字符串复制/比较、条件登记、基础初始化中的外部服务及栈检查用测试替身。按得到的调用名单独进入 DealDamage 构造器和参数解析器，在表达式编译前停止。未模拟战斗、条件表达式求值、实际抗性、状态免疫或其他事件补偿。对照仅修改内存输入。原始代码仍按 PAK 展示。

## 土元素多重攻击实测

玩家提供的[技能面板](earth-tooltip.png)显示两次 2d4+5 钝击，合计 14～26。[战斗日志](earth-log.png)记录同次多重攻击对阿斯代伦造成「10钝击伤害」和「9伤害」。第二击有伤害，日志未显示属性。

Target_Multiattack_Elemental_Earth 的 DamageType 为 Bludgeoning，TooltipDamageList 两次都写 DealDamage(2d4+UnarmedMeleeAbilityModifier,Bludgeoning)。实际 SpellSuccess 的 Cast2 两个分支都把 ,Bludgeoning) 放在调用之外，符合模拟所见的类型 0 和日志表现。两种规则的标签函数均返回第一击钝击、第二击类型未指定。倒伏分支将 2d4 换成 4d4，调整值仍只加一次。

截图未注明难度、目标倒伏状态或抗性。不能由日志省略属性推断第二击绕过钝击抗性或免疫。

### 冰面倒伏对照

[冰面豁免失败后倒伏](earth-ice.png)，[第一击明细](earth-ice-roll.png)为 2d4 掷出 3，加 5 得 8，确认本击未触发 4d4。第二击只有总数 9，不能判定骰数。

两种规则下 PRONE、PRONE_ICE、PRONE_GREASE、PRONE_SEWER、PRONE_FALLEN、PRONE_THUNDEROUS_SMITE 同名「倒伏」，均属 SG_Prone。多重攻击检查 HasStatus('PRONE',context.Target)。推测冰面仅施加 PRONE_ICE，待核对状态 ID 并在干地单独施加 PRONE 对照。Target_Slam_Slayer、Target_Slam_Slayer_10 和 Slayer_Critical 也使用 PRONE 判定，尚未实测。

### 直接施加 PRONE 对照结果

[普通倒伏实测](earth-prone.png)中第一击 4d4 掷出 9，加 5 得 14 钝击。与冰面倒伏第一击的 2d4+5 对照，确认两者对多重攻击的效果不同。加倍的是骰数，力量调整值仍为 +5。第二击记录 16 伤害，超过 2d4+5 的上限 13，符合 4d4+5，未展开该击掷骰。结合 HasStatus('PRONE',context.Target)，不能将此条件泛化为整个 SG_Prone。冰面状态 ID 未直接读取，其余同名状态及屠戮者技能未实测。
