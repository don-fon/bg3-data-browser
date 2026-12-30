import { ids, actions, category, contactSources, changed } from "./surface-reactions.js";
import { itemUnavailable } from "./unavailable.mjs";
import { actionId } from "./surface-calls.js";

// An invisible helper can grant a player action. Only hard exclusions stop traversal.
export function reachableDefinitions(index, seeds, blocked) {
  const routes = new Map();
  const queue = [];
  function visit(id, previous, edge) {
    if (routes.has(id) || blocked(id)) return;
    routes.set(id, { previous, edge });
    queue.push(id);
  }
  for (const id of seeds) visit(id);
  for (const id of queue) {
    for (const edge of index.outgoing.get(id) || [])
      if (edge.kind === "grant" && (!edge.requires || routes.has(edge.requires))) visit(edge.to, id, edge);
    // The PAK stores RootSpellID on the child. Discover variants from the root.
    for (const edge of index.incoming.get(id) || [])
      if (edge.kind === "upcast") visit(edge.from, id, edge);
  }
  return routes;
}

const locationClone =
  /(?:_AnimTest|_Azer|_NPC|_Ogre|_Goblin|_Myrmidon)(?:_|$)|^[^_]+_(?:FOR|LOW|MOO|TWN|SHA|GOB|HAG|END|TUT|WYR|PLA|UND|DEN|CRE|COL|GLO|SCL|BGO|GUS|GOBLIN|NPC|TRAPS?)_/i;
export function applyVisibility(rows, index, seeds, unavailable, types, items, summons, terrain) {
  // Model exact template paths before projecting back to Stats for graph queries.
  const templates = new Map(items.map(x => [x.id, x]));
  const actors = summons.pages;
  const {surfaces, refs} = terrain;
  const outgoing = new Map();
  const connect = (from, to, field) => {
    if (!outgoing.has(from)) outgoing.set(from, []);
    outgoing.get(from).push({kind:"grant", from, to, field});
  };
  for (const row of Object.values(rows)) {
    const edges = (index.outgoing.get(row.id) ?? []).filter(e =>
      e.kind === "grant" && e.field !== "RootTemplate" &&
      !summons.calls[row.id]?.shortcuts.includes(e.to) &&
      !refs[row.id]?.via?.includes(e.to));
    outgoing.set(row.id, edges);
  }
  for (const item of items) {
    if (item.statsId) connect(item.id, item.statsId, "Stats");
    for (const id of item.templateGrants) connect(item.id, id, "RootTemplate");
    for (const id of item.objectStatuses) connect(item.id, id, "StatusList");
  }
  for (const [id, actor] of Object.entries(actors))
    for (const child of actor.grants) connect(id, child, "CharacterTemplate");
  for (const [id, call] of Object.entries(summons.calls))
    for (const child of call.targets) {
      const clause = call.clauses.find(([to]) => to === child)?.[2];
      connect(id, child, clause?.includes("SummonInInventory(") ? "SummonInInventory" : "Summon");
    }
  for (const [id, ref] of Object.entries(refs))
    for (const child of ref.creates) connect(id, child, "CreateSurface");
  for (const [id, surface] of Object.entries(surfaces)) {
    const groups = surface.layers.find(l => l.tree.children.length)?.tree.children ?? [];
    for (const group of groups) for (const {fields} of group.children)
      if (fields.Remove !== "true" && rows[fields.StatusId]?.t === "状态")
        connect(id, fields.StatusId, "StatusData");
  }
  // Either input can arrive last, including a surface produced by an earlier reaction.
  function reaction(a, b, to, field) {
    for (const [from, requires] of [[a,b], [b,a]]) {
      if (!outgoing.has(from)) outgoing.set(from, []);
      outgoing.get(from).push({kind:"grant", from, to, field, requires});
    }
  }
  const categories = ids.map(id => id ? category(surfaces[id]) : 0);
  for (const [target, pairs] of contactSources(categories).entries())
    for (const {inputs: [a,b]} of pairs)
      reaction(ids[a], ids[b], ids[target], "SurfaceContact");
  const callers = new Map();
  for (const [id, ref] of Object.entries(refs))
    for (const {target} of ref.operations ?? []) {
      if (!callers.has(target)) callers.set(target, new Set());
      callers.get(target).add(id);
    }
  for (let action = 1; action < actions.length; action++) {
    const op = actionId(actions[action]);
    if (!callers.has(op)) continue;
    for (let source = 1; source < ids.length; source++)
      for (const result of changed(action, source) ?? [])
        for (const caller of callers.get(op))
          reaction(ids[source], caller, ids[result], op);
  }
  // An equipped Stats definition can be active on a summon even when
  // its item template cannot be looted or equipped by a player.
  const equipped = new Set(Object.values(actors).flatMap(x => x.grants).filter(id => types.has(rows[id]?.t)));
  const blocked = (id) => {
    if (actors[id] || surfaces[id]) return false;
    const item = templates.get(id);
    if (item) return itemUnavailable(item.uuid, item.statsId, unavailable);
    const row = rows[id];
    if (!row || (unavailable.has(id) && !equipped.has(id)) || row.t === "角色" || row.t === "其他")
      return true;
    if (row.t !== "技能") return false;
    if (id === "Target_HeatMetal_Reapply_MagmaMephit") return true; // requires MEPHIT

    const root = index.get(id).RootSpellID;
    if (root && /_[789]\s*$/.test(id)) return true;
    return false;
  };
  // A regional clone appearing in a review trace is not itself a player grant.
  const starts = [...seeds].filter(id => !types.has(rows[id]?.t)).filter(
    (id) =>
      rows[id]?.t !== "技能" || rows[id].classes || (!locationClone.test(id) && !/_(?:MagmaMephit|Trap)(?:_|$)/i.test(id)),
  );
  for (const item of items) if (item.v) starts.push(item.id);
  const routes = reachableDefinitions({outgoing, incoming:index.incoming}, starts, blocked);
  for (const id of routes.keys()) {
    const row = rows[id] ?? templates.get(id) ?? actors[id] ?? surfaces[id];
    if (!rows[id] || !types.has(row.t) || !unavailable.has(id)) row.v = 1;
    if (templates.has(id) && !row.proof) row.proof = routes.get(id).edge.field + " › " + routes.get(id).previous;
  }
  return routes;
}
