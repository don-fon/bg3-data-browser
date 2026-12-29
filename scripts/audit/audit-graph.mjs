import { unpackCatalog } from "../../packages/entities/item-columns.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { infer } from "../../packages/damage/graph-target.js";
import { stats } from "../../packages/stats/local-stats.mjs";
import { getGraph, statusRiders, visibleEntry } from "../../packages/graph/rules.js";
import { WEAPON_SKILL_EXCLUSIONS } from "../../packages/damage/weapon-skill-filter.mjs";
import {
  argumentsOf,
  classifyLink,
  damageContext,
  isStrictOrProportionalWeaponDamage,
} from "../../packages/damage/match.js";

const path = (name) => new URL("../../" + name, import.meta.url);
function load(name) {
  const text = readFileSync(path("dist/bg3-assets/" + name + ".js"), "utf8");
  return JSON.parse(
    text
      .slice(text.indexOf("=") + 1)
      .trim()
      .replace(/;$/, ""),
  );
}
function scan(mode) {
  const honour = mode === "honour",
    origins = damageContext(stats, honour);
  const data = load(mode),
    { items, unlocked } = unpackCatalog(load(mode + "-items"));
  const visible = new Set([
    ...unlocked,
    ...items.filter((x) => x.v).map((x) => x.statsId),
  ]);
  for (const x of data)
    if (x[5] && !["物品", "防具", "武器"].includes(x[3])) visible.add(x[0]);
  const slots = new Map(),
    keys = new Set(),
    status = new Set(statusRiders(honour).map((x) => x.key));
  for (const { groups } of getGraph(honour).nodes.values())
    for (const [formula, entries] of groups)
      for (const [key, , channels] of entries) {
        keys.add(key);
        const slot = key + "#" + formula;
        const combined = slots.get(slot) || new Set();
        for (const c of channels) combined.add(c);
        slots.set(slot, combined);
      }
  const rows = [],
    covered = new Set(),
    proof = new Set(),
    review = new Set(),
    errors = [];
  for (const row of data) {
    const [id, name, , type] = row,
      e = stats.get(id, { honour });
    for (const [key, , refs] of [...(row[9] || []), ...(row[25] || [])])
      for (const ref of refs) {
        const [field, i] = ref.split("#"),
          part = e.raw(field).split(";")[i];
        const { formula, node } = classifyLink(field, part, e, origins);
        const slot = key + "#" + formula,
          channels = slots.get(slot),
          shown = !!channels || (status.has(key) && node === "status");
        if (!shown && !visible.has(id)) continue;
        const origin = e.origin(field),
          signature = [origin.path, origin.line, ref, formula].join("|");
        const expected = infer(e, formula, part);
        let category = "";
        if (shown) {
          proof.add(slot);
          covered.add(signature);
          if (!visibleEntry(key, honour)?.visibleIds.length)
            errors.push("缺常规入口 " + key);
          if (node === "status") category = "独立状态";
          else if (!expected || channels.size !== 1) category = "人工渠道";
          else if (!channels.has(expected)) category = "渠道冲突";
          else category = "渠道吻合";
          if (
            (channels?.has("weapon") || channels?.has("weaponSave")) &&
            type === "技能" &&
            !e.SpellRoll?.includes("Attack") &&
            e.SpellRoll?.includes("SavingThrow")
          )
            review.add(id);
        }
        const amount = part.includes("DealDamage(")
          ? argumentsOf(part.split("DealDamage(")[1])[0]
          : "";
        rows.push({
          id,
          name,
          type,
          ref,
          formula,
          node,
          key: shown ? key : "",
          channels: [...(channels || [])].sort().join(","),
          expected,
          signature,
          category,
          part,
          amount,
          origin: origin.path + " L" + origin.line,
          variant: row[16]?.[0] || "",
          roll: e.SpellRoll || "",
        });
      }
  }
  for (const k of slots.keys())
    if (!proof.has(k)) errors.push("无伤害证据 " + k);
  for (const k of status)
    if (!proof.has(k + "#status")) errors.push("无状态证据 " + k);
  const included = new Set(rows.filter((x) => x.key).map((x) => x.id));
  const families = new Set(
    rows.filter((x) => x.key).map((x) => x.variant || x.id),
  );
  for (const x of rows)
    if (!x.category) {
      if (covered.has(x.signature)) x.category = "同源字段";
      else if (WEAPON_SKILL_EXCLUSIONS.has(x.id)) x.category = "明确排除";
      else if (
        x.node === "attack" &&
        isStrictOrProportionalWeaponDamage(x.amount)
      )
        x.category = "纯主手";
      else if (included.has(x.id)) x.category = "已收其他段";
      else if (families.has(x.variant || x.id)) x.category = "同族待查";
      else if (x.node === "status") x.category = "独立状态待查";
      else if (["attackBonus", "bonus", "passive", "received"].includes(x.node))
        x.category = "加值或事件候选";
      else x.category = "伤害段候选";
    }
  for (const x of rows)
    if (review.has(x.id) && x.key && !visibleEntry(x.key, honour).saveOnly)
      errors.push("豁免图标不符 " + x.id);
  if (errors.length) throw Error(errors.join("\n"));
  return { rows, keys, status, errors, review };
}
const h = scan("honour"),
  s = scan("standard");

