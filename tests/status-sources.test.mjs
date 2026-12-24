import { stats } from "../evidence-roll/local-stats.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
for (const mode of ["honour", "standard"])
  test(
    mode + " attached definitions trace to independent visible sources",
    () => {
      const file = readFileSync(
        new URL("../../bg3-assets/" + mode + ".js", import.meta.url),
        "utf8",
      );
      const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
      const byId = new Map(rows.map((x) => [x[0], x]));
      const source = (id) => byId.get(id)[18];
      assert.deepEqual(source("AURA_OF_HATE_BUFF"), [
        ["Shout_AuraOf_Hate", "AURA_OF_HATE"],
      ]);
      assert.equal(byId.get("AURA_OF_HATE_BUFF")[19], "范围效果");
      assert.equal(byId.get("AURA_OF_HATE")[19], "光环");
      assert.ok(
        source("MAG_HARPERS_SINGING_SWORD_BANE").some(
          (p) => p[0] === "UND_SwordInStone",
        ),
      );
      const toxin = source("ALCH_TOXIN_BASIC_CONDITION");
      assert.ok(
        toxin.some(
          (p) =>
            p[0] === "Solution_Toxin_Basic" &&
            p.includes("Projectile_Toxin_Destroy_Basic"),
        ),
      );
      assert.ok(
        toxin.some(
          (p) =>
            p[0] === "Solution_Toxin_Basic" &&
            p.includes("Toxin_Basic_Passive"),
        ),
      );
      for (const id of [
        "BOOMING_BLADE",
        "BOOMING_BLADE_DAMAGE",
        "BOOMING_BLADE_5_DAMAGE",
        "BOOMING_BLADE_11_DAMAGE",
      ])
        assert.ok(
          source(id).some((p) => p[0] === "Target_BoomingBlade_ClassSpell"),
          id,
        );
      for (const passive of [
        "BoomingBlade_MovementSpell_Passive",
        "BoomingBlade_Movement_Passive",
      ])
        assert.ok(
          source("BOOMING_BLADE_DAMAGE").some((p) => p.includes(passive)),
        );
      assert.deepEqual(source("COLOR_SPRAY")[0], ["Zone_ColorSpray"]);
      for (const suffix of ["", "_2", "_3", "_4", "_5", "_6"])
        assert.ok(
          source("COLOR_SPRAY").some(
            (p) => p[0] === "Zone_ColorSpray" + suffix,
          ),
        );
      assert.deepEqual(source("BLINK_VANISH")[0], ["Shout_Blink", "BLINK"]);
      assert.deepEqual(source("GASEOUSFORM_BLINK")[0], [
        "Shout_Blink",
        "BLINK",
        "BLINK_VANISH",
      ]);
      for (const die of ["D8", "D10"]) {
        const id = "COMMANDERS_STRIKE_" + die;
        const paths = source(id);
        assert.deepEqual(paths[0], [
          "CommanderStrike_Maneuver",
          "Target_CommandersStrike",
        ]);
        for (const weapon of [
          "MAG_LC_OfTheFist_MorningStar",
          "MAG_WYRM_Commander_Longsword",
        ])
          assert.ok(
            paths.some(
              ([owner, skill]) =>
                owner === weapon && skill === "Target_MAG_CommanderStrike",
            ),
          );
        assert.equal(byId.get(id)[16][3], die.toLowerCase());
        assert.ok(
          source("Target_CommanderStrike_Attack_" + die).some(
            (p) => p.at(-1) === id,
          ),
        );
      }
      assert.equal(source("Zone_ColorSpray"), null);
      assert.deepEqual(source("Interrupt_AbsorbElements"), [
        ["MAG_EndGameCaster_Cloak", "Absorb_Elements_Passive"],
        ["MAG_ElementalGish_AbsorbElements_Cloak", "Absorb_Elements_Passive"],
      ]);
      assert.equal(source("BLEEDING"), null);
      assert.equal(source("BURNING"), null);
      for (const id of [
        "ACID_ARROW",
        "ACID_ARROW_3",
        "ACID_ARROW_4",
        "ACID_ARROW_5",
        "ACID_ARROW_6",
      ])
        assert.ok(source(id), id);
      for (const row of rows.filter((x) => x[18]))
        for (const path of row[18]) {
          const parent = byId.get(path[0]);
          assert.ok(parent[5] && !parent[15] && !parent[18], row[0]);
          path.forEach((id, i) =>
            assert.ok(
              byId.get(id)[7]?.includes(path[i + 1] || row[0]) ||
                stats
                  .get(path[i + 1] || row[0], { honour: mode === "honour" })
                  ?.RootSpellID?.trim() === id,
              id,
            ),
          );
        }
    },
  );
