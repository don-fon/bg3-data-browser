import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
for (const mode of ["honour", "standard"])
  test(
    mode + " variant groups preserve source boundaries and selection",
    () => {
      const file = readFileSync(
        new URL("../../bg3-assets/" + mode + ".js", import.meta.url),
        "utf8",
      );
      const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
      const byId = new Map(rows.map((x) => [x[0], x]));
      const family = (id) => byId.get(id)[16]?.[0];
      const report = JSON.parse(
        readFileSync(".stats-cache/status-relations-" + mode + ".json", "utf8"),
      );
      const group = (id) => family(id) || id;
      const elements = byId
        .get("ELEMENTAL_WEAPON_ACID")[17]
        .map((id) => byId.get(id)[16]);
      assert.equal(new Set(elements.map((v) => v[2])).size, 5);
      for (const branch of new Set(elements.map((v) => v[2]))) {
        assert.deepEqual(
          elements.filter((v) => v[2] === branch).map((v) => v[3]),
          ["基础", "2"],
        );
      }
      for (const x of rows.filter((x) => x[16]))
        assert.ok(!x[16][3].includes(x[0]), x[0]);
      const captured = byId.get("ENSNARING_STRIKE");
      assert.deepEqual(
        captured[17].map((id) => byId.get(id)[16][3]),
        ["1环", "2环", "3环", "4环", "5环", "6环"],
      );
      for (const id of [
        "MAGIC_WEAPON",
        "SPIRITUAL_WEAPON",
        "BANISHING_SMITE",
      ]) {
        assert.ok(byId.get(id)[16][3].endsWith("环"), id);
      }
      for (const row of rows) {
        if (row[3] !== "状态" || !row[17]) continue;
        assert.ok(!row[17].some((id) => row[0].startsWith(id + "_")), row[0]);
      }
      for (const { groups, paths } of report) {
        for (const path of paths)
          assert.notEqual(group(path[0]), group(path.at(-1)), path.join(" → "));
        for (const ids of groups)
          assert.equal(new Set(ids.map(group)).size, 1, ids[0]);
      }
      for (const id of [
        "TRUE_STRIKE",
        "WARDING_BOND",
        "CURSE_EXTRA_DAMAGE",
        "MOONBEAM_AURA",
        "TAD_ABSORB_INTELLECT_1",
        "PRODUCE_FLAME",
        "MAG_LATHANDERS_LIGHT",
      ]) {
        const entry = report.find((x) => x.groups.flat().includes(id));
        assert.ok(entry.groups.length > 1, id);
      }
      assert.equal(group("MOONBEAM_OWNER_6"), group("MOONBEAM_OWNER"));
      assert.notEqual(group("MOONBEAM_OWNER_6"), group("MOONBEAM_AURA_6"));
      assert.equal(!!byId.get("GAPING_WOUND_DAMAGE")[5], mode === "standard");
      if (mode === "standard")
        assert.equal(byId.get("GAPING_WOUND_DAMAGE")[18][0][0], "GAPING_WOUND");
      assert.deepEqual(
        byId.get("MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE")[18][0],
        [
          "MAG_CHARGED_LIGHTNING",
          "MAG_ChargedLightning_LightningDischarge_Passive",
        ],
      );
      for (const x of rows.filter((x) => x[16])) {
        const main = byId.get(family(x[0]));
        assert.ok(main[17].includes(x[0]));
        assert.equal(main[3] === "状态", x[3] === "状态");
        assert.deepEqual(
          main[15]?.map((p) => p[0]).sort(),
          x[15]?.map((p) => p[0]).sort(),
        );
        if (x === main)
          assert.equal(
            new Set(
              x[17].map((id) => JSON.stringify(byId.get(id)[16].slice(2))),
            ).size,
            x[17].length,
            x[0],
          );
      }
      for (const base of ["Projectile_AcidArrow", "ACID_ARROW"]) {
        assert.deepEqual(
          byId.get(base)[17].map((id) => byId.get(id)[16][3]),
          ["2环", "3环", "4环", "5环", "6环"],
        );
      }
      assert.match(byId.get("Projectile_AcidArrow_3")[12].join(""), /5d4.*3d4/);
      assert.ok(!byId.get("Projectile_FOR_Ogre_AcidArrow")[5]);
      assert.equal(
        family("Target_SneakAttack"),
        family("Interrupt_SneakAttack_Critical"),
      );
      assert.equal(
        family("Target_Smite_Branding"),
        family("Projectile_Smite_Branding_4"),
      );
      assert.equal(
        family("Target_Smite_Divine"),
        family("Interrupt_Smite_Divine_6"),
      );
      assert.notEqual(family("Projectile_AcidArrow"), family("ACID_ARROW"));
      assert.equal(
        family("DISGUISE_SELF_DRAGONBORN_FEMALE"),
        family("DISGUISE_SELF_DROW_MALE"),
      );
    },
  );
