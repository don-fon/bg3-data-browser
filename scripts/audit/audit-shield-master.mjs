import assert from "node:assert/strict";
import { stats } from "../../packages/stats/local-stats.mjs";

for (const honour of [true, false]) {
  const get = id => stats.get(id, { honour });
  assert.equal(get("ShieldMaster_Block").raw("Boosts"), "UnlockInterrupt(Interrupt_ShieldMaster)");
  assert.match(get("Interrupt_ShieldMaster").raw("Conditions"), /HasSpellFlag\(SpellFlags.CanAreaDamageEvade\)/);
  const spells = [], applies = [], helpers = new Set();
  for (const id of stats.ids) {
    const entry = get(id);
    if (!entry) continue;
    for (const field of entry.fieldNames()) {
      const raw = entry.raw(field) || "";
      if (raw.includes("HasEvasion(")) helpers.add(id);
      if (/ApplyStatus\(\s*SHIELD_MASTER(?:_TOGGLE)?\s*,/.test(raw)) applies.push([id, field]);
    }
    if (!entry.raw("SpellSuccess")?.includes("'SHIELD_MASTER'")) continue;
    spells.push(id);
    assert.doesNotMatch(entry.raw("SpellFlags"), /CanAreaDamageEvade/, id);
    assert.match(entry.raw("SpellRoll"), /^not SavingThrow\(Ability.Dexterity/, id);
    const clean = field => entry.raw(field).replace(/\s/g, "");
    const guard = "HasStatus('SHIELD_MASTER')";
    const resource = "HasActionResource('ReactionActionPoint',1,0,false)";
    const dice = (id.match(/_(\d)$/)?.[1] || "1") + "d10";
    const normal = "IF(not" + guard + "ornot" + resource + "):DealDamage(";
    assert.ok(clean("SpellSuccess").includes(normal + dice + ","), id);
    assert.ok(clean("SpellSuccess").includes("IF(" + guard + "and" + resource + "):DealDamage(" + dice + "/2,"), id);
    assert.ok(clean("SpellFail").includes(normal + "(" + dice + "/2),"), id);
  }
  console.log({ honour, spells, applies, helpers: [...helpers] });
  assert.equal(spells.length, 7);
  assert.equal(applies.length, 2);
  assert.ok(applies.every(([id]) => id === "SHIELD_MASTER_TOGGLE"));
}
