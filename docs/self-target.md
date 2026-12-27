# DealDamage 第一参数 SELF 的实体方向

有效角色 A 对 B 造成伤害。在这个事件中执行下一条伤害时，SELF 把当前来源 A 选为受伤者，来源仍为 A。SWAP 才会把原目标 B 设为新来源。不能仅凭装备归属推断 SELF 指谁。

| 首参 | +0x46 标志 | 新来源 R8 | 新目标 R9 |
| --- | --- | --- | --- |
| 1d6（无重定向） | 0 | A | B |
| SELF | 1 | A | A |
| SWAP | 4 | B | A |

## 两个被动

荣誉与非荣誉的这两条分句相同。下列方向以触发条件成立为前提。

- 仪式斧 GOB_PainPriest_Axe_Passive，Gustav.pak › Public/Gustav/Stats/Generated/Data/Passive.txt L234。OnDamage，AttackedWithPassiveSourceWeapon()。A 用斧命中，A 不计临时生命值的生命比例至少为 50% 时，A 自伤 1d6 穿刺。
- 莎尔的保护 MAG_DarkJusticiar_Armor_Protection_Passive，Gustav.pak › Public/GustavDev/Stats/Generated/Data/Passive.txt L3710。A 打中穿甲的 B，B 的 OnDamaged 分句通过时，A 承受 1d4 黯蚀，传入的新来源也为 A。条件里的 Self() 在重定向之前求值。

```text
IF(HasHPPercentageWithoutTemporaryHPEqualOrMoreThan(50, context.Source)):DealDamage(SELF,1d6,Piercing,Magical)
IF(context.HasContextFlag(StatsFunctorContext.OnDamaged) and HasStatus('SHIELD_OF_FAITH') and not Self()):DealDamage(SELF, 1d4, Necrotic,Magical)
```

## DX11 证据

地址为 RVA。运行 `python evidence-roll/self-target.py`，依赖本地游戏、Capstone 和 Unicorn。脚本校验镜像 SHA256，执行首参解析、实体复制、重定向和调用参数准备的指令片段。

1. [DealDamage 解析](../evidence/01040910.asm) 0104094D 调用 01039370。01039392 读取 SELF 字符串，010393B7 置位 1。01039413 为 SWAP 置位 4，010394DD 消耗一个参数。
2. [伤害事件](../evidence/036E9FD0.asm) 036EA003–036EA00D 保存来源 R8 和目标 R9。036EB282–036EB315 按此顺序传给 [事件构造](../evidence/02FB40D0.asm)，02FB4237–02FB4252 转交 [上下文构造](../evidence/02ADA650.asm)，02ADA99F 和 02ADA9B9 分别写入 +0x98 和 +0xB8。036EB34C–036EB368 对来源派发，036EB412–036EB44C 改事件标志并向目标派发，沿用同一事件对象，没有交换两个实体。
3. [执行](../evidence/036D6940.asm) 036D6A9F 依次复制这两项。036D6E15 对 SELF 走向 036D6FFD，跳过 SWAP 在 036D6F9F 对来源的改写。036D7009 将原来源复制给新目标。036D8772–036D8784 传递 R8、R9。

模拟结果（首参、标志、来源、目标）如下。

```text
1d6 0 A B
SELF 1 A A
SWAP 4 B A
```

事件构造和派发由静态反汇编核对。模拟使用两份不同的有效形式实体引用，SWAP 的位置查询用空返回值代替。未运行完整游戏流程，未验证击杀归属、后续被动或无有效来源时的行为。
