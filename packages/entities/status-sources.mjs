import { entryId } from "../stats/store.js";
// A shared condition stays
// independent when its sources belong to unrelated skill or item families.
export function groupStatuses(rows, idx, reachable, itemTypes) {
  const family = (x) => x.variant?.[0] || x.id;
  const intermediary = (x) =>
    x.t === "被动" &&
    !x.owners &&
    !x.classes &&
    x.path[0] !== "专长" &&
    x.path[0] !== "夺心魔威能" &&
    x.from?.some((id) => reachable.has(id) && rows[id]?.t === "状态") &&
    x.from.every((id) => !reachable.has(id) || rows[id]?.t === "状态");
  for (const status of Object.values(rows)) {
    if (!status.v || (status.t !== "状态" && !intermediary(status))) continue;
    const paths = new Map(),
      origins = new Set(),
      skillNames = new Set();
    const queue = [[status, []]],
      seen = new Set();
    for (const [current, via] of queue) {
      for (const id of current.from || []) {
        const key = (via.at(-1) || id) + "|" + id;
        if (!reachable.has(id) || id === status.id || seen.has(key)) continue;
        seen.add(key);
        const x = rows[id];
        if (!x.v || x.t === "状态" || intermediary(x)) {
          queue.push([x, [id, ...via]]);
          continue;
        }
        const equipment =
          x.t === "被动" && !x.classes
            ? (x.from || []).filter(
                (k) => rows[k]?.v && itemTypes.has(rows[k].t),
              )
            : [];
        const owners = x.owners || equipment.map((k) => [k]);
        const routes = owners.length
          ? owners.map((p) => [...p, id, ...via])
          : [[id, ...via]];
        // An item can reach the same condition through coating and shattering.
        const base = idx
          .get(id)
          .inheritanceChain()
          .map(entryId)
          .find((k) => k !== id);
        const related =
          x.t === "技能" && rows[base]?.g?.includes(current.id)
            ? rows[base]
            : x;
        // Dipping a weapon into a surface is an alternative application, not the source of the coating.
        if (
          x.t === "技能" &&
          idx
            .get(id)
            .SpellProperties?.split(";")
            .some(
              (c) =>
                c.includes("Surface(") &&
                c.includes("ApplyEquipmentStatus(") &&
                c.includes("," + current.id + ","),
            )
        )
          continue;
        skillNames.add(related.t === "技能" ? related.n : null);
        if (!owners.length) origins.add(family(related));
        else
          origins.add(
            owners
              .map((p) => p[0])
              .sort()
              .join("|"),
          );
        for (const path of routes) {
          paths.set(JSON.stringify(path), path);
        }
      }
    }
    if (
      !paths.size ||
      (origins.size !== 1 && !(skillNames.size === 1 && !skillNames.has(null)))
    )
      continue;
    status.statusPaths = [...paths.values()].sort(
      (a, b) =>
        a.length - b.length ||
        a[0].length - b[0].length ||
        a[0].localeCompare(b[0]),
    );
    if (status.t === "被动") {
      if (idx.get(status.id).Conditions?.includes("IsMovementSpell()")) {
        status.role = "移动法术触发";
        continue;
      }
      status.role = {
        OnMovedDistance: "移动触发",
        OnCast: "施法触发",
        OnDamage: "伤害触发",
      }[idx.get(status.id).StatsFunctorContext];
      continue;
    }
    const field = idx.incoming
      .get(status.id)
      ?.find(
        (e) => e.kind === "grant" && e.from === status.statusPaths[0].at(-1),
      )?.field;
    if (status.id.endsWith("_CONDITION")) status.role = "目标状态";
    else if (field === "RootTemplate") status.role = "使用效果";
    else if (field === "AuraStatuses") status.role = "范围效果";
    else if (idx.get(status.id).AuraStatuses) status.role = "光环";
  }
}
