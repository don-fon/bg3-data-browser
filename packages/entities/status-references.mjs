// Source display is independent of grouping. A status can have both a hidden
// class passive and a summon as sources, or several unrelated item grants.
export function statusReferences(rows, routes, origins, idx, independent) {
  for (const row of Object.values(rows)) {
    if (!row.v || row.t !== "状态") continue;
    const queue = (row.from || []).map((id) => [id]);
    const seen = new Set([row.id]),
      refs = [];
    for (const path of queue) {
      const id = path[0];
      if (seen.has(id) || !routes.has(id)) continue;
      seen.add(id);
      const x = rows[id];
      if (!x.v && !origins[id]) {
        for (const parent of x.from || []) queue.push([parent, ...path]);
        continue;
      }
      if (!x.v && x.classes) {
        // A second, visible spell must not take exclusive ownership.
        independent.add(row.id);
        delete row.statusPaths;
      }
      const target = path[1] || row.id;
      const summoned = idx.outgoing
        .get(id)
        ?.some(
          (edge) =>
            edge.kind === "grant" && edge.to === target && edge.summoned,
        );
      if (path.length > 1 || !x.v || summoned) refs.push([path, !!summoned]);
    }
    if (refs.length) row.references = refs;
  }
}
