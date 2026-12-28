import { displayNode } from "./node-names.js";

// Keep failure evidence for code highlighting and audits, but not for links.
// A negated saving throw inside a success field remains a valid condition.
export function linkable(ref) {
  return !/^(?:SpellFail|OriginSpellFail|OnApplyFail|OnTickFail|Failure)#/.test(ref);
}

const boostChannels = new Map([
  ["WeaponDamage()", "weapon"],
  ["CharacterWeaponDamage()", "weapon"],
  ["CharacterUnarmedDamage()", "unarmed"],
  ["EntityThrowDamage()", "throw"],
]);
export function infer(e, formula, part) {
  if (boostChannels.has(formula)) return boostChannels.get(formula);
  if (formula === "status") return "other";
  if (!e.SpellType) return "";
  if (e.SpellType === "Throw") return "throw";
  const flags = (e.SpellFlags || "").split(";");
  const spell = flags.includes("IsSpell");
  // A local attack or a secondary area save can have a different roll.
  const local = /\bAttack\(/.test(part);
  const areaSave = /\bAOE:/.test(part) && /\bSavingThrow\(/.test(part);
  const roll = local ? part : areaSave ? "" : e.SpellRoll || "";
  const types = new Set(
    [...roll.matchAll(/\bAttack\(\s*AttackType\.(\w+)\s*(?=[,)])/g)].map(([, t]) =>
      t.replace(/^(Melee|Ranged)(OffHand)?/, "").replace(/Attack$/, "")),
  );
  if (types.size > 1) return "";
  if (types.has("Weapon")) return spell ? "weaponSpell" : "weapon";
  if (types.has("Unarmed") && !spell) return "unarmed";
  if (types.has("Spell")) return spell ? "spellAttack" : "attack";
  if (/\bAttack\(/.test(roll)) return "";
  if (!spell) {
    const base = baseChannel(formula);
    if (/SavingThrow\(/.test(roll) && (base === "weapon" || flags.includes("IsDefaultWeaponAction")))
      return "weaponSave";
    if (base) return base;
    if (flags.includes("IsDefaultWeaponAction")) return "weapon";
    // IsAttack() reads HitDescription.AttackType, not the spell flags.
    if (flags.includes("IsSwarmAttack") && !/SavingThrow\(/.test(roll)) return "";
  }
  if (!areaSave && !/SavingThrow\(/.test(roll) &&
      (flags.includes("IsAttack") || ["SpellSuccess", "SpellFail", "SpellProperties"]
        .some(f => e.raw?.(f)?.match(/\bAttack\s*\(/)))) return "";
  return spell ? "spellNormal" : "other";
}

// Counter links show the union of possible incoming channels. This is not
// evidence that SWAP copies an attack record or applies every highlighted bonus.
function counterChannels(entry, part, contexts) {
  if (entry.StatsFunctorContext !== "OnAttacked") return "";
  const condition = [entry.Conditions, part.split("DealDamage(")[0]].join(" ");
  if (/\bnot\s+Is(?:MeleeAttack|Attack|Spell|SavingThrow)\s*\(|\bor\b.*\bIs(?:MeleeAttack|Attack|Spell|SavingThrow)\s*\(/.test(condition))
    return "";
  const melee = /\bIsMeleeAttack\(\)/.test(condition);
  const attack = melee || /\bIsAttack\(\)/.test(condition);
  const spell = /\bIsSpell\(\)/.test(condition);
  if (!attack && !spell && !/\bIsSavingThrow\(\)/.test(condition)) return "";
  return [...contexts].filter(c =>
    (!attack || !["other", "spellNormal", "weaponSave"].includes(c)) &&
    (!melee || c !== "throw") &&
    (!spell || ["weaponSpell", "spellAttack", "spellNormal"].includes(c))
  ).join(" ");
}

// A proof belongs to the effective entry, even if its field came from using.
// Keep each occurrence distinct. A title or a graph key can cover several rolls.
export function targetFor(graph, entry, key, ref, result, part) {
  const node = displayNode(result.node);
  const formula = result.formula === "status" ? "DealDamage(n)" : result.formula;
  const group = graph.nodes.get(node).groups.find(([f]) => f === formula);
  const configured = new Set();
  for (const [id, , channels] of group?.[1] ?? []) {
    if (id === key) for (const c of channels) configured.add(c);
  }
  if (result.node === "status") configured.add("other");
  if (formula === "DealDamage(SWAP)" && !configured.size)
    return { source: entry.id, ref, node, formula,
      channel: counterChannels(entry, part, graph.nodes.get(node).contexts) };
  const inferred = infer(entry, formula, part);
  // Hybrid attacks put their base weapon damage in the weapon partition.
  const channel = node === "attack" && inferred === "weaponSpell"
    ? "weapon" : inferred || baseChannel(formula);
  // Curated entries may deliberately span multiple parent attack channels.
  // Never pick the first placement of a duplicated key.
  const selected = configured.size && !configured.has(channel)
    ? [...configured].join(" ")
    : channel;
  return { source: entry.id, ref, node, formula, channel: selected };
}

export function baseChannel(formula) {
  if (formula === "DealDamage(ThrownWeapon)") return "throw";
  if (formula === "DealDamage(UnarmedDamage)") return "unarmed";
  if (/^DealDamage\((MainWeapon|OffhandWeapon|ImprovisedWeapon)\)$/.test(formula))
    return "weapon";
  return "";
}
