import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
for (const mode of ["honour", "standard"])
  test(mode + " visible statuses have traceable sources", () => {
    const file = readFileSync(
      new URL("../dist/bg3-assets/" + mode + ".js", import.meta.url),
      "utf8",
    );
    const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
    const routes = JSON.parse(readFileSync(".stats-cache/reachability-" + mode + ".json","utf8"));
    const byId = new Map(rows.map((x) => [x[0], x]));
    for (const x of rows.filter((x) => x[5] && x[3] === "状态")) {
      assert.ok(
        routes[routes[x[0]]?.previous] || routes[x[0]]?.kind === "review" || x[19] ||
          x[18]?.length ||
          x[20]?.length ||
          x[8]?.some((id) => byId.get(id)[5]),
        x[0],
      );
      for (const [path] of x[20] || []) {
        const parent = byId.get(path[0]);
        assert.ok(parent[5] || parent[19], x[0]);
        path.forEach((id, i) =>
          assert.ok(byId.get(id)[7].includes(path[i + 1] || x[0]), id),
        );
      }
    }
    for (const id of [
      "COL_MYRKULITE_BLESSING",
      "CRE_MAG_LATHANDER_PUZZLE_BOON",
      "COL_NECROMANCERCAGE_DRAIN",
    ])
      assert.ok(byId.get(id)[19][2].includes('"' + id + '"'));
    for (const [id, root] of [
      ["SPIKE_GROWTH", "Target_SpikeGrowth"],
      ["VOID_AURA", "Target_HungerOfHadar"],
      ["MAG_SHA_SELUNE_BLESSING_MOONMOTE_ALLY", "MAG_SHA_SeluneBlessing_Spear"],
      ["TAD_DISPLACE", "TAD_Displace"],
    ])
      assert.ok(
        byId.get(id)[18].some((p) => p[0] === root),
        id,
      );
    assert.equal(byId.get("MAG_WEAPON_ATTACK_ROLL_BONUS")[18].length, 2);
    for (const id of [
      "DIPPED_POISON",
      "POISON_PURPLE_WORM_DIPPED",
      "POISON_WYVERN",
      "POISON_WYVERN_DIPPED",
      "POISON_SERPENT_VENOM_DIPPED",
      "MAG_CQC_ARCANE_CHARGE",
    ])
      assert.ok(!byId.get(id)[5]);
    for (const id of [
      "ALCH_TOXIN_BASIC_DIPPED",
      "TOXIN_PURPLEWORM_DIPPED",
      "TOXIN_WYVERN_DIPPED",
      "TOXIN_SERPENTVENOM_DIPPED",
      "MAG_GISH_ARCANE_CHARGE",
    ])
      assert.ok(byId.get(id)[5], id);
  });