const diff = (a, b) => [...a].filter((k) => !b.has(k)).sort();
const channel = (m, k) =>
  [
    ...new Set(
      m.rows.filter((x) => x.key === k).flatMap((x) => x.channels.split(",")),
    ),
  ]
    .sort()
    .join(", ");
const changes = [...h.keys]
  .filter((k) => s.keys.has(k) && channel(h, k) !== channel(s, k))
  .sort();
const report = [
  "# 图谱收录与渠道复核",
  "",
  "在项目根目录运行 npm run build，再运行 node scripts/audit/audit-graph.mjs。加 --check 核对已提交的报告。两套规则的逐条证据在 .stats-cache/graph-audit-{honour,standard}.tsv，包含原始语句、来源行、实际渠道与推断值。",
  "",
  "按图中实际使用的键计数，合并展示前去重。按有效 Stats ID、字段和分句位置核对伤害代码。包含常规物品模板解锁的内容及图中已验证的技术实现，不将目录隐藏的独立定义直接当作候选。",
  "",
  "| 项目 | 荣誉 | 非荣誉 |",
  "|---|---:|---:|",
  "| 有向图键 | " + h.keys.size + " | " + s.keys.size + " |",
  "| 独立状态键 | " + h.status.size + " | " + s.status.size + " |",
];
const categories = [
  ...new Set([...h.rows, ...s.rows].map((x) => x.category)),
].sort();
for (const category of categories) {
  const count = (m) => m.rows.filter((x) => x.category === category).length;
  report.push(
    "| " + category + "（分句） | " + count(h) + " | " + count(s) + " |",
  );
}
const pending = ["honour", "standard"].map(mode =>
  JSON.parse(readFileSync(path(".stats-cache/graph-targets-pending-" + mode + ".json"), "utf8")));
