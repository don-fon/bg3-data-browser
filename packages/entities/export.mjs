import { packItems, unpackCatalog } from "./item-columns.mjs";
import { deepStrictEqual } from "node:assert";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { grantPreviews } from "./grant-previews.mjs";
import { stats } from "../stats/local-stats.mjs";
import { unavailable } from "./unavailable.mjs";
import { entryId, effectiveTemplates } from "../stats/store.js";
import { referenceIndex } from "../references/index.js";
import { displayNode, nodeNames } from "../damage/node-names.js";
import { getGraph, getCatalog } from "../damage/rules.js";
import { isDamageClause } from "../references/index.js";
import { triggerChannels } from "../damage/trigger-channels.js";
import { linkable, targetFor } from "../damage/graph-target.js";
import { scopedParts } from "../damage/functor.js";
import { damageLabel } from "../damage/label.js";
import { classifyLink,damageContext,damageProof,selectEffect } from "../damage/match.js";
import details from "../../data/graph/entry-details.json" with { type: "json" };
import { collectGroups } from "../graph/localized-groups.js";
import riders from "../../data/graph/batch-riders.json" with { type: "json" };
import cat from "../../data/graph/source-categories.json" with { type: "json" };
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
export const { icons, itemIcons, texts } = read("data/assets.json");
import { attachEffects } from "./status-relations.mjs";
import { groupVariants, descriptionData } from "./variants.mjs";
import { groupRelated } from "./related-sources.mjs";
import { reviewOnly, external, classifyGeneral } from "./general.mjs";
import { reviewGeneral } from "./general-review.mjs";
import { statusReferences } from "./status-references.mjs";
import { groupStatuses } from "./status-sources.mjs";
import { groupItemSkills } from "./item-skills.mjs";
import { summonPages } from "./summons.mjs";
import { surfacePages } from "./surface-pages.mjs";
import { exportItems, templateFacts, translateTemplate, codeFallbacks } from "./item-templates.mjs";
import { definitionPaths } from "./definition-paths.mjs";
import { category } from "./categories.mjs";
import { applyVisibility } from "./visibility.mjs";
const damageMaps = read("data/level-maps.json");
const { origins } = read("data/rules/status-origins.json");
// Review traces are not sufficient player grants for these legacy / NPC effects.
const unconfirmed = new Set([

  // References in CommonConditions and using chains are not acquisition routes.
  "Target_BoomingBlade",
  "Target_BoomingBladeEx",
  "DIPPED_POISON",
  "POISON_PURPLE_WORM_DIPPED",
  "POISON_WYVERN",
  "POISON_WYVERN_DIPPED",
  "POISON_SERPENT_VENOM_DIPPED",
  "MAG_CQC_ARCANE_CHARGE",
]);
const feats = new Set(read("data/feat-passives.json"));
const classes = read("data/class-grants.json");
mkdirSync(".stats-cache", { recursive: true });
const output = "dist/bg3-assets";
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
const graphChannels = {};
import { withInheritance } from "./template-inheritance.mjs";
const templates = read("data/templates.json");
function objectPaths(entry, uuid, rows) {
  const use = new Set();
  const tags = new Set();
  const templateNames = new Set();
  let explosive = false;
  for (const root of effectiveTemplates(templates[uuid] ?? [], uuid)) {
    const facts = templateFacts(withInheritance(root, templates, templateNames), rows);
    for (const action of facts.use) use.add(action);
    for (const tag of facts.tags) tags.add(tag);
    explosive ||= facts.explosive;
  }
  return definitionPaths(entry, "物品", use, false, explosive, tags, templateNames);
}
export const chunks = new Map();
export const itemHandles = new Map();
const ids = stats.ids.slice().sort();
for (let i = 0; i < ids.length; i++) {
  const slot = Math.floor(i / 120);
  if (!chunks.has(slot)) chunks.set(slot, {});
  for (const p of stats.versions(ids[i])) {
    const record = stats.record(p);
    chunks.get(slot)[p] = {
      ...record,
      fallbacks: codeFallbacks(record, p),
      templates: record.templates?.map(t => translateTemplate(withInheritance(t, templates))),
    };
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
  const graph = getCatalog(honour);
  const labels = new Map();
  for (const {groups} of graph.nodes.values())
    for (const [,items] of groups)
      for (const [key,name,channels] of items) {
        if (!labels.has(key)) labels.set(key,{name,channels:new Set()});
        for (const channel of channels) labels.get(key).channels.add(channel);
      }
  for (const r of riders)
    if (r.node === "status" && r.modes.includes(mode))
      labels.set(r.key,{name:r.label,channels:new Set(r.contexts)});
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
    // Inherited tooltip fields alone do not grant the parent to players.
    const parents = new Set(primary.flatMap(id => idx.get(id)?.inheritanceChain().slice(1).map(entryId) ?? []));
    const evidence = steps.filter(step => step.stage !== "description" || !parents.has(entryId(step.path)));
    for (const id of [...primary, ...evidence.map(step => entryId(step.path))])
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
      damageMaps,
      true, // Retain dynamic spans for the explorer.
    )[0];
    if (group) {
      row.desc = [...group.bonus, ...group.descriptions];
      if (group.params) row.descParams = [...group.bonus.map(() => null), ...group.params];
      if (group.growth) row.descGrowth = [...group.bonus.map(() => null), ...group.growth];
    }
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
      reviewed.has(id) && !unconfirmed.has(id) && !reviewOnly.has(id)
    )
      seeds.add(id);
  }
  const items = exportItems({output, mode, templates, idx, rows, icons, itemHandles});
  const summons = summonPages(idx, rows, items);
  const terrain = surfacePages(idx, rows, items);
  const routes = applyVisibility(rows, idx, seeds, unavailable, types, items, summons, terrain);
  const eventSources = new Map();
  const damageOrigins = damageContext(stats, honour, eventSources);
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
    const candidatesById = targets
      .filter((k) => routes.has(k))
      .map((k) => {
        const entry = idx.get(k);
        const parts = damageProof(entry, steps).flatMap((ref) => {
          const [field, index] = ref.split("#");
          const part = entry.raw(field).split(";")[index];
          const result = classifyLink(field, part, entry, damageOrigins);
          return result?.node ? [{ id: k, ref, part, result }] : [];
        });
        return [k, parts];
      });
    const selection = selectEffect(
      candidatesById.flatMap(([, parts]) => parts),
      meta.channels,
    );
    const placements = [
      ...new Map(
        selection.map(({ result }) => [result.formula, result]),
      ).values(),
    ];
    const selected = new Set(selection);
    const proofs = candidatesById.map(([k, parts]) => [
      k,
      parts.filter((p) => selected.has(p)).map((p) => p.ref),
    ]);
    if (!proofs.some(([, proof]) => proof.length)) continue;
    const candidates = [named, id, ...keys].filter(k => rows[k]?.v);
    if (!candidates.length) continue;
    const excluded = keys.filter(k => !routes.has(k));
    const hiddenNames = new Set(excluded.map(k => rows[k]?.n));
    const names = cat.names[key]?.filter(name =>
      !hiddenNames.has(name) || candidates.some(k => rows[k].n === name));
    graphLinks.push({ key, name: meta.name, proofs, inTrace });
    // A weapon channel does not imply an attack roll. Keep mixed or nested
    // attack paths under manual control (e.g. Hail of Thorns).
    const saveOnly = selection.every(({ id }) => {
      const entry = idx.get(id);
      return entry.SpellType && /\bSavingThrow\s*\(/.test(entry.SpellRoll) &&
        !entry.SpellRoll.includes("Attack") &&
        !["SpellProperties", "SpellSuccess", "SpellFail"].some(field =>
          /\bAttack\s*\(/.test(entry.raw(field)));
    });
    // Link a named equipment example to its unique playable template.
    // A shared passive or a matching display name alone is insufficient.
    const exampleName = meta?.name?.split("·")[0].trim();
    const exampleItems = items.filter(item => item.v && item.n === exampleName &&
      candidates.includes(item.statsId));
    const example = exampleItems.length === 1 ? exampleItems[0] : undefined;
    const namedEntries = candidates.filter(k => rows[k]?.n === exampleName);
    const representative = rows[id]?.v ? id : candidates[0];
    const exampleId = example?.id ?? (namedEntries.length === 1 ? namedEntries[0] : undefined);
    const primary = exampleId ? example && icons[example.icon] : icons[rows[representative].icon];
    graphIcons[key] = {
      exampleId,
      saveOnly: saveOnly || undefined,
      placements,
      id: representative,
      excluded,
      names: names && names.length !== cat.names[key].length
        ? (names.length ? names : [rows[candidates[0]].n]) : undefined,
      visibleIds: [...new Set(candidates)],
      icon: primary ?? candidates.map((k) => icons[rows[k].icon]).find(Boolean),
    };
  }
  // An optional passive can inject its own damage into a broader action.
  // When it has its own graph link, only that link owns the gated clause.
  const clause = (id, ref) => {
    const [field, i] = ref.split("#");
    return idx.get(id).origin(field).value.split(";")[i];
  };
  const gated = new Map();
  // Critical variants can inherit the exact same passive-gated damage field.
  const gateKey = (id, ref) => {
    const source = idx.get(id).origin(ref.split("#")[0]);
    return [source.definition ?? source.path, source.line, ref].join("#");
  };
  for (const { proofs, inTrace } of graphLinks) {
    for (const [id, proof] of proofs) for (const ref of proof) {
      const part = clause(id, ref);
      const passive = part.match(/\bHasPassive\('([^']+)'/)?.[1];
      if (passive && inTrace.has(passive)) gated.set(gateKey(id, ref), passive);
    }
  }
  const destinations = new Map();
  const visibleGraph = getGraph(honour, key => graphIcons[key]?.placements);
  for (const [node, { groups }] of visibleGraph.nodes)
    for (const [formula, items] of groups)
      for (const [key] of items) destinations.set(key+"#"+formula, nodeNames[node]);
  // Disambiguate only against damage entries available in this rule set.
  for (const { key, name, proofs, inTrace } of graphLinks) {
    const base = name.replace(/·后续伤害$/u, "");
    const unique = base !== name && !graphLinks.some(other =>
      other.key !== key && (other.name.split("·")[0] === base ||
        (graphIcons[other.key].names ?? cat.names[other.key])?.includes(base)));
    const label = unique ? base : name;
    if (unique) graphIcons[key].label = label;
    for (const [id, refs] of proofs) {
      const proof = refs.filter(ref => {
        const passive = gated.get(gateKey(id, ref));
        return !passive || inTrace.has(passive);
      });
      const byNode = new Map();
      for (const ref of proof) {
        const part = clause(id, ref);
        const { formula } = classifyLink(
          ref.split("#")[0],
          part,
          idx.get(id),
          damageOrigins,
        );
        const destination =
          formula === "status"
            ? nodeNames.full
            : destinations.get(key + "#" + formula);
        if (!destination)
          throw Error("Unplaced proof " + key + " " + formula + " " + id);
        if (!byNode.has(destination)) byNode.set(destination, []);
        byNode.get(destination).push(ref);
      }
      // Keep navigation-only rows used by the item and source index.
      if (!proof.length)
        byNode.set(
          destinations.get(key + "#" + graphIcons[key].placements[0].formula) ??
            nodeNames.full,
          [],
        );
      for (const [destination, parts] of byNode) {
        (rows[id].graph ??= []).push([key, label, parts, destination, []]);
      }
    }
  }
  const channels = graphChannels[mode] = {};
  // Preserve curated links. Each remaining effective clause links directly
  // to its classified node, without adding an item or guessing a channel.
  for (const row of Object.values(rows)) {
    const entry = idx.get(row.id);
    const covered = new Set((row.graph ?? []).flatMap(link => link[2]));
    const groups = new Map();
    for (const field of entry.fieldNames()) {
      const value = entry.raw(field);
      if (!value || !isDamageClause(field, value)) continue;
      scopedParts(value).forEach((part, i) => {
        const ref = field + "#" + i;
        if (covered.has(ref)) return;
        const result = classifyLink(field, part, entry, damageOrigins);
        if (!result?.formula) return;
        const node = displayNode(result.node);
        if (!visibleGraph.nodes.has(node))
          throw Error("Missing graph destination " + node + " " + row.id);
        if (!groups.has(node)) groups.set(node, ["node:" + node + ":" + row.id, row.n, [], nodeNames[node], []]);
        const link = groups.get(node);
        link[2].push(ref);
      });
    }
    if (groups.size) row.nodeLinks = [...groups.values()];
    for (const link of [...(row.graph ?? []), ...(row.nodeLinks ?? [])]) {
      const [key, , refs] = link;
      link[5] = refs.map(ref => {
        const [field, i] = ref.split("#");
        const part = scopedParts(entry.raw(field))[i];
        const result = classifyLink(field, part, entry, damageOrigins);
        const target = targetFor(visibleGraph, entry, key, ref, result, part);
        const growth = [];
        link[4].push(damageLabel(part, damageMaps, growth));
        if (growth.length) target.growth = growth;
        if (!target.channel && linkable(ref))
          target.channel = triggerChannels(entry, target, part, visibleGraph.nodes.get(target.node).contexts, idx.get, eventSources);
        if (nodeNames[target.node] !== link[3]) throw Error("Inconsistent damage target " + key);
        return target;
      });
      // Preserve channel selection for legacy links without a proof position.
      if (key.startsWith("node:restricted:") && link[5].every(t => t.channel === "throw"))
        channels[key] = "throw";
    }
  }
  // Upcasts retain reviewed placement only for the same slot and roll.
  for (const row of Object.values(rows)) {
    if (!row.nodeLinks) continue;
    const entry = idx.get(row.id);
    const root = rows[entry.RootSpellID];
    if (!root?.graph?.length) continue;
    const base = idx.get(root.id);
    if (entry.SpellType !== base.SpellType || entry.SpellRoll !== base.SpellRoll ||
        entry.SpellFlags !== base.SpellFlags) continue;
    for (const link of row.nodeLinks) for (const target of link[5]) {
      const matches = root.graph.flatMap(l => l[5]).filter(t =>
        t.ref === target.ref && t.node === target.node && t.formula === target.formula && t.channel);
      if (matches.length !== 1) continue;
      const before = clause(root.id, target.ref).split("DealDamage(")[0];
      const after = clause(row.id, target.ref).split("DealDamage(")[0];
      if (before === after) target.channel = matches[0].channel;
    }
  }
  const unresolvedTargets = [];
  for (const row of Object.values(rows)) {
    for (const link of [...(row.graph ?? []), ...(row.nodeLinks ?? [])]) {
      for (const target of link[5]) {
        if (!linkable(target.ref)) continue;
        const scopes = visibleGraph.nodes.get(target.node).contexts;
        if (!target.channel || !target.channel.split(" ").some(c => scopes.has(c)))
          unresolvedTargets.push(target);
      }
    }
  }
  save(".stats-cache/graph-targets-pending-" + mode + ".json", unresolvedTargets);
  for (const row of Object.values(rows)) {
    if (!row.g) continue;
    for (const id of row.g) if (rows[id]) (rows[id].from ??= []).push(row.id);
  }
  {
    const evidence = Object.fromEntries(
      [...routes].map(([id, { previous, edge }]) => [
        id,
        {
          previous,
          kind: edge?.kind ?? (classes[id] ? "class" : feats.has(id) ? "feat" :
            origins[id] || external[id] ? "external" : reviewed.has(id) ? "review" : "entry"),
          field: edge?.field,
          source: edge?.source,
          visible: true,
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
  groupVariants(rows, idx, statusReport, classes);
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
      t === "物品" ? objectPaths(idx.get(id), uuid, rows) : definitionPaths(idx.get(id), t),
      [...new Set((idx.outgoing.get(id) ?? [])
        .filter(edge => ["check", "mention", "call"].includes(edge.kind) && rows[edge.to])
        .map(edge => edge.to))],
      [...(idx.statements.get(id)?.values() ?? [])],
      rows[id].nodeLinks,
      t === "状态" ? idx.get(id)?.raw("TickType") : undefined,
      ...(rows[id].descParams ? [rows[id].descGrowth, rows[id].descParams] :
        rows[id].descGrowth ? [rows[id].descGrowth] : []),
    ],
  );

  const templateOrigins = {};
  for (const { id, t, uuid } of Object.values(rows)) {
    if (!uuid || !["武器", "防具"].includes(t)) continue;
    const source = idx.get(id).origin("RootTemplate");
    if (!source?.path) continue;
    const owner = entryId(source.path);
    if (owner !== id) templateOrigins[id] = owner;
  }
  const previews = grantPreviews(idx, rows, items, summons, terrain);
  const excluded = [...unavailable].filter(id => rows[id]);
  const itemColumns = packItems(items);
  deepStrictEqual(unpackCatalog(JSON.parse(JSON.stringify({itemColumns}))).items, JSON.parse(JSON.stringify(items)));
  writeFileSync(output+"/"+mode+"-items.js","window.bg3Catalog."+mode+"Items="+JSON.stringify({itemColumns,previews,templateOrigins,unlocked:[],excluded,summons,...terrain})+";");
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
  writeFileSync("docs/audits/status-relations.md",audit.join("\n"));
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
    "docs/audits/general-review.csv",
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
// Graph examples have one display icon even when several variants share a link.
const examples = Object.values(graphData).flatMap(Object.values).filter(row => row.icon);
export const graphSprites = [...new Set(examples.map(row => row.icon))];
const columns = Math.ceil(Math.sqrt(graphSprites.length));
const offsets = new Map(graphSprites.map((sprite, i) => [sprite,
  ["graph", i % columns * 64, Math.floor(i / columns) * 64, columns * 64, columns * 64]]));
for (const row of examples) row.icon = offsets.get(row.icon);
save(".stats-cache/graph-icons.json", graphData);
save(".stats-cache/graph-channels.json", graphChannels);
