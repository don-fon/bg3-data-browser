import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { withInheritance } from "../packages/entities/template-inheritance.mjs";
import { scriptBindings } from "../packages/entities/item-scripts.mjs";

const node = (name, children = [], fields = {}) => ({ name, fields, children });
const script = (uuid, fields) =>
  node(
    "Script",
    fields
      ? [
          node(
            "Parameters",
            Object.entries(fields).map(([MapKey, Value]) =>
              node("Parameter", [], { MapKey, Value }),
            ),
          ),
        ]
      : [],
    { UUID: uuid },
  );
const root = (uuid, list, fields = {}) => ({
  uuid,
  path: uuid,
  tree: node("GameObjects", list ? [node("Scripts", list)] : [], {
    Name: uuid,
    ...fields,
  }),
});
const library = {
  resources: { a: { path: "file" } },
  sources: {
    file: {
      origin: "file",
      includes: ["base"],
      externs: { k: { value: "default", line: 1 } },
    },
    base: {
      origin: "base",
      includes: ["file"],
      externs: { k: { value: "other" }, z: { value: "included", line: 3 } },
    },
  },
};
function resolve(list, link = "TemplateName") {
  const parent = root("p", [
    script("b", { k: "wrong" }),
    script("a", { k: "parent", x: "1" }),
  ]);
  const t = withInheritance(root("c", list, { [link]: "p" }), { p: [parent] });
  return scriptBindings([t, ...t.parents], library).map((b) =>
    Object.fromEntries(b.parameters.map((p) => [p.key, p.value])),
  );
}
test("script list replacement and instance UUID/MapKey merge are separate", () => {
  assert.equal(resolve().length, 2);
  assert.deepEqual(resolve([]), []);
  assert.deepEqual(resolve([script("a", {})]), [
    { k: "parent", x: "1", z: "included" },
  ]);
  assert.deepEqual(resolve([script("a", { k: "" })]), [
    { k: "", x: "1", z: "included" },
  ]);
  assert.deepEqual(resolve([script("a")]), [{ k: "default", z: "included" }]);
  assert.deepEqual(resolve([script("a", {})], "ParentTemplateId"), [
    { k: "default", z: "included" },
  ]);
  assert.deepEqual(resolve([script("other", {})]), [{}]);
});

test("all exported item scripts resolve and empty OilBarrel parameters take parent values", () => {
  const read = (key) =>
    JSON.parse(readFileSync(".stats-cache/" + key + ".json"));
  const index = read("templates"),
    lib = read("item-scripts");
  const { roots, overrides } = read("item-roots");
  const counts = {};
  for (const id of [...Object.keys(roots), ...Object.keys(overrides)]) {
    const t = withInheritance(index[id][0], index);
    const bindings = scriptBindings([t, ...t.parents], lib);
    for (const b of bindings) assert.ok(b.origin, b.uuid);
    const own = t.tree.children.find((n) => n.name === "Scripts");
    if (!overrides[id] || !own) continue;
    for (const s of own.children) {
      if (
        s.fields.UUID !== "3250732e-6269-4ebb-b9dd-556c237f687d" ||
        s.children.find((n) => n.name === "Parameters")?.children.length !== 0
      )
        continue;
      const b = bindings.find((b) => b.uuid === s.fields.UUID);
      const p = b.parameters.find((p) => p.key === "ExplosionProjectile");
      assert.ok(!p.fallback && p.source !== t.tree.fields.Name, id);
      counts[p.value] = (counts[p.value] || 0) + 1;
    }
  }
  assert.deepEqual(counts, {
    Projectile_AlcoholBarrel: 15,
    Projectile_Barrel_Explosion_Smokepowder: 15,
    Projectile_Barrel_Explosion: 11,
  });
});