const counts = predicate => pending.map(items => items.filter(predicate).length).join(" | ");
report.push(
  "",
  "## 词条链接定位",
  "",
  "每条链接携带有效 Stats ID、字段分句、节点、分区和攻击渠道。继承使用子词条的有效字段，被引用伤害使用调用方。冰刃术的穿刺与寒冷共用同一图谱键，分别定位到 spellAttack 与 spellNormal。矮人投手的两条投掷伤害保留不同的 SpellSuccess 分句。",
  "",
  "自动链接按字段读取条件。反应和被动效果读取 Conditions，加值读取 BoostConditions，各自再与本句 IF 取交集。或条件取并集，指定 SpellId 时核对本模式的技能定义。由伤害事件瞬时施加的状态沿用施加方的条件。没有渠道限制的加值或触发效果保留该节点的全部可能渠道。多渠道高亮表示可能路径，不保证同时生效。",
  "",
  "以下统计覆盖全部导出定义，包括非常规内容。排除失败字段，按界面合并前的分句计数。缺少渠道依据时只定位分区，不推断上下游。构建时写入 `.stats-cache/graph-targets-pending-{honour,standard}.json`。",
  "",
  "| 待核实 | 荣誉 | 非荣誉 |",
  "|---|---:|---:|",
  "| 未确定攻击渠道 | " + counts(t => !t.channel) + " |",
  "| 节点无对应渠道 | " + counts(t => t.channel) + " |",
  "",
  "[攻击渠道的判定证据](../research/ice-knife/README.md#非法术攻击与泛型加值)。非法术的近战、远程法术攻击掷骰归攻击（attack）。仅有 IsAttack 或 IsSwarmAttack 标记、实际只做豁免的非法术动作归其它。投掷的重量伤害走二等投掷，Target_TWN_Slam_Zombie_Brewer 的 SpellSuccess#1 走三等徒手。这些渠道独立于图上展示的示例。",
  "",
  "反伤仍归二等。DealDamage(SWAP) 以触发条件允许的渠道合集表示可能联动。艾嘉西斯之铠各环均按近战攻击范围处理。只要求豁免且没有法术限制时保留全部可能渠道。此处不认定引擎复制原攻击记录，也不保证高亮的加值同时生效。",
  "",
  "## 自动判定边界",
  "",
  "限定加值看 WeaponDamage、CharacterWeaponDamage、CharacterUnarmedDamage。EntityThrowDamage 属于泛型加值的投掷分区。技能先看 Throw 类型，再看有效 SpellRoll 的 AttackType 与 SpellFlags 的 IsSpell。法术分武器（weaponSpell）、攻击（spellAttack）、普通（spellNormal）。普通包括豁免和无攻击掷骰的法术。非法术且非攻击的独立伤害归其它（other）。缺少触发上下文时保留未知。仅在单一渠道与推断一致时计入吻合。不同标签共享同一键和分区时合并渠道集合，冰刃术的主次目标仍需分开看。",
  "",
  "武器渠道与攻击掷骰分开。只做豁免的武器动作归 weaponSave，显示为武器。召唤箭雨显示为法术·武器。两者的限定加值按伤害公式判断，泛型加值分别按非法术、法术的无攻击分支判断。参见 CommonConditions.khn 的 HasAttackRoll 和 docs/research/damage/data.txt 第 225 行。武器渠道中符合该条件的定义如下。",
  "",
  ...["honour", "standard"].map(
    (mode, i) => "- " + mode + " " + [...(i ? s : h).review].sort().join("、"),
  ),
  "",
  "按施加者或事件判断的被动、反应、跨渠道加值、范围次目标、自动命中和嵌套攻击保留人工复核。渠道吻合只说明静态字段一致，不证明运行时触发。",
  "",
  "## 两套规则差异",
  "",
  "- 仅荣誉 " + diff(h.keys, s.keys).join("、"),
  "- 仅非荣誉 " + diff(s.keys, h.keys).join("、"),
  "- 独立状态键差异 " +
    ([...diff(h.status, s.status), ...diff(s.status, h.status)].join("、") ||
      "无"),
  "",
  "| 同键渠道差异 | 仅荣誉 | 仅非荣誉 |",
  "|---|---|---|",
);
for (const k of changes) {
  const a = new Set(channel(h, k).split(", ")),
    b = new Set(channel(s, k).split(", "));
  report.push(
    "| " +
      k +
      " | " +
      (diff(a, b).join(", ") || "—") +
      " | " +
      (diff(b, a).join(", ") || "—") +
      " |",
  );
}
report.push(
  "",
  "至圣斩在荣誉下按环位与反应拆分。Interrupt_DivineStrike_Necrotic 在荣誉下仍有其他键收录。荣誉的猩红诡计见 [BG3-002](../reference/bugs.md)。独立状态不参与边计算。",
  "",
  "## 复核处理",
  "",
  "- ColossusSlayer 的 Conditions 要求 IsWeaponAttack()。荣誉 StatsFunctors 第 0–3 段均为 true,true，仍造成伤害，补入武器与法术·武器的四等伤害段。非荣誉仍为触发伤害段。",
  "- Interrupt_GatheredSwarm_Bee_Attack、Interrupt_GatheredSwarm_Jellyfish_Attack、Interrupt_GatheredSwarm_Moth_Attack 均在 Properties 第 1 段造成伤害。荣誉的两个限制参数均为 true，补入四等。两套规则的 Conditions 都允许武器、近战、徒手或 SpellRoll 含 Attack，保留命中、非致死、角色与非物品限制。图中渠道表示可能的父动作，无法保证每个投掷目标都满足条件。",
  "- 同键渠道差异共 " + changes.length + " 组。复查保留的八组 weaponSpell 差异来自荣誉改用 WeaponDamage()，只附着于武器段。开放伤口非荣誉由 GAPING_WOUND_DAMAGE.OnApplyFunctors 结算，荣誉改用 GAPING_WOUND.Boosts 的 DamageTakenBonus(2)。",
  "- Interrupt_SneakAttack.Conditions 在两套规则都允许 IsThrowAttackRoll()。普通 Throw_Throw 使用 RangedUnarmedAttack，符合 IsRangedAttack()。补齐非荣誉投掷的反应偷袭和追猎手套。其他要求仍需满足。",
  "- 反击按来袭动作筛选。铁藤盾牌保留普通投掷，六组 IsMeleeAttack() 反击排除普通远程投掷。黑曜石花边长袍与心灵反冲限定法术渠道。具体攻击类型见 [CommonConditions 摘录](../research/damage/condition-evidence/helpers.txt#L174)。近战临时武器与普通投掷的掷骰不同。",
  "- Karlach_Infernal_Fury.Boosts 的狂暴与生命值低于 25% 分别包含武器和徒手 1d4 火焰，未实测两个条件同时满足时的叠加。闪电混语分为 MAG_CHARGED_LIGHTNING_LIGHTNING_WEAPON 的 WeaponDamage(1d4, Lightning) 和 Throw_Throw.SpellProperties 第 5 段检测 MAG_LIGHTNING_THROW 的三等伤害段（从 0 计）。",
  "- 另补狂怒、准备就绪、瘟疫使者、至上真神力量之戒、哭泣和米尔寇的残忍链枷。FullSwing_Passive 在非荣誉用 DealDamage，荣誉用 CharacterWeaponDamage。MAG_GITHYANKI_PSYCHIC_DAMAGE 与哭泣共用同源伤害字段。",
  "",
  "### 92a 候选处理记录",
  "",
  "- 两套规则各余 66 条加值或事件候选。以下是本轮快照，表格和 TSV 保留未单独收录的定义。",
  "- 40 条重复。五种 TotemSpirit 狂暴各两档，按伤害条件和数值核对后与 Rage_Rage_Boosts 及其 _2 版相同，投掷固定值分别为 2、3。",
  "- 8 条暂不收。四件手术器械的 Boosts 限 ACT2_TWN_HOSPITAL_NURSE，ACCURSED_SPECTER 与 RAGE_BOAR 共三条为召唤物自身加值，REDUCE 为减值。",
  "- 18 条待查。自然秩序有 SWAP 与普通结算，鞭刑女士之灾和莎尔的保护含 SELF，影贼分武器与徒手两条，传染打击需区分独立被动和器械条件。以上六条须核实目标或渠道。",
  "- 另十二条需确认实际授予或激活路径。包括致命拳脚两档、汹涌地狱火、地狱灼烧、动电电流高阶版、飞行攻击、燃烧、风驰电掣、无形杀戮、跨位面杀手、侍女的毒药与至上黑夜。准确 ID 见下表。",
  "",
  "### 92b 直接来源复查",
  "",
  "- 前轮 18 条中新增 4 条。闪电誓缚战锤由 MAG_ShockingBound_Passive_Technical_Passive 检查三种绑定后施加 1d6 闪电。天地装束的 MAG_Monk_Armor_WindStance_Passive 检查疾风步疾走或撤离，赋予 1d8 力场。两者分别使用 WeaponDamage 与 CharacterWeaponDamage。",
  "- 灵能移动之靴的 MAG_Githborn_PsionicMovement_Boots_Passive 检查吉斯洋基标签和飞行技能，MAG_GITHBORN_FLYING_STRIKE 要求近战武器攻击。残缺背甲的 MAG_Orin_ShapeshifterGambit_Passive 检查两种变形组，MAG_ORIN_SHAPESHIFTER_GAMBIT 提供 DamageBonus(1)。",
  "- 6 条不据此收录。TWN_Hospital_Nurse_WeaponBoosts.BoostConditions 限 ACT2_TWN_HOSPITAL_NURSE。致命拳脚两档只查到隐藏防具。MAG_PLANE_SHIFTER_SLAYER_BLESS、MAG_POISON_POISON_WEAPON、TRUE_SOUL_SPEAR_WEAPON_BOOST 在有效字段及可见物品模板未找到直接授予，不据此认定绝对不可用。",
  "- 8 条仍需区分上下文。自然秩序非 SWAP 分支、鞭刑女士之灾及莎尔的保护的 SELF 分支不能统一当反击。影贼两条分别走 CharacterWeaponDamage 与徒手 DamageBonus。BURNING_HELLFIRE、HAV_MAG_INFERNAL_FIRE、MAG_INFERNAL_BURNING 的 WeaponDamage 要求武器或物品上下文，技能能点燃角色并不能证明该分句激活。",
  "",
  "按来源行、分句位置、公式、掷骰及推断渠道为以下三类分批。仅合并复查工作量，不将同批视作同机制。逐批 ID 和原文见 .stats-cache/graph-review-{honour,standard}.tsv。",
  "",
  "## 收录候选",
  "",
  "先排除与图中同一字段同一行的继承语句、主动排除的剑舞和纯主手，再区分已上图的其他分句、同族变体与独立状态。剩余定义只作候选，仍需核对是否同机制、普通攻击、重复变体或只对召唤物生效。正向检查每个在图键的常规入口和各分区的有效证据，缺失时脚本报错。",
  "",
  "下表优先列出加值及受击事件，数字为待查分句数。完整列表含已上图及未上图分句，见 TSV。",
  "",
  "| Stats ID | 名称 | 荣誉 | 非荣誉 |",
  "|---|---|---:|---:|",
);
const candidates = (m) => m.rows.filter((x) => x.category === "加值或事件候选");
const ca = candidates(h),
  cb = candidates(s);
