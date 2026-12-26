import { isDamageClause } from "../references/index.js";

const expected = {
  attackBonus:
    /\b(?:WeaponDamage|CharacterWeaponDamage|CharacterUnarmedDamage|EntityThrowDamage)\(/,
  taken: /\bDamageTakenBonus\(/,
  bonus: /\bDamageBonus\(/,
  restricted:
    /\bDealDamage\([^;]*,\s*true(?:,\s*false(?:,\s*(?:true|false))?)?\)/,
  terminal: /\bDealDamage\([^;]*true,\s*true\)/,
};
export function nodePattern(node) {
  return expected[node] ?? /\bDealDamage\(/;
}

export function isStrictOrProportionalWeaponDamage(amount) {
  if (!/\b(?:MainMeleeWeapon|MainRangedWeapon|MainWeapon)\b/.test(amount))
    return false;
  return !/[+-]/.test(amount);
}

// Match the actual group selected by getGraph(mode), not a substring of a
// different functor (e.g. WeaponDamage inside CharacterWeaponDamage).
const first = {
  MainWeapon: /^(?:\(*max\([^,]+,\s*)?Main(?:Melee|Ranged)?Weapon\b/,
  OffhandWeapon: /^(?:max\([^,]+,\s*)?Offhand(?:Melee|Ranged)?Weapon\b/,
  UnarmedDamage: /^(?:MartialArts)?UnarmedDamage\b/,
  ImprovisedWeapon: /^ImprovisedWeapon\b/,
  ThrownWeapon: /^ThrownWeapon\b/,
  SWAP: /^(?:SWAP|OBSERVER_SOURCE)\s*,/,
};
const boosts = new Set([
  "WeaponDamage()",
  "CharacterWeaponDamage()",
  "CharacterUnarmedDamage()",
  "EntityThrowDamage()",
  "DamageBonus()",
  "DamageTakenBonus()",
]);

// Commas inside max(), LevelMapValue(), etc. do not occupy argument slots.
export function argumentsOf(call) {
  let depth = 0,
    start = 0;
  const args = [];
  for (let i = 0; i < call.length; i++) {
    if (!depth && (call[i] === "," || call[i] === ")")) {
      args.push(call.slice(start, i).trim());
      if (call[i] === ")") break;
      start = i + 1;
    } else if (call[i] === "(") depth++;
    else if (call[i] === ")") depth--;
  }
  return args;
}

export function matchesFormula(formula, field, part, entry) {
  if (!isDamageClause(field, part)) return false;
  if (boosts.has(formula)) {
    const node =
      formula === "DamageBonus()"
        ? "bonus"
        : formula === "DamageTakenBonus()"
          ? "taken"
          : "attackBonus";
    return (
      nodePattern(node).test(part) &&
      new RegExp("\\b" + formula.slice(0, -2) + "\\(").test(part)
    );
  }
  if (!nodePattern("full").test(part)) return false;
  const call = part.match(/\bDealDamage\s*\(\s*(.*)/s)?.[1];
  if (!call) return false;
  if (formula === "status") return true;
  if (formula === "OnDamage")
    return (
      field === "OnApplyFunctors" ||
      (field === "StatsFunctors" &&
        /\bOnDamaged?\b/.test(entry?.StatsFunctorContext))
    );
  const kind = formula.match(/^DealDamage\((.+)\)$/)?.[1];
  if (!kind) return false;
  if (first[kind]) return first[kind].test(call);
  const args = argumentsOf(call);
  const excluded = /^true$/i.test(args[6]);
  const disabled = /^true$/i.test(args[7]);
  if (kind === "ExcludeDamageBonus")
    return nodePattern("restricted").test(part) && excluded && !disabled;
  if (kind === "ExcludeDamageBonus, DisableOnDamage")
    return nodePattern("terminal").test(part) && excluded && disabled;
  return (
    kind === "n" &&
    !excluded &&
    !disabled &&
    !isStrictOrProportionalWeaponDamage(args[0] ?? "") &&
    !Object.entries(first).some(
      ([key, pattern]) => key !== "MainWeapon" && pattern.test(call),
    )
  );
}

// A link is justified by a specific clause in a winning field. The client
// checks visibility separately when the user expands inherited fields.
export function damageProof(entry, steps, formulas) {
  const proof = new Set();
  for (const step of steps) {
    if (step.stage !== "damage") continue;
    const targets = new Set(
      step.fields.filter((f) => f.line && f.target).map((f) => f.target),
    );
    const candidates = [];
    for (const field of new Set(step.fields.map((f) => f.field))) {
      const origin = entry.origin(field);
      if (
        origin?.path !== step.path ||
        !origin.line ||
        !step.fields.some((f) => f.field === field && f.line === origin.line)
      )
        continue;
      origin.value.split(";").forEach((part, i) => {
        if (!isDamageClause(field, part)) return;
        const targeted = part
          .split(/[^\w-]+/)
          .some((token) => targets.has(token));
        candidates.push({ field, i, part, targeted });
      });
    }
    // Shared spells such as Throw_Throw carry several riders in different fields.
    const scoped = candidates.some((c) => c.targeted);
    for (const { field, i, part, targeted } of candidates)
      if (
        (!scoped || targeted) &&
        formulas.some((f) => matchesFormula(f, field, part, entry))
      )
        proof.add(field + "#" + i);
  }
  return [...proof];
}
