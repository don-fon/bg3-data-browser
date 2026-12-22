import { entryId } from "../src/stats-store.js";
import { descriptionEntries, isItem } from "../src/stat-references.js";

const stages = ["damage", "link", "description", "provider", "item"];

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
        (e) => e.kind === "check" || targets.has(e.to),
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

export function trace(index, primary, textIds) {
  const { get, damage } = index;
  const entries = primary.map(get).filter(Boolean);
  const texts = descriptionEntries(
    textIds.map(get).filter(Boolean),
    new Set(textIds),
  );
  const endpoints = new Set(texts.map((e) => e.id));
  const definitionIds = new Set(
    texts.map((e) =>
      entryId(e.origin("Description")?.definition ?? e.inheritanceChain()[0]),
    ),
  );
  const explicitDescriptions =
    textIds.length !== primary.length ||
    primary.some((id) => !textIds.includes(id));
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
    ownRoutes = [];
  let independent = false;
  for (const entry of texts) {
    if (isItem(entry)) continue;
    const result = index.owners(entry.id);
    if (result.independent) independent = true;
    for (const [id, path] of result.items) {
      owners.set(id, true);
      ownRoutes.push({ id, path });
    }
  }
  const selected = new Set(
    [...owners.keys()].filter(
      (id) => explicit.has(id) || (!independent && owners.size === 1),
    ),
  );
  const targets = new Set([...endpoints, ...selected]);
  for (const e of starts) {
    const path = routeTo(index, e.id, targets);
    const inheritedText =
      !endpoints.has(e.id) || definitionIds.has(e.id)
        ? null
        : routeTo(index, e.id, definitionIds);
    // Other damage calls in context records (e.g. the triggering reaction)
    // are not damage sources for this effect.
    const variant = e.inheritanceChain().some((p) => endpoints.has(entryId(p)));
    const independentHit = starts.some((t) => endpoints.has(t.id));
    if (
      !variant &&
      independentHit &&
      !explicit.has(e.id) &&
      (!path ||
        (explicitDescriptions &&
          !path.some(
            (edge) =>
              damage.get(e.id).includes(edge.field) && edge.from === e.id,
          )))
    )
      continue;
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
      const entryPath = e.inheritanceChain();
      const ancestor = entryPath.findIndex((p) => endpoints.has(entryId(p)));
      for (let j = 0; j < ancestor; j++) {
        const current = row(entryPath[j], "description");
        if (!current.fields.some((f) => f.field === "using"))
          current.fields.push({
            field: "using",
            target: entryId(entryPath[j + 1]),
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
  const providers = ownRoutes.filter((route) => selected.has(route.id));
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
  // If a condition points to a template status, keep its definition too.
  for (const step of [...steps.values()])
    for (const t of step.templates) {
      row(get(t.status).inheritanceChain()[0], "link");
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
