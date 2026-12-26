import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bugs, bugNotes } from "../packages/damage/bugs.js";
import { stats } from "../evidence-roll/local-stats.mjs";

test("bug entries have stable documentation, graph aliases and valid Stats targets", () => {
  const doc = readFileSync(new URL("../docs/bugs.md", import.meta.url), "utf8");
  const sources = JSON.parse(readFileSync(new URL("../src/sources.json", import.meta.url)));
  assert.deepEqual([...doc.matchAll(/^## (BG3-\d+) ·/gm)].map(m => m[1]), bugs.map(b => b.id));
  assert.equal(new Set(bugs.map(b => b.id)).size, bugs.length);
  for (const bug of bugs) {
    for (const key of bug.graph) {
      assert.ok(sources[key], key);
      assert.ok(bugNotes(key, "graph").includes(bug));
    }
    for (const honour of [false, true]) {
      for (const id of bug.stats) {
        assert.ok(stats.get(id, { honour }), id);
        assert.ok(bugNotes(id).includes(bug));
      }
    }
  }
});
