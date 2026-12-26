import { argumentsOf } from "./match.js";
import { damageTypes } from "../../src/localized-groups.js";
import { levelMaps } from "../../src/stats.js";

const terms = {
  MainMeleeWeapon: "近战主手",
  MainRangedWeapon: "远程主手",
  OffhandMeleeWeapon: "近战副手",
  OffhandRangedWeapon: "远程副手",
  ThrownWeapon: "投掷武器",
  MainWeapon: "主手武器",
  UnarmedDamage: "徒手伤害",
  ImprovisedWeapon: "临时武器",
  UnarmedMeleeAbilityModifier: "徒手属性调整值",
  Level: "等级",
  CurrentHP: "当前生命值",
  CharismaModifier: "魅力调整值",
  ConstitutionModifier: "体质调整值",
  WisdomModifier: "感知调整值",
  StrengthModifier: "力量调整值",
  IntelligenceModifier: "智力调整值",
  DexterityModifier: "敏捷调整值",
  SpellCastingAbilityModifier: "施法属性调整值",
  SpellPowerLevel: "法术环位",
  ProficiencyBonus: "熟练加值",
};

function amount(raw, maps) {
  return raw
    .replace(/\s/g, "")
    .replace(/^\((max\(.*\)|\d+d\d+|\d+d\d+\/2)\)$/i, "$1")
    .replace(/LevelMapValue\((\w+)\)/g, (match, key) => {
      const levels = maps[key]?.levels;
      if (!levels) return match;
      const values = [...new Set(Object.values(levels))];
      return values.length > 2
        ? values[0] + "–" + values.at(-1)
        : values.join("／");
    })
    .replace(/\bmax\((\d+),([^(),]+)\)/g, (_, min, value) =>
      Number(min) <= 1 ? value : value + "（至少 " + min + "）")
    .replace(
      "max(DexterityModifier,StrengthModifier)",
      "敏捷或力量调整值（取高）",
    )
    .replace("ResourceRoll(BardicInspiration,1)", "吟游激励骰")
    .replace(/\bmax\((SpellCastingAbilityModifier),[01]\)/g, "$1")
    .replace(/\bOwner\./g, "持有者的")
    .replace("ClassLevel(Sorcerer)", "术士等级")
    .replace("ClassLevel(Paladin)", "圣武士等级")
    .replace("ClassLevel(Cleric)", "牧师等级")
    .replace("MAG_CHARGED_LIGHTNING.Duration", "闪电充能层数")
    .replace("MAG_FIRE_HEAT.Duration", "灼热层数")
    .replace(/\b(?:Cause\.)?(\w+)\b/g, (raw, k) => terms[k] ?? raw)
    .replace(/(\d)D(\d)/g, "$1d$2")
    .replace(/\*/g, " × ")
    .replace(/\+/g, " + ")
    .replace(/\//g, " ÷ ");
}

// One pair per proof, in the same order. Never derive damage from tooltip dice.
export function damageLabel(part, maps = levelMaps) {
  const call = part.match(
    /\b(DealDamage|CharacterWeaponDamage|WeaponDamage|CharacterUnarmedDamage|EntityThrowDamage|DamageBonus|DamageTakenBonus)\s*\((.*)/s,
  );
  if (!call) throw new Error("Missing damage call in " + part);
  const args = argumentsOf(call[2]);
  const self = args[0] === "SELF";
  if (self || ["SWAP", "OBSERVER_SOURCE"].includes(args[0])) args.shift();
  const [raw, type] = args;
  const weapon = type?.endsWith("DamageType") && terms[type.slice(0, -10)];
  const value = amount(raw, maps);
  const attribute = weapon
    ? value.includes(weapon)
      ? ""
      : "随" + weapon
    : damageTypes[type] || type || "";
  return [(self ? "自身 " : "") + value, attribute];
}