for (const id of [...new Set([...ca, ...cb].map((x) => x.id))].sort()) {
  const a = ca.filter((x) => x.id === id),
    b = cb.filter((x) => x.id === id);
  report.push(
    "| " +
      id +
      " | " +
      (a[0] || b[0]).name +
      " | " +
      a.length +
      " | " +
      b.length +
      " |",
  );
}
for (const [mode, { rows }] of [
  ["honour", h],
  ["standard", s],
]) {
  const batches = new Map();
  for (const row of rows) {
    if (!["伤害段候选", "同族待查", "独立状态待查"].includes(row.category)) continue;
    const key = JSON.stringify([row.category, row.signature, row.roll, row.expected, row.part]);
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(row);
  }
  const review = [["分类","分区","公式","渠道推断","掷骰","分句","来源","原文","涉及定义"]];
  for (const batch of batches.values()) {
    const r = batch[0];
    review.push([r.category,r.node,r.formula,r.expected,r.roll,r.ref,r.origin,r.part,
      batch.map(x=>x.id).join(",")]);
  }
  writeFileSync(path(".stats-cache/graph-review-"+mode+".tsv"),
    review.map(row=>row.map(x=>String(x ?? "").replace(/[\t\r\n]/g," ")).join("\t")).join("\n")+"\n");
  const columns = [
    "category",
    "id",
    "name",
    "type",
    "ref",
    "formula",
    "key",
    "channels",
    "expected",
    "roll",
    "part",
    "origin",
  ];
  const lines = rows.map((row) =>
    columns.map((k) => String(row[k]).replace(/[\t\r\n]/g, " ")).join("\t"),
  );
  writeFileSync(
    path(".stats-cache/graph-audit-" + mode + ".tsv"),
    [columns.join("\t"), ...lines].join("\n") + "\n",
  );
}
const target = path("docs/audits/graph-audit.md"),
  text = report.join("\n") + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== text)
    throw Error("图谱审计已改变，请重新核对");
} else writeFileSync(target, text);
console.log(report.slice(6, 20).join("\n"));
