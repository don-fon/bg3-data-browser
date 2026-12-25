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
      if (edge.kind === "grant") visit(edge.to, id, edge);
    // The PAK stores RootSpellID on the child. Discover variants from the root.
    for (const edge of index.incoming.get(id) || [])
      if (edge.kind === "upcast") visit(edge.from, id, edge);
  }
  return routes;
}

const locationClone =
  /(?:_AnimTest|_Azer|_NPC|_Ogre|_Goblin|_Myrmidon)(?:_|$)|^[^_]+_(?:FOR|LOW|MOO|TWN|SHA|GOB|HAG|END|TUT|WYR|PLA|UND|DEN|CRE|COL|GLO|SCL|BGO|GUS|GOBLIN|NPC|TRAPS?)_/i;
export function applyVisibility(rows, index, seeds, unavailable, technical, directGrants = false) {
  const blocked = (id) => {
    const row = rows[id];
    if (!row || unavailable.has(id) || row.t === "角色" || row.t === "其他")
      return true;
    if (row.t !== "技能") return false;
    const root = index.get(id).RootSpellID;
    if (root && /_[789]\s*$/.test(id)) return true;
    return (
      /(?:_AnimTest|_NPC|_MagmaMephit|_Trap)(?:_|$)/i.test(id) && !row.classes
    );
  };
  // A regional clone appearing in a review trace is not itself a player grant.
  const starts = directGrants ? seeds : [...seeds].filter(
    (id) =>
      rows[id]?.t !== "技能" || rows[id].classes || !locationClone.test(id),
  );
  const routes = reachableDefinitions(index, starts, blocked);
  for (const id of routes.keys()) {
    const row = rows[id];
    if (row.n !== id && !technical.test(id)) row.v = 1;
  }
  return routes;
}
