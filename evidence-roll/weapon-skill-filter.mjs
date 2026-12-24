import { unavailable } from "./unavailable.mjs";
import { stats } from "./local-stats.mjs";

const EXECUTABLE_FIELDS = [
  "SpellSuccess",
  "SpellProperties",
  "WeaponFunctors",
  "Boosts",
  "DefaultBoosts",
  "StatsFunctors",
];

// 少量手工例外：主筛选无法表达的明确保留/排除项
export const WEAPON_SKILL_EXCEPTIONS = new Map([
  // 特殊机制无法被通用 damage 调用筛选捕获时：id -> 保留原因
]);

export const WEAPON_SKILL_EXCLUSIONS = new Map([
  // 诗人剑舞变体虽然把激励骰并入武器伤害，但明确只收录默认武器动作华舞
  ["Target_BladeFlourish_Defensive", "诗人剑舞华舞变体，不收录"],
  ["Projectile_BladeFlourish_Defensive", "诗人剑舞华舞变体，不收录"],
  ["Target_BladeFlourish_Mobile", "诗人剑舞华舞变体，不收录"],
  ["Projectile_BladeFlourish_Mobile", "诗人剑舞华舞变体，不收录"],
  ["Zone_BladeFlourish_Slashing", "诗人剑舞华舞变体，不收录"],
  ["Projectile_BladeFlourish_Slashing", "诗人剑舞华舞变体，不收录"],
]);

function stripBalanced(text, prefix) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const idx = text.indexOf(prefix, i);
    if (idx < 0) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, idx);
    let j = idx + prefix.length;
    let depth = 1;
    while (j < text.length && depth > 0) {
      if (text[j] === "[") depth += 1;
      else if (text[j] === "]") depth -= 1;
      j += 1;
    }
    i = j;
  }
  return out;
}

export function extractDamageCalls(text) {
  const calls = [];
  for (const match of text.matchAll(/\b(?:DealDamage|WeaponDamage)\(/g)) {
    let i = match.index + match[0].length;
    let depth = 1;
    let arg = "";
    while (i < text.length && depth > 0) {
      const ch = text[i];
      if (ch === "(") depth += 1;
      else if (ch === ")") depth -= 1;
      if (depth > 0) arg += ch;
      i += 1;
    }
    calls.push(arg);
  }
  return calls;
}

function firstArg(arg) {
  let depth = 0;
  for (let i = 0; i < arg.length; i += 1) {
    const ch = arg[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    else if (ch === "," && depth === 0) return arg.slice(0, i).trim();
  }
  return arg.trim();
}

export function damageAmounts(id) {
  const entry = stats.get(id);
  if (!entry) return [];
  const text = EXECUTABLE_FIELDS.map((field) => String(entry.raw(field) || "")).join(";");
  const cleaned = stripBalanced(text, "CastOffhand[");
  return extractDamageCalls(cleaned).map(firstArg);
}

// 只把“伤害值严格等于主手武器”或“主手武器按比例缩放”的调用视为没有额外伤害机制
export function isStrictOrProportionalWeaponDamage(amount) {
  if (!/\b(?:MainMeleeWeapon|MainRangedWeapon|MainWeapon)\b/.test(amount)) return false;
  return !/[+-]/.test(amount);
}

export function isDifferentDamageMechanism(id) {
  if (unavailable.has(id) || WEAPON_SKILL_EXCLUSIONS.has(id)) return false;
  if (WEAPON_SKILL_EXCEPTIONS.has(id)) return true;
  const amounts = damageAmounts(id);
  return amounts.some((amount) => !isStrictOrProportionalWeaponDamage(amount));
}
