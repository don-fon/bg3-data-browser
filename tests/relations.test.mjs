import test from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { reader } from "./reader-fixture.mjs";

for (const mode of ["honour", "standard"]) {
  test(mode + " direct source and derived navigation", async () => {
    const index = await reader.catalog(mode);
    const forward = new Map(), reverse = new Map();
    const report = [], counts = {};
    function record(parent, child, direction, reason) {
      counts[reason] = (counts[reason] ?? 0) + 1;
      report.push([parent.code || parent.id, child.code || child.id, parent.id, child.id, direction, reason].join("\t"));
    }
    for (const page of index.values()) {
      forward.set(page, new Set(reader.pageChildren(index, page)));
      const sources = page.surface
        ? page.from.map(id => ({ page: index.get(id) }))
        : reader.sourcePages(index, page);
      const parents = new Set();
      for (const source of sources) {
        for (const { page: parent } of source.variants ?? [source]) {
          if (parent !== source.page) {
            assert.equal(parent.family, source.page.family);
            assert.ok(index.get(parent.family).members.includes(parent.id), parent.id);
            assert.ok(reader.variantChoices(index, source.page).includes(parent), parent.id);
          }
          parents.add(parent);
        }
      }
      reverse.set(page, parents);
    }
    let paired = 0;
    for (const [parent, children] of forward) {
      if (parent.t === "角色" && !parent.actor) continue; // Non-page Character.txt records.
      for (const child of children) {
        if (reverse.get(child).has(parent)) paired++;
        else record(parent, child, "缺来源",
          !parent.v && parent.objectStatuses?.includes(child.id) ? "非常规模板自身状态" :
          !parent.v && child.v && child.from.includes(parent.id) ? "常规页过滤非常规来源" : "异常");
      }
      for (const child of reverse.get(parent)) {
        if (forward.get(child).has(parent)) continue;
        const variants = child.family === parent.family && reader.variantChoices(index, child).includes(parent);
        record(child, parent, "缺派生", variants ? "变体入口" :
          child.v && !parent.v && child.g.includes(parent.id) ? "常规页过滤非常规派生" : "异常");
      }
    }
    console.log(mode, paired, counts);
    if (process.env.RELATION_REPORT)
      writeFileSync(process.env.RELATION_REPORT + "-" + mode + ".tsv",
        ["来源代码\t派生代码\t来源ID\t派生ID\t缺失方向\t原因", ...report].join("\n") + "\n");
    assert.deepEqual(report.filter(line => line.endsWith("异常")).slice(0, 10), []);
    for (const [a,b] of [["Target_HuntersMark","HUNTERS_MARK"], ["Target_HuntersMark","HUNTERS_MARK_OWNER"],
      ["Target_Moonbeam","Target_Moonbeam_Move"], ["Target_MageHand","MAGEHAND_REST"]]) {
      assert.ok(forward.get(index.get(a)).has(index.get(b)), a + " -> " + b);
      assert.ok(reverse.get(index.get(b)).has(index.get(a)), b + " -> " + a);
    }
  });
}
