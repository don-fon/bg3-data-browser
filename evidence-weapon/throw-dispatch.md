# 荣誉规则下的投掷与扩大伤口

本地 bg3_dx11.exe，地址为 RVA。运行 python -B evidence-weapon/throw-dispatch.py 复核。模拟使用本机指令，注入技能原型查询结果和有效攻击者，跳过加值函数体。只验证查询入口，不模拟条件求值、加值去重和日志。

## 伤害公式与投掷标志独立

- 0x36E8D9A–0x36E8DFD 按当前 DealDamage 的公式和显式武器来源设置标志。ThrownWeapon 置 0x40，UnarmedDamage 置 0x200，无武器来源的普通骰不置这两位。
- 0x36E8DFD–0x36E8E2F 按命中记录 +0x150 查技能原型，类型为 Throw 时另置 0x80。0x1581C72–0x1581C7E 注册 Throw 为 11。
- 0x1071642–0x107166B 检查角色武器加值，另一分支 0x1071683–0x107173A 检查徒手加值。两路汇入 0x10717D4–0x1071839 检查投掷。角色武器加值与武器自身 WeaponDamage 分开处理。
- 0x187484、0x1874ED、0xF8452C、0xF8563D 对应 EntityThrowDamage 的表项 0x308 / 8 = 0x61。0x1063EA1–0x1063EAB 查询该类型，0x1063EE0–0x1063F1D 遍历返回项并逐项调用 0x1063830。

| 公式 | Throw | Target 对照 |
| --- | --- | --- |
| ThrownWeapon | 0xC0 武器、投掷 | 0x40 武器 |
| 普通骰 | 0x80 投掷 | 0 |
| UnarmedDamage | 0x280 徒手、投掷 | 0x200 徒手 |

各组在 AttackType 字节 0 至 9 下分流一致。0xF10FD2–0xF1101A 有命中信息复制逻辑，OnDamage 来源侧直接执行 DealDamage 的路径见下文。

## 荣誉数据对照

Throw_Throw 的 SpellRoll 为 Attack(AttackType.RangedUnarmedAttack)。Rage_Rage_Boosts 有非重甲条件，角色武器加值另要求 MeleeWeaponAttack 或 MeleeOffHandWeaponAttack。IsAttackType 比较 context.HitDescription.AttackType。仅凭武器查询入口不能判定条件成立。

MAG_Critical_Force_Critical_Passive 的 OnDamage 为 IF(IsCritical()):DealDamage(1d6, Force,Magical)。从 Throw 的 OnDamage 直接触发时，力场段能查询投掷加值，没有武器加值入口。

RAGE_GIANT 自身有 EntityThrowDamage(2)，且 Passives 包含另有 EntityThrowDamage(2) 的 Rage_Rage_Boosts。普通 RAGE 仅通过被动提供这一项。两条投掷加值可解释截图，仍需核对实际状态及生效列表。可在同一角色、同一武器、无重甲下对比 RAGE 和 RAGE_GIANT，分别记录本体与重击力场段的 0x1063EAB 返回项及来源。

## OnDamage 传递的是命中记录

1. 36EB26C–36EB315 在来源侧正伤害路径选择 0x20000，将 rbp+560 的命中记录地址写到调用栈 +50。2FB41CD–2FB41D5 转交给下层，2ADAA34–2ADAA42 复制到事件 +140。
2. 36EB368 调用 3013EE0。30140D7–30140E5 和 2329CEA–2329CF8 复制临时事件和队列项的命中记录。队列头长 8，3013FBA 将队列 +330 的分发类型置零，事件从队列 +8 开始。32B9F18–32B9F33 在队列 +9E 非零时移除 OnDamage 位，来源是 36EB332–36EB336 的原分句 +5F。
3. 匹配被动后 32BA50E–32BA51A 传入队列项。32B1CE0、32B1DBD、32B23E0–32B23E4 传递队列项 +8。32C1B36–32C1B57 选择类型零，36D96D0、36D982D–36D983D 转交同一事件。36D698C–36D699A 从事件 +140 复制命中记录到 rbp+90。
4. 36D8736–36D8784 把副本作为 DealDamage 的入参。36EA05B–36EA08F、36EA609–36EA617 经 rbp+7A0 复制到 rbp+560。上述复制均经 5EFF20 → F10E80，其中 F10FD9–F1101A 保留 +150 的技能标识。
5. 36EA954–36EA9A6、36E8B3C 传递该副本。36E8DFD–36E8E2F 用保留下来的标识查技能原型，重新判断是否为 Throw。附伤自身 +5E 可置 0x800，在 1071150–107115C 跳过加值。原分句的事件抑制与附伤的加值排除互相独立。

