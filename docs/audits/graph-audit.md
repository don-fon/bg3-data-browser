# 图谱收录与渠道复核

在项目根目录运行 npm run build，再运行 node scripts/audit/audit-graph.mjs。加 --check 核对已提交的报告。两套规则的逐条证据在 .stats-cache/graph-audit-{honour,standard}.tsv，包含原始语句、来源行、实际渠道与推断值。

按图中实际使用的键计数，合并展示前去重。按有效 Stats ID、字段和分句位置核对伤害代码。包含常规物品模板解锁的内容及图中已验证的技术实现，不将目录隐藏的独立定义直接当作候选。

| 项目 | 荣誉 | 非荣誉 |
|---|---:|---:|
| 有向图键 | 253 | 251 |
| 独立状态键 | 16 | 18 |
| 人工渠道（分句） | 129 | 122 |
| 伤害段候选（分句） | 843 | 833 |
| 加值或事件候选（分句） | 62 | 62 |
| 同族待查（分句） | 140 | 101 |
| 同源字段（分句） | 107 | 168 |
| 已收其他段（分句） | 26 | 27 |
| 明确排除（分句） | 6 | 6 |
| 渠道吻合（分句） | 297 | 288 |
| 独立状态（分句） | 20 | 24 |
| 独立状态待查（分句） | 176 | 176 |
| 纯主手（分句） | 178 | 177 |

## 词条链接定位

每条链接携带有效 Stats ID、字段分句、节点、分区和攻击渠道。继承使用子词条的有效字段，被引用伤害使用调用方。冰刃术的穿刺与寒冷共用同一图谱键，分别定位到 spellAttack 与 spellNormal。矮人投手的两条投掷伤害保留不同的 SpellSuccess 分句。

自动链接按字段读取条件。反应和被动效果读取 Conditions，加值读取 BoostConditions，各自再与本句 IF 取交集。或条件取并集，指定 SpellId 时核对本模式的技能定义。由伤害事件瞬时施加的状态沿用施加方的条件。没有渠道限制的加值或触发效果保留该节点的全部可能渠道。多渠道高亮表示可能路径，不保证同时生效。

以下统计覆盖全部导出定义，包括非常规内容。排除失败字段，按界面合并前的分句计数。缺少渠道依据时只定位分区，不推断上下游。构建时写入 `.stats-cache/graph-targets-pending-{honour,standard}.json`。

| 待核实 | 荣誉 | 非荣誉 |
|---|---:|---:|
| 未确定攻击渠道 | 0 | 0 |
| 节点无对应渠道 | 0 | 0 |

