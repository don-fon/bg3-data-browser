import { baseChannel } from "./graph-target.js";
import { displayNode, nodeNames, isStatusTrigger } from "./node-names.js";

function add(map, key, value) {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(value);
}

// Index the complete rule graph once, before choosing examples for display.
export function createGraphFocus(graph, riders = []) {
  const placements = new Map();
  const entries = new Map();
  function index(node, formula, item) {
    const [key, , scopes] = item;
    if (!placements.has(key)) placements.set(key, []);
    placements.get(key).push({ node, formula, item, channel: [...scopes].join(" ") });
  }
  for (const [id, node] of graph.nodes) {
    const groups = new Map();
    entries.set(id, groups);
    for (const [formula, items] of node.groups) {
      groups.set(formula, [...items]);
      for (const item of items) index(id, formula, item);
    }
  }
  const statusItems = [];
  const other = entries.get("full")?.get("DealDamage(n)");
  if (other) {
    const scopes = new Set(["other"]);
    for (const { key, label } of riders) {
      const item = [key, label, scopes];
      statusItems.push(item);
      other.push(item);
      index("full", "DealDamage(n)", item);
    }
  }

  function resolve(key, destination, target) {
    const options = placements.get(key);
    if (target?.source && target.ref && graph.nodes.has(target.node) &&
        nodeNames[target.node] === destination && target.formula) {
      const { node, formula } = target;
      const channel = target.channel?.replace(/\b(save|missile)\b/g, "spellNormal");
      const match = options?.find(p => p.node === node && p.formula === formula &&
        (!channel || channel.split(" ").every(c => p.item[2].has(c))));
      if (match || key === "node:" + node + ":" + target.source)
        return { ...target, channel, item: match?.item };
    }
    if (options) return options.find(p => nodeNames[p.node] === destination) ?? options[0];
    if (!key?.startsWith("node:")) return;
    const node = displayNode(key.split(":")[1]);
    if (!graph.nodes.has(node)) return;
    return { node, channel: graph.channels?.[key] };
  }

  function trace(origin, selected, formulaFilter, originItem) {
    const nodes = new Map();
    const edges = new Map();
    const groups = new Map();
    const channels = graph.nodes.get(origin)?.contexts;
    // Empty channel on a proof is not a request for the whole node.
    const filter = selected || (formulaFilter && selected === "")
      ? new Set(selected.split(" ").filter(Boolean)) : null;
    for (const channel of channels ?? []) {
      if (filter && !filter.has(channel)) continue;
      add(nodes, origin, channel);
      // Keep directions independent. A shared child does not connect siblings.
      for (const direction of [0, 1]) {
        const seen = new Set([origin]);
        const pending = [origin];
        while (pending.length) {
          const current = pending.pop();
          for (const pair of graph.links) {
            if (pair[direction] !== current) continue;
            const key = pair.join(":");
            const next = pair[1 - direction];
            if (!graph.edgeScopes.get(key)?.has(channel) ||
                !graph.nodes.get(next).contexts.has(channel)) continue;
            add(edges, key, channel);
            add(nodes, next, channel);
            if (seen.has(next)) continue;
            seen.add(next);
            pending.push(next);
          }
        }
      }
    }
    // A zero-turn status starts a new hit. Its incoming channels still
    // identify the attacks that can trigger it, but no longer feed bonuses.
    if (origin === "passive" && isStatusTrigger(formulaFilter) && nodes.has("bonus")) {
      nodes.set("bonus", new Set(["other"]));
    }
    // Limited bonuses follow the damage formula even on a save or spell attack.
    for (const scope of nodes.get("attack") ?? []) {
      if (origin !== "attack" || !["attack", "spellNormal", "weaponSave"].includes(scope)) continue;
      const base = formulaFilter ? baseChannel(formulaFilter) : scope === "attack" ? "" : "weapon";
      if (graph.edgeScopes.get("attack:attackBonus")?.has(base)) {
        add(edges, "attack:attackBonus", scope);
        add(nodes, "attackBonus", base);
      }
    }
    // Reverse lookup is limited to matching source formulas. Do not continue
    // from the weapon bonus to unrelated generic bonuses.
    if (origin === "attackBonus" && nodes.get(origin)?.has("weapon")) {
      for (const scope of ["weaponSave", "spellNormal"])
        if (graph.edgeScopes.get("attack:attackBonus")?.has(scope))
          add(nodes, "attack", scope);
    }
    // An automatic damage clause can have no representative in its channel.
    if (channels && !nodes.has(origin)) nodes.set(origin, new Set());
    for (const [id, scopes] of nodes) {
      const active = new Map();
      groups.set(id, active);
      for (const [formula, items] of entries.get(id)) {
        if (origin === "bonus" && isStatusTrigger(formula) && !scopes.has("other")) continue;
        if (id === origin && formulaFilter && formula !== formulaFilter) continue;
        if (id === origin && formula === formulaFilter) active.set(formula, new Set());
        for (const item of items) {
          if (item === originItem || (!filter && id === origin && !item[2].size) ||
              [...scopes].some(c => item[2].has(c)))
            add(active, formula, item);
        }
      }
    }
    return { nodes, edges, groups };
  }
  // Trace independently so each formula keeps its own attack channels.
  function traceMany(targets) {
    const result = { nodes: new Map(), edges: new Map(), groups: new Map() };
    function merge(dest, src) {
      for (const [key, values] of src) {
        if (!dest.has(key)) dest.set(key, new Set());
        for (const value of values) dest.get(key).add(value);
      }
    }
    for (const { node, channel, formula, item } of targets) {
      const path = trace(node, channel, formula, item);
      merge(result.nodes, path.nodes);
      merge(result.edges, path.edges);
      for (const [id, groups] of path.groups) {
        if (!result.groups.has(id)) result.groups.set(id, new Map());
        merge(result.groups.get(id), groups);
      }
      if (item) add(result.groups.get(node), formula, item);
    }
    return result;
  }
  return { resolve, trace, traceMany, statusItems, entries };
}
