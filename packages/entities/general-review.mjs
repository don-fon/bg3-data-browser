import baseline from "../../evidence-roll/general-baseline.json" with { type: "json" };
import { reviewOnly } from "./general.mjs";
const family = (x) => x.variant?.[0] || x.id;
const basic = new Set([
  "Projectile_MainHandAttack",
  "Target_MainHandAttack",
  "Target_OffhandAttack",
  "Projectile_OffhandAttack",
  "Throw_ImprovisedWeapon",
  "Throw_Throw",
  "Target_Dip",
]);
const owners = (x) => x.statusPaths || x.owners;
function pathsFor(x, rows, routes) {
  const paths = [],
    queue = [[x, []]],
    seen = new Set([x.id]);
  for (const [child, via] of queue)
    for (const id of child.from || []) {
      if (seen.has(id) || !routes.has(id)) continue;
      seen.add(id);
      const y = rows[id],
        path = [id, ...via];
      if (!y.v || (family(y) === family(x) && !owners(y))) {
        queue.push([y, path]);
        continue;
      }
      for (const prefix of owners(y) || [[]]) {
        const full = [...prefix, ...path];
        if (
          new Set([...full, x.id]).size === full.length + 1 &&
          family(rows[full[0]]) !== family(x)
        )
          paths.push(full);
      }
    }
  return paths;
}
function destinations(paths, rows) {
  return new Set(paths.map((p) => family(rows[p[0]])));
}
import { retainIndependentRoots } from "./related-sources.mjs";
export function reviewGeneral(rows, routes, independent, mode) {
  const all = Object.values(rows);
  // Resolve at page granularity after individual effects have settled.
  const general = () =>
    all.filter((x) => x.v && !owners(x) && x.path[0] === "通用");
  for (const x of general()) {
    const main = rows[family(x)];
    if (
      main.path[0] !== "通用" ||
      independent.has(x.id) ||
      independent.has(main.id)
    )
      continue;
    const paths = pathsFor(x, rows, routes);
    // Multiple unrelated granting pages are all valid search destinations.
    if (paths.length) x.statusPaths = paths;
  }
  retainIndependentRoots(rows);
  // Exact-ID hits render the variant itself, not the family representative.
  // Keep its category consistent with the page shown when browsing.
  for (const x of general()) {
    const main = rows[family(x)];
    if (main.path[0] !== "通用" && !owners(main)) x.path = main.path;
  }
  const pages = new Map();
  for (const x of general()) {
    const main = rows[family(x)];
    if (main.path[0] !== "通用" && !owners(main)) continue;
    if (!pages.has(family(x))) pages.set(family(x), []);
    pages.get(family(x)).push(x);
  }
  const report = [];
  const baselineIds = Object.keys(baseline).filter(
    (id) =>
      mode === "honour" ||
      ![
        "GapingWound_Passive",
        "MAG_SingingSword_Bane_ThunderDamage_Passive",
        "Shout_DiamondScalesBurst_Bulette",
        "Shout_MixChangeExplosion_Fire_Brewer",
      ].includes(id),
  );
  for (const id of new Set([...baselineIds, ...pages.keys()])) {
    const x = rows[id],
      group = pages.get(family(x));
    let result,
      refs = [];
    if (!x.v) result = reviewOnly.get(id) || "缺少可达路径";
    else if (owners(x)) {
      result = "归入来源";
      refs = [...destinations(owners(x), rows)];
    } else if (!group) {
      result = x.path.join(" / ");
      refs = (x.from || []).filter((k) => routes.has(k));
    } else {
      refs = [
        ...destinations(
          group.flatMap((y) => pathsFor(y, rows, routes)),
          rows,
        ),
      ];
      result =
        refs.length > 1
          ? "多来源"
          : refs.length
            ? "复查单一来源"
            : basic.has(id)
              ? "基础动作"
              : routes.get(id)?.previous
                ? "已追溯至 " + routes.get(id).previous
                : "未确认独立授予";
    }
    report.push({
      id,
      name: x.n,
      result,
      refs: refs.sort().map((k) => rows[k].n + " (" + k + ")"),
    });
  }
  return { count: pages.size, report };
}
