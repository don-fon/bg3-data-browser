import test from "node:test";
import assert from "node:assert/strict";
import { classOrigin } from "../packages/graph/class-origin.js";
import { graphEntries } from "../packages/graph/stats.js";
import { splitVariantTabs } from "../packages/graph/variants.js";
import catalog from "../data/graph/source-categories.json" with { type: "json" };

for (const honour of [false, true]) {
  test("class grants and selected variants, honour=" + honour, () => {
    const read = (key) => {
      const { steps } = graphEntries(key, null, honour);
      const variants = splitVariantTabs(steps, honour) ?? [{ steps }];
      return new Set(variants.map((v) => classOrigin(key, v.steps, honour)));
    };
    for (const [key, category] of Object.entries(catalog.categories)) {
      if (category !== "class") continue;
      for (const text of read(key))
        assert.doesNotMatch(text, /尚未查明|^职业能力$/, key);
    }
    for (const key of [
      "DivineSmite",
      "DivineSmiteLow",
      "DivineSmiteHigh",
      "DivineSmiteReaction",
    ])
      assert.deepEqual(read(key), new Set(["职业能力 · 圣武士"]));
    assert.deepEqual(
      read("Sneak_Attack"),
      new Set(["职业能力 · 游荡者", "职业能力 · 游荡者（风流剑客）"]),
    );
    assert.deepEqual(
      read("Valiant_Damage"),
      new Set(["职业能力 · 吟游诗人（勇气学院）"]),
    );
    assert.deepEqual(
      read("Target_Riposte"),
      new Set(["职业能力 · 战士（战斗大师）"]),
    );
    assert.equal(read("batch:Interrupt_DivineStrike_Cold").size, 6);
    assert.deepEqual(
      read("batch:Interrupt_TAD_PsionicBacklash"),
      new Set(["夺心魔能力"]),
    );
  });
}
