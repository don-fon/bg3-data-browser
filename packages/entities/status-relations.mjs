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

// Labels describe roles in the UI only. The game names and code stay intact.
function effectRole(id, e) {
  if (/_OWNER(?:_\d+)?$|_CASTER$/.test(id)) return "施加者状态";
  if (/_FIRST_APPLY$/.test(id)) return "首次豁免";
  if (/_SAVED$/.test(id)) return "豁免标记";
  if (/_IMMUNE$/.test(id)) return "免疫状态";
  if (e.AuraStatuses) return "光环";
  if (/_TARGET$/.test(id)) return "范围效果";
  const amount = e.OnApplyFunctors?.match(/^DealDamage\((\d+(?:d\d+)?),/)?.[1];
  if (amount)
    return (/_DISCHARGE_DAMAGE$/.test(id) ? "满层放电 " : "触发伤害 ") + amount;
  if (/^TAD_ABSORB_INTELLECT_\d+$/.test(id)) return "第 " + id.at(-1) + " 阶段";
  const enchant = e.Boosts?.match(/^WeaponEnchantment\((\d+)\)/)?.[1];
  if (enchant) return "武器附魔 +" + enchant;
  return (
    {
      MAG_ZHENTARIM_DEMONSPIRIT_AURA_TOGGLE_DEADREVIVAL: "恢复光环",
      MAG_SHA_SELUNE_BLESSING_MOONMOTE_ENEMY: "困难地形",
      MAG_CHARGED_LIGHTNING: "充能状态",
      PRODUCE_FLAME: "持有火焰",
      PRODUCE_FLAME_HURL_FREE: "免费投掷",
      PRODUCE_FLAME_HURL: "常规投掷",
      MAG_INVISIBLE_WEAPON_VISIBLE: "武器显形",
    }[id] || "目标状态"
  );
}
export function attachEffects(rows, idx, report) {
  for (const { groups, paths } of report) {
    if (groups.length === 1) continue;
    for (const id of groups.flat()) rows[id].role = effectRole(id, idx.get(id));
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
      for (const id of parent.g || []) {
        const bonus = idx
          .get(id)
          ?.Boosts?.match(/^DamageBonus\((\d+),\s*\w+\)$/)?.[1];
        if (bonus && rows[id]?.t === "被动")
          rows[id].role = "附加伤害 +" + bonus;
      }
    }
  }
}
