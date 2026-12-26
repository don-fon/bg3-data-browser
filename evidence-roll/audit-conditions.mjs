import { readFileSync, writeFileSync } from "node:fs";
import { stats } from "./local-stats.mjs";
import {
  parseCondition,
  damageCondition,
  translateCondition,
} from "../packages/damage/conditions.js";

const counts = new Map();
const lines = [
  "# 伤害条件清单",
  "",
  "在项目目录运行 npm run build 后执行 node evidence-roll/audit-conditions.mjs 重建。",
  "",
  "按规则、Stats ID、有效字段和分号位置去重。先统计联动证据分句内的 IF，再单列同一定义的条件与掷骰字段。后者有各自的生效阶段，不追加到伤害链接。次数包含嵌套调用。",
  "",
];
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
    new URL("../../bg3-assets/" + rule + ".js", import.meta.url),
    "utf8",
  );
  const data = JSON.parse(
    js
      .slice(js.indexOf("=") + 1)
      .trim()
      .replace(/;$/, ""),
  );
  let total = 0,
    guarded = 0,
    partial = 0,
    ids = 0;
  for (const row of data) {
    const proof = new Set((row[9] || []).flatMap((x) => x[2]));
    if (!proof.size) continue;
    ids++;
    const entry = stats.get(row[0], { honour: !mode });
    for (const ref of proof) {
      total++;
      const [field, index] = ref.split("#");
      const part = entry.raw(field).split(";")[index];
      if (!/\bIF\s*\(/.test(part)) continue;
      guarded++;
      add("分句所在字段", field, mode);
      const { raw, text } = damageCondition(part);
      const root = parseCondition(raw);
      walk(root, "分句内 ", mode);
      let kept = false;
      translateCondition(root, (n) => {
        kept = true;
        add("保留原文的调用", n.raw, mode);
      });
      if (kept) partial++;
      if (!examples.has(raw))
        examples.set(raw, [text, rule + " / " + row[0] + " / " + ref]);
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
      " 条含保留原文的部分。",
  );
}
const cell = (s) => "`" + s.replaceAll("|", "\\|") + "`";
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
const path = "docs/damage-conditions.md";
const report = lines.join("\n") + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8").replaceAll("\r\n", "\n") !== report)
    throw new Error(
      "Condition inventory changed. Review node evidence-roll/audit-conditions.mjs output.",
    );
} else writeFileSync(path, report);
console.log(
  lines.slice(6, 8),
  lines.filter((x) => x.startsWith("##")),
);
