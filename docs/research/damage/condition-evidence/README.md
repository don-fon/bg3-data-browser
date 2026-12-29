# 伤害分句中的九种调用

在项目根目录运行 `python -B evidence-roll/condition-bindings.py`。沿用 DX11 版本校验（../../evidence-ice/core.py），依赖 capstone 和 lz4，游戏目录可用 BG3_ROOT 指定。[辅助函数](helpers.txt)保留 Shared.pak 文件路径、摘要和原行号。注册与实现摘录（bindings.asm）包含指令字节及 RVA。参数名来自可执行文件的字符串视图，每项 16 字节，先读字符串地址再核对长度。sharedEnv 为引擎环境，不占表达式实参。脚本输出静态证据，不模拟战斗。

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

## 枚举集合

核对本地 BG3 Script Extender GameDefinitions/Enumerations 中 Stats.inl 的 StatsSize、SpellAttackType、SpellSchoolId、DamageType 和 Engine.inl 的 ObscuredState。学派同时核对 Shared.pak 的 Public/Shared/Stats/Generated/Structure/Base/ValueLists.txt。完整顺序见 [condition-enums.js](../../../../packages/damage/condition-enums.js)。判断依据如下。

- Size 是 StatsSize 的 None、Tiny、Small、Medium、Large、Huge、Gargantuan，不套用从 Tiny 开始的 ObjectSize。见 [helpers.txt](helpers.txt) 第 31–43 行。三种比较均先排除 None，逻辑否定在比较之后执行，所以矮人投手的否定分支包括 None。
- HitDescription.AttackType 由第 174–197、211–266、504–506 行与 [helpers-dev.txt](helpers-dev.txt) 第 277–280 行确定。全集包含 None、DirectHit 和八种攻击。IsAttack 只匹配后八种。AttackDescription、攻击掷骰、IsSpell、SpellAttackCheck 分开处理。法术学派使用第 596–598 行的 HitDescription.SpellSchool。
- SpellDamageTypeIs 的 010DD8D8 → 01163490 在 011635C1 比较法术记录的单个伤害类型，查找失败可从 01163549 返回假。HasObscuredState 的服务器路径 02AC7950 → 03007A70 在 03007EDB 比较单个遮蔽状态，03007E7F 还处理缺少对象或位置的路径，客户端见 01BA89AF、01BA8A0D。两者的正向相等判断可合并，否定保留“非”，避免把查找失败解释成某个枚举值。
- 造成过某种属性的伤害、标签、武器属性、状态和伤害标记都可能同时有多项。豁免的属性、装备槽位是函数输入，不能当成同一个字段的值。均不套用单值集合运算。独立的掷骰、目标要求等字段仍仅做清单统计。

## 高频伤害条件

- [CommonConditions.khn](helpers.txt) 第 7–18、45–47 行核对来源法术 DC、战技 DC 与 CalculateSpellDC 的参数顺序。第 478–480 行的 HasEvasion 同时覆盖 Evasion 被动和 SHIELD_MASTER 状态加可支付反应资源两条路径。第 517、552、642 行核对生命值和智力的比较边界。第 928–964 行按目标位置、来源阵营和排除状态检查盟友。第 1175–1179 行比较 GetStatusDuration 的原值，不推断单位或缺失状态的返回值。
- DX11 绑定（bindings.asm） 中 Item 和 HasPassive 在 03003E0E、0115F41F 使用当前记录 +0x10 的目标。Attack 的参数表见 0553DA20，单参调用 010ED118 → 0116B4A0 → 0106FBF0，0116B712 读取结果，参见[掷骰路径](../../ice-knife/README.md)。译为检定成功，不与 IsAttackType 混用，也不推断必然新掷一次。法术位只译支付能力，限定已核实的六参签名。
- 两项采用概括译文，省略无法确认的主体或槽位，悬停保留原始条件。Smite_Divine_Toggle 使用 UndeadOrFiend(Target)，第 1555 行可证省略参数时的回退，但未证实裸 Target 在此环境中的绑定。FullSwing_Passive 的 IsProficientWithEquippedWeapon() 未核实具体武器槽。
- Shared.pak › Mods/Shared/Scripts/thoth/helpers/CommonConditions.khn 第 706、711、716 行的三种投掷重量检查均排除 Thrown 属性，按 500、10000、50000 分界并传递 checkStacks。第 1243 行 IsDischargingLightning 检查 MAG_CHARGED_LIGHTNING 的剩余时长是否至少为 5。按专属判定保留源码，仅认可当前投掷物与 false 的组合及放电检查的 context.Source 参数。其他参数、新函数和混有未知条件的分句自动列入待复查清单。
- helpers.txt 第 1371–1373 行 IsSavingThrow 检查 SpellRoll、Functor 条件中是否含 SavingThrow 或伤害标记，译为「含豁免判定或标记」。只有 IsLastConditionRollSuccess(ConditionRollType.ConditionSavingThrow) 才表达上次条件豁免成功。HasContextFlag 保留事件枚举。IsInSunlight 无参形式省略主体，有明确 context.Target 时写目标。

## 覆盖范围

[清单](../../../audits/damage-conditions.md)按当前两套规则的图谱证据收集 IF。完整原始程序仍由本机游戏提供。这里只核对条件函数和分支，未实测战斗结果。
