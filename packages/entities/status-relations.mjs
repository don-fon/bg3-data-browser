// Inspect candidate status families before assigning variant IDs. Only actual
// grants connect effects. Checks, inheritance and name similarity are not grants.
export function splitStatuses(members, rows, report, sourceLevel) {
  if (members.length < 2 || members[0].t !== "状态") return [members];
  const ids = new Set(members.map((r) => r.id));
  const paths = [];
  for (const start of ids) {
    const queue = [[start]],
      seen = new Set([start]);
    for (const path of queue) {
      for (const id of rows[path.at(-1)]?.g || []) {
        if (seen.has(id)) continue;
        seen.add(id);
        if (ids.has(id)) paths.push([...path, id]);
        else if (["技能", "被动", "反应", "状态"].includes(rows[id]?.t))
          queue.push([...path, id]);
      }
    }
  }
  // Parallel actor/target effects can be applied by one spell without
  // granting each other. Keep rank variants within each role.
  const parallel = members.some((r) => /_(OWNER|CASTER)(?:_\d+)?$/.test(r.id));
  const groups = new Map();
  for (const r of members) {
    const key =
      paths.length || parallel
        ? r.id.replace(/_([2-6])$/, (suffix) =>
            ids.has(r.id.slice(0, -suffix.length)) && sourceLevel(r.id)
              ? ""
              : suffix,
          )
        : "";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const result = [...groups.values()];
  report.push({ groups: result.map((g) => g.map((r) => r.id)), paths });
  return result;
}

export function attachEffects(rows, report) {
  for (const { groups, paths } of report) {
    if (groups.length === 1) continue;
    for (const path of paths) {
      const parent = rows[path[0]],
        child = rows[path.at(-1)];
      // An independently browsable status is a more precise entry point
      // than one of many items granting it. Keep item paths as well.
      if (
        parent.statusPaths ||
        parent.owners ||
        !parent.v ||
        child.g?.includes(parent.id)
      )
        continue;
      const route = path.slice(0, -1);
      const previous = child.statusPaths || child.owners || [];
      if (!previous.some((p) => p.join("|") === route.join("|")))
        child.statusPaths = [route, ...previous];
    }
  }
}
