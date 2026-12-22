import test from "node:test";
import assert from "node:assert/strict";
import details from "../src/entry-details.json" with { type: "json" };
import { entryId, isHonour, createStats } from "../src/stats-store.js";
import { referenceIndex } from "../src/stat-references.js";
import { trace } from "../evidence-roll/trace-stats.mjs";

for (const [mode, views] of Object.entries(details.traces)) {
  test(
    mode +
      " evidence starts with real damage and every subsequent definition has a reference",
    () => {
      assert.deepEqual(Object.keys(views), Object.keys(details.primary));
      for (const [key, steps] of Object.entries(views)) {
        const order = ["damage", "link", "description", "provider", "item"];
        const ids = new Set(steps.map((e) => entryId(e.path)));
        const edges = [],
          linked = new Set();
        assert.equal(steps[0].stage, "damage", key);
        assert.ok(
          steps.some((e) => e.fields.some((f) => f.handle)),
          key,
        );
        assert.equal(new Set(steps.map((e) => e.path)).size, steps.length, key);
        let stage = 0;
        for (const step of steps) {
          const record = details.records[step.path];
          const id = entryId(step.path);
          if (mode === "standard") assert.ok(!isHonour(step.path), key);
          assert.ok(order.indexOf(step.stage) >= stage, key);
          stage = order.indexOf(step.stage);
          if (step.stage === "damage") {
            linked.add(id);
            assert.ok(
              step.fields.some(
                (f) =>
                  f.line &&
                  /(?:Damage|DamageBonus|DamageTakenBonus)\(/.test(
                    record.code.split(/\r?\n/)[f.line - record.line],
                  ) &&
                  !/Tooltip|Description/.test(f.field),
              ),
              key + " " + id,
            );
          }
          for (const field of step.fields) {
            if (field.line)
              assert.ok(
                record.code
                  .split(/\r?\n/)
                  [field.line - record.line].includes('"' + field.field + '"'),
                key,
              );
            if (!field.target) continue;
            assert.ok(ids.has(field.target), key + " " + field.target);
            assert.ok(
              record.code.includes(field.target) ||
                step.templates.some(
                  (t) =>
                    t.status === field.target &&
                    t.uuid &&
                    record.code.includes(t.uuid),
                ),
              key,
            );
            edges.push([id, field.target]);
          }
        }
        for (let pass = 0; pass < ids.size; pass++)
          for (const [a, b] of edges)
            if (linked.has(a) || linked.has(b)) {
              linked.add(a);
              linked.add(b);
            }
        assert.deepEqual(linked, ids, key);
      }
    },
  );
  test(
    mode +
      " dynamic lookup preserves status intermediates, item templates and inherited text",
    () => {
      const ids = (k) => views[k].map((e) => entryId(e.path));
      assert.deepEqual(ids("Dwarven_Thrower"), [
        "Throw_Throw",
        "MAG_DWARVEN_THROWER_TECHNICAL",
        "MAG_PHB_DwarvenThrower_Passive",
        "MAG_PHB_DwarvenThrower_Warhammer",
      ]);
      const template = views.Dwarven_Thrower.at(-1).templates[0];
      assert.match(template.path, /RootTemplates/);
      assert.ok(template.offset > 0);
      assert.deepEqual(ids("LightningDischarge"), [
        "MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE",
        "MAG_ChargedLightning_LightningDischarge_Passive",
        "MAG_CHARGED_LIGHTNING",
      ]);
      assert.ok(
        ids("Caustic_Band").includes("MAG_Acid_AcidDamageOnWeaponAttack_Ring"),
      );
      assert.ok(
        ids("batch:MAG_Force_SoulCatchingDamage_Passive").includes(
          "MAG_Force_UnarmedAttack_Passive",
        ),
      );
      assert.ok(!ids("Titanstring_Bow").some((id) => id.includes("Sneak")));
    },
  );
}

test("reverse lookup uses effective exact grants and rejects ambiguous item sources", () => {
  const records = {};
  function add(layer, id, field, type = "Armor") {
    records["Test.pak › Public/" + layer + "/" + type + ".txt › " + id] = {
      line: 1,
      code: 'new entry "' + id + '"\n' + field,
    };
  }
  add("Shared", "Hit", 'data "Boosts" "DamageBonus(1,Fire)"', "Passive");
  add("Shared", "First", 'data "PassivesOnEquip" "Hit"');
  add("Shared", "Second", 'data "PassivesOnEquip" "Hit"');
  add("Honour", "Second", 'using "Second"\ndata "PassivesOnEquip" ""');
  add("Shared", "Other", 'data "PassivesOnEquip" "Hit_Bonus"');
  add(
    "Shared",
    "Check",
    'data "Boosts" "IF(HasPassive(\'Hit\')):Ability(Strength,1)"',
  );
  const path = Object.keys(records)[0];
  records[path].texts = [
    { field: "Description", handle: "example", text: "示例" },
  ];
  const stats = createStats(records);
  const last = (honour) =>
    trace(referenceIndex(stats, honour), ["Hit"], ["Hit"]).map((e) =>
      entryId(e.path),
    );
  assert.deepEqual(last(false), ["Hit"]);
  assert.deepEqual(last(true), ["Hit", "First"]);
});
