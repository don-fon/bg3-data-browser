import { stats } from "./stats.js";
import { entryId } from "../stats/store.js";

const DROP_TOKENS = new Set([
  "TARGET",
  "PROJECTILE",
  "INTERRUPT",
  "MELEE",
  "RANGED",
  "WEAPON",
  "BEE",
  "JELLYFISH",
  "MOTH",
  "RAKISH",
  "CRITICAL",
  "BEGUILING",
  "SHADOW",
  "ENFEEBLING",
  "GRASPING",
  "SEEKING",
]);
const ELEMENTS = {
  ACID: "强酸",
  COLD: "寒冷",
  ICE: "寒冰",
  FIRE: "火焰",
  LIGHTNING: "闪电",
  THUNDER: "雷鸣",
  POISON: "毒素",
  RADIANT: "光耀",
  NECROTIC: "黯蚀",
  PSYCHIC: "心灵",
  FORCE: "力场",
  BLUDGEONING: "钝击",
  PIERCING: "穿刺",
  SLASHING: "斩击",
  CHILL: "寒冷",
  WARM: "火焰",
};

function tokens(id) {
  return id
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean);
}

function variantKey(id) {
  return tokens(id)
    .filter(
      (token) =>
        !DROP_TOKENS.has(token) &&
        !ELEMENTS[token] &&
        !/^\d+$/.test(token),
    )
    .join("_");
}

function displayName(entry) {
  const name = entry?.DisplayName?.trim();
  if (!name || /^h[0-9a-f]{12,}/i.test(name)) return "";
  return name;
}

function distinguishingTexts(entries) {
  const texts = entries.map((entry) => (entry?.Description ?? "").trim());
  if (texts.some((text) => !text)) return null;
  let prefix = 0;
  while (
    prefix < texts[0].length &&
    texts.every((text) => text[prefix] === texts[0][prefix])
  )
    prefix++;
  let suffix = 0;
  while (
    suffix < texts[0].length - prefix &&
    texts.every(
      (text) => text[text.length - 1 - suffix] === texts[0][texts[0].length - 1 - suffix],
    )
  )
    suffix++;
  const unique = texts.map((text) =>
    text.slice(prefix, text.length - suffix).trim(),
  );
  if (
    unique.some((part) => !part || part.length > 12 || part.includes("<")) ||
    new Set(unique).size !== unique.length
  )
    return null;
  return unique;
}

function lineOf(step) {
  return (
    stats.record(step.path)?.line ??
    step.fields.find((field) => field.line)?.line ??
    Number.MAX_SAFE_INTEGER
  );
}

function reachable(start, adjacency) {
  const seen = new Set();
  const queue = [...(adjacency.get(start) ?? [])];
  for (const id of queue) {
    if (seen.has(id)) continue;
    seen.add(id);
    for (const next of adjacency.get(id) ?? []) queue.push(next);
  }
  return seen;
}

