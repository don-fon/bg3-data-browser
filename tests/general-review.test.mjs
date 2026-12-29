import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
for (const mode of ["standard", "honour"])
  test(mode + " general pages have no verified granting page", () => {
    const file = readFileSync(
      new URL("../dist/bg3-assets/" + mode + ".js", import.meta.url),
      "utf8",
    );
    const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
    const byId = new Map(rows.map((x) => [x[0], x]));
    const { report, count } = JSON.parse(
      readFileSync(".stats-cache/general-" + mode + ".json", "utf8"),
    );
    const routes = JSON.parse(readFileSync(".stats-cache/reachability-" + mode + ".json","utf8"));
    const pages = new Set();
    for (const x of rows) {
      if (!x[5] || x[15] || x[18]) continue;
      const main = byId.get(x[16]?.[0] || x[0]);
      const page = main[15] || main[18] ? x : main;
      if (x[14][0] === "通用") assert.equal(page[14][0], "通用", x[0]);
      if (page[14][0] === "通用") pages.add(page[0]);
    }
    assert.equal(count, pages.size);
    for (const id of pages) {
      const review = report.find((r) => r.id === id);
      assert.ok(review, id);
      assert.deepEqual(review.refs, [], id);
      assert.ok(
        review.result === "基础动作" || id === "Shout_MindFlayerForm" ||
          routes[routes[id]?.previous] || [
            "MAG_Arcanist_Gloves_Passive", "MAG_Legendary_PsionicWeapon_Passive",
            "MAG_WYRM_UndeadBane_GreatAxe_Passive", "Target_MAG_WeaponAction_SteadfastStrike",
            "Target_MAG_WeaponAction_UndyingSubjugation", "Zone_MAG_Automaton_SunbeamShot",
          ].includes(id),
        id,
      );
    }
    for (const id of [
      "Ethereal",
      "Projectile_Fly_Spell",
      "Shout_Dash_BonusAction",
      "Shout_EndRage",
      "Target_Slash_SpiritualWeapon_Greataxe",
      "Target_UnarmedStrike_Monk",
    ]) {
      const paths = byId.get(id)[18];
      assert.ok(!pages.has(id), id);
      assert.ok(
        new Set(paths.map(([src]) => byId.get(src)[16]?.[0] || src)).size >= 2,
        id,
      );
      for (const path of paths) {
        const chain = [...path, id];
        for (const [i, source] of path.entries())
          assert.ok(byId.get(source)[7].includes(chain[i + 1]), id);
      }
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
  });
