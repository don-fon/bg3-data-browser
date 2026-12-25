import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { withInheritance } from "../packages/entities/template-inheritance.mjs";

const index = JSON.parse(readFileSync(".stats-cache/templates.json", "utf8"));
const roots = Object.values(index).flat();
const resolve = (name) =>
  withInheritance(
    roots.find((r) => !r.tree.fields.TemplateName && r.tree.fields.Name === name),
    index,
  );

test("candle inherits its use action three levels up, preserving overrides", () => {
  const candle = resolve("LTS_DUN_Candles_C");
  assert.deepEqual(
    candle.parents.map((p) => p.name),
    ["BASE_CANDLE_SINGLE", "BASE_CANDLES", "BASE_LIGHT"],
  );
  const groups = candle.parents.flatMap((p) => p.tree.children);
  assert.equal(groups.filter((c) => c.name === "Scripts").length, 1);
  assert.equal(
    groups.some((c) => c.name === "OnDestroyActions"),
    false,
  );
  assert.equal(
    groups.find((c) => c.name === "OnUsePeaceActions").children[0].fields
      .ActionType,
    "8",
  );
  assert.equal(
    candle.parents.some((p) => "Icon" in p.tree.fields),
    false,
  );
});

test("explicit use lists, including empty lists, shadow parent actions", () => {
  for (const [name, size] of [
    ["LOOT_SCROLL_AcidArrow", 2],
    ["LOOT_GEN_Runepowder_Time_Bomb_A", 0],
  ]) {
    const row = resolve(name);
    assert.equal(
      row.tree.children.find((c) => c.name === "OnUsePeaceActions").children
        .length,
      size,
    );
    assert.ok(
      row.parents.every((p) =>
        p.tree.children.every((c) => c.name !== "OnUsePeaceActions"),
      ),
    );
  }
});

test("missing or cyclic parents stop traversal", () => {
  const r = {
    uuid: "x",
    path: "x",
    tree: { fields: { ParentTemplateId: "y" }, children: [] },
  };
  assert.match(withInheritance(r, {}).warning, /缺少/);
  assert.match(
    withInheritance(r, { y: [{ ...r, uuid: "y" }] }).warning,
    /循环/,
  );
});