export function splitVariantTabs(steps, honour = false) {
  const damageSteps = steps.filter((step) => step.stage === "damage");
  if (!damageSteps.length) return null;
  const firstById = new Map();
  for (const step of damageSteps) {
    const id = entryId(step.path);
    if (!firstById.has(id)) firstById.set(id, step);
  }
  const damageIds = new Set(firstById.keys());
  const containers = new Set();
  for (const [id, step] of firstById) {
    const linked = new Set(
      step.fields
        .map((field) => field.target)
        .filter((target) => target && target !== id && damageIds.has(target)),
    );
    if (linked.size >= 2) containers.add(id);
  }
  for (const id of containers) firstById.delete(id);
  if (firstById.size < 2) return null;
  const keys = new Set([...firstById.keys()].map(variantKey));
  if (keys.size !== 1 || keys.has("")) return null;

  const entries = [...firstById.entries()].map(([id, step], index) => {
    const entry = stats.get(id, { honour });
    const power = Number(entry?.raw("PowerLevel"));
    return {
      id,
      step,
      entry,
      index,
      line: lineOf(step),
      suffix: Number(id.match(/_(\d+)(?:_|$)/)?.[1]) || 0,
      power: Number.isFinite(power) && power > 0 ? power : undefined,
    };
  });
  const numberedMode = entries.some((item) => item.suffix > 0);
  const spellLike = entries.every((item) =>
    ["SpellProperties", "InterruptContext", "SpellType"].some((field) =>
      Boolean(item.entry?.raw(field)),
    ),
  );
  const levels = entries.map((item) => item.power ?? (item.suffix || 1));
  const levelSet = new Set(levels);
  const sequentialSlots =
    numberedMode &&
    spellLike &&
    levelSet.size === entries.length &&
    Math.min(...levels) === 1 &&
    Math.max(...levels) <= 10 &&
    levels.every((level) => Number.isInteger(level)) &&
    [...Array(Math.max(...levels)).keys()].every((index) =>
      levelSet.has(index + 1),
    );
  const slotMode = entries.some((item) => item.power !== undefined) || sequentialSlots;
  entries.sort((a, b) => {
    if (slotMode) {
      const level = (item) => item.power ?? (item.suffix || 1);
      const difference = level(a) - level(b);
      if (difference) return difference;
    } else if (numberedMode) {
      const difference = a.suffix - b.suffix;
      if (difference) return difference;
    }
    return a.line - b.line || a.index - b.index || a.id.localeCompare(b.id);
  });

  const names = entries.map((item) => displayName(item.entry));
  const uniqueNames = new Set(names.filter(Boolean));
  const baseLabels = entries.map((item, index) => {
    if (slotMode) {
      const level = item.power ?? (item.suffix || 1);
      const name = names[index];
      const sameName =
        uniqueNames.size <= 1 || names.every((value) => value === name);
      return sameName ? `${level}环` : `${name || item.id} ${level}环`;
    }
    if (uniqueNames.size === entries.length && names.every(Boolean))
      return names[index];
    const element = tokens(item.id).find((token) => ELEMENTS[token]);
    return (
      (element ? ELEMENTS[element] : "") ||
      names[index] ||
      item.id.replace(/_/g, " ")
    );
  });
  const counts = new Map();
  for (const label of baseLabels)
    counts.set(label, (counts.get(label) ?? 0) + 1);
  const bareCounts = new Map();
  entries.forEach((item, index) => {
    if (!item.suffix)
      bareCounts.set(baseLabels[index], (bareCounts.get(baseLabels[index]) ?? 0) + 1);
  });
  const labelsByBase = new Map();
  baseLabels.forEach((base, index) => {
    if (!labelsByBase.has(base)) labelsByBase.set(base, []);
    labelsByBase.get(base).push(entries[index]);
  });
  const distinguishedByBase = new Map();
  for (const [base, items] of labelsByBase) {
    if (items.length < 2) continue;
    const texts = distinguishingTexts(items.map((item) => item.entry));
    if (!texts) continue;
    distinguishedByBase.set(
      base,
      new Map(items.map((item, index) => [item.id, texts[index]])),
    );
  }
  const baseSeen = new Map();
  const labels = baseLabels.map((base, index) => {
    if (counts.get(base) === 1) return base;
    const distinguished = distinguishedByBase.get(base)?.get(entries[index].id);
    if (distinguished) return `${base}（${distinguished}）`;
    const suffix = entries[index].suffix;
    if (suffix) return `${base} ${suffix}`;
    const occurrence = (baseSeen.get(base) ?? 0) + 1;
    baseSeen.set(base, occurrence);
    return (bareCounts.get(base) ?? 0) > 1 ? `${base} ${occurrence}` : base;
  });

  const stepIds = new Map();
  for (const step of steps) {
    const id = entryId(step.path);
    if (!stepIds.has(id)) stepIds.set(id, []);
    stepIds.get(id).push(step);
  }
  const forward = new Map();
  const reverse = new Map();
  const addLink = (map, from, to) => {
    if (!map.has(from)) map.set(from, new Set());
    map.get(from).add(to);
  };
  const knownIds = [...stepIds.keys()];
  const linkedFields = new Set();
  for (const step of steps) {
    const from = entryId(step.path);
    for (const field of step.fields) {
      if (field.target && stepIds.has(field.target)) {
        addLink(forward, from, field.target);
        addLink(reverse, field.target, from);
      }
      const key = from + "|" + field.field;
      if (linkedFields.has(key)) continue;
      linkedFields.add(key);
      const raw = stats.get(from, { honour })?.raw(field.field);
      if (typeof raw !== "string" || !raw) continue;
      for (const candidate of knownIds) {
        if (candidate === from || !raw.includes(candidate)) continue;
        addLink(forward, from, candidate);
        addLink(reverse, candidate, from);
      }
    }
  }
  const variantIds = new Set(entries.map((item) => item.id));
  const assigned = new Map();
  for (const id of stepIds.keys()) {
    if (variantIds.has(id)) continue;
    const owners = new Set();
    for (const found of reachable(id, forward))
      if (variantIds.has(found)) owners.add(found);
    for (const found of reachable(id, reverse))
      if (variantIds.has(found)) owners.add(found);
    assigned.set(id, owners.size === 1 ? [...owners][0] : null);
  }

  return entries.map((item, index) => ({
    id: item.id,
    label: labels[index],
    steps: steps.filter((step) => {
      const id = entryId(step.path);
      if (variantIds.has(id)) return id === item.id;
      const owner = assigned.get(id);
      return owner === null || owner === undefined || owner === item.id;
    }),
  }));
}
