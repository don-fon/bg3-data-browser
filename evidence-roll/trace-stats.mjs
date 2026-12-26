import { entryId } from "../src/stats-store.js";
import { descriptionEntries, isItem } from "../src/stat-references.js";

import { unavailable } from "./unavailable.mjs";
const stages = ["damage", "link", "description", "provider", "item"];

function inheritanceRoute(index, start, targets) {
  if (targets.has(start)) return [];
  const seen = new Set([start]),
    queue = [[start, []]];
  for (const [id, route] of queue) {
    for (const edge of index.outgoing.get(id) ?? []) {
      if (edge.kind !== "inherit" || seen.has(edge.to)) continue;
      const next = [...route, edge];
      if (targets.has(edge.to)) return next;
      seen.add(edge.to);
      queue.push([edge.to, next]);
    }
  }
  return undefined;
}

function textEntryRank(entry, primaryIndex, damage) {
  const params =
    entry.origin("DescriptionParams") ||
    entry.origin("ExtraDescriptionParams") ||
    entry.origin("DisplayNameParams");
  const path = entry.inheritanceChain()[0] ?? "";
  const type = /\/Spell_/.test(path)
    ? 4
    : /\/Passive\.txt/.test(path)
      ? 3
      : /\/Status_/.test(path)
        ? 2
        : /\/Interrupt\.txt/.test(path)
          ? 1
          : 0;
  return [
    params ? 1 : 0,
    type,
    damage.has(entry.id) ? 1 : 0,
    -(primaryIndex.get(entry.id) ?? Number.MAX_SAFE_INTEGER),
  ];
}

