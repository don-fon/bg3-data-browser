[最新引擎证据和结论](../shriek/README.md) · [修改前的分析记录](../shriek/initial.md)

以下为初步分析，投掷附伤与尖啸的结论以最新证据为准。

# 非荣誉投掷附伤与尖啸

本机 bin/bg3_dx11.exe 的静态分析。SHA-256 为 `96c77045bd06acf4821a0e3c7a44938b51adba19b41d696289693878177c2791`。地址为 RVA，首选映像基址为 `0x140000000`。下列伪代码由 x64 指令手工还原，变量名按用途命名。

## 目标规则

- Shared.pak 中的 Public/Shared/Stats/Generated/Data/Spell_Throw.txt，定位 Throw_Throw 的 SpellSuccess。矮人投手、猎人印记及元素劈砍的附伤均使用第七个参数为 true 的 DealDamage。这个参数排除 DamageBonus，无法据此判定目标侧 OnDamaged 是否执行。
- Gustav.pak 中的 Public/GustavDev/Stats/Generated/Data/Passive.txt，定位 MAG_SingingSword_Bane_ThunderDamage_Passive。非荣誉下在 OnDamaged 检查 `HasDamageEffectFlag(DamageFlags.Hit) and not IsRedirectedDamage()`，通过后执行 `DealDamage(1d4, Thunder,Magical)`。
- Mods/Shared/Scripts/thoth/helpers/CommonConditions.khn 中的 IsRedirectedDamage 比较 context.HitDescription.HitWith 与 HitWith.Redirection。

## 引擎检查

`HasDamageEffectFlag` 名称引用在 0x10929D0，前方 0x109299C 装入包装函数地址。调用链为 0x10B25A0 → 0x10A8180 → 0x10B5AB0 → 0x10D46B0 → 0x115EF60。0x10D476B 使用参数名 damageFlag。0x115EF9F 执行 `test dword ptr [rax + 0x2c], r8d`，再以 setne 生成结果。

```cpp
// 省略脚本绑定与返回值封装
auto entries = readPtr(context + 0x88);
auto count = readInt32(context + 0x94);
auto current = readPtr(entries + 8 * (count - 1));
auto hit = readPtr(current + 0x68);
return (readUInt32(hit + 0x2C) & requestedMask) != 0;
```

独立核对 IsHit 属性，0x10B1401 引用属性名，0x10B13E1 调用 0x10CBDA0。0x10CBE5A 读取偏移 0x2C 的字节，0x10CBE5E 执行 `and al, 1`。可见命中对应最低位。

0x106D30E、0x106E67B、0x106F2F2、0x10700DA 等分支对该字段执行按位或 1。0x106E685 和 0x106E68D 则在另一分支设置 2 和 4。这些写入只能证明存在相应分支。

## 证据边界

尚未把 Throw_Throw 的三个附加 DealDamage 调用逐一追到目标侧事件分发，无法确认每段是否单独派发 OnDamaged，是否保留 Hit，以及是否会被去重。验证时要区分投掷主伤害、自带附伤、暴击手套和放电产生的伤害段，仅观察整次投掷出现尖啸不能证明其来源。
