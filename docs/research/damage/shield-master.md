# 盾牌大师与荆雹术

## 静态证据

在本机索引运行 `node scripts/audit/audit-shield-master.mjs`。遍历荣誉、非荣誉所有 Stats 的有效字段，包括继承和非常规内容。两套结果相同。

1. Shared.pak › Public/SharedDev/Feats/Feats.lsx 的 PassivesAdded 为 `ShieldMaster_PassiveBonuses;ShieldMaster_Block`。Public/Shared/Stats/Generated/Data/Passive.txt 中后者通过 UnlockInterrupt 解锁 Interrupt_ShieldMaster。
2. 同目录 Interrupt.txt 的反应在 OnPreDamage 检查自身、可反应、SavingThrow 伤害标记、CanAreaDamageEvade 法术标记和实体类型，启用还要求持盾等。火球术有该法术标记，所查荆雹术均缺少。仅有敏捷豁免不能推出满足这条反应。
3. Status_BOOST.txt 中只有 SHIELD_MASTER_TOGGLE 的 OnApplyFunctors 和 TickFunctors 直接施加 SHIELD_MASTER。全量有效字段未发现直接 ApplyStatus 施加开关的路径。未排除引擎或外部脚本施加。
4. Shared 和 SharedDev 的 Spell_Projectile.txt 中 Projectile_HailOfThorns 一至六环及继承变体 Projectile_PLA_HailOfThorns_ZhentCave_Gloves 的范围伤害直接检查状态和反应资源。SpellRoll 为 not SavingThrow，须从目标视角理解下表。单独的武器攻击段不计入。

| 目标 | 无 SHIELD_MASTER 或无可用反应 | 同时具备状态和反应 |
| --- | --- | --- |
| 敏捷豁免失败（SpellSuccess） | 全额 | 一半 |
| 敏捷豁免成功（SpellFail） | 一半 | 该范围分句不造成伤害 |

另有 6 个有效定义调用 HasEvasion()，具体 ID 见脚本输出。Shared.pak › Mods/Shared/Scripts/thoth/helpers/CommonConditions.khn 第 478–480 行还允许 Evasion 被动满足这个辅助函数，不能据此认定盾牌大师状态存在。

## 待实测

使用持盾、有盾牌大师、可反应且无 Evasion 的角色作为次要范围目标，分别记录豁免成功和失败时的穿刺伤害、反应提示、反应点变化及两项状态。与相同角色承受火球术对照。先测正常获得的专长，手工注入状态只验证分支，不能证明正常游戏可达。尚未判定为游戏 Bug。
