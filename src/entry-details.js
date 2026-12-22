import { isDamageClause } from "./stat-references.js";
import { localizedGroups } from "./localized-groups.js";
import { graphEntries, stats } from "./stats.js";
import { entryId, isHonour, recordLines } from "./stats-store.js";

const dialog = document.querySelector("#entry-details");
const title = document.querySelector("#entry-title");
const chinese = document.querySelector("#entry-chinese");
const code = document.querySelector("#entry-code");
const wiki = document.querySelector("#entry-wiki");

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

export function openEntryDetails(key, name, source, honour) {
  title.textContent = name;
  wiki.href = source.wiki;
  chinese.replaceChildren();
  code.replaceChildren();

  const view = graphEntries(key, source, honour);

  const groups = localizedGroups(key, source, honour, view);
  for (const { name, bonus, descriptions } of groups) {
    if (name || bonus.length) {
      const heading = document.createElement("strong");
      heading.textContent = name;
      for (const amount of bonus) {
        const span = document.createElement("span");
        span.className = "entry-damage";
        span.textContent = amount;
        heading.append(" ", span);
      }
      chinese.append(heading);
    }
    for (const text of descriptions) {
      const line = document.createElement("div");
      line.textContent = text;
      chinese.append(line);
    }
  }
  appendTrace(view.steps);

  if (!groups.length) chinese.textContent = "本机语言包中未找到对应文本。";
  dialog.showModal();
  dialog.querySelector(".entry-body").scrollTop = 0;
}

const stages = {
  damage: "伤害结算",
  link: "关联状态与触发",
  description: "文本描述",
  provider: "来源引用",
  item: "物品定义",
};

function appendTrace(steps) {
  const overridden = new Set(
    steps
      .filter((step) => isHonour(step.path))
      .map((step) => entryId(step.path)),
  );
  let number = 0;
  for (const [stage, label] of Object.entries(stages)) {
    const rows = steps.filter((step) => step.stage === stage);
    if (!rows.length) continue;
    const group = document.createElement("div");
    group.className = "trace-stage";
    group.dataset.stage = stage;
    const heading = document.createElement("h4");
    const withText =
      stage === "damage" &&
      rows.some((row) => row.fields.some((f) => f.handle));
    heading.textContent =
      String(++number).padStart(2, "0") +
      "  " +
      label +
      (withText ? " · 含文本描述" : "");
    group.append(heading);
    const byLayer = new Map();
    for (const step of rows) {
      const layer = isHonour(step.path)
        ? "荣誉覆盖"
        : overridden.has(entryId(step.path))
          ? "基础定义（继承）"
          : "基础定义";
      if (!byLayer.has(layer)) byLayer.set(layer, []);
      byLayer.get(layer).push(step);
    }
    for (const layer of ["荣誉覆盖", "基础定义（继承）", "基础定义"]) {
      if (byLayer.has(layer))
        appendCodeGroup(group, layer, byLayer.get(layer), overridden.size > 0);
    }
    code.append(group);
  }
}

function appendCodeGroup(group, label, items, showLayer) {
  const container = document.createElement("section");
  container.setAttribute("aria-label", label);
  if (showLayer) {
    const heading = document.createElement("h5");
    heading.textContent = label;
    container.append(heading);
  }
  for (const { path: location, fields, templates, stage } of items) {
    const record = stats.record(location);
    const disclosure = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = location;
    disclosure.append(summary);
    appendRecord(
      disclosure,
      record,
      location,
      stage === "damage" ? fields : [],
    );
    for (const t of templates) {
      const evidence = document.createElement("pre");
      evidence.textContent = [
        t.path + " · 0x" + t.offset.toString(16).toUpperCase(),
        "GameObjects.MapKey = " + t.uuid,
        "GameObjects.Stats = " + entryId(location),
        t.status !== undefined
          ? "StatusList.Status.Object = " + t.status
          : "Attributes.SkillID = " + t.skill,
      ].join("\n");
      disclosure.append(evidence);
    }
    container.append(disclosure);
  }
  group.append(container);
}

// Type discriminators precede using in derived stats and stay in the
// declaration block even for entries without a parent.
const typeFields = new Set(["SpellType", "StatusType"]);

function appendRecord(disclosure, record, path, fields) {
  const lines = [...recordLines(record, path)];
  const boundary = lines.findLastIndex((row) => /^\s*using "/.test(row.source));
  const active = new Set(fields.map((f) => f.line));
  const targets = new Set(fields.map((f) => f.target).filter(Boolean));
  const refersToTarget = (part) =>
    part.split(/[^\w-]+/).some((token) => targets.has(token));
  // A shared action can have damage for unrelated items in other fields.
  const scoped =
    targets.size > 0 &&
    lines.some(
      (row) =>
        active.has(row.line) &&
        row.value
          ?.split(";")
          .some(
            (part) => isDamageClause(row.field, part) && refersToTarget(part),
          ),
    );
  let pre, table;
  for (const [i, row] of lines.entries()) {
    if (!row.field || i <= boundary || typeFields.has(row.field)) {
      if (!row.source.trim()) continue;
      table = null;
      if (!pre) {
        pre = document.createElement("pre");
        disclosure.append(pre);
      } else pre.append("\n");
      pre.append(row.source);
      continue;
    }
    pre = null;
    if (!table) {
      table = document.createElement("table");
      table.className = "stats-fields";
      table.setAttribute("aria-label", entryId(path) + " 数据字段");
      disclosure.append(table);
    }
    const tr = table.insertRow();
    const key = document.createElement("th");
    key.scope = "row";
    key.textContent = row.field;
    tr.append(key);
    const cell = tr.insertCell();
    const parts = row.value.split(/(?<=;)/);
    for (const [j, part] of parts.entries()) {
      if (j) cell.append("\n");
      appendPart(
        cell,
        part,
        active.has(row.line) &&
          isDamageClause(row.field, part) &&
          (!scoped || refersToTarget(part)),
      );
    }
  }
}

function appendPart(container, text, highlight) {
  if (!highlight) {
    container.append(text);
    return;
  }
  const reference = document.createElement("span");
  reference.className = "code-reference";
  reference.textContent = text;
  container.append(reference);
}
