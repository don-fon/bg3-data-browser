import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sources from "../evidence-roll/general-origins.json" with { type: "json" };
for (const mode of ["honour", "standard"])
  test(mode + " independent tadpole powers and form-only variants", () => {
    const file = readFileSync(
      new URL("../../bg3-assets/" + mode + ".js", import.meta.url),
      "utf8",
    );
    const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
    const byId = new Map(rows.map((x) => [x[0], x]));
    const nodes = Object.keys(sources.external).filter((id) =>
      sources.external[id][2].endsWith("TadpolePowersTree.lsx"),
    );
    assert.equal(nodes.length, 26);
    for (const id of nodes) {
      const row = byId.get(id);
      assert.ok(row[5] && !row[15] && !row[18], id);
      assert.equal(row[14][0], "夺心魔威能");
    }
    for (const [id, owner] of [
      ["Interrupt_TAD_Charm", "TAD_Charm"],
      ["Interrupt_TAD_LuckOfTheFarRealms", "TAD_LuckOfTheFarRealms"],
      ["Projectile_TAD_CullTheWeak", "TAD_CullTheWeak"],
      ["TAD_DRAIN_ABILITY_WISDOM", "TAD_DrainAbility"],
      ["MF_MindSanctuary", "Shout_MindFlayerForm"],
      ["Shout_MF_PsionicOverload", "Shout_MindFlayerForm"],
    ]) {
      assert.deepEqual(
        [...new Set(byId.get(id)[18].map((p) => p[0]))],
        [owner],
      );
    }
  });
