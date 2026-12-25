import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { stats } from "../../evidence-roll/local-stats.mjs";
import { unavailable } from "../../evidence-roll/unavailable.mjs";
import { entryId } from "../stats/store.js";
import { referenceIndex } from "../references/index.js";
import { getGraph } from "../damage/rules.js";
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
import { category } from "./categories.mjs";
import { applyVisibility } from "./visibility.mjs";
const { origins } = read("evidence-roll/status-origins.json");
// Review traces are not sufficient player grants for these legacy / NPC effects.
const unconfirmed = new Set([
  "DIPPED_POISON",
  "POISON_PURPLE_WORM_DIPPED",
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
const chunks = new Map();
const ids = stats.ids.slice().sort();
for (let i = 0; i < ids.length; i++) {
  const slot = Math.floor(i / 120);
  if (!chunks.has(slot)) chunks.set(slot, {});
  for (const p of stats.versions(ids[i])) chunks.get(slot)[p] = stats.record(p);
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
    for (const [, items] of groups)
      for (const [key, name] of items) labels.set(key, { name, node });
  for (const r of riders)
    if (r.node === "status" && r.modes.includes(mode))
      labels.set(r.key, { name: r.label, node: "" });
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
  const graphIcons = {};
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
    for (const k of targets) (rows[k].graph ??= []).push([key, meta.name]);
    const candidates = [named, id, ...keys].filter((k) => rows[k]);
    graphIcons[key] = {
      id,
      icon: candidates.map((k) => icons[rows[k].icon]).find(Boolean),
      variants: Object.fromEntries(
        keys.filter((k) => rows[k]?.icon).map((k) => [k, icons[rows[k].icon]]),
      ),
    };
  }
  for (const row of Object.values(rows)) {
    if (!row.g) continue;
    for (const id of row.g) if (rows[id]) (rows[id].from ??= []).push(row.id);
  }
  const routes = applyVisibility(rows, idx, seeds, unavailable, technical);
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
  attachEffects(rows, idx, statusReport);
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
      role,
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
      role,
      rows[id].classEvidence ||
        origins[id] ||
        (external[id] && [
          external[id][0] + " · " + external[id][1],
          ...external[id].slice(2),
        ]),
      rows[id].references,
      rows[id].templateGrants,
    ],
  );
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
