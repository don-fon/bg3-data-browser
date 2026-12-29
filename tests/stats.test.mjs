import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createStats } from "../packages/stats/store.js";
import { stats } from "../packages/graph/stats.js";

test("real PAK fields retain the defining file, line, localized value and raw handle", () => {
  const id = "Interrupt_Smite_Divine";
  const base = stats.get(id),
    override = stats.get(id, { honour: true });
  assert.match(override.origin("Properties").path, /\/Honour\//);
  assert.notEqual(override.Properties, base.Properties);
  assert.equal(override.DisplayName, "至圣斩");
  assert.equal(override.raw("Description"), base.raw("Description"));
  assert.match(override.raw("Description"), /^h/);
  assert.deepEqual(override.origin("Description"), base.origin("Description"));
  const { path, line } = override.origin("Description");
  const record = stats.record(path);
  assert.match(
    record.code.split(/\r?\n/)[line - record.line],
    /^data "Description"/,
  );
  assert.equal(stats.get("GAPING_WOUND_DAMAGE").Description, "");
  const high = stats.get("Target_Smite_Divine_4", { honour: true });
  assert.match(high.SpellSuccess, /5d8,Radiant/);
  assert.match(high.origin("SpellSuccess").path, /Target_Smite_Divine_4$/);
  assert.match(high.origin("Description").path, /Target_Smite_Divine$/);
  assert.equal(high.inheritanceChain().length, 4);
});

test("superseded files, self overrides, missing parents, cycles and multiline fields", () => {
  const records = {};
  function add(module, id, code, archive = "Game", superseded = false) {
    records[
      archive +
        ".pak › Public/" +
        module +
        "/Stats/Generated/Data/Test.txt › " +
        id
    ] = { code, line: 10, superseded };
  }
  add("Shared", "A", 'data "Damage" "old"', "original", true);
  add("Shared", "A", 'data "Other" "x\ny"\ndata "Text" "base"', "patch");
  add("Honour", "A", 'using "A"\ndata "Text" ""');
  add("HonourX", "A", 'using "A"\ndata "Bonus" "1"');
  add("Shared", "B", 'using "A"');
  add("Shared", "C", 'using "D"');
  add("Shared", "D", 'using "C"');
  add("Shared", "E", 'using "Absent"');
  const store = createStats(records);
  const entry = store.get("B", { honour: true });
  assert.equal(entry.Damage, undefined);
  assert.equal(entry.Bonus, "1");
  assert.equal(entry.Other, "x\ny");
  assert.equal(entry.Text, "");
  assert.equal(store.get("B").Text, "base");
  assert.equal(store.get("B").origin("Text").line, 12);
  assert.equal(store.get("E").missingParent, "Absent");
  assert.throws(() => store.get("C"), /cycle/);
});
test(
  "offline graph and full PAK index resolve identical fields and origins",
  {
    skip: !existsSync(new URL("../data/records.json", import.meta.url)),
  },
  async () => {
    const { stats: all } = await import("../packages/stats/local-stats.mjs");
    for (const honour of [false, true]) {
      for (const id of all.ids)
        assert.equal(all.get(id, { honour })?.missingParent, undefined, id);
      for (const id of stats.ids) {
        const a = stats.get(id, { honour }),
          b = all.get(id, { honour });
        assert.deepEqual(a?.inheritanceChain(), b?.inheritanceChain(), id);
        if (!a) continue;
        assert.deepEqual(a.fieldNames(), b.fieldNames(), id);
        for (const field of a.fieldNames())
          assert.deepEqual(a.origin(field), b.origin(field), id + " " + field);
      }
    }
  },
);
