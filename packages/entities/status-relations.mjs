// Inspect candidate status families before assigning variant IDs. Only actual
// grants connect effects. Checks, inheritance and name similarity are not grants.
export function splitStatuses(members, rows, report, idx, peers) {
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
  // Separate roles within one grant. StackId alone cannot distinguish a
  // self buff from the recipient of the same spell (e.g. Warding Bond).
  const roles = new Map();
  const bySource = new Map();
  let parallel = false;
  for (const r of members) {
    const e = idx.get(r.id);
    let self = false;
    for (const edge of idx.incoming.get(r.id) || []) {
      if (edge.kind !== "grant") continue;
      const value = idx.get(edge.from)?.raw(edge.field) || "";
      for (const match of value.matchAll(
        /\bApplyStatus\(\s*SELF\s*,\s*([^,()\s]+)/g,
      ))
        if (match[1] === r.id) self = true;
    }
    const role = JSON.stringify([e.StackId, e.StatusType, e.TickType, self]);
    roles.set(r.id, role);
    for (const source of r.from || []) {
      if (bySource.has(source) && bySource.get(source) !== role)
        parallel = true;
      bySource.set(source, role);
    }
  }
  // A grant chain is never a set of alternatives, even within one stack.
  const conflicts = new Set(
    paths
      .filter((p) => roles.get(p[0]) === roles.get(p.at(-1)))
      .flatMap((p) => [p[0], p.at(-1)]),
  );
  const groups = new Map();
  for (const r of members) {
    const key = JSON.stringify([
      peers.get(r.id),
      conflicts.has(r.id)
        ? r.id
        : parallel || paths.length
          ? roles.get(r.id)
          : "",
    ]);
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
