import { translateGrowth } from "../damage/growth.js";
import { graphEntries, levelMaps, stats } from "./stats.js";
import { descriptionEntries, isItem } from "../references/index.js";

function localizationText(text) {
  return text
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/?LSTag\b[^>]*>/gi, "");
}

export const damageTypes = {
  Acid: "强酸",
  Bludgeoning: "钝击",
  Cold: "寒冷",
  Fire: "火焰",
  Force: "力场",
  Lightning: "闪电",
  Necrotic: "黯蚀",
  Piercing: "穿刺",
  Poison: "毒素",
  Psychic: "心灵",
  Radiant: "光耀",
  Slashing: "挥砍",
  Thunder: "雷鸣",
  MainMeleeWeaponDamageType: "近战主手类型的",
  MainRangedWeaponDamageType: "远程主手武器类型的",
  MainWeaponDamageType: "主手武器类型的",
};

const modifiers = {
  WisdomModifier: "感知调整值",
  CharismaModifier: "魅力调整值",
  ConstitutionModifier: "体质调整值",
  StrengthModifier: "力量调整值",
  ProficiencyBonus: "熟练加值",
  MainMeleeWeapon: "近战主手伤害",
  MainRangedWeapon: "远程主手武器伤害",
};
function describeAmount(value) {
  return value
    .replace(/ClassLevel\(Druid\)\*4/g, "德鲁伊等级 × 4")
    .replace(/max\(1,\s*(?:Cause\.)?(\w+Modifier)\)/g, "$1（最低为 1）")
    .replace(
      /\b(?:Cause\.)?([A-Za-z]+Modifier|ProficiencyBonus|MainMeleeWeapon|MainRangedWeapon)\b/g,
      (raw, name) =>
        modifiers[name] ??
        (/^SpellcastingAbilityModifier$/i.test(name) ? "施法属性调整值" : raw),
    );
}

function formatParam(value) {
  const param = value?.trim();
  if (!param) return null;
  const damage = param.match(/^DealDamage\((.+),\s*(\w+)\)?$/);
  if (
    damage &&
    /^(MainMeleeWeapon|MainRangedWeapon)DamageType$/.test(damage[2]) &&
    damage[1].startsWith(damage[2].replace("DamageType", ""))
  )
    return describeAmount(damage[1]);
  if (damage && damageTypes[damage[2]])
    return describeAmount(damage[1]) + " " + damageTypes[damage[2]] + "伤害";
  const distance = param.match(/^Distance\(([\d.]+)\)$/);
  if (distance) return distance[1] + " 米";
  const hp = param.match(/^GainTemporaryHitPoints\((.*)\)$/);
  if (hp) return describeAmount(hp[1]) + " 点临时生命值";
  return describeAmount(param);
}

