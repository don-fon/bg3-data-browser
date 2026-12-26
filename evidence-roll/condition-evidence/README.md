# 伤害分句中的九种调用

在项目根目录运行 `python -B evidence-roll/condition-bindings.py`。沿用 [DX11 版本校验](../../evidence-ice/core.py)，依赖 capstone 和 lz4，游戏目录可用 BG3_ROOT 指定。[辅助函数](helpers.txt)保留 Shared.pak 文件路径、摘要和原行号。[注册与实现摘录](bindings.asm)包含指令字节及 RVA。参数名来自可执行文件的字符串视图，每项 16 字节，先读字符串地址再核对长度。sharedEnv 为引擎环境，不占表达式实参。脚本输出静态证据，不模拟战斗。

## 武器条件

WieldingWeapon 的参数表在 0553F9C0。第二个参数 offHand 选择副手，第三个 checkBothWeaponSets 在这些调用中为 false。0115C35C 进入当前武器组分支，0115C513 根据 offHand 分流，0115C54F 至 0115C55A 按标记检查。Ammunition 保留武器属性名，不能推断背包中有无箭矢。

- FightingStyle_Dueling 第 77–83 行。主手有 Melee 且无 Versatile、Twohanded，副手无 Melee、Ammunition。另一条路径要求主手有 Versatile 和 Melee 且持盾。
- GreatWeaponMaster 第 97–110 行。要求对 context.AttackWeapon 熟练，并满足 Twohanded 与 Melee 同时成立，或 Versatile 成立且副手无 Melee、Ammunition 且未装备盾牌。Heavy 仅赋给局部变量，未进入返回表达式。
- Sharpshooter 第 112–115 行。当前主手有 Ammunition，攻击属于远程武器攻击，来源对 GetAttackWeapon(entity) 熟练。第 233 行的攻击类型检查包括远程副手。

## 敌人及战斗回合

- HasEnemyWithinRange 第 966–999 行。GetEnemiesWithinRange(distance, target, source) 参数见 055F9210。服务器 03003575 至 030036B7 使用目标位置、碰撞半径、候选位置与来源。距离参数 3 并非要求两中心间距至多 3。第 978 行先查总数至少 2，第 979–994 行只要求至少一名通过过滤，tag 为 nil，无标签限制。不能先删除所有有 SG_Incapacitated 的敌人再计数。
- HadTurnInCombat 的 target 参数见 0553D680。无参路径 010E4140 传无效句柄，0116908E 回退到当前记录 +10 的目标。01169169 读取回合组件，0116919F 取 +5 标志。01169295 的缺失分支返回假。此处判断本场战斗已有过回合，与本轮是否行动是两个不同标志。外层 not 由表达式树处理。

## 资源与豁免

- HasActionResource 见 0553F750。依次为 resourceType、cost、level、isPercentage、ignoreResourceConsumeBoosts、target。四参路径 010CE182 至 010CE1A5 省略目标并将忽略消耗修正设为假，0115A7A4 取默认目标。011004F6 至 01100582 按百分比开关、消耗修正开关和资源量比较。反应点使用等级 0，费用 1，非百分比。条件检查本身不表示已扣除资源。
- SavingThrow 见 0553DC10 与 0553FB90，普通与选项重载都以 advantage、disadvantage、target 结尾。010ED32B 至 010ED480 逆序读取实参并调用 0116BAA0。0116BB56 至 0116BB74 读取两个布尔值，0116BBF2 仍可能调整后者。两个 false 只描述此次调用的输入。第五参 context.Source 指定豁免者。此条伤害以 not 包裹，即来源敏捷 DC 13 豁免未成功。

## 武器状态的两个分支

HasAnyStatus 参数见客户端 055F9690 和服务器 05775500。服务器四参路径 02AC36A5 至 02AC36CB 传入三个列表和目标，未指定来源，ignoreDeletingStatuses 默认为真。03005B9A 至 03005C94 的第一列表检查任意命中，第二列表在 03005E68 至 03005E81 要求全部命中，第三列表在 03005F6F 至 03005F86 要求全部未命中。空列表不增加约束。两条实际调用的目标都是攻击武器，第一条把两种绑定状态放在第三列表，第二条放在第一列表。不能将“均无”译为“没有同时具有两者”。

## 覆盖范围

[清单](../../docs/damage-conditions.md)按当前两套规则的图谱证据收集 IF。完整原始程序仍由本机游戏提供。这里只核对条件函数和分支，未实测战斗结果。
