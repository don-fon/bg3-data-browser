import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import details from "../src/entry-details.json" with { type: "json" };
import { getGraph } from "../src/rules.js";
import { matchesFormula } from "../packages/damage/match.js";
import { stats } from "../evidence-roll/local-stats.mjs";
import { entryId } from "../packages/stats/store.js";

test("graph formula checks distinguish functors, weapon bases and positional flags", () => {
  assert.equal(
    matchesFormula(
      "WeaponDamage()",
      "Boosts",
      "CharacterWeaponDamage(1d4,Fire)",
    ),
    false,
  );
  assert.equal(
    matchesFormula("WeaponDamage()", "Boosts", "WeaponDamage(1d4,Fire)"),
    true,
  );
  assert.equal(
    matchesFormula(
      "DealDamage(n)",
      "SpellProperties",
      "GROUND:DealDamage(MainMeleeWeapon,MainMeleeWeaponDamageType)",
    ),
    false,
  );
  const limited =
    "DealDamage(max(1, StrengthModifier),Force,Magical,,300,,true,false,true)";
  assert.equal(matchesFormula("DealDamage(n)", "SpellSuccess", limited), false);
  assert.equal(
    matchesFormula("DealDamage(ExcludeDamageBonus)", "SpellSuccess", limited),
    true,
  );
  assert.equal(
    matchesFormula(
      "DealDamage(ExcludeDamageBonus)",
      "SpellSuccess",
      "DealDamage(1d8,Force,Magical,,0,,true,true)",
    ),
    false,
  );
  assert.equal(
    matchesFormula(
      "DealDamage(n)",
      "TooltipDamageList",
      "DealDamage(1d8,Fire)",
    ),
    false,
  );
});

for (const mode of ["honour", "standard"])
  test(mode + " graph links require more than inherited descriptions", () => {
    const file = readFileSync(
      new URL("../../bg3-assets/" + mode + ".js", import.meta.url),
      "utf8",
    );
    const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
    const byId = new Map(rows.map((x) => [x[0], x]));
    const has = (id, key) => byId.get(id)[9]?.some(([k]) => k === key);
    const proof = (id, key) =>
      byId.get(id)[9]?.find(([k]) => k === key)?.[2] || [];
    assert.deepEqual(proof("Target_Dip", "Dip"), []);
    assert.deepEqual(proof("DIPPED_FIRE", "Dip"), ["Boosts#0"]);
    assert.equal(proof("Throw_Throw", "Dwarven_Thrower").length, 2);
    assert.equal(proof("Throw_Throw", "HuntersMarkThrow").length, 1);
    assert.equal(proof("Throw_Throw", "batch:BURNING").length, 0);
    for (const row of rows) {
      for (const [key, , refs, , labels] of row[9] || []) {
        assert.equal(labels.length, refs.length, key);
        for (const [value, type] of labels) {
          assert.ok(value && type, row[0]);
          assert.doesNotMatch(value + type, /[a-ce-zA-Z]/, row[0]);
        }
      }
    }
    const labels = (id, key) => byId.get(id)[9].find(t => t[0] === key)[4];
    assert.deepEqual(labels("Throw_Throw", "Dwarven_Thrower"), [["1d8", "钝击"], ["2d8", "钝击"]]);
    assert.deepEqual(labels("Interrupt_SneakAttack", "ForcefulSneak"), [["1d4", "力场"]]);
    assert.deepEqual(labels("Interrupt_SneakAttack", "Sneak_Attack"), [
      ["1d6–6d6", "随近战主手武器"], ["1d6–6d6", "随远程主手武器"],
    ]);
    const formulas = new Map();
    for (const { groups } of getGraph(mode === "honour").nodes.values())
      for (const [title, items] of groups)
        for (const [k] of items)
          formulas.set(k, [...(formulas.get(k) || []), title]);
    assert.deepEqual(formulas.get("Target_MAG_WeaponAction_Taxblade"), [
      "DealDamage(ExcludeDamageBonus)",
    ]);
    const proven = new Set();
    for (const row of rows)
      for (const [k, , parts] of row[9] || []) {
        const id = row[0];
        const entry = stats.get(id, { honour: mode === "honour" });
        for (const part of parts) {
          const [name, i] = part.split("#");
          const origin = entry.origin(name);
          assert.ok(
            details.traces[mode][k].some(
              (step) =>
                step.stage === "damage" &&
                step.path === origin.path &&
                step.fields.some(
                  (f) => f.field === name && f.line === origin.line,
                ),
            ),
            id + " -> " + k,
          );
          assert.ok(
            (formulas.get(k) || ["status"]).some((f) =>
              matchesFormula(f, name, origin.value.split(";")[i], entry),
            ),
            k,
          );
          proven.add(k);
        }
      }
    assert.deepEqual(
      [...formulas.keys()].filter((k) => !proven.has(k)),
      [],
    );
    const moon = "Target_MAG_WeaponAction_MoonlightButterfly";
    assert.ok(!has("Target_Slash_New", moon));
    assert.ok(has("Target_Slash_New", "batch:BLEEDING"));
    assert.ok(has(moon, moon));
    assert.ok(has("MAG_Moonlight_Glaive", moon));
    assert.ok(has("MAG_Thorn_Blade_Passive", "Thorn_Blade"));
    assert.ok(has("BOOMING_BLADE", "batch:BOOMING_BLADE_DAMAGE"));
    assert.ok(has("Target_HeatMetal", "batch:Target_HeatMetal_Reapply"));
    for (const row of rows)
      for (const [key] of row[9] || []) {
        const steps = details.traces[mode][key];
        const own = steps.filter((s) => entryId(s.path) === row[0]);
        if (
          !own.length ||
          own.some((s) => s.stage !== "description") ||
          details.primary[key].map(entryId).includes(row[0])
        )
          continue;
        const trace = new Set(steps.map((s) => entryId(s.path)));
        const seen = new Set([row[0]]);
        for (const id of seen)
          for (const next of byId.get(id)?.[7] || [])
            if (trace.has(next)) seen.add(next);
        assert.ok(
          steps.some(
            (s) =>
              seen.has(entryId(s.path)) &&
              ["provider", "damage", "item"].includes(s.stage),
          ),
          row[0] + " -> " + key,
        );
      }
  });