// Only the components following a weapon or unarmed strike are additional damage.
function extraDamage(list, descriptions) {
  const [strike, ...parts] = (list ?? "").split(";").map((part) => part.trim());
  if (
    !/^DealDamage\((?:Main(?:Melee|Ranged)Weapon|MartialArtsUnarmedDamage)\b/.test(
      strike,
    )
  )
    return [];
  const result = [];
  for (const part of parts) {
    const match = part.match(
      /^DealDamage\((\d+d\d+|\d+|ProficiencyBonus),\s*(\w+)\)$/,
    );
    if (!match || !damageTypes[match[2]]) continue;
    const amount = describeAmount(match[1]) + " " + damageTypes[match[2]];
    if (!descriptions.some((text) => text.includes(amount)))
      result.push("+" + amount);
  }
  return result;
}

// A status can delegate the duration to an attached passive.
function statusDuration(data, honour, store) {
  const actions = (data.Passives ?? "")
    .split(";")
    .map((id) => store.get(id, { honour })?.StatsFunctors ?? "");
  const durations = actions.flatMap((action) =>
    [...action.matchAll(/\bApplyStatus\(\w+,\s*100,\s*(\d+)\)/g)].map(
      (m) => m[1],
    ),
  );
  return durations.length === 1 ? durations[0] : null;
}

function flatWeaponBonus(list, descriptions) {
  return (list ?? "").split(";").flatMap((part) => {
    const match = part
      .trim()
      .match(/(?:^|:)WeaponDamage\((\d+d\d+|\d+),\s*(\w+)\)$/);
    if (
      !match ||
      !damageTypes[match[2]] ||
      descriptions.some((t) => t.includes(match[1]))
    )
      return [];
    return ["+" + match[1] + " " + damageTypes[match[2]]];
  });
}

export function localizedVariantGroups(id, honour) {
  const entry = stats.get(id, { honour });
  if (!entry) return null;
  const groups = collectGroups([entry], new Set([id]), honour);
  return groups.length ? groups : null;
}

export function localizedGroups(
  key,
  source,
  honour,
  view = graphEntries(key, source, honour),
) {
  const { ids: primary, textIds: ids, textEntries } = view;
  return collectGroups(descriptionEntries(textEntries, ids), primary, honour);
}

export function collectGroups(entries, primary, honour, store = stats, includeItems = false, maps = levelMaps, includeParams = false) {
  const groups = new Map();
  // Keep text plain for searching and deduplication. Associate spans only with
  // the retained description, not with another line that contains the same digits.
  const spans = new WeakMap();
  for (const data of entries) {
    const id = data.id;
    const texts = new Map();
    for (const field of ["DisplayName", "Description", "ExtraDescription"]) {
      if (!includeItems && isItem(data) && field !== "DisplayName") continue;
      if (data.origin(field)?.text) texts.set(field, data[field]);
    }
    if (!texts.size) continue;
    const name = localizationText(texts.get("DisplayName") ?? "").trim();
    const descriptions = [];
    const substitutions = new Map();
    for (const field of ["Description", "ExtraDescription"]) {
      if (!texts.has(field)) continue;
      const values = data[field + "Params"]?.split(";") ?? [];
      const text = localizationText(texts.get(field));
      const ranges = [];
      let delta = 0;
      const resolved = text.replace(/\[(\d+)\]/g, (token, index, offset) => {
        const after = text.slice(offset + token.length);
        let raw = values[Number(index) - 1]?.trim();
        let param = formatParam(raw);
        if (!param && after.startsWith("回合")) {
          param = statusDuration(data, honour, store);
          if (param) raw = "关联被动的持续回合";
        }
        if (!param && Number(index) > values.length && values.length) {
          raw = values[values.length - 1].trim();
          param = formatParam(raw);
        }
        if (param && /^(?:额外)?伤害/.test(after)) param = param.replace(/伤害$/, "");
        const replacement = param || "（参数 " + index + " 未在本条目定义）";
        const start = offset + delta;
        if (includeParams && param) ranges.push([start, start + param.length, token, raw]);
        delta += replacement.length - token.length;
        return replacement;
      });
      if (resolved.trim()) {
        descriptions.push(resolved);
        if (ranges.length) substitutions.set(resolved, ranges);
      }
    }
    const bonus = primary.has(id)
      ? [
          ...extraDamage(data.TooltipDamageList, descriptions),
          ...flatWeaponBonus(
            isItem(data) ? data.DefaultBoosts : data.Boosts,
            descriptions,
          ),
        ]
      : [];
    if (!bonus.length && !descriptions.length) continue;
    const groupKey = JSON.stringify([name, bonus]);
    if (!groups.has(groupKey))
      groups.set(groupKey, { name, bonus, descriptions: [] });
    const group = groups.get(groupKey);
    for (const text of descriptions)
      if (!group.descriptions.some((previous) => previous.includes(text))) {
        group.descriptions = group.descriptions.filter(
          (previous) => !text.includes(previous),
        );
        group.descriptions.push(text);
        if (substitutions.has(text)) {
          if (!spans.has(group)) spans.set(group, new Map());
          spans.get(group).set(text, substitutions.get(text));
        }
      }
  }
  const seen = new Set();
  return [...groups.values()].filter((group) => {
    const signature = JSON.stringify([group.bonus, group.descriptions]);
    if (seen.has(signature) && group.descriptions.length) return false;
    seen.add(signature);
    // Deduplicate by the original expressions before shortening the labels.
    group.descriptions = group.descriptions.map((text, i) => {
      const growth = [];
      const label = translateGrowth(text, maps, growth);
      if (growth.length) (group.growth ??= [])[i] = growth;
      const ranges = spans.get(group)?.get(text);
      if (ranges) {
        const position = n => growth.length ? translateGrowth(text.slice(0,n), maps, []).length : n;
        (group.params ??= [])[i] = ranges.map(([a,b,token,raw]) =>
          [position(a), position(b), token, raw]);
      }
      return label;
    });
    return true;
  });
}
