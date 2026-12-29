import { readFileSync, writeFileSync } from "node:fs";
import { stats } from "../../packages/stats/local-stats.mjs";
import {
  parseCondition,
  embeddedGuards,
  damageCondition,
  translateCondition,
} from "../../packages/damage/conditions.js";

import { classifyDamage, damageContext, isGroundOnlyDamage } from "../../packages/damage/match.js";
import { isDamageClause } from "../../packages/references/index.js";

import { scopedParts } from "../../packages/damage/functor.js";
const unresolved = [],
  excluded = [];
const counts = new Map();
const lines = [
  "# 伤害条件清单",
  "",
  "在项目目录运行 npm run build 后执行 node scripts/audit/audit-conditions.mjs 重建。",
  "",
  "按规则、Stats ID、有效字段和分号位置去重。[非常规语法模拟证据](../research/damage/functor-syntax/README.md)。固定零伤害单列，不计入分区、条件或待核实统计。遍历全部 Stats（含隐藏、未上图及继承），每条可执行伤害分句至多归入一个分区。状态与待核实分句也参与条件检查。先统计分句内的 IF，再单列同一定义的条件与掷骰字段。后者有各自的生效阶段，不追加到伤害链接。次数包含嵌套调用。",
  "",
];
// Only these reviewed arguments are intentional. New overloads need review.
const retained = new Set([
  ...["Light", "Medium", "Heavy"].map(weight =>
    `Is${weight}ThrownObject(context.HitDescription.ThrownObject,false)`),
  "IsDischargingLightning(context.Source)",
]);
function reviewed(node) {
  return node.kind === "call" &&
    retained.has(node.name + "(" + node.args.map(arg => arg.raw).join(",") + ")");
}
const examples = new Map();
function add(section, key, mode) {
  if (!counts.has(section)) counts.set(section, new Map());
  const map = counts.get(section);
  if (!map.has(key)) map.set(key, [0, 0]);
  map.get(key)[mode]++;
}
function walk(n, section, mode) {
  if (n.kind === "call")
    add(section + "函数", n.name + "/" + n.args.length, mode);
  if (n.kind === "field") add(section + "字段、枚举和常量", n.raw, mode);
  for (const child of n.args) walk(child, section, mode);
}
for (const [mode, rule] of ["honour", "standard"].entries()) {
  const js = readFileSync(
    new URL("../../dist/bg3-assets/" + rule + ".js", import.meta.url),
    "utf8",
  );
  const data = JSON.parse(
    js
      .slice(js.indexOf("=") + 1)
      .trim()
      .replace(/;$/, ""),
  );
  const origins = damageContext(stats, !mode);
  const published = new Map(
    data.map((row) => [row[0], new Set([...(row[9] || []), ...(row[25] || [])].flatMap((x) => x[2]))]),
  );
  let total = 0,
    guarded = 0,
    partial = 0,
    unreviewed = 0,
    invalid = 0,
    ids = 0,
    linked = 0,
    ground = 0,
    pending = unresolved.length,
    skipped = excluded.length;
  for (const id of [...stats.ids].sort()) {
    const entry = stats.get(id, { honour: !mode });
    if (!entry) continue;
    const proof = new Set();
    for (const field of entry.fieldNames()) {
      const value = entry.raw(field);
      if (!value || !isDamageClause(field, value)) continue;
      value.split(";").forEach((part, index) => {
        if (!isDamageClause(field, part)) return;
        const result = classifyDamage(field, part, entry, origins);
        const ref = field + "#" + index;
        if (!result) throw Error("Skipped damage clause: " + id + "/" + ref);
        if (result.excluded || !result.formula) {
          const origin = entry.origin(field);
          (result.excluded ? excluded : unresolved).push([
            rule,
            id,
            ref,
            result.reason || result.excluded,
            origin.path + " L" + origin.line,
            part,
          ]);
          if (published.get(id)?.has(ref))
            throw Error("Unresolved proof " + id + "/" + ref);
          if (result.excluded) return;
        }
        if (result.formula) {
          const positionOnly = isGroundOnlyDamage(part);
          if (positionOnly) ground++;
          if (positionOnly === !!published.get(id)?.has(ref))
            throw Error("Unexpected link coverage " + id + "/" + ref);
        }
        add("分区匹配式", result.formula || "待核实", mode);
        proof.add(ref);
      });
    }
    for (const ref of published.get(id) ?? []) {
      linked++;
      if (!proof.has(ref))
        throw Error("Missing damage proof " + id + "/" + ref);
    }
    if (!proof.size) continue;
    ids++;
    for (const ref of proof) {
      total++;
      const [field, index] = ref.split("#");
      const part = scopedParts(entry.raw(field))[index];
      if (!/\bIF\s*\(/.test(part)) continue;
      guarded++;
      add("分句所在字段", field, mode);
      const { raw, text, root } = damageCondition(part);
      if (!root) {
        invalid++;
        for (const guard of embeddedGuards(part)) {
          walk(guard, "分句内 ", mode);
          translateCondition(guard, (n) => add("保留原文的调用", n.raw, mode));
        }
        add("整句保留原文", part, mode);
        if (!examples.has(part))
          examples.set(part, [part, rule + " / " + id + " / " + ref]);
        continue;
      }
      walk(root, "分句内 ", mode);
      let kept = false, unknown = false;
      translateCondition(root, (n) => {
        kept = true;
        const intentional = reviewed(n);
        if (!intentional) unknown = true;
        add(intentional ? "专属判定保留原文" : "待复查的未译调用", n.raw, mode);
      });
      if (kept) partial++;
      if (unknown) {
        unreviewed++;
        add("待复查的分句位置", id + " / " + ref, mode);
      }
      if (!examples.has(raw))
        examples.set(raw, [text, rule + " / " + id + " / " + ref]);
    }
    for (const field of entry.fieldNames()) {
      if (!/Conditions?$|Roll$/.test(field) || !entry.raw(field)) continue;
      add("独立条件及掷骰字段", field, mode);
      for (const piece of entry
        .raw(field)
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)) {
        const source = piece.replace(/^Cast\w+\[(.*)\]$/, "$1");
        walk(parseCondition(source), "独立字段内 ", mode);
      }
    }
  }
  lines.push(
    "- " +
      rule +
      " 共 " +
      ids +
      " 个定义、" +
      total +
      " 条伤害分句，其中 " +
      guarded +
      " 条带 IF，" +
      partial +
      " 条含未译部分（其中仅含已复核专属判定 " +
      (partial - unreviewed) + " 条，仍需复查 " + unreviewed + " 条），" +
      invalid +
      " 条整句保留。已关联 " +
      linked +
      " 条，纯 GROUND 不链接 " + ground + " 条。待核实 " +
      (unresolved.length - pending) +
      " 条。另排除固定零伤害 " +
      (excluded.length - skipped) +
      " 条。",
  );
}
const cell = (s) => "`" + s.replaceAll("|", "\\|") + "`";
for (const [title, rows] of [
  ["暂时排除的固定零伤害", excluded],
  ["待核实的伤害分句", unresolved],
]) {
  if (!rows.length) continue;
  lines.push(
    "",
    "## " + title,
    "",
    "未计入任何伤害段。保留有效定义与继承字段的原始位置。",
    "",
    "| 规则 | Stats ID | 分句 | 原因 | 原始位置 | 代码 |",
    "|---|---|---|---|---|---|",
  );
  for (const row of rows) lines.push("| " + row.map(cell).join(" | ") + " |");
}
for (const [section, rows] of counts) {
  const functions = section.endsWith("函数");
  const label = functions
    ? new Set([...rows.keys()].map((x) => x.split("/")[0])).size +
      " 个函数，" +
      rows.size +
      " 种签名"
    : rows.size;
  lines.push(
    "",
    "## " + section.replaceAll(" ", "") + "（" + label + "）",
    "",
    "| " +
      (functions ? "函数 / 参数个数" : "名称或调用") +
      " | 荣誉 | 非荣誉 |",
    "|---|---:|---:|",
  );
  for (const [key, values] of [...rows].sort())
    lines.push("| " + cell(key) + " | " + values.join(" | ") + " |");
}
lines.push(
  "",
  "## 分句条件对照（" + examples.size + "）",
  "",
  "每种写法给出一个可复查的位置，# 后为从 0 开始的分句序号。",
  "",
  "| 原条件 | 页面显示 | 示例 |",
  "|---|---|---|",
);
for (const [raw, [text, example]] of [...examples].sort())
  lines.push("| " + [raw, text, example].map(cell).join(" | ") + " |");
const path = "docs/audits/damage-conditions.md";
const report = lines.join("\n") + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8").replaceAll("\r\n", "\n") !== report)
    throw new Error(
      "Condition inventory changed. Review node scripts/audit/audit-conditions.mjs output.",
    );
} else writeFileSync(path, report);
console.log(
  lines.slice(6, 8),
  lines.filter((x) => x.startsWith("##")),
);
