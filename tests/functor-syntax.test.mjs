import test from "node:test";
import assert from "node:assert/strict";
import { stats } from "../evidence-roll/local-stats.mjs";
import cases from "../evidence-roll/functor-syntax/cases.json" with { type: "json" };
import { damageSyntax, scopedParts } from "../packages/damage/functor.js";
import { damageCondition } from "../packages/damage/conditions.js";
import { classifyDamage, argumentsOf } from "../packages/damage/match.js";

for (const [id, fixture] of Object.entries(cases.inputs))
  test(id + " matches emulated DX11 parser", () => {
    for (const honour of [true, false])
      assert.equal(stats.get(id, { honour }).raw(fixture.field), fixture.value);
    for (const [raw, expected] of [
      [fixture.value, fixture.originalResult],
      [fixture.control, fixture.controlResult],
    ]) {
      const parts = scopedParts(raw);
      assert.equal(parts.length, expected.length);
      for (const [i, row] of expected.entries()) {
        const part = parts[i];
        if (row.call !== "DealDamage") continue;
        const guard = damageCondition(part);
        assert.equal(guard.raw, row.condition[0]);
        assert.equal(guard.scope, row.cast ? row.cast + "[" : "");
        const effective = damageSyntax(part);
        assert.deepEqual(
          argumentsOf(effective.split("DealDamage(")[1]),
          row.args,
        );
        if (row.tail) assert.ok(!effective.includes(row.tail));
        assert.equal(
          classifyDamage(fixture.field, part).formula,
          "DealDamage(n)",
        );
      }
    }
  });
test("only verified separator forms are normalized", () => {
  for (const s of [
    "IF(IsSpell()):IF(IsAttack()):DealDamage(1)",
    "IF(IsSpell()):DealDamage(1), IF(X()):DealDamage(2)",
  ])
    assert.equal(damageSyntax(s), s);
  assert.deepEqual(scopedParts("Cast2[A();B()];C()"), [
    "Cast2[A()",
    "Cast2[B()]",
    "C()",
  ]);
});
