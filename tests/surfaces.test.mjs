import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import surfaces from "../.stats-cache/surfaces.json" with { type: "json" };

test("all nonempty SurfaceType fields resolve by name and every StatusId is navigable", () => {
  const templates = JSON.parse(readFileSync(new URL("../.stats-cache/templates.json", import.meta.url), "utf8"));
  const names = new Set();
  function visit(node) {
    if (node.fields.SurfaceType) names.add(node.fields.SurfaceType);
    node.children.forEach(visit);
  }
  for (const variants of Object.values(templates))
    for (const template of variants) visit(template.tree);
  for (const name of names) assert.ok(surfaces[name], name);
  assert.equal(Object.keys(surfaces).length, 87);
  const statuses = new Set();
  for (const [name, { layers }] of Object.entries(surfaces)) {
    assert.equal(layers[0].tree.fields.Name, name);
    for (const [i, { tree, path }] of layers.entries()) {
      assert.match(path, /RootTemplates\/.+\.lsf$/);
      if (i) assert.equal(tree.fields.MapKey, layers[i - 1].tree.fields.ParentTemplateId);
      for (const group of tree.children)
        for (const child of group.children) statuses.add(child.fields.StatusId);
    }
  }
  const cloud = surfaces.SurfaceDrowPoisonCloud.layers[0].tree;
  assert.equal(cloud.children[0].children[0].fields.StatusId, "POISON_DROW_CONDITION");
  assert.match(cloud.fields.RollConditions, /Constitution, 13,/);
  assert.deepEqual(surfaces.SurfaceWaterFrozen.layers[0].tree.children[0].children.map(c => c.fields.StatusId),
    ["PRONE_ICE", "DIFFICULT_TERRAIN"]);
  assert.deepEqual(surfaces.SurfaceWater.layers[0].tree.children[0].children, []);
  for (const mode of ["honour", "standard"]) {
    const file = readFileSync(new URL("../../bg3-assets/" + mode + ".js", import.meta.url), "utf8");
    const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
    const extra = readFileSync(new URL("../../bg3-assets/" + mode + "-items.js", import.meta.url), "utf8");
    const { refs, surfaces: pages } = JSON.parse(extra.slice(extra.indexOf("=") + 1, -1));
    assert.deepEqual(Object.keys(pages), Object.keys(surfaces));
    assert.ok(refs.Target_Dip.checks.includes("SurfaceFire"));
    assert.ok(refs.DESPAIR.checks.includes("SurfaceBlackRain"));
    assert.ok(refs.Shout_GOB_DetonateSelf.creates.includes("SurfaceBlackPowder"));
    assert.ok(refs.DevilsSight.evidence.some(x => x.target === "SurfaceDarknessCloud" && !x.check));
    assert.ok(refs.Projectile_ArrowOfFire.creates.includes("SurfaceFire"));
    assert.deepEqual(refs.Target_SpikeGrowth.via, ["SPIKE_GROWTH"]);
    assert.deepEqual(refs["template:f528a334-bdb3-4cf1-b74c-0e08942daeb1"].creates, ["SurfaceDrowPoisonCloud"]);
    for (const edge of Object.values(refs))
      for (const id of [...edge.creates, ...edge.checks]) assert.ok(pages[id], id);
    const ids = new Set(rows.filter(row => row[3] === "状态").map(row => row[0]));
    for (const id of statuses) assert.ok(ids.has(id), mode + " " + id);
  }
});
