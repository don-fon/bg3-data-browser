import { parseCondition } from "./conditions.js";
import { closingParen } from "./functor.js";
import { infer } from "./graph-target.js";

const weapon = ["weapon", "weaponSpell"];
const melee = [...weapon, "unarmed", "attack", "spellAttack"];
const attack = [...melee, "throw"];
const spell = ["spellNormal", "spellAttack", "weaponSpell"];
const gates = new Map([
  ["IsAttack", attack], ["IsMeleeAttack", melee], ["IsRangedAttack", attack],
  ["IsWeaponAttack", weapon], ["IsMainHandWeaponAttack", weapon],
  ["IsOffHandAttack", weapon], ["IsRangedWeaponAttack", weapon],
  ["AttackedWithPassiveSourceWeapon", weapon],
  ["IsUnarmedAttack", ["unarmed", "throw"]],
  ["IsThrowAttackRoll", ["throw"]], ["IsSpell", spell],
  ["IsCriticalMiss", attack], ["IsMiss", attack],
]);

// Predicates on the participants, hit result or resources don't select a
// channel. An unreviewed predicate must not silently open the whole graph.
const neutral = new Set(`
  IsCharismaModifierPositive HasDamageEffectFlag IsRedirectedDamage Tagged
  HasHPPercentageWithoutTemporaryHPLessThan Character HasHPPercentageWithoutTemporaryHPEqualOrMoreThan
  Dead SizeEqualOrGreater HasStatus Self IsKillingBlow AnyEntityIsItem IsCritical
  IsHit IsDivineStrike IsAbleToReact Item IsDivineSmite UndeadOrFiend HasObscuredState
  Enemy HasDamageDoneForType IsDischargingLightning context.HasContextFlag IsDamageTypeCold
  HasHPPercentageWithoutTemporaryHPEqualOrLessThan IsCantrip HasAllyWithinRange SavingThrow
  Unarmed HasActionResource IsInSunlight WieldingFinesseWeaponInSpecificHand WieldingWeapon
  HasPassive HasAdvantage HasEnemyWithinRange HasMaxHP
`.trim().split(/\s+/));

// Compute possible channels, not whether the hit meets the remaining conditions.
// Negating a specific spell ID cannot exclude its entire channel.
function allows(expr, channel, get, negated = false) {
  const { kind, args, name } = expr;
  if (kind === "group") return allows(args[0], channel, get, negated);
  if (kind === "not") return allows(args[0], channel, get, !negated);
  if (kind === "and" || kind === "or") {
    const values = args.map(a => allows(a, channel, get, negated));
    const all = (kind === "and") !== negated;
    if (values.includes(!all)) return !all;
    return values.includes(undefined) ? undefined : all;
  }
  if (kind !== "call") return;
  if (neutral.has(name)) return true;
  if (name === "SpellId") {
    if (negated) return true;
    const id = args[0]?.raw.match(/^['"]([^'"]+)['"]$/)?.[1];
    const action = id && get(id);
    const scope = action?.SpellType && infer(action, "", "");
    return scope ? scope === channel : undefined;
  }
  let scopes = gates.get(name);
  if (name === "HasSpellFlag" && args[0]?.raw === "SpellFlags.Spell") scopes = spell;
  if (name === "IsAttackType") {
    if (/^AttackType\.(Melee|Ranged)(OffHand)?WeaponAttack$/.test(args[0]?.raw)) scopes = weapon;
    if (args[0]?.raw === "AttackType.MeleeUnarmedAttack") scopes = ["unarmed"];
    // Throw and ordinary ranged unarmed projectiles share this attack type.
    if (args[0]?.raw === "AttackType.RangedUnarmedAttack") scopes = ["unarmed", "throw"];
  }
  if (!scopes) return;
  // Only negate predicates that cover a complete graph channel.
  if (negated && !["IsSpell", "IsWeaponAttack", "IsAttack"].includes(name)) return true;
  return scopes.includes(channel) !== negated;
}

export function triggerChannels(entry, target, part, contexts, get, eventSources) {
  if (entry.SpellType) return "";
  const field = target.ref.split("#")[0];
  const reaction = field === "Properties";
  const boost = field === "Boosts";
  const event = field === "StatsFunctors";
  const weaponHit = field === "WeaponFunctors";
  if (field === "OnApplyFunctors" && target.node === "passive") {
    const union = new Set();
    for (const source of eventSources?.get(entry.id) ?? []) {
      const selected = triggerChannels(source.entry, { ref: "StatsFunctors" }, source.part, contexts, get);
      if (!selected) return "";
      for (const c of selected.split(" ")) union.add(c);
    }
    contexts = union;
  } else if (!(reaction || boost || event || weaponHit)) return "";
  const conditions = [];
  if (boost) conditions.push(entry.raw("BoostConditions"));
  if (event || reaction) conditions.push(entry.raw("Conditions"));
  const local = /\bIF\s*\(/.exec(part);
  if (local) {
    const start = local.index + local[0].length;
    const end = closingParen(part, start);
    if (end < 0) return "";
    conditions.push(part.slice(start, end));
  }
  let tests;
  try {
    tests = conditions.filter(Boolean).map(c => parseCondition(c.replace(/;\s*$/, "")));
  } catch (error) {
    if (error instanceof SyntaxError) return "";
    throw error;
  }
  const selected = [];
  for (const channel of contexts) {
    // Weapon reactions attach to the original weapon hit. The hybrid
    // partition represents the separate spell rider, not that hit.
    if (reaction && channel === "weaponSpell") continue;
    if (weaponHit && !weapon.includes(channel)) continue;
    if (event && entry.StatsFunctorContext === "OnAttack" && !attack.includes(channel)) continue;
    const matches = tests.map(t => allows(t, channel, get));
    if (matches.includes(false)) continue;
    if (matches.includes(undefined)) return "";
    selected.push(channel);
  }
  return selected.join(" ");
}