// 从候选种子和双向引用图（含 using 继承边）自动选出需要展示文本的条目：
// 1. 先按条目名称聚合，同名条目选参数/类型/伤害能力更具体的一条作为代表；
// 2. 用跨词条种子频次去掉通用共享动作（如通用投掷）；
// 3. 若同组能力有多套文本，优先条目数更多、且实际携带伤害字段的组；
// 4. 同组内只保留与代表条目同角色（同参数/同类型/同伤害属性）的条目。
export function discoverTexts(index, seeds, { seedUse = new Map() } = {}) {
  const seedSet = new Set(seeds);
  const candidates = descriptionEntries(
    seeds.map(index.get).filter(Boolean),
    seedSet,
  );
  if (!candidates.length) return { ids: [], entries: [] };
  const primaryIndex = new Map(seeds.map((id, i) => [id, i]));
  const groups = new Map();
  for (const entry of candidates) {
    const key = entry.origin("DisplayName")?.text
      ? entry.DisplayName.trim()
      : entry.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  const ranked = [...groups.entries()].map(([name, list]) => {
    const sorted = list.slice().sort((a, b) => {
      const ra = textEntryRank(a, primaryIndex, index.damage);
      const rb = textEntryRank(b, primaryIndex, index.damage);
      for (let i = 0; i < ra.length; i++)
        if (ra[i] !== rb[i]) return rb[i] - ra[i];
      return a.id.localeCompare(b.id);
    });
    const uses = sorted.map((entry) => seedUse.get(entry.id) ?? 1);
    return {
      name,
      list: sorted,
      representative: sorted[0],
      use: Math.min(...uses),
      order: Math.min(
        ...sorted.map(
          (entry) => primaryIndex.get(entry.id) ?? Number.MAX_SAFE_INTEGER,
        ),
      ),
    };
  });
  let selected = ranked;
  const bestUse = Math.min(...selected.map((group) => group.use));
  const preferred = selected.filter((group) => group.use === bestUse);
  // 共享条目只有在属于同一 using 继承家族时才是本能力的变体；否则视为通用动作。
  const related = new Set(
    preferred.flatMap((group) => group.list.map((entry) => entry.id)),
  );
  const queue = [...related];
  for (const id of queue) {
    for (const edge of [
      ...(index.outgoing.get(id) ?? []),
      ...(index.incoming.get(id) ?? []),
    ]) {
      if (edge.kind !== "inherit") continue;
      const next = edge.from === id ? edge.to : edge.from;
      if (related.has(next)) continue;
      related.add(next);
      queue.push(next);
    }
  }
  selected = selected.filter(
    (group) =>
      group.use === bestUse ||
      group.list.some((entry) => related.has(entry.id)),
  );
  const bestSize = Math.max(...selected.map((group) => group.list.length));
  selected = selected.filter((group) => group.list.length === bestSize);
  // 去掉由伤害状态通过 Passives 附带、且名称不同的辅助被动（例如元素调谐的附带被动）。
  const helperIds = new Set();
  for (const group of selected)
    for (const entry of group.list)
      if (index.damage.has(entry.id))
        for (const edge of index.outgoing.get(entry.id) ?? [])
          if (edge.kind === "grant" && edge.field === "Passives")
            helperIds.add(edge.to);
  if (helperIds.size)
    selected = selected.filter(
      (group) =>
        !group.list.every(
          (entry) => !index.damage.has(entry.id) && helperIds.has(entry.id),
        ),
    );
  selected.sort((a, b) => a.order - b.order);
  const entries = [];
  for (const group of selected) {
    const rep = group.representative;
    const repRank = textEntryRank(rep, primaryIndex, index.damage).slice(0, 3);
    for (const entry of group.list) {
      const rank = textEntryRank(entry, primaryIndex, index.damage).slice(0, 3);
      if (rank.every((value, i) => value === repRank[i])) entries.push(entry);
    }
  }
  return {
    ids: [...new Set(entries.map((entry) => entry.id))],
    entries,
    sourceEntries: selected.flatMap((group) => group.list),
  };
}

// Edges are read backwards for granted effects, forwards for a test in
// the damage expression. Never traverse generic incoming condition tests.
function routeTo(index, start, targets) {
  const seen = new Set([start]),
    queue = [[start, []]];
  for (const [id, path] of queue) {
    if (targets.has(id)) return path;
    if (isItem(index.get(id))) continue;
    const edges = [
      ...(index.incoming.get(id) ?? []).filter((e) => e.kind === "grant"),
      ...(index.outgoing.get(id) ?? []).filter(
        (e) =>
          e.kind === "check" ||
          e.kind === "inherit" ||
          targets.has(e.to),
      ),
    ];
    for (const edge of edges) {
      const next = edge.from === id ? edge.to : edge.from;
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push([next, [...path, edge]]);
    }
  }
}

export function trace(index, primary, options = {}) {
  const { get, damage } = index;
  const entries = primary.map(get).filter(Boolean);
  const discovered = discoverTexts(index, primary, options);
  const textIds = discovered.ids;
  const texts = discovered.entries;
  const sourceEntries = discovered.sourceEntries ?? texts;
  const endpoints = new Set(texts.map((e) => e.id));
  const definitionIds = new Set(
    texts.map((e) =>
      entryId(e.origin("Description")?.definition ?? e.inheritanceChain()[0]),
    ),
  );
  const explicit = new Set(entries.filter(isItem).map((e) => e.id));
  const starts = entries.filter((e) => damage.has(e.id));
  const steps = new Map();
  function row(path, stage) {
    if (!steps.has(path))
      steps.set(path, { path, stage, fields: [], templates: [] });
    const current = steps.get(path);
    if (stages.indexOf(stage) < stages.indexOf(current.stage))
      current.stage = stage;
    return current;
  }
  function add(entry, field, stage, target) {
    const origin = entry.origin(field);
    if (!origin) return;
    const path = origin.definition ?? origin.path;
    // Keep the raw inherited value in Stats without listing a retired parent as a tooltip source.
    if (field === "DescriptionParams" && unavailable.has(entryId(path))) return;
    const chain = entry.inheritanceChain();
    const result = row(path, stage);
    if (!result.fields.some((f) => f.field === field && f.target === target))
      result.fields.push({
        field,
        line: origin.line,
        target,
        handle: origin.handle,
      });
    // Keep intermediate using definitions, including same-ID Honour layers.
    for (let i = 0; i < chain.indexOf(path); i++) {
      const current = row(chain[i], stage === "damage" ? "link" : stage);
      if (!current.fields.some((f) => f.field === "using"))
        current.fields.push({ field: "using", target: entryId(chain[i + 1]) });
    }
    return result;
  }
  function edgeStep(edge, stage) {
    const e = get(edge.from);
    const role = isItem(e)
      ? "item"
      : endpoints.has(e.id)
        ? "description"
        : stage;
    const step = add(e, edge.field, role, edge.to);
    if (
      edge.template &&
      step &&
      !step.templates.some((t) => t.offset === edge.template.offset)
    )
      step.templates.push(edge.template);
  }
  const owners = new Map(),
    ownRoutes = [],
    sourcePaths = [];
  for (const entry of sourceEntries) {
    if (isItem(entry)) continue;
    const result = index.sourceRoutes(entry.id);
    for (const [id, path] of result.items) {
      if (path.some(edge => unavailable.has(edge.from))) continue;
      if (owners.has(id)) continue;
      owners.set(id, true);
      ownRoutes.push({ id, path });
    }
    for (const [id, path] of result.sources) {
      if (path.some(edge => unavailable.has(edge.from))) continue;
      if (owners.has(id) || sourcePaths.some((route) => route.id === id))
        continue;
      sourcePaths.push({ id, path });
    }
  }
  const selected = new Set([...explicit, ...owners.keys()]);
  const targets = new Set([...endpoints, ...selected]);
  for (const e of starts) {
    const path = routeTo(index, e.id, targets);
    const inheritedText =
      !endpoints.has(e.id) || definitionIds.has(e.id)
        ? null
        : routeTo(index, e.id, definitionIds);
    // 通过引用图的 using 继承边判断伤害起点是否为某个文本端点的变体。
    const variantRoute = inheritanceRoute(index, e.id, endpoints);
    const variant = variantRoute !== undefined;
    const independentHit = starts.some((t) => endpoints.has(t.id));
    if (!variant && independentHit && !explicit.has(e.id) && !path) continue;
    const fields = damage.get(e.id);
    for (const f of fields) {
      if (
        f === "SpellProperties" &&
        fields.includes("SpellSuccess") &&
        entryId(e.origin(f).path) !== e.id
      )
        continue;
      add(e, f, "damage");
    }
    if (
      inheritedText?.some(
        (edge) => primary.includes(edge.from) && !endpoints.has(edge.from),
      )
    )
      for (const edge of inheritedText) edgeStep(edge, "link");
    if (variant && !endpoints.has(e.id)) {
      for (const edge of variantRoute) {
        const targetPath =
          edge.source?.path ?? get(edge.from)?.inheritanceChain()[0];
        if (!targetPath) continue;
        const current = row(targetPath, "description");
        if (!current.fields.some((f) => f.field === "using"))
          current.fields.push({
            field: "using",
            target: edge.to,
          });
      }
      if (textIds.includes(e.id) && e.DescriptionParams)
        add(e, "DescriptionParams", "description");
    }
    // One container can grant several checked status variants. Keep every
    // branch that reaches this container, not just the shortest one.
    const containers = texts.filter((t) => t.ContainerSpells && t.id !== e.id);
    if (containers.length) {
      const containerIds = new Set(containers.map((t) => t.id));
      for (const edge of index.outgoing.get(e.id) ?? []) {
        if (edge.kind !== "check" || !fields.includes(edge.field)) continue;
        const branch = routeTo(index, edge.to, containerIds);
        if (!branch || !branch.every((link) => link.kind === "grant")) continue;
        edgeStep(edge, "damage");
        row(get(edge.to).inheritanceChain()[0], "link");
        for (const link of branch) edgeStep(link, "link");
      }
    }
    for (const edge of path ?? []) {
      edgeStep(edge, "link");
      if (edge.kind === "check" && !endpoints.has(edge.to))
        row(get(edge.to).inheritanceChain()[0], "link");
    }
    if (!path || path.length === 0) {
      for (const edge of index.outgoing.get(e.id) ?? []) {
        if (
          edge.kind === "check" &&
          primary.includes(edge.to) &&
          !damage.has(edge.to) &&
          !targets.has(edge.to)
        ) {
          edgeStep(edge, "link");
          row(get(edge.to).inheritanceChain()[0], "link");
        }
      }
    }
  }
  for (const e of texts) {
    const stage = isItem(e) ? "damage" : "description";
    for (const f of ["DisplayName", "Description", "ExtraDescription"]) {
      if (isItem(e) && f !== "DisplayName") continue;
      if (!e.origin(f)?.text) continue;
      add(e, f, stage);
      if (e.raw(f + "Params")) add(e, f + "Params", stage);
    }
    if (e.TooltipDamageList) add(e, "TooltipDamageList", stage);
    if (!e.DescriptionParams && /\[\d+\]回合/.test(e.Description ?? "")) {
      for (const edge of index.outgoing.get(e.id) ?? []) {
        if (edge.field === "Passives" && get(edge.to).StatsFunctors) {
          edgeStep(edge, stage);
          add(get(edge.to), "StatsFunctors", "link");
        }
      }
    }
  }
  const providers = [
    ...ownRoutes.filter((route) => selected.has(route.id)),
    ...sourcePaths,
  ];
  const depths = new Map();
  for (const { path } of providers)
    for (const [i, edge] of path.entries()) {
      depths.set(edge.from, Math.max(depths.get(edge.from) ?? 0, i));
      edgeStep(edge, "provider");
    }
  // Capture direct references between co-selected effects even when the
  // damage definition already has its own description (zero-length route).
  const displayed = new Set([...steps.keys()].map(entryId));
  for (const id of displayed) {
    for (const edge of index.outgoing.get(id) ?? []) {
      if (
        !displayed.has(edge.to) ||
        (!endpoints.has(id) && !endpoints.has(edge.to))
      )
        continue;
      const owner = get(id).origin(edge.field)?.path;
      if (!steps.has(owner)) continue;
      edgeStep(edge, steps.get(owner).stage);
    }
  }
  // If a template points to a status or skill, keep its definition too.
  for (const step of [...steps.values()])
    for (const t of step.templates) {
      const target = t.status ?? t.skill;
      if (target && get(target))
        row(get(target).inheritanceChain()[0], "link");
    }
  // Keep explicitly seeded item definitions even when the item does not grant
  // the damage status directly (for example legacy poison dipping statuses).
  for (const id of explicit) {
    if ([...steps.keys()].some((path) => entryId(path) === id)) continue;
    const entry = get(id);
    if (!entry) continue;
    if (entry.origin("DisplayName")) add(entry, "DisplayName", "item");
    else row(entry.inheritanceChain()[0], "item");
  }
  for (const step of steps.values()) {
    if (step.stage === "link" && step.fields.some((f) => f.handle))
      step.stage = "description";
  }

  // Keep base and upcast descriptions in the same order as the damage entries.
  return [...steps.values()].sort((a, b) => {
    if (a.stage !== b.stage)
      return stages.indexOf(a.stage) - stages.indexOf(b.stage);
    if (a.stage === "description")
      return (
        primary.indexOf(entryId(a.path)) - primary.indexOf(entryId(b.path))
      );
    if (a.stage === "provider")
      return (
        (depths.get(entryId(a.path)) ?? 0) - (depths.get(entryId(b.path)) ?? 0)
      );
    return 0;
  });
}
