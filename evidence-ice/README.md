# 冰刃术的 IsAttack() 证据

仅限本机 bg3_dx11.exe，SHA-256 见 core.py。地址均为 RVA。相同文件名的 .asm 和 .bin 是本次截取的反汇编与机器码，部分函数按 PE 异常表分段。没有运行游戏采样。

## PAK

[冰刃术](ice.txt#L10) 取 Shared.pak 的 Projectile_IceKnife。命中和未命中路径都有 TARGET:AOE 和敏捷豁免。另一个带 IsTrap 的独立条目不作为此法术的爆炸依据。
[CommonConditions.khn 的摘录](../evidence-roll/data.txt#L41) 第 41、46、62 行定义近战、远程和 IsAttack。第 225、237 行是 HasAttackRoll 和 SpellAttackCheck。

## 攻击和豁免

- [绑定](lua.log) 与 [跳板](wrappers.log) 对照字符串 [saving.log](saving.log)。01095FE0 中 Attack / SavingThrow 对应 010B2FC0 / 010B2FE0，跳板经 010AA070 / 010AA0A0 到 010B96C0 / 010B97F0。另一组注册见 01095D30，不能把两组实现混同。
- [分派](walk.log) 和 [重载](saves.log) 可追到 010ECF40 → 0116B4A0 → 0106FBF0。[0106FE39、0106FE48](0106FBF0.asm) 经当前记录指针写 +0x4F。脚本端 [绑定](010B08F0.asm) 和 [010CABF1](010CAB30.asm) 读取 +0x4F。
- SavingThrow 经 010EDC30 → 0116BAA0 → [01070130](01070130.asm)。01070860、01070864 在一个条件分支把 +0x2C 与 0x100 按位或。在这两个豁免函数中没发现显式写 +0x4F。这不能排除间接调用或上游替换记录。

## 伤害分派

[036D96A0](036D96A0.asm) 在 036D9818 测试上下文与 functor 的掩码，036D982D 将上下文放入 r9。进入 [036D6940](036D6940.asm) 后 036D698C–036D699A 从 r9+0x140 复制到 rbp+0x90。[005EFFD8](005EFF20.asm) 调用 [00F10E80](00F10E80.asm)，00F10FD2–00F10FD6 明确保留 +0x4F。036D8736–036D873D 传递这份局部记录的地址，036D8784 调用 [036E9FD0](036E9FD0.asm)。按该函数栈帧换算，调用前 rsp+0x50 对应 rbp+0x10D0。036EA05B–036EA062 保存指针，036EABE1 读取 +0x4F。

[00F10D30](00F10D30.asm) 的 00F10D47、00F10DA6 将 +0x48 至 +0x4F 初始化为零。新建和复制两种操作都存在。尚未把冰刃术每一类目标唯一追溯到其中一条路径。

## 非法术攻击与泛型加值

在同一版 DX11 上重新核对了上面的 Attack、SavingThrow、初始化、复制与读取路径。0106FC59 读取攻击类型，0106FE48 写入命中记录 +0x4F。010707A6 把记录传给间接调用，01070864 更新 +0x2C 的标志。豁免函数没有直接写入攻击类型。不能据此断言豁免一定会清空之前的攻击记录。

- [CommonConditions.khn 摘录](../evidence-roll/condition-evidence/helpers.txt) 第 174–197、211–215、239–251 行中，IsAttack() 按命中记录判断。MeleeSpellAttack 和 RangedSpellAttack 都通过，不要求法术标记。IsWeaponAttack() 和 IsUnarmedAttack() 均不接受这两种类型。
- [法术判定](../evidence-roll/data.txt#L150) 中 IsSpell() 要求法术等级非负且有法术标记。第 237 行 SpellAttackCheck() 要求 SpellRoll 含 Attack 且有法术标记。法威手套使用后者。
- Projectile_ChromaticOrb_Acid_Monk 和 Target_ShockingGrasp_Monk 走「攻击」。与「其它」相比，当前图谱两种模式的泛型加值均多出 Hex、TAD_PSIONIC_OVERLOAD、Curse_ExtraDamage。仍须满足各自的状态、来源等条件。法威手套、要求武器或徒手的陷阵之志均不在该集合。
- Projectile_AirBlast_Elemental_Air 有 IsAttack 标记，但自身只做豁免。Target_LOW_DevilsFee_Gold 有 IsSwarmAttack 标记，处理相同。按独立新建命中记录归「其它」。混合攻击的范围分句可能沿用已有记录，仍需对照下方测试。
- 两种模式各有 12 条灵体武器分句与 Target_FlameBlade_Attack 使用近战法术攻击掷骰，且无 IsSpell。泛型加值看攻击类型，限定加值分别按 UnarmedDamage 和 MainWeapon 追踪。Target_SoberingRealisation 的 MeleeUnarmedAttack 后有空格，按徒手处理。

## 待验证

分别记录主目标命中、主目标未命中、仅处于爆炸范围、直接点地四种情况，均需敏捷豁免失败。对比 0106FE48 的攻击类型和寒冷伤害进入 036EABE1 时的 [rax+0x4F]，并在实际调用 IsAttack 的条件里核对 010CABF1 的 [rcx+0x4F]。仅有战斗日志中出现豁免或攻击字样不能判定该字段。
