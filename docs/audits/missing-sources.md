# PAK 伤害来源排查记录

基线为 `master@f3e1c32` 后的工作区，统计来自 `docs/audits/effective-riders.tsv`（`export-stats.mjs --scan` 生成）。

- 总计 2818 条有效伤害字段命中：`existing` 261 条、`batch` 233 条、`unclassified` 2324 条（1883 个 stats ID）。
- `unclassified` 中大部分是怪物/NPC 技能、陷阱/环境伤害、`AI_ONLY:`、内部变体和通用武器动作。

## 收录口径

1. 单回合多次伤害（多弹体、多段、同一回合反复触发）。
2. 含多种伤害机制（伤害在状态/光环/召唤物/地表/子法术，或一次攻击包含多段不同结算）。

普通单次伤害法术、以及机制相同的持续多段伤害不收录。已按此口径从侧边栏与图谱数据中移除普通单次伤害法术，以及机制相同的持续多段法术。

## 已补入：多机制 / 多次伤害法术

- 冰刃术 `Ice_Knife`：攻击掷骰穿透伤害 + 敏捷豁免范围寒冷伤害。
- 冰风暴 `Ice_Storm`：钝击 + 寒冷两段。
- 焰击术 `Flame_Strike`：火焰 + 光耀两段。
- 湮灭波 `Destructive_Wave`：雷鸣 + 光耀/黯蚀变体。
- 灼热金属 `Target_HeatMetal_Reapply`：目标状态 + 重新施放叠加伤害。
- 哈达之饥渴 `VOID_START` / `VOID_END_DAMAGE`：光环内寒冷与强酸两段持续伤害。
- 荆棘丛生 `SPIKE_GROWTH`：按移动距离触发，同一回合可多次伤害。

## 已补入：装备/职业/状态加值来源

这些来自 PAK `Boosts` 的伤害来源已按伤害函数归入 `attackBonus` 或 `full`：

- 飞升吸血鬼 `LOW_Astarion_VampireAscendant`
- 米尔寇的礼物 `COL_MYRKULITE_BLESSING`
- 晨曦之主的光辉 `CRE_MAG_LATHANDER_PUZZLE_BOON`
- 永恒光耀 `MAG_RADIANT_RADIANCE_WEAPON` / `_STRONG_`
- 咆哮武器 `MAG_THUNDER_THUNDER_WEAPON` / `_GREATER_`
- 地狱火 `MAG_FIRE_DIPPED_HELLFIRE`
- 寒霜之刃 `MAG_FROST_FROST_WEAPON` / `_SMALL_`
- 力场增强 `MAG_FORCE_FORCE_WEAPON` / `_LESSER_`
- 地狱武器 `MAG_INFERNAL_WEAPON` / `MAG_LESSER_INFERNAL_WEAPON`
- 枯萎武器 `MAG_NECROTIC_NECROTIC_WEAPON` / `_REVOCATION`
- 致命隐匿 `MAG_HIDING_NECROTIC_DAMAGE_BONUS`
- 暗影附身 `MAG_DEATH_DO_SHADOW_POSSESION`
- 黯蚀吸收 `COL_NECROMANCERCAGE_DRAIN`
- 奥术弹药 `MAG_WEAPON_ACTION_TELEKINETIC_BOLT`
- 硬木调谐 `MAG_DRUID_SHILLELAGH_SUPPORT`

其余未归类行完整列表见 `effective-riders.tsv` 中 `state = unclassified`。

## 本记录中已撤出展示的条目

以下条目保留排查记录，具体原因和完整范围见 [可用性说明](../guides/effect-origins.md) 与 [排除清单](../../packages/entities/unavailable.mjs)。

- 匕首投掷者 `LOW_Guildhall_DaggerThrower`
- 血腥高歌 `MAG_BLOODREND` / `Target_MAG_WeaponAction_Bloodrend`
- 橡树之父的光芒 `MAG_SHADOW_RENDING`
- 亡魂鞭笞 `MAG_UNDEAD_SLAYER_BLESS`
- 枯萎之刃 `SHA_SKELETON_WITHERING_BLADE`
- 黯蚀攻击 `SHA_Skeleton_NecroticStrike`
- 莎尔匕首 `DEN_Apprentice_DaggerOfShar` / `DEN_Apprentice_DaggerOfShar_Passive`
