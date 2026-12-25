import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { stats } from "../../evidence-roll/local-stats.mjs";
import { unavailable } from "../../evidence-roll/unavailable.mjs";
import actionTypes from "../../web/pages/explorer/action-types.json" with { type: "json" };
import { entryId, effectiveTemplates } from "../stats/store.js";
import { referenceIndex } from "../references/index.js";
import { getGraph } from "../damage/rules.js";
import { damageProof } from "../damage/match.js";
import details from "../../src/entry-details.json" with { type: "json" };
import { collectGroups } from "../../src/localized-groups.js";
import riders from "../../src/batch-riders.json" with { type: "json" };
import cat from "../../src/source-categories.json" with { type: "json" };
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const { icons, itemIcons, texts } = read(".stats-cache/assets.json");
import { attachEffects } from "./status-relations.mjs";
import { groupVariants, descriptionData } from "./variants.mjs";
import { groupRelated } from "./related-sources.mjs";
import { reviewOnly, external, classifyGeneral } from "./general.mjs";
import { reviewGeneral } from "./general-review.mjs";
import { statusReferences } from "./status-references.mjs";
import { groupStatuses } from "./status-sources.mjs";
import { groupItemSkills } from "./item-skills.mjs";
import { definitionPaths } from "./definition-paths.mjs";
import { category } from "./categories.mjs";
import { applyVisibility } from "./visibility.mjs";
const { origins } = read("evidence-roll/status-origins.json");
// Review traces are not sufficient player grants for these legacy / NPC effects.
const unconfirmed = new Set([
  "DIPPED_POISON",
  "POISON_PURPLE_WORM_DIPPED",
  "POISON_WYVERN",
  "POISON_WYVERN_DIPPED",
  "POISON_SERPENT_VENOM_DIPPED",
  "MAG_CQC_ARCANE_CHARGE",
]);
const feats = new Set(read(".stats-cache/feat-passives.json"));
const classes = read(".stats-cache/class-grants.json");
const output = "../bg3-assets";
mkdirSync(output + "/data", { recursive: true });
const save = (path, x) => writeFileSync(path, JSON.stringify(x));
const tags = {
  Weapon: "武器",
  Armor: "防具",
  Object: "物品",
  Passive: "被动",
  Status: "状态",
  Spell: "技能",
  Interrupt: "反应",
  Character: "角色",
};
const types = new Set(["武器", "防具", "物品"]);
const clean = (x) => x?.trim().replace(/<[^>]+>/g, "") || "";
const technical =
  /(?:^_|_NPC\b|^NPC_|^AI_|_TECHNICAL|_AI_ONLY|^TUT_|_DEBUG|^TEST_|_HELPER|^DEN_TEST|^DEBUG_|^GLO_TEST)/i;
const graphData = {};
import { withInheritance } from "./template-inheritance.mjs";
const templates = read(".stats-cache/templates.json");
function useActions(uuid) {
  const actions = new Set();
  for (const root of effectiveTemplates(templates[uuid] ?? [], uuid)) {
    const template = withInheritance(root, templates);
    for (const { tree } of [template, ...template.parents]) {
      for (const group of tree.children) {
        if (group.name !== "OnUsePeaceActions") continue;
        for (const action of group.children) {
          const name = actionTypes[action.fields.ActionType];
          if (name) actions.add(name);
        }
      }
    }
  }
  return actions;
}
// Keep instance-only overrides out of the shared Stats record and graph.
const placed = read(".stats-cache/placed-items.json");
function addPlacedContainers(compact, rows) {
  const names = new Set(compact.filter(r => r[5] && r[22][0][1] === "容器").map(r => r[1]));
  const ids = new Set(Object.keys(rows));
  for (const [uuid, [label, handle]] of Object.entries(placed)) {
    const n = clean(label);
    if (!n || names.has(n)) continue;
    const template = withInheritance(templates[uuid][0], templates);
    const chain = [template, ...template.parents];
    const field = key => chain.find(t => key in t.tree.fields)?.tree.fields[key];
    const id = field("Name");
    const statsId = field("Stats");
    if (!id || ids.has(id) || !rows[statsId] || field("CanBePickedUp") !== "true" ||
        !useActions(uuid).has("OpenClose")) continue;
    const icon = [field("Icon"), itemIcons[field("TemplateName")], rows[statsId].icon].find(k => icons[k]);
    const row = [id, n, clean(texts[handle]), "物品", icon, 1];
    row[11] = uuid;
    row[14] = ["物品", "容器"];
    // Stats is a code reference only, not a source or grant.
    row[21] = [statsId];
    row[22] = [["物品", "容器"]];
    row[23] = template;
    compact.push(row);
    names.add(n);
    ids.add(id);
  }
}
const chunks = new Map();
const ids = stats.ids.slice().sort();
for (let i = 0; i < ids.length; i++) {
  const slot = Math.floor(i / 120);
  if (!chunks.has(slot)) chunks.set(slot, {});
  for (const p of stats.versions(ids[i])) {
    const record = stats.record(p);
    chunks.get(slot)[p] = record.templates
      ? { ...record, templates: record.templates.map((t) => withInheritance(t, templates)) }
      : record;
  }
}
for (const [index, chunk] of chunks)
  writeFileSync(
    output + "/data/" + index + ".js",
    "window.bg3Records[" + index + "]=" + JSON.stringify(chunk) + ";",
  );
