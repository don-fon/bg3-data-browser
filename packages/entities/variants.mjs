import { splitStatuses } from "./status-relations.mjs";
import { entryId } from "../stats/store.js";
import { damageTypes } from "../../src/localized-groups.js";
const slot = (e) =>
  Number(
    [e.Cost, e.UseCosts, e.HitCosts]
      .join(";")
      .match(/SpellSlotsGroup:\d+:\d+:(\d+)/)?.[1] || 0,
  );
const stem = (id) =>
  id
    .trim()
    .replace(/^(?:Target|Projectile|Interrupt|Shout|Rush|Zone|Throw)_/, "")
    .replace(/(?:_(?:Critical|Melee|Ranged|Container|Unlock|\d+))+$/i, "");
const title = (n) =>
  n
    .replace(/[（(](近战|远程|重击|暴击|反应)[）)]/g, "")
    .replace(/(?:重击)?[:：]反应$/, "")
    .trim();
// Resolve labels within a single branch and slot, independently of the
// representative chosen for the whole catalog family.
function optionSuffix(row, peers) {
  if (peers.length === 1) return "";
  const base = peers.find(x =>
    peers.every(y => y === x || y.id.startsWith(x.id + "_")),
  );
  if (base) return row === base ? "基础" : row.id.slice(base.id.length + 1);
  const numbered = row.id.match(/^(.*_)(\d+)$/);
  if (numbered && peers.every(x => x.id.match(/^(.*_)\d+$/)?.[1] === numbered[1]))
    return numbered[2];
  if (new Set(peers.map(x => x.n)).size === peers.length)
    return row.n;
  // Some PAK IDs differ only by trailing whitespace. Preserve both IDs
  // without presenting visually identical buttons.
  if (new Set(peers.map(x => x.id.trim())).size < peers.length)
    return "定义 " + (peers.indexOf(row) + 1);
  const prefix = row.id.split("_");
  while (prefix.length && !peers.every(x => x.id.startsWith(prefix.join("_") + "_")))
    prefix.pop();
  return prefix.length ? row.id.slice(prefix.join("_").length + 1) : row.id;
}

