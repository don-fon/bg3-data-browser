// Pick sources once for the whole graph. A key can move between nodes or
// occur in several formulas. Keep only placements supplied by the active mode.
const preferred = [
  "MainHandAttack", "Zone_ConjureBarrage_Melee", "Target_Topple", "Target_PommelStrike", "Target_OffhandAttack",
  "Flurry_of_Blows", "Throw", "Magic_Missile", "Eldritch_Blast", "DivineSmiteLow", "Arrow_of_Lightning",
  "Fangs_of_the_Fire_Snake", "BanishingSmiteRanged", "batch:Target_BoomingBlade_ClassSpell",
  "batch:MAG_Thunder_Reverberation", "batch:BURNING",
  "Titanstring_Bow", "batch:MAG_SPELLBLADE_ACID_ENERGY",
  "Target_MAG_WeaponAction_Taxblade", // Only standard weapon example for the restricted segment.
  "batch:ArmorOfAgathys", "batch:Interrupt_TAD_PsionicBacklash",
  "Elemental_Cleaver", "batch:MAG_LIGHTNING_THROW", "Sneak_Attack", "ForcefulSneak", "Colossus_Slayer",
  "Dip", "Caustic_Band", "Hunters_Mark", "BrawlerUnarmed", "Ring_of_Flinging", "batch:Rage_Rage_Boosts",
  "Callous_Glow_Ring", "Agonising_Blast", "Potent_Robe", "Spellmight_Gloves", "Hex", "Phalar_Aluve_Shriek", "Gaping_Wounds",
];

// Reviewed graph aliases, including merged and split versions across modes.
// Never infer a family from similar names or the skill that hosts a rider.
const families = [
  ["DivineSmite", "DivineSmiteLow", "DivineSmiteHigh", "DivineSmiteReaction"],
  ["ActiveSneak", "Sneak_Attack"],
  ["BrawlerUnarmed", "BrawlerThrow"],
  ["Hunters_Mark", "HuntersMarkThrow"],
  ["LightningDischarge", "Lightning_Charges"],
  ["Crimson_Mischief", "Crimson_Mischief_Vicious"],
  ["Branding_Smite", "batch:Target_Smite_Branding"],
  ["BanishingSmiteMelee", "BanishingSmiteRanged"],
  ["batch:Target_Smite_Searing", "batch:SEARING_SMITE"],
  ["batch:Target_BoomingBlade_ClassSpell", "batch:BOOMING_BLADE_DAMAGE"],
  ["batch:ELEMENTAL_CLEAVER_ACID", "Elemental_Cleaver"],
  ["batch:MAG_CHARGED_LIGHTNING_LIGHTNING_WEAPON", "batch:MAG_LIGHTNING_THROW"],
  ["batch:FANGS_OF_THE_FIRE_SNAKE", "Fangs_of_the_Fire_Snake"],
  ["Divine_Strike", "batch:Interrupt_DivineStrike_Cold", "Target_DivineStrike_Melee_War",
    "Projectile_DivineStrike_Ranged_War"],
  ["Zone_ConjureBarrage_Melee", "Zone_ConjureBarrage_Ranged"],
  ["Target_OffhandAttack", "Projectile_OffhandAttack"],
  ...["ManeuveringAttack", "DistractingStrike", "DisarmingAttack", "MenacingAttack",
    "TripAttack", "GoadingAttack", "PushingAttack", "DreadAmbusher"]
    .map(action => ["Target_" + action, "Projectile_" + action]),
];

// Pair only reviewed siblings within the same formula and channel row.
const familyByKey = new Map(families.flatMap(group => group.map(key => [key, group])));
const rangeSuffix = /\s*(?:·|[（(])\s*(近战|远程)(?:武器)?\s*[）)]?$/u;
function exampleName(name) {
  return name.replace(rangeSuffix, "·$1").replace(/\s*·\s*/gu, "·").replace(/·(武器|徒手|投掷)$/u, "");
}

