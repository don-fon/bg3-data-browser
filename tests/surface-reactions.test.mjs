import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import surfaces from "../.stats-cache/surfaces.json" with { type: "json" };
import data from "../evidence-roll/surface-transforms.json" with { type: "json" };
import {
  ids,
  category,
  contactGroups,
  contactSources,
  operationRows,
  merge,
  place,
  reactions,
} from "../packages/entities/surface-reactions.js";

import { applyVisibility } from "../packages/entities/visibility.mjs";

test("surface visibility requires both inputs and follows subsequent operations", () => {
  function reachable(...seeds) {
    const rows = { caster: { id: "caster", t: "被动" } };
    const refs = { caster: { creates: [], operations: [{ target: "SurfaceChange_Electrify" }] } };
    return applyVisibility(rows, { outgoing: new Map(), incoming: new Map() }, seeds,
      new Set(), new Set(), [], { pages: {}, calls: {} }, { surfaces: structuredClone(surfaces), refs });
  }
  for (const input of ["SurfaceWater", "SurfaceFire"])
    assert.ok(!reachable(input).has("SurfaceWaterCloud"));
  const pair = ["SurfaceWater", "SurfaceFire"];
  assert.ok(reachable(...pair).has("SurfaceWaterCloud"));
  assert.ok(!reachable("SurfaceWaterCloud").has("SurfaceWaterCloudElectrified"));
  assert.ok(reachable("caster", ...pair).has("SurfaceWaterCloudElectrified"));
  assert.ok(reachable("SurfaceWaterCloud", "caster").has("SurfaceWaterCloudElectrified"));
});

const cats = ids.map((id) => (id ? category(surfaces[id]) : 0));
test("contact groups preserve both orders, including asymmetric transformations", () => {
  for (let n = 1; n < ids.length; n++) {
    const { contact } = reactions(ids[n], cats);
    const groups = contactGroups(n, contact);
    for (const { other, forward, reverse } of contact) {
      const found = groups.filter((g) => g.inputs.includes(other));
      for (const [order, pair] of [
        ["first", forward],
        ["last", reverse],
      ]) {
        const matches = found.filter((g) => !g.order || g.order === order);
        assert.equal(matches.length, 1);
        const g = matches[0];
        const actual = {
          covers: [n],
          covered: [other],
          both: [n, other],
          latest: [pair === forward ? other : n],
          reaction: g.result,
        }[g.kind];
        assert.deepEqual(
          [...actual].sort(),
          pair.result.filter(Boolean).sort(),
        );
      }
    }
  }
  const steam = contactGroups(39, reactions(ids[39], cats).contact);
  assert.deepEqual(
    steam.map((g) => [g.kind, g.inputs.length]),
    [
      ["covered", 8],
      ["both", 38],
      ["latest", 27],
    ],
  );
});

test("writeback preserves both layers in either order for every ground/cloud pair", () => {
  for (let ground = 1; ground <= 38; ground++)
    for (let cloud = 39; cloud < ids.length; cloud++) {
      assert.deepEqual(place(ground, cloud, cats).result, [ground, cloud]);
      assert.deepEqual(place(cloud, ground, cats).result, [ground, cloud]);
    }
  assert.deepEqual(place(1, 15, cats).result, [0, 39]);
});

test("new layers trace back to their input pair, retaining direction and co-products", () => {
  const index = contactSources(cats);
  assert.deepEqual(
    index[39].map((r) => r.inputs),
    [
      [1, 15],
      [1, 17],
      [1, 31],
    ],
  );
  assert.deepEqual(index[2], [{ inputs: [5, 1], result: [2], ordered: true }]);
  assert.deepEqual(index[42][0].result, [15, 42]);
  for (const [id, rows] of index.entries())
    for (const r of rows) {
      assert.ok(!r.inputs.includes(id) && r.result.includes(id));
      assert.deepEqual(
        merge(...r.inputs, cats).result.filter(Boolean),
        r.result,
      );
    }
});
test("all ordered surface combinations match the emulated DX11 routine", () => {
  const bytes = [];
  for (let a = 1; a < ids.length; a++)
    for (let b = 1; b < ids.length; b++)
      bytes.push(...merge(a, b, cats).result);
  assert.equal(
    createHash("sha256").update(Buffer.from(bytes)).digest("hex"),
    data.pairHash,
  );
  assert.deepEqual(merge(1, 5, cats).result, [5, 0]);
  assert.deepEqual(merge(5, 1, cats).result, [2, 0]);
  assert.deepEqual(merge(8, 15, cats).result, [15, 42]);
  assert.deepEqual(merge(15, 8, cats).result, [15, 42]);
  assert.deepEqual(merge(1, 15, cats).result, [0, 39]);
  assert.deepEqual(merge(39, 40, cats).result, [0, 40]);
});
test("operation overlaps omit only direct replacement and retain extra layers", () => {
  const expected = data.actions.map(() => []);
  for (let a = 1; a < ids.length; a++) for (let b = 1; b < ids.length; b++) {
    const { result, operations } = place(a, b, cats);
    const output = result.filter(Boolean);
    if (output.length === 1 && output[0] === b) continue;
    for (const action of new Set(operations)) expected[action].push([a, b, output]);
  }
  for (let action = 1; action < data.actions.length; action++)
    assert.deepEqual(operationRows(action, cats).contacts.map(r => [...r.inputs, r.result]), expected[action]);
});

test("both outputs are navigable, unchanged actions and Chasm excluded", () => {
  const pages = ids.slice(1).map((id) => reactions(id, cats));
  assert.equal(pages.flatMap((p) => p.changes).length, 182);
  assert.deepEqual(pages[24].changes, []);
  for (const { changes } of pages)
    for (const row of changes)
      for (const n of row.result)
        assert.ok(
          pages[n - 1].incoming.some(
            (r) => r.source === row.source && r.action === row.action,
          ),
        );
  assert.deepEqual(pages[7].changes[0].result, [15, 42]);
  assert.equal(reactions("SurfaceGreaseFrozen", cats), null);
});
