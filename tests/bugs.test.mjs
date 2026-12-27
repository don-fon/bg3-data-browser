import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bugs, bugNotes } from "../packages/damage/bugs.js";
import { bracketParts } from "../packages/damage/brackets.js";
import { proofs } from "../packages/damage/bug-view.js";
import excerpts from "../packages/damage/bug-evidence.json" with { type: "json" };
import { stats } from "../evidence-roll/local-stats.mjs";

test("code evidence matches the PAK field and source including Honour overrides", () => {
  for (const rows of Object.values(proofs)) {
    for (const [ref] of rows) {
      const {id, key, honour, path, code} = excerpts[ref];
      assert.ok(code && path, ref);
      assert.doesNotMatch(path, /evidence-roll|\.asm\b|\.jsonl\b/);
      if (!id) continue;
      const entry = stats.get(id, {honour});
      assert.equal(entry.raw(key), code);
      assert.equal(entry.origin(key).path, path);
    }
  }
});

test("Earth Cast2 leaves one extra closing parenthesis in each branch", () => {
  const parts = bracketParts(excerpts.hits.code);
  assert.equal(parts.map(p => p.text).join(""), excerpts.hits.code);
  assert.deepEqual(parts.filter(p => p.style.includes("unmatched")).map(p => p.text), [")", ")"]);
  for (const branch of excerpts.hits.code.split("Cast2[")[1].split(";")) {
    const tokens = bracketParts(branch);
    const i = tokens.findIndex(p => p.style.includes("unmatched"));
    assert.equal(tokens[i-1].text, ",Bludgeoning");
  }
  assert.equal(bracketParts(excerpts.tooltip.code).some(p => p.style.includes("unmatched")), false);
});

test("steam contact bug appears on both steam pages", () => {
  const surfaces = JSON.parse(readFileSync(new URL("../.stats-cache/surfaces.json", import.meta.url)));
  assert.deepEqual(Object.keys(surfaces).filter(id => bugNotes(id).some(b => b.id === "BG3-008")), ["SurfaceWaterCloud", "SurfaceWaterCloudElectrified"]);
  assert.deepEqual(bugNotes("SurfaceChange_Electrify"), []);
  const flags = Buffer.from(excerpts.steamFlags.code.split("\n")[0].split(" ").at(-1), "hex");
  assert.deepEqual([2, 5, 39, 40].map(type => flags[type]), [1, 1, 1, 0]);
  for (const [ref] of proofs["BG3-008"]) {
    const {path, sourceFile, code} = excerpts[ref];
    assert.match(path, /^bg3_dx11\.exe › (RVA 0x|实测追踪)/);
    const lines = readFileSync(new URL("../" + sourceFile, import.meta.url), "utf8").split(/\r?\n/);
    for (const line of code.split("\n")) assert.ok(lines.includes(line), line);
  }
});

test("bug entries have stable documentation, graph aliases and valid Stats targets", () => {
  const doc = readFileSync(new URL("../docs/bugs.md", import.meta.url), "utf8");
  const sources = JSON.parse(readFileSync(new URL("../src/sources.json", import.meta.url)));
  assert.deepEqual([...doc.matchAll(/^## (BG3-\d+) ·/gm)].map(m => m[1]), bugs.map(b => b.id));
  assert.equal(new Set(bugs.map(b => b.id)).size, bugs.length);
  for (const bug of bugs) {
    assert.ok(proofs[bug.id].length);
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