const dice = (s) =>
  [
    ...(s || "").matchAll(/\bDealDamage\(\s*(\d+d\d+(?:\+\d+)?)\s*,\s*(\w+)/g),
  ].map(([, amount, type]) => [amount, type]);

// Only substitute a parameter if the base tooltip identifies its exact position.
export function descriptionData(e, idx) {
  const base = e.RootSpellID && idx.get(e.RootSpellID);
  if (
    !base ||
    !e.DescriptionParams ||
    e.DescriptionParams !== base.DescriptionParams
  )
    return e;
  const before = dice(base.TooltipDamageList),
    after = dice(e.TooltipDamageList);
  if (before.length !== after.length || !before.length) return e;
  const DescriptionParams = e.DescriptionParams.split(";")
    .map((param) => {
      const [[amount, type] = []] = dice(param);
      const matches = before.flatMap(([n, t], i) =>
        amount === n && type === t ? [i] : [],
      );
      if (matches.length !== 1 || after[matches[0]][1] !== type) return param;
      return param.replace(amount, after[matches[0]][0]);
    })
    .join(";");
  return { ...e, DescriptionParams };
}

export function groupVariants(rows, idx, report = []) {
  function sourceLevels(start) {
    const seen = new Set([start]);
    let queue = [start];
    while (queue.length) {
      const levels = new Set(),
        next = [];
      for (const id of queue)
        for (const source of rows[id].from || []) {
          if (seen.has(source) || rows[source]?.owners) continue;
          seen.add(source);
          const level = slot(idx.get(source));
          if (level && rows[source].v) levels.add(level);
          else if (rows[source].t === "状态" || rows[source].t === "被动")
            next.push(source);
        }
      if (levels.size) return [...levels].sort((a,b)=>a-b);
      queue = next;
    }
    return [];
  }
  function sourceLevel(start) {
    const levels = sourceLevels(start);
    return levels.length === 1 ? levels[0] : 0;
  }
  const candidates = Object.values(rows).filter(
    (r) => r.v && ["技能", "反应", "状态", "被动"].includes(r.t),
  );
  const parent = new Map(candidates.map((r) => [r.id, r.id]));
  function root(id) {
    if (parent.get(id) !== id) parent.set(id, root(parent.get(id)));
    return parent.get(id);
  }
  const scope = (r) =>
    (["状态", "被动"].includes(r.t) ? r.t : "动作") +
    "|" +
    (r.owners || [])
      .map((p) => p[0])
      .sort()
      .join("|");
  function join(r, id, explicit = false) {
    const other = rows[id];
    // A summoned actor's copy is not a variant of the summoner's action.
    if (
      other &&
      [r, other].some((x) =>
        idx.incoming.get(x.id)?.some((e) => e.summoned && e.template?.skill),
      )
    )
      return;
    if (!parent.has(id) || scope(r) !== scope(other)) return;
    if (!explicit && title(r.n) !== title(other.n)) return;
    parent.set(root(r.id), root(id));
  }
  const stems = new Map(),
    sources = new Map();
  const namedChoice = (name, base) =>
    base && name.startsWith(base + "：") ? name.slice(base.length + 1) : "";
  function containerJoin(r, id) {
    const base = rows[id];
    if (!base) return;
    const linked = idx.get(r.id)?.SpellContainerID;
    if (linked && linked !== id) return;
    const choice =
      namedChoice(r.n, base.n) || (linked === id ? r.n.split("：")[1] : "");
    if (choice) sources.set(r.id, choice);
    join(r, id, !!choice);
  }
  for (const r of candidates) {
    const e = idx.get(r.id);
    if (r.t === "被动") {
      const base = r.id.replace(/_[2-6]$/, "");
      if (
        base !== r.id &&
        rows[base]?.t === "被动" &&
        sourceLevel(r.id) &&
        sourceLevel(base)
      )
        join(r, base);
      continue;
    }
    if (e.RootSpellID) join(r, e.RootSpellID, true);
    if (e.SpellContainerID) containerJoin(r, e.SpellContainerID);
    for (const id of (e.ContainerSpells || "").split(";"))
      if (id && rows[id.trim()]) containerJoin(rows[id.trim()], r.id);
    const base = e
      .inheritanceChain()
      .map(entryId)
      .find((id) => id !== r.id);
    if (r.t === "状态") {
      if (base && r.id.replace(/_(5|11)_/, "_") === base) join(r, base);
      for (const source of r.from || []) {
        const spell = rows[source];
        if (!spell?.v || spell.t !== "技能") continue;
        const def = idx.get(source);
        const origin = def.SpellContainerID || def.RootSpellID || source;
        if (!rows[origin]) continue;
        const key = JSON.stringify([
          origin,
          r.n,
          r.id.replace(/_[0-9]+$/, "").split("_")[0],
        ]);
        if (stems.has(key)) join(r, stems.get(key));
        else stems.set(key, r.id);
        const choice =
          namedChoice(spell.n, rows[origin]?.n) || spell.n.split("：")[1];
        if (choice) sources.set(r.id, choice);
      }
    }
    if (
      base &&
      !(r.container && rows[base]?.container) &&
      (!e.SpellContainerID ||
        !idx.get(base)?.SpellContainerID ||
        e.SpellContainerID === idx.get(base).SpellContainerID) &&
      (r.id.startsWith(base + "_") || stem(r.id) === stem(base))
    )
      join(r, base);
    if (r.t !== "状态") {
      const key = [scope(r), stem(r.id), title(r.n)].join("|");
      if (stems.has(key)) join(r, stems.get(key));
      else stems.set(key, r.id);
    }
  }
  const families = new Map();
  for (const r of candidates) {
    const id = root(r.id);
    if (!families.has(id)) families.set(id, []);
    families.get(id).push(r);
  }
  const groups = [...families.values()].flatMap((group) =>
    splitStatuses(group, rows, report, sourceLevel),
  );
  for (const members of groups) {
    if (members.length < 2) continue;
    const container = members.find(
      (r) =>
        r.container &&
        members.some(
          (x) => sources.has(x.id) && idx.get(x.id).SpellContainerID === r.id,
        ),
    );
    const reactions =
      members.some((r) => r.t === "反应") &&
      members.some((r) => r.t === "技能");
    const critical = members.some((r) => /Critical|重击/.test(r.id + r.n));
    const directions =
      members.some((r) => /近战|远程/.test(r.n)) ||
      (members.some((r) => r.id.startsWith("Target_")) &&
        members.some((r) => r.id.startsWith("Projectile_")));
    // Shared conditions (e.g. Dash) also appear under many spell levels.
    // Only infer multi-slot labels in a family with ranked definitions.
    const statusSlots = new Map(
      members.filter(x => x.t === "状态").map(x => [x.id, sourceLevels(x.id)]),
    );
    const hasRank = [...statusSlots.values()].some(levels => levels.length === 1);
    const variants = members
      .map((r) => {
        const e = idx.get(r.id);
        const grants = idx.incoming.get(r.id) || [];
        const hasConcentration = grants.some(
          (x) => x.field === "ConcentrationSpellID",
        );
        const reactionEffect =
          r.t === "技能" &&
          grants.some(
            (x) =>
              x.kind === "grant" &&
              rows[x.from]?.v &&
              rows[x.from]?.t === "反应",
          ) &&
          !slot(e);
        // A single definition may be applied at multiple spell levels.
        // A numeric suffix is meaningful only with a matching source and base.
        const slots = hasRank ? statusSlots.get(r.id) || [] : [];
        const rank = Number(r.id.match(/_([1-6])$/)?.[1]);
        const base = r.id.slice(0, -2);
        const ranked =
          slots.includes(rank) &&
          statusSlots.has(base) &&
          e.inheritanceChain().some(p => entryId(p) === base) &&
          slots.some(n => n !== rank && statusSlots.has(base + "_" + n));
        const level =
          slot(e) ||
          (ranked ? rank : slots[0]) ||
          (hasConcentration || reactionEffect || r.t === "被动"
            ? sourceLevel(r.id)
            : 0);
        const label =
          !ranked && slots.length > 1
            ? slots.join("、") + "环"
            : level ? level + "环" : "";
        const parts = [];
        if (hasConcentration && !slot(e)) parts.push("再次施放");
        else if (reactionEffect && reactions) parts.push("反应效果");
        else if (r.container) parts.push("技能组");
        else if (/_Unlock(?:_\d+)?$/.test(r.id)) parts.push("反应解锁");
        else if (reactions) parts.push(r.t === "反应" ? "反应" : "主动");
        if (directions && !r.container && r.t !== "反应") {
          if (/远程/.test(r.n) || r.id.startsWith("Projectile_"))
            parts.push("远程");
          else if (/近战/.test(r.n) || r.id.startsWith("Target_"))
            parts.push("近战");
        }
        if (critical && !r.container) {
          if (/Critical|重击/.test(r.id + r.n)) parts.push("重击");
          else if (!parts.length) parts.push("普通");
        }
        const sub = namedChoice(r.n, container?.n) || sources.get(r.id);
        if (sub && !r.container) parts.push(sub);
        const element = !sub && r.id.split("_").find((k) => damageTypes[k]);
        if (!sub && !element && r.t === "状态") {
          const types = Object.keys(damageTypes);
          const typeFor = x => types.find(t => x.id.split("_").includes(t.toUpperCase()));
          const typesInGroup = new Set(members.map(typeFor));
          if (!typesInGroup.has(undefined) && typesInGroup.size > 1)
            parts.push(damageTypes[typeFor(r)]);
        }
        if (element && members.some((x) => !x.id.split("_").includes(element)))
          parts.push(damageTypes[element]);
        if (
          !level &&
          r.classes?.length === 1 &&
          members.some((x) => slot(idx.get(x.id)))
        )
          parts.push(r.classes[0]);
        const die = r.id.match(/_(d\d+)$/)?.[1];
        if (die) parts.push(die);
        const branch = parts.join(" · ");
        const priority =
          (!level && members.some((x) => slot(idx.get(x.id))) ? 1 : 0) +
          (r.container ? 50 : 0) +
          (r.t === "反应" ? 20 : 0) +
          (branch.includes("反应解锁") ? 30 : 0) +
          (branch.includes("重击") ? 5 : 0) +
          (branch.includes("远程") ? 2 : 0);
        return { r, level, label, branch, priority };
      })
      .sort(
        (a, b) =>
          a.priority - b.priority ||
          a.level - b.level ||
          a.r.id.length - b.r.id.length ||
          a.r.id.localeCompare(b.r.id),
      );
    const main = container || variants[0].r;
    for (const v of variants) {
      const { r, branch, level } = v;
      const dup = variants.filter(
        (x) => x.branch === branch && x.label === v.label,
      );
      const suffix = optionSuffix(r, dup.map(x => x.r));
      const choice = branch.includes("反应解锁")
        ? "定义 " + (r.id.match(/_(\d+)$/)?.[1] || "1")
        : [v.label, suffix].filter(Boolean).join(" · ") ||
          branch ||
          "基础";
      const levels = members.map((x) => x.id.match(/_(5|11)(?:_|$)/)?.[1]);
      const scaled =
        members.every((x) => x.t === "状态") &&
        members.length === 3 &&
        levels.includes("5") &&
        levels.includes("11");
      const tier = r.id.match(/_(5|11)(?:_|$)/)?.[1];
      r.variant = [
        main.id,
        title(main.n),
        branch,
        scaled
          ? tier === "11"
            ? "11 级起"
            : tier === "5"
              ? "5–10 级"
              : "1–4 级"
          : members.every((x) => /_D\d+$/.test(x.id))
            ? r.id
                .match(/_D(\d+)$/)[0]
                .slice(1)
                .toLowerCase()
            : choice,
      ];
      if (r.t === "技能" && level) {
        const e = idx.get(r.id);
        const hits = dice(e.TooltipDamageList);
        if (hits.length === 1 && damageTypes[hits[0][1]]) {
          const [amount, type] = hits[0];
          const actual = [
            ...new Set(
              dice(e.SpellSuccess)
                .filter((x) => x[1] === type)
                .map((x) => x[0]),
            ),
          ];
          const damage =
            (actual.length === 1 ? actual[0] : amount) +
            " " +
            damageTypes[type];
          if (!r.desc?.some((s) => s.includes(damage))) {
            const lines = (r.desc || []).filter(
              (s) => s !== "+" + amount + " " + damageTypes[type],
            );
            r.desc = [
              (e.TooltipDamageList.includes("MainMeleeWeapon") ||
              e.TooltipDamageList.includes("MainRangedWeapon")
                ? "+"
                : "") + damage,
              ...lines,
            ];
          }
        }
      }
    }
    main.members = variants.map((x) => x.r.id);
  }
}
