// Only non-item grants create a separate ability page. A weapon action
// granted by a hundred different weapons is still an item ability.
export function groupItemSkills(rows, routes, types, feats, external = {}) {
  const entries = Object.values(rows);
  const shared = new Set();
  for (const x of entries) {
    if (types.has(x.t)) continue;
    if (
      x.classes?.length ||
      feats.has(x.id) ||
      external[x.id] ||
      (x.v && !x.from?.length)
    )
      shared.add(x.id);
  }
  const independent = new Set(shared);
  for (const id of shared) {
    for (const child of rows[id].g || []) {
      if (!types.has(rows[child]?.t) && rows[child]) shared.add(child);
    }
  }
  for (const owner of entries) {
    if (!owner.v || !types.has(owner.t)) continue;
    const seen = new Set([owner.id]);
    const queue = [[owner, []]];
    for (const [parent, via] of queue) {
      for (const id of parent.g || []) {
        const x = rows[id];
        if (
          !x ||
          !routes.has(id) ||
          seen.has(id) ||
          shared.has(id) ||
          types.has(x.t) ||
          x.t === "角色"
        )
          continue;
        seen.add(id);
        if (x.v && (x.t === "技能" || x.t === "被动"))
          (x.owners ??= []).push([owner.id, ...via]);
        queue.push([x, [...via, id]]);
      }
    }
  }
  // Prefer ordinary equipment when resolving old links to a shared action.
  for (const x of entries)
    x.owners?.sort(
      ([a], [b]) =>
        Number(!/^(WPN|ARM|OBJ)_/.test(a)) - Number(!/^(WPN|ARM|OBJ)_/.test(b)),
    );
  return independent;
}