[攻击渠道的判定证据](../research/ice-knife/README.md#非法术攻击与泛型加值)。非法术的近战、远程法术攻击掷骰归攻击（attack）。仅有 IsAttack 或 IsSwarmAttack 标记、实际只做豁免的非法术动作归其它。投掷的重量伤害走二等投掷，Target_TWN_Slam_Zombie_Brewer 的 SpellSuccess#1 走三等徒手。这些渠道独立于图上展示的示例。

反伤仍归二等。DealDamage(SWAP) 以触发条件允许的渠道合集表示可能联动。艾嘉西斯之铠各环均按近战攻击范围处理。只要求豁免且没有法术限制时保留全部可能渠道。此处不认定引擎复制原攻击记录，也不保证高亮的加值同时生效。

## 自动判定边界

限定加值看 WeaponDamage、CharacterWeaponDamage、CharacterUnarmedDamage。EntityThrowDamage 属于泛型加值的投掷分区。技能先看 Throw 类型，再看有效 SpellRoll 的 AttackType 与 SpellFlags 的 IsSpell。法术分武器（weaponSpell）、攻击（spellAttack）、普通（spellNormal）。普通包括豁免和无攻击掷骰的法术。非法术且非攻击的独立伤害归其它（other）。缺少触发上下文时保留未知。仅在单一渠道与推断一致时计入吻合。不同标签共享同一键和分区时合并渠道集合，冰刃术的主次目标仍需分开看。

武器渠道与攻击掷骰分开。只做豁免的武器动作归 weaponSave，显示为武器。召唤箭雨显示为法术·武器。两者的限定加值按伤害公式判断，泛型加值分别按非法术、法术的无攻击分支判断。参见 CommonConditions.khn 的 HasAttackRoll 和 docs/research/damage/data.txt 第 225 行。武器渠道中符合该条件的定义如下。

- honour Target_MAG_WeaponAction_GrandSlam、Zone_ArcaneShot_PiercingArrow
- standard Target_MAG_WeaponAction_GrandSlam、Zone_ArcaneShot_PiercingArrow

按施加者或事件判断的被动、反应、跨渠道加值、范围次目标、自动命中和嵌套攻击保留人工复核。渠道吻合只说明静态字段一致，不证明运行时触发。

## 两套规则差异

- 仅荣誉 DivineSmiteHigh、DivineSmiteLow、DivineSmiteReaction、batch:ARCANEBURSTING_DAMAGE、batch:BOOMING_BLADE_DAMAGE
- 仅非荣誉 Crimson_Mischief、DivineSmite、Divine_Strike
- 独立状态键差异 batch:ARCANEBURSTING_DAMAGE、batch:BOOMING_BLADE_DAMAGE

| 同键渠道差异 | 仅荣誉 | 仅非荣誉 |
|---|---|---|
| Blooded_Greataxe | — | weaponSpell |
| Crimson_Mischief_Vicious | — | weaponSpell |
| Dragons_Grasp | — | weaponSpell |
| Firestoker | — | weaponSpell |
| Gaping_Wounds | other, spellNormal, weaponSave | — |
| Render_of_Mind_and_Body | — | weaponSpell |
| batch:DEN_CapturedGoblin_MurderDagger | — | weaponSpell |
| batch:UND_DuergarRaft_PestKillerAxe | — | weaponSpell |
| batch:UND_KC_Elder_Warpick | — | weaponSpell |

至圣斩在荣誉下按环位与反应拆分。Interrupt_DivineStrike_Necrotic 在荣誉下仍有其他键收录。荣誉的猩红诡计见 [BG3-002](../reference/bugs.md)。独立状态不参与边计算。

## 复核处理

- ColossusSlayer 的 Conditions 要求 IsWeaponAttack()。荣誉 StatsFunctors 第 0–3 段均为 true,true，仍造成伤害，补入武器与法术·武器的四等伤害段。非荣誉仍为触发伤害段。
- Interrupt_GatheredSwarm_Bee_Attack、Interrupt_GatheredSwarm_Jellyfish_Attack、Interrupt_GatheredSwarm_Moth_Attack 均在 Properties 第 1 段造成伤害。荣誉的两个限制参数均为 true，补入四等。两套规则的 Conditions 都允许武器、近战、徒手或 SpellRoll 含 Attack，保留命中、非致死、角色与非物品限制。图中渠道表示可能的父动作，无法保证每个投掷目标都满足条件。
- 同键渠道差异共 9 组。复查保留的八组 weaponSpell 差异来自荣誉改用 WeaponDamage()，只附着于武器段。开放伤口非荣誉由 GAPING_WOUND_DAMAGE.OnApplyFunctors 结算，荣誉改用 GAPING_WOUND.Boosts 的 DamageTakenBonus(2)。
- Interrupt_SneakAttack.Conditions 在两套规则都允许 IsThrowAttackRoll()。普通 Throw_Throw 使用 RangedUnarmedAttack，符合 IsRangedAttack()。补齐非荣誉投掷的反应偷袭和追猎手套。其他要求仍需满足。
- 反击按来袭动作筛选。铁藤盾牌保留普通投掷，六组 IsMeleeAttack() 反击排除普通远程投掷。黑曜石花边长袍与心灵反冲限定法术渠道。具体攻击类型见 [CommonConditions 摘录](../research/damage/condition-evidence/helpers.txt#L174)。近战临时武器与普通投掷的掷骰不同。
- Karlach_Infernal_Fury.Boosts 的狂暴与生命值低于 25% 分别包含武器和徒手 1d4 火焰，未实测两个条件同时满足时的叠加。闪电混语分为 MAG_CHARGED_LIGHTNING_LIGHTNING_WEAPON 的 WeaponDamage(1d4, Lightning) 和 Throw_Throw.SpellProperties 第 5 段检测 MAG_LIGHTNING_THROW 的三等伤害段（从 0 计）。
- 另补狂怒、准备就绪、瘟疫使者、至上真神力量之戒、哭泣和米尔寇的残忍链枷。FullSwing_Passive 在非荣誉用 DealDamage，荣誉用 CharacterWeaponDamage。MAG_GITHYANKI_PSYCHIC_DAMAGE 与哭泣共用同源伤害字段。

### 92a 候选处理记录

- 两套规则各余 66 条加值或事件候选。以下是本轮快照，表格和 TSV 保留未单独收录的定义。
- 40 条重复。五种 TotemSpirit 狂暴各两档，按伤害条件和数值核对后与 Rage_Rage_Boosts 及其 _2 版相同，投掷固定值分别为 2、3。
- 8 条暂不收。四件手术器械的 Boosts 限 ACT2_TWN_HOSPITAL_NURSE，ACCURSED_SPECTER 与 RAGE_BOAR 共三条为召唤物自身加值，REDUCE 为减值。
- 18 条待查。自然秩序有 SWAP 与普通结算，鞭刑女士之灾和莎尔的保护含 SELF，影贼分武器与徒手两条，传染打击需区分独立被动和器械条件。以上六条须核实目标或渠道。
- 另十二条需确认实际授予或激活路径。包括致命拳脚两档、汹涌地狱火、地狱灼烧、动电电流高阶版、飞行攻击、燃烧、风驰电掣、无形杀戮、跨位面杀手、侍女的毒药与至上黑夜。准确 ID 见下表。

### 92b 直接来源复查

- 前轮 18 条中新增 4 条。闪电誓缚战锤由 MAG_ShockingBound_Passive_Technical_Passive 检查三种绑定后施加 1d6 闪电。天地装束的 MAG_Monk_Armor_WindStance_Passive 检查疾风步疾走或撤离，赋予 1d8 力场。两者分别使用 WeaponDamage 与 CharacterWeaponDamage。
- 灵能移动之靴的 MAG_Githborn_PsionicMovement_Boots_Passive 检查吉斯洋基标签和飞行技能，MAG_GITHBORN_FLYING_STRIKE 要求近战武器攻击。残缺背甲的 MAG_Orin_ShapeshifterGambit_Passive 检查两种变形组，MAG_ORIN_SHAPESHIFTER_GAMBIT 提供 DamageBonus(1)。
- 6 条不据此收录。TWN_Hospital_Nurse_WeaponBoosts.BoostConditions 限 ACT2_TWN_HOSPITAL_NURSE。致命拳脚两档只查到隐藏防具。MAG_PLANE_SHIFTER_SLAYER_BLESS、MAG_POISON_POISON_WEAPON、TRUE_SOUL_SPEAR_WEAPON_BOOST 在有效字段及可见物品模板未找到直接授予，不据此认定绝对不可用。
- 8 条仍需区分上下文。自然秩序非 SWAP 分支、鞭刑女士之灾及莎尔的保护的 SELF 分支不能统一当反击。影贼两条分别走 CharacterWeaponDamage 与徒手 DamageBonus。BURNING_HELLFIRE、HAV_MAG_INFERNAL_FIRE、MAG_INFERNAL_BURNING 的 WeaponDamage 要求武器或物品上下文，技能能点燃角色并不能证明该分句激活。

按来源行、分句位置、公式、掷骰及推断渠道为以下三类分批。仅合并复查工作量，不将同批视作同机制。逐批 ID 和原文见 .stats-cache/graph-review-{honour,standard}.tsv。

## 收录候选

先排除与图中同一字段同一行的继承语句、主动排除的剑舞和纯主手，再区分已上图的其他分句、同族变体与独立状态。剩余定义只作候选，仍需核对是否同机制、普通攻击、重复变体或只对召唤物生效。正向检查每个在图键的常规入口和各分区的有效证据，缺失时脚本报错。

下表优先列出加值及受击事件，数字为待查分句数。完整列表含已上图及未上图分句，见 TSV。

| Stats ID | 名称 | 荣誉 | 非荣誉 |
|---|---|---:|---:|
| ACCURSED_SPECTER | 诅咒幽魂 | 1 | 1 |
| BURNING_AZER | 灼烧 | 1 | 1 |
| BURNING_HELLFIRE | 汹涌地狱火 | 1 | 1 |
| FOR_OwlbearCubs_Armor_Passive | 自然秩序 | 2 | 2 |
| GOB_PainPriest_Axe_Passive | 鞭刑女士之灾 | 1 | 1 |
| HuntersMark_RangerCompanion | 猎物的气味 | 1 | 1 |
| MAG_DarkJusticiar_Armor_Protection_Passive | 莎尔的保护 | 1 | 1 |
| MAG_INFERNAL_BURNING | 燃烧 | 1 | 1 |
| RAGE_BOAR | 狂暴 | 2 | 2 |
| REDUCE | 缩小 | 1 | 1 |
| SCL_MastiffPoachers_Ring_Passive | 影贼 | 2 | 2 |
| TRUE_SOUL_SPEAR_WEAPON_BOOST | 至上黑夜 | 1 | 1 |
| TWN_Hospital_Nurse_WeaponBoosts | 传染打击 | 1 | 1 |
| TotemSpirit_Bear_Rage_Boosts | 野兽之心：蛮熊狂暴加成 | 4 | 4 |
| TotemSpirit_Bear_Rage_Boosts_2 | 野兽之心：蛮熊狂暴加成 | 4 | 4 |
| TotemSpirit_Eagle_Rage_Boosts | 野兽之心：飞鹰狂暴加成 | 4 | 4 |
| TotemSpirit_Eagle_Rage_Boosts_2 | 野兽之心：飞鹰狂暴加成 | 4 | 4 |
| TotemSpirit_Elk_Rage_Boosts | 野兽之心：麋鹿狂暴加成 | 4 | 4 |
| TotemSpirit_Elk_Rage_Boosts_2 | 野兽之心：麋鹿狂暴加成 | 4 | 4 |
| TotemSpirit_Tiger_Rage_Boosts | 野兽之心：猛虎狂暴加成 | 4 | 4 |
| TotemSpirit_Tiger_Rage_Boosts_2 | 野兽之心：猛虎狂暴加成 | 4 | 4 |
| TotemSpirit_Wolf_Rage_Boosts | 野兽之心：狂狼狂暴加成 | 4 | 4 |
| TotemSpirit_Wolf_Rage_Boosts_2 | 野兽之心：狂狼狂暴加成 | 4 | 4 |
| UND_Justiciar_ChainShirt_Magic_Passive | 夜咏者的答复 | 1 | 1 |
| WPN_Bonesaw | 骨锯 | 1 | 1 |
| WPN_Leech | 人工吸血器 | 1 | 1 |
| WPN_Syringe | 注射器 | 1 | 1 |
| WPN_Trepan | 环锯 | 1 | 1 |
| WoodWoad_MagicClub | 魔法短棒 | 1 | 1 |
