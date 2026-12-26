import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { groupVariants } from "../packages/entities/variants.mjs";

test("shared ID stem, title, icon and using do not establish a family", () => {
  const rows = {};
  for (const id of ["Target_Test", "Target_Test_2"])
    rows[id] = { id, n: "测试", t: "技能", v: true };
  const idx = {
    get: id => ({ Icon: "Test", using: id.endsWith("_2") ? "Target_Test" : "" }),
    incoming: new Map(), outgoing: new Map(),
  };
  groupVariants(rows, idx);
  for (const row of Object.values(rows)) assert.equal(row.variant, undefined);
});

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
      for (const [left, right] of [
        ["Target_FungalInfestation", "Interrupt_FungalInfestation"],
        ["Target_RightBehindYou_Hound", "Interrupt_RightBehindYou_Hound"],
        ["Target_RightBehindYou_Specter", "Interrupt_RightBehindYou"],
        ["Target_Smite_Divine", "Interrupt_Smite_Divine_6"],
        ["Interrupt_BardicInspiration_Attack", "Interrupt_BardicInspiration_Attack_d10"],
        ["CLOUD_OF_DAGGERS", "CLOUD_OF_DAGGERS_3"],
        ["BOOMING_BLADE_DAMAGE", "BOOMING_BLADE_11_DAMAGE"],
      ]) assert.equal(group(left), group(right), left);
      for (const [left, right] of [
        ["Target_RightBehindYou_Hound", "Target_RightBehindYou_Specter"],
        ["WARDING_BOND", "WARDING_BOND_CASTER"],
        ["VOID_START", "VOID_END"],
        ["DEATH_WARD", "MAG_DEATH_WARD_ON_DEAD"],
        ...["Bee", "Jellyfish", "Moth"].map(kind => [
          "Target_GatheredSwarm_" + kind + "_Teleport",
          "Interrupt_GatheredSwarm_" + kind + "_Teleport",
        ]),
      ]) {
        assert.ok(byId.has(left) && byId.has(right), right);
        assert.notEqual(group(left), group(right), left);
      }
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
      const grants = JSON.parse(readFileSync(".stats-cache/class-grants.json", "utf8"));
      for (const main of rows.filter(x => x[17]?.some(id => grants[id]))) {
        assert.ok(grants[main[0]] || main[13], main[0]);
      }
      assert.ok(!byId.get("Target_BoomingBlade")[5]);
      assert.ok(!byId.get("Target_BoomingBladeEx")[5]);
      assert.ok(byId.get("Target_BoomingBlade_ClassSpell")[5]);
      assert.equal(family("Target_BoomingBlade"), undefined);
      assert.equal(family("Target_EnsnaringStrike"), "Projectile_EnsnaringStrike_Container");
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
