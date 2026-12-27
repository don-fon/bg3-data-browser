// Keep the concrete grant paths for navigation. Count variants only once when deciding ownership.
export function groupRelated(rows, reachable, independent, idx) {
  const visible = Object.values(rows).filter((x) => x.v);
  const family = (x) => x.variant?.[0] || x.id;
  function upcastBase(x) {
    if (x.t !== "技能" || x.from?.length) return;
    const base = rows[idx.get(x.id).RootSpellID?.trim()];
    if (base?.v && base !== x && family(base) === family(x)) return base;
  }
  const protectedFamilies = new Set(
    visible.filter((x) => independent.has(x.id) && !upcastBase(x)).map(family),
  );
  const sourceFamily = (x) => {
    const root = x.t === "技能" && idx.get(x.id).RootSpellID;
    return family(rows[root] || x);
  };
  function nearest(x) {
    const paths = [],
      queue = [[x, []]],
      seen = new Set([x.id]);
    for (const [row, via] of queue)
      for (const id of row.from || []) {
        if (seen.has(id) || !reachable.has(id)) continue;
        seen.add(id);
        const parent = rows[id],
          path = [id, ...via];
        if (
          family(parent) === family(x) &&
          x.path[0] === "通用" &&
          parent.statusPaths
        )
          paths.push(path);
        else if (
          !parent.v ||
          (family(parent) === family(x) && x.path[0] === "通用")
        )
          queue.push([parent, path]);
        else if (family(parent) !== family(x)) paths.push(path);
      }
    return paths;
  }
  const completed = new Set(),
    visiting = new Set();
  function resolve(x) {
    if (completed.has(x.id)) return x.statusPaths || x.owners;
    if (visiting.has(x.id)) return [];
    visiting.add(x.id);
    let paths = x.statusPaths,
      checkRoots = false;
    if (
      !paths &&
      !x.owners &&
      !protectedFamilies.has(family(x)) &&
      ["状态", "技能", "被动", "反应"].includes(x.t)
    ) {
      const base = upcastBase(x);
      const sources = base
        ? resolve(base)?.length
          ? [[base.id]]
          : []
        : nearest(x);
      const named = sources.filter(([id]) => rows[id].n === x.n);
      if (named.length) paths = named;
      else {
        paths = sources;
        checkRoots =
          new Set(sources.map(([id]) => sourceFamily(rows[id]))).size > 1 &&
          new Set(sources.map(([id]) => rows[id].n)).size > 1;
      }
    }
    if (paths) {
      const flattened = new Map();
      for (const path of paths) {
        const parent = rows[path[0]];
        const roots = resolve(parent) ?? [[]];
        for (const prefix of roots) {
          const full = [...prefix, ...path];
          if (
            family(rows[full[0]]) === family(x) ||
            new Set([...full, x.id]).size !== full.length + 1
          )
            continue;
          flattened.set(full.join("|"), full);
        }
      }
      if (
        checkRoots &&
        new Set([...flattened.values()].map(([id]) => sourceFamily(rows[id])))
          .size > 1 &&
        new Set([...flattened.values()].map(([id]) => rows[id].n)).size > 1
      ) {
        for (const [key, path] of flattened)
          if (!path.some((id) => rows[id].v && rows[id].n === x.n))
            flattened.delete(key);
      }
      x.statusPaths = flattened.size
        ? [...flattened.values()].sort(
            (a, b) =>
              Number(rows[b[0]].n === x.n) - Number(rows[a[0]].n === x.n) ||
              a.length - b.length ||
              Number(!!rows[a[1]]?.owners) - Number(!!rows[b[1]]?.owners) ||
              a[0].length - b[0].length ||
              a[0].localeCompare(b[0]),
          )
        : undefined;
    }
    visiting.delete(x.id);
    completed.add(x.id);
    return x.statusPaths || x.owners;
  }
  for (const x of visible) resolve(x);
}
export function retainIndependentRoots(rows) {
  const visible = Object.values(rows).filter(x => x.v);
  // A cycle can leave a provisional root attached to another owner later.
  // Only retain independent roots in the flattened attribution index.
  const attached = new Set(visible.filter(x => x.statusPaths || x.owners).map(x => x.id));
  for (const x of visible) if (x.statusPaths) {
    x.statusPaths = x.statusPaths.filter(([id]) => !attached.has(id));
    if (!x.statusPaths.length) delete x.statusPaths;
  }
}