function mergeRanges(entries) {
  const result = [];
  for (const entry of entries) {
    const suffix = entry.name.match(rangeSuffix);
    const family = familyByKey.get(entry.key);
    if (!suffix || !family) {
      result.push(entry);
      continue;
    }
    const name = entry.name.slice(0, suffix.index);
    const pair = result.find(e => family.includes(e.key) && !e.variants &&
      e.name.replace(rangeSuffix, "") === name && e.name.match(rangeSuffix)?.[1] &&
      e.name.match(rangeSuffix)[1] !== suffix[1] &&
      e.contexts.size === entry.contexts.size && [...e.contexts].every(c => entry.contexts.has(c)));
    if (!pair) result.push(entry);
    else {
      const variants = suffix[1] === "远程" ? [pair, entry] : [entry, pair];
      result[result.indexOf(pair)] = { ...variants[0], name, variants,
        items: variants.flatMap(v => v.items) };
    }
  }
  // Use raw names for pairing, then normalize even siblings in separate nodes.
  return result.map(entry => ({ ...entry, name: exampleName(entry.name) }));
}

// Count merged display entries before filtering, then share all selected keys across modes.
export function defaultExampleKeys(honourEntries, standardEntries) {
  const keys = new Set(preferred);
  for (const entries of [honourEntries, standardEntries]) {
    for (const [node, groups] of entries) {
      for (const [formula, items] of groups) {
        for (const row of exampleRows(node, formula, items)) {
          if (row.examples.length <= 2 || (entries === honourEntries && node === "passive"))
            for (const [key] of row.members) keys.add(key);
        }
      }
    }
  }
  for (const key of keys)
    for (const alias of familyByKey.get(key) ?? []) keys.add(alias);
  return keys;
}

export function withFocusedExample(defaults, key) {
  if (!key || defaults.has(key)) return defaults;
  return new Set([...defaults, ...(familyByKey.get(key) ?? [key])]);
}

export const types = {
  weapon: "武器",
  unarmed: "徒手",
  throw: "投掷",
  spell: "法术",
  weaponSpell: "法术·武器",
  other: "其他",
  incomingAttack: "随原攻击",
  incomingSpell: "随原法术",
  any: "通用",
  weaponThrow: "武器／投掷",
};
// Keep precise channels on each link even when the display row is shared.
export function labelFor(scopes, id, isSwap) {
  if (isSwap) return scopes.has("spellNormal") ? "incomingSpell" : "incomingAttack";
  const rider = ["passive", "bonus", "attackBonus"].includes(id);
  const fallback = rider ? "any" : "other";
  if (scopes.size === 2 && scopes.has("throw") && scopes.has("weapon"))
    return "weaponThrow";
  if (scopes.has("weapon") && scopes.has("spellAttack")) return fallback;
  if (scopes.has("spellAttack") || scopes.has("spellNormal"))
    return id === "attack" ? "weaponSpell" : "spell";
  const [context] = scopes;
  if (context === "weaponSave") return "weapon";
  if (!context || context === "other" || context === "attack") return fallback;
  return context;
}

// A row can contain several roll types under the same human-readable label.
// Keep the full membership and channel set even if only one example is shown.
export function exampleRows(id, formula, items, keys) {
  const rows = new Map();
  for (const item of items) {
    const [key, name, scopes] = item;
    const type = labelFor(scopes, id, formula === "DealDamage(SWAP)");
    if (!rows.has(type)) rows.set(type, { type, entries: new Map(), contexts: new Set() });
    const row = rows.get(type);
    if (!row.entries.has(key)) row.entries.set(key, { key, name, items: [], contexts: new Set() });
    const entry = row.entries.get(key);
    entry.items.push(item);
    for (const scope of scopes) {
      row.contexts.add(scope);
      entry.contexts.add(scope);
    }
  }
  return [...rows.values()].map(({ type, entries, contexts }) => ({
    type, contexts, members: [...entries.values()].flatMap(e => e.items),
    examples: mergeRanges([...entries.values()].filter(e => !keys || keys.has(e.key))),
  })).filter(row => row.examples.length);
}
