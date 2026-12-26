// An explicit reference establishes the connection. Labels only guard
// against unrelated abilities granted by the same class or passive.
export function linkActions(
  candidates,
  rows,
  idx,
  classes,
  join,
  title,
  sources,
) {
  const actions = candidates.filter((r) => r.t === "技能" || r.t === "反应");
  const granted = new Map();
  function add(key, row) {
    if (!granted.has(key)) granted.set(key, new Set());
    granted.get(key).add(row);
  }
  function containerJoin(r, id) {
    const base = rows[id];
    const linked = idx.get(r.id)?.SpellContainerID;
    if (!base || (linked && linked !== id)) return;
    const choice = r.n.startsWith(base.n + "：")
      ? r.n.slice(base.n.length + 1)
      : linked === id && r.n.split("：")[1];
    if (choice) sources.set(r.id, choice);
    if (choice || title(r.n) === title(base.n)) join(r, id);
  }
  for (const r of actions) {
    const e = idx.get(r.id);
    if (e.RootSpellID) join(r, e.RootSpellID);
    if (e.SpellContainerID) containerJoin(r, e.SpellContainerID);
    for (const id of (e.ContainerSpells || "").split(";"))
      if (rows[id.trim()]) containerJoin(rows[id.trim()], r.id);
    if (e.InterruptPrototype) join(r, e.InterruptPrototype);
    if (r.t === "反应") {
      for (const edge of idx.outgoing.get(r.id) || []) {
        const target = rows[edge.to];
        if (
          !["Properties", "Success", "Failure"].includes(edge.field) ||
          edge.kind !== "grant" ||
          target?.t !== "技能" ||
          title(target.n) !== title(r.n)
        )
          continue;
        const calls = e
          .raw(edge.field)
          .matchAll(/\b(?:UseSpell|CreateExplosion)\([^,()]+,\s*([^,()]+)/g);
        if ([...calls].some((m) => m[1].trim() === target.id))
          join(r, target.id);
      }
    }
    for (const [, progression, , list] of Object.values(classes[r.id] || {})) {
      add(progression, r);
      if (list) add(list, r);
    }
    for (const id of r.from || []) {
      if (rows[id]?.t !== "被动") continue;
      const boosts = idx.get(id).raw("Boosts") || "";
      if (
        ![...boosts.matchAll(/\bUnlock(?:Spell|Interrupt)\(\s*([^,)]+)/g)].some(
          (m) => m[1].trim() === r.id,
        )
      )
        continue;
      add(id, r);
      for (const [, progression] of Object.values(classes[id] || {}))
        add(progression, r);
    }
  }
  for (const recipients of granted.values()) {
    const peers = [...recipients];
    for (const [i, a] of peers.entries())
      for (const b of peers.slice(i + 1)) {
        if (title(a.n) !== title(b.n)) continue;
        const x = idx.get(a.id),
          y = idx.get(b.id);
        const pair = [a, b];
        const directions =
          pair.every((r) => r.t === "技能") &&
          pair.some((r) => /[（(]近战[）)]/.test(r.n)) &&
          pair.some((r) => /[（(]远程[）)]/.test(r.n));
        const unlock = !!x.InterruptPrototype !== !!y.InterruptPrototype;
        const sameIcon = x.Icon && x.Icon !== "unknown" && x.Icon === y.Icon;
        const resource = (e) =>
          (e.Cost || e.UseCosts || "")
            .split(";")
            .map((s) => s.split(":")[0])
            .filter(
              (k) =>
                k &&
                !/^(?:BonusActionPoint|ActionPoint|ReactionActionPoint|SpellSlotsGroup)$/.test(
                  k,
                ),
            );
        const sharedCost = resource(x).some((k) => resource(y).includes(k));
        if (
          directions ||
          ((a.t !== b.t || unlock || a.t === "反应") &&
            (sameIcon || sharedCost))
        )
          join(a, b.id);
      }
  }
}

// Follow grants back to the nearest action through intermediate effects.
// Record every direct source as well so distinct stages can be audited.
export function linkEffects(candidates, rows, idx, root, join, sources) {
  const buckets = new Map(),
    stages = [];
  for (const r of candidates) {
    if (r.t !== "状态") continue;
    const seen = new Set([r.id]);
    const queue = [r.id];
    for (const id of queue) {
      for (const source of rows[id].from || []) {
        if (seen.has(source)) continue;
        seen.add(source);
        const owner = rows[source];
        if (!owner) continue;
        const action = owner.t === "技能" || owner.t === "反应";
        if (!action && ["状态", "被动"].includes(owner.t)) queue.push(source);
        if (owner.t === "状态" && r.t === "状态" && owner.n === r.n)
          stages.push([r, source]);
        if (!action && id !== r.id) continue;
        if (action && !owner.v) continue;
        const key = action ? root(source) : source;
        if (!key) continue;
        if (id === r.id && owner.t === "技能") {
          const def = idx.get(source);
          const base = rows[def.SpellContainerID || def.RootSpellID || source];
          const part = owner.n.split("：")[1];
          if (base && part && base.id !== source) sources.set(r.id, part);
        }
        const bucket = JSON.stringify([r.t, key, r.n, id === r.id]);
        const other = buckets.get(bucket);
        if (!other) buckets.set(bucket, r);
        else join(r, other.id);
      }
    }
  }
  // Audit successive stages together, without making a common downstream
  // effect evidence that two otherwise independent sources are variants.
  const peers = new Map(
    candidates.filter((r) => r.t === "状态").map((r) => [r.id, root(r.id)]),
  );
  for (const [r, source] of stages) join(r, source);
  return peers;
}

// Status ranks can unlock corresponding reactions and passives. Pair only
// unique recipients of each kind/name, never siblings within a single rank.
export function linkRecipients(statusGroups, rows, idx, join) {
  for (const members of statusGroups) {
    if (members.length < 2) continue;
    const recipients = new Map();
    for (const status of members) {
      const local = new Map();
      for (const id of new Set(status.g || [])) {
        const row = rows[id];
        if (!row?.v || !["反应", "被动"].includes(row.t)) continue;
        const e = idx.get(id);
        const key = JSON.stringify([
          row.t,
          row.n,
          e.Icon,
          e.StatsFunctorContext,
        ]);
        local.set(key, local.has(key) ? null : row);
      }
      for (const [key, row] of local) {
        if (!row) continue;
        if (recipients.has(key)) join(row, recipients.get(key));
        else recipients.set(key, row.id);
      }
    }
  }
}
