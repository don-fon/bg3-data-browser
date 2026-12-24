import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
for (const mode of ["standard", "honour"])
  test(
    mode + " general pages are shared, basic or explicitly unresolved",
    () => {
      const file = readFileSync(
        new URL("../../bg3-assets/" + mode + ".js", import.meta.url),
        "utf8",
      );
      const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
      const byId = new Map(rows.map((x) => [x[0], x]));
      const { report, count } = JSON.parse(
        readFileSync(".stats-cache/general-" + mode + ".json", "utf8"),
      );
      const pages = new Set();
      for (const x of rows) {
        if (!x[5] || x[15] || x[18]) continue;
        const main = byId.get(x[16]?.[0] || x[0]);
        const page = main[15] || main[18] ? x : main;
        if (page[14][0] === "通用") pages.add(page[0]);
      }
      assert.equal(count, pages.size);
      for (const id of pages) {
        const review = report.find((r) => r.id === id);
        assert.ok(review, id);
        assert.ok(
          review.refs.length >= 2 ||
            review.result === "基础动作" ||
            id === "Shout_MindFlayerForm",
          id,
        );
      }
      for (const [id, owner] of [
        ["Target_Riposte", "Riposte"],
        ["Target_TransmutersStone_Constitution", "TransmutationStone"],
        ["Target_Fiendish_Resilience_Acid", "FiendishResilience"],
        ["Target_TAD_PsionicDominance", "TAD_PsionicDominance"],
        ["Shout_Rage", "RageUnlock"],
        ["Shout_Rage_Boar", "Target_RangersCompanion"],
        ["Target_BloodBath_Slayer", "Shout_DarkUrge_Slayer"],
      ])
        assert.ok(
          byId.get(id)[18]?.some((p) => p[0] === owner),
          id,
        );
      for (const heart of ["Bear", "Eagle", "Elk", "Tiger", "Wolf"]) {
        const id = "Shout_Rage_Totem_" + heart;
        const owner = "TotemSpirit_" + heart;
        assert.ok(!pages.has(id));
        assert.deepEqual(byId.get(owner)[14], ["职业", "野蛮人"]);
        assert.deepEqual(
          byId.get(id)[18]?.map((p) => p[0]),
          [owner],
          id,
        );
      }
      assert.equal(byId.get("Interrupt_DivineStrike_Cold")[14][0], "职业");
      assert.equal(byId.get("Zone_BreathWeapon_Fire_Cone")[14][0], "种族");
      assert.ok(!pages.has("Target_Slash_New"));
    },
  );