for (const honour of [false, true]) {
  const mode = honour ? "honour" : "standard";
  const idx = referenceIndex(stats, honour);
  const rows = {},
    links = {},
    seeds = new Set(),
    reviewed = new Set();
  const graph = getGraph(honour);
  const labels = new Map();
  for (const [node, { groups }] of graph.nodes)
    for (const [formula, items] of groups)
      for (const [key, name] of items) {
        if (!labels.has(key)) labels.set(key, { name, node, formulas: [] });
        labels.get(key).formulas.push(formula);
      }
  for (const r of riders)
    if (r.node === "status" && r.modes.includes(mode))
      labels.set(r.key, { name: r.label, node: "", formulas: ["status"] });
  for (const [key] of labels) {
    const steps = details.traces[mode][key];
    const names = cat.names[key] ?? [];
    const primary = details.primary[key].map(entryId);
    const list = steps.map((x) => entryId(x.path));
    const target =
      [...list, ...primary].find(
        (id) =>
          names.includes(clean(idx.get(id)?.DisplayName)) &&
          primary.includes(id),
      ) ??
      primary.find((id) => !technical.test(id)) ??
      list[0];
    links[key] = { id: target, keys: [...new Set([...primary, ...list])] };
    for (const id of links[key].keys)
      if (!unavailable.has(id)) reviewed.add(id);
  }
  for (const [i, id] of ids.entries()) {
    const e = idx.get(id);
    if (!e) continue;
    const paths = e.inheritanceChain();
    const t =
      tags[paths[0].split(" › ")[1].split("/").pop().split(/[_.]/)[0]] ||
      "其他";
    const name = clean(e.origin("DisplayName")?.text);
    const en = clean(texts[e.origin("DisplayName")?.handle]);
    const icon = [e.Icon, itemIcons[e.RootTemplate]].find((k) => icons[k]);
    const row = (rows[id] = {
      id,
      t,
      n: name || id,
      en,
      icon,
      b: Math.floor(i / 120),
    });
    const group = collectGroups(
      [descriptionData(e, idx)],
      new Set([id]),
      honour,
      stats,
      true,
    )[0];
    if (group) row.desc = [...group.bonus, ...group.descriptions];
    if (e.ContainerSpells) row.container = true;
    if (e.RootTemplate) row.uuid = e.RootTemplate;
    if (classes[id]) row.classes = Object.keys(classes[id]);
    row.path = category(e, row, feats);
    const grant = [
      ...new Set(
        (idx.outgoing.get(id) ?? [])
          .filter(
            (x) =>
              x.kind === "grant" &&
              !(
                x.field === "ContainerSpells" &&
                e.SpellContainerID &&
                x.source?.path?.endsWith(" › " + e.SpellContainerID)
              ),
          )
          .map((x) => x.to),
      ),
    ];
    if (grant.length) row.g = grant;
    const templateGrants = (idx.outgoing.get(id) ?? [])
      .filter((x) => x.kind === "grant" && x.field === "RootTemplate")
      .map((x) => x.to);
    if (templateGrants.length) row.templateGrants = templateGrants;
    if (
      classes[id] ||
      feats.has(id) ||
      origins[id] ||
      external[id] ||
      id === "Shout_DarkUrge_Slayer"
    )
      seeds.add(id);
    const valid =
      name &&
      !technical.test(id) &&
      !unavailable.has(id) &&
      !["角色", "其他"].includes(t);
    if (
      valid &&
      ((reviewed.has(id) && !unconfirmed.has(id) && !reviewOnly.has(id)) ||
        (types.has(t) &&
          row.uuid &&
          !/^(?:WPN|ARM)_(?:NPC|Monster)|_(?:Myrmidon|Wildshape|ConjureElemental|Dummy|Cutscene|Tutorial|NPC)(?:_|$)/i.test(
            id,
          )))
    )
      seeds.add(id);
  }
  const routes = applyVisibility(rows, idx, seeds, unavailable, technical);
  const graphIcons = {};
  const graphLinks = [];
  for (const [key, { keys, id }] of Object.entries(links)) {
    const meta = labels.get(key);
    const steps = details.traces[mode][key];
    const owned = steps
      .filter((s) => s.stage === "item")
      .map((s) => entryId(s.path));
    const named = keys.find(
      (k) => cat.names[key]?.includes(rows[k]?.n) && types.has(rows[k]?.t),
    );
    // A parent can supply tooltip text without ever granting the child's effect.
    // Keep description records that also lead to an actual grant within this trace.
    const linked = new Set(
      steps
        .filter((s) => ["damage", "provider", "item"].includes(s.stage))
        .map((s) => entryId(s.path)),
    );
    const inTrace = new Set(steps.map((s) => entryId(s.path)));
    for (const target of linked)
      for (const edge of idx.incoming.get(target) || [])
        if (
          edge.kind === "grant" &&
          inTrace.has(edge.from) &&
          rows[edge.from]?.g?.includes(target)
        )
          linked.add(edge.from);
    const primaryIds = new Set(details.primary[key].map(entryId));
    const targets = keys.filter(
      (k) =>
        rows[k] &&
        (k === id ||
          owned.includes(k) ||
          (!types.has(rows[k].t) &&
            (primaryIds.has(k) || linked.has(k)) &&
            steps.some((s) => entryId(s.path) === k && s.stage !== "link"))),
    );
    // A named item or tooltip in the trace does not prove that its damage
    // can run. Technical steps may still implement a visible player's skill.
    const proofs = targets.filter(k => routes.has(k)).map(k =>
      [k, damageProof(idx.get(k), steps, meta.formulas)]);
    if (!proofs.some(([, proof]) => proof.length)) continue;
    const candidates = [named, id, ...keys].filter(k => rows[k]?.v);
    if (!candidates.length) continue;
    const excluded = keys.filter(k => !routes.has(k));
    const hiddenNames = new Set(excluded.map(k => rows[k]?.n));
    const names = cat.names[key]?.filter(name =>
      !hiddenNames.has(name) || candidates.some(k => rows[k].n === name));
    graphLinks.push({ key, name: meta.name, proofs });
    graphIcons[key] = {
      id: rows[id]?.v ? id : candidates[0],
      excluded,
      names: names && names.length !== cat.names[key].length
        ? (names.length ? names : [rows[candidates[0]].n]) : undefined,
      visibleIds: [...new Set(candidates)],
      icon: candidates.map((k) => icons[rows[k].icon]).find(Boolean),
      variants: Object.fromEntries(
        candidates.filter((k) => rows[k].icon).map((k) => [k, icons[rows[k].icon]]),
      ),
    };
  }
  // Disambiguate only against damage entries available in this rule set.
  for (const { key, name, proofs } of graphLinks) {
    const base = name.replace(/·后续伤害$/u, "");
    const unique = base !== name && !graphLinks.some(other =>
      other.key !== key && (other.name.split("·")[0] === base ||
        (graphIcons[other.key].names ?? cat.names[other.key])?.includes(base)));
    const label = unique ? base : name;
    if (unique) graphIcons[key].label = label;
    for (const [id, proof] of proofs)
      (rows[id].graph ??= []).push([key, label, proof]);
  }
  for (const row of Object.values(rows)) {
    if (!row.g) continue;
    for (const id of row.g) if (rows[id]) (rows[id].from ??= []).push(row.id);
  }
  if (process.argv.includes("--audit")) {
    const evidence = Object.fromEntries(
      [...routes].map(([id, { previous, edge }]) => [
        id,
        {
          previous,
          kind: edge?.kind,
          field: edge?.field,
          source: edge?.source,
          visible: !!rows[id].v,
        },
      ]),
    );
    save(".stats-cache/reachability-" + mode + ".json", evidence);
    save(
      ".stats-cache/unresolved-" + mode + ".json",
      idx.unresolved.filter((x) => routes.has(x.from)),
    );
  }
  const independent = groupItemSkills(rows, routes, types, feats, external);
  const statusReport = [];
  groupVariants(rows, idx, statusReport);
  classifyGeneral(rows, routes, independent, classes);
  groupStatuses(rows, idx, routes, types);
  for (const id of Object.keys(external))
    if (rows[id]) delete rows[id].statusPaths;
  statusReferences(rows, routes, origins, idx, independent);
  groupRelated(rows, routes, independent, idx);
  attachEffects(rows, statusReport);
  save(".stats-cache/status-relations-" + mode + ".json", statusReport);
  const review = reviewGeneral(rows, routes, independent, mode);
  save(".stats-cache/general-" + mode + ".json", review);
  graphData[mode] = graphIcons;
  const compact = Object.values(rows).map(
    ({
      id,
      n,
      en,
      t,
      icon,
      v,
      b,
      g,
      from,
      graph,
      classes,
      uuid,
      desc,
      container,
      path,
      owners,
      variant,
      members,
      statusPaths,
    }) => [
      id,
      n,
      en,
      t,
      icon,
      v,
      b,
      g,
      from,
      graph,
      classes,
      uuid,
      desc,
      container,
      path,
      owners,
      variant,
      members,
      statusPaths,
      rows[id].classEvidence ||
        origins[id] ||
        (external[id] && [
          external[id][0] + " · " + external[id][1],
          ...external[id].slice(2),
        ]),
      rows[id].references,
      rows[id].templateGrants,
      definitionPaths(idx.get(id), t, t === "物品" ? useActions(uuid) : undefined),
    ],
  );
  addPlacedContainers(compact, rows);
  writeFileSync(
    output + "/" + mode + ".js",
    "window.bg3Catalog." + mode + "=" + JSON.stringify(compact) + ";",
  );
  console.log(
    mode,
    compact.filter((x) => x[5]).length,
    "visible",
    Object.keys(rows).length,
    "total",
    Object.values(rows).filter((r) => r.icon).length,
    "with icon",
  );
}
if (process.argv.includes("--audit")) {
  const audit = [
    "# 状态系列逐组复核", "",
    "由 npm run audit:visibility 按两套规则生成。每行是一组原始候选，同行用换行分开的组独立展示，组内保留变体。路径只列相邻效果之间的授予链，连续阶段可沿下一段继续追踪。", "",
  ];
  for (const mode of ["honour","standard"]) {
    const report = read(".stats-cache/status-relations-"+mode+".json");
    audit.push("## "+(mode==="honour"?"荣誉":"非荣誉"), "", "| 处理 | 分组后的 Stats ID | 触发或授予路径 |","| --- | --- | --- |");
    for(const {groups,paths} of report) {
      const reason = groups.length===1?"保留变体":paths.length?"衍生或阶段切换":"不同作用对象";
      audit.push("| "+reason+" | "+groups.map(ids=>ids.join("、")).join("<br>")+" | "+paths.map(p=>p.join(" → ")).join("<br>")+" |");
    }
    audit.push("");
  }
  writeFileSync("docs/status-relations.md",audit.join("\n"));
  const csv = [
    ["规则", "词条", "Stats ID", "处理结果", "列出的来源数", "来源或授予记录"],
  ];
  for (const mode of ["honour", "standard"]) {
    for (const { id, name, result, refs } of read(
      ".stats-cache/general-" + mode + ".json",
    ).report)
      csv.push([
        mode === "honour" ? "荣誉" : "非荣誉",
        name,
        id,
        result,
        refs.length,
        refs.join("、"),
      ]);
  }
  writeFileSync(
    "docs/general-review.csv",
    "\uFEFF" +
      csv
        .map((row) =>
          row
            .map((cell) => '"' + String(cell).replaceAll('"', '""') + '"')
            .join(","),
        )
        .join("\r\n") +
      "\r\n",
  );
}
save(".stats-cache/graph-icons.json", graphData);
writeFileSync(
  output + "/icons.js",
  "window.bg3Icons=" + JSON.stringify(icons) + ";",
);
