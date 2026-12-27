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
  if (!e.SpellType) return "";
  if (e.SpellType === "Throw") return "throw";
  const spell = (e.SpellFlags || "").split(";").includes("IsSpell");
  const roll = e.SpellRoll || "";
  const types = new Set(
    [...roll.matchAll(/\bAttack\(AttackType\.(\w+)\)/g)].map(([, t]) =>
      t.replace(/^(Melee|Ranged)(OffHand)?/, "").replace(/Attack$/, ""),
    ),
  );
  if (types.size > 1 || /\bAttack\(/.test(part) || /\bAOE:/.test(part))
    return "";
  if (types.has("Weapon")) return spell ? "weaponSpell" : "weapon";
  if (types.has("Unarmed") && !spell) return "unarmed";
  if (types.has("Spell") && spell) return "spellAttack";
  if (
    !types.size &&
    spell &&
    /SavingThrow\(/.test(roll) &&
    !["SpellSuccess", "SpellFail", "SpellProperties"].some((f) =>
      e.raw(f)?.includes("Attack("),
    )
  )
    return "save";
  return "";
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
  // Curated status riders use the same all-channel placement as graph-focus.
  if (result.node === "status" && !key.startsWith("node:"))
    for (const c of graph.nodes.get(node).contexts) configured.add(c);
  const inferred = infer(entry, formula, part);
  // Hybrid attacks put their base weapon damage in the weapon partition.
  const channel = node === "attack" && inferred === "weaponSpell"
    ? "weapon" : inferred || clauseChannel(entry, formula, part);
  // Curated entries may deliberately span multiple parent attack channels.
  // Never pick the first placement of a duplicated key.
  const selected = configured.size && !configured.has(channel)
    ? [...configured].join(" ")
    : channel;
  return { source: entry.id, ref, node, formula, channel: selected };
}

function clauseChannel(entry, formula, part) {
  if (formula === "DealDamage(ThrownWeapon)") return "throw";
  if (formula === "DealDamage(UnarmedDamage)") return "unarmed";
  if (/^DealDamage\((MainWeapon|OffhandWeapon|ImprovisedWeapon)\)$/.test(formula))
    return "weapon";
  if (!entry.SpellType) return "";
  const spell = entry.SpellFlags?.split(";").includes("IsSpell");
  if (!spell) return "";
  const roll = entry.SpellRoll || "";
  if (/\bAttack\(/.test(part)) {
    if (/\bIF\(Attack\(AttackType\.(Melee|Ranged)SpellAttack\)\):/.test(part)) return "spellAttack";
    return "";
  }
  if (/\bSavingThrow\(/.test(roll) || (/\bAOE:/.test(part) && /\bSavingThrow\(/.test(part)))
    return "save";
  if (/^Attack\(AttackType\.(Melee|Ranged)SpellAttack,/.test(roll)) return "spellAttack";
  if (!roll && entry.SpellType === "Projectile" && !/\bSavingThrow\(/.test(part) &&
      !entry.raw("SpellSuccess") && !entry.raw("SpellFail")) return "missile";
  if (/^HeatMetal(Initial|Reapply)Check\(/.test(entry.SpellRoll)) return "save";
  return "";
}