运行 python -B evidence-weapon/ondamage-throw.py。16 组指令片段模拟覆盖 OnDamage、OnDamaged、Throw、Target、重击、排除加值的组合，另测事件掩码开关。仅考虑 0x10、0x80、0x800 三位时，重击未排除加值下 Throw 得到 0x90，Target 得到 0x10。模拟衔接各复制点，注入被动匹配与原型查询结果，省略引用计数及其他无关调用。没有运行整场战斗。不能直接推广到 ApplyStatus 后续跳伤、反应、重新施法。

## 触发伤害与限定加值的范围

[逐条清单](event-bonuses.md) 运行 node evidence-weapon/event-bonuses.mjs 生成。扫描本地有效定义，区分分句和词条。图谱将 EntityThrowDamage() 单列在泛型伤害加值下，沿用触发伤害段到泛型伤害加值的连线。实际生效仍要求本段保留投掷上下文。

| 路径 | 结论 |
| --- | --- |
| OnDamage / OnDamaged 直接 DealDamage(n) | 保留原命中技能。Throw 原型允许查询 EntityThrowDamage，前提是实际进入分句、来源有效且没有排除加值 |
| WeaponDamage / CharacterWeaponDamage / CharacterUnarmedDamage | 不继承原段的 0x40 和 0x200。当前触发段均无对应公式。参数二即使写 MainWeaponDamageType 也不会赋予武器来源 |
| SELF / SWAP | 普通 A→B，SELF 为 A→A，SWAP 为 B→A。SWAP 查 B 的投掷加值，不把 A 的加值转给 B |
| 零回合 ApplyStatus 再 OnApplyFunctors | 常规状态生效路径创建新命中记录，不能照搬原 Throw。满层放电与非荣誉开放伤口走此类路径 |
| 四等伤害段 | 0x800 绕开加值。荣誉下巨像屠夫等 7 条另列，不计入触发段 |

### 目标侧与加值主体

36EB412–36EB44C 正伤害将同一事件 +10 改成 0x400000，重新传 rbp+CF0 到 3013EE0。32B9F26 只清 OnDamage 位。36D6A9F、36D6E15–36D7015 与 36D8772–36D8784 决定双方，见 python -B evidence-roll/self-target.py。36E92C1–36E92C8、36E93A0、1070E8D 传本次来源，107150D–107152D 构造来源信息，10717DE、1071807–1071839 送入 1063D90，1063E40–1063E6B 解析实体。限定加值先看 10715B9、1071642、1071683、10717DB 四处门槛。

### 状态生效

54F89D0 的 OnApplyFunctors 对应 5EEDA70。1054BC0 的阶段 0x10 分支在 1054C45 读取此键。2FFA0EE–2FFA0FC 传入 0x10，2FFACF6 调 F10D30，F10DE3 初始化技能键为 -1。2FFAD54–2FFAD61 用新记录作 R9 调虚表 +B0，常见入口 370E670 或 371DF00 转 2FFB1A0，2FFB23D–2FFB247 复制到 rbp+D0，2FFB6BE 查询分句。2FFBC22–2FFBC68 使用这份记录构造角色上下文并在 2FFBCD3 分派。片段模拟核对初始化和入参，不涵盖其他脚本主动补写技能的可能性。

### 初始攻击条件

普通 Throw_Throw 为 RangedUnarmedAttack。1088945、108894F 注册值表 5545948 和名称表 55454C0。GetAttackWeapon 由 109436E 注册，经 10B2E00、10A8E10、10B8D40、10C13E0 到 1086060。10860DD–108610F 只允许类型 2–5 取武器，类型 9 在 10861CD 返回 5EEC6F0 的无效句柄。IsPassiveSource 和 IsPassiveOwner 在 10858DB、1085A4B 拒绝该参数，于 10859F1、1085B61 返回假。配合 [脚本条件](../evidence-roll/labels.txt) 第 162–164 行，排除 AttackedWithPassiveSourceWeapon。模拟覆盖 10 种攻击类型的分支，不模拟有效武器的归属查找。

非荣誉追猎手套直接分句限三种偷袭 ID。荣誉的 MAG_HARPERS_SINGING_SWORD_BANE 与 GAPING_WOUND 使用 DamageTakenBonus，不能按残留的被动定义连线。Throw_ImprovisedWeapon 是近战徒手，Throw_Telekinesis 有 IsSpell，不能用普通投掷的前置条件排除所有 Throw 技能。

上文为静态路径和局部指令模拟，未逐项实测。清单中的候选保留额外条件，不保证角色能取得被动、状态相容、通过触发次数限制或最终叠加。
