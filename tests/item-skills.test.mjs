import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
for (const mode of ["honour", "standard"])
  test(
    mode + " item-exclusive grants have complete routes and no class grants",
    () => {
      const file = readFileSync(
        new URL("../dist/bg3-assets/" + mode + ".js", import.meta.url),
        "utf8",
      );
      const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
      const byId = new Map(rows.map((x) => [x[0], x]));
      assert.ok(!byId.get("ARM_MartialArtsLethality_1_Passive")[5]);
      const paths = (id) => byId.get(id)[15];
      assert.deepEqual(paths("Projectile_ArrowOfAcid"), [["OBJ_ArrowOfAcid"]]);
      assert.deepEqual(paths("Target_MAG_WeaponAction_SilencingBlade"), [
        ["MAG_Spellbreaker_Battleaxe"],
      ]);
      assert.ok(
        paths("Shout_MAG_Harpers_SingingSword_Shriek").some(
          ([item, via]) =>
            item === "UND_SwordInStone" &&
            via === "Shout_MAG_Harpers_SingingSword_Container",
        ),
      );
      assert.ok(
        paths("Projectile_MAG_Legendary_Chromatic_MelfAcidArrow").some(
          (path) => path.length > 2,
        ),
      );
      for (const id of [
        "Projectile_AcidArrow",
        "Projectile_Fireball",
        "Shout_DisguiseSelf_MaskOfManyFaces",
        "Target_Smite_Divine",
      ])
        assert.equal(paths(id), null, id);
      for (const id of [
        "Target_Slash_New",
        "Target_Topple",
        "Target_PiercingThrust",

        "Overwhelm",
      ]) {
        const direct = byId
          .get(id)[8]
          .filter(
            (i) =>
              byId.get(i)?.[5] &&
              ["物品", "武器", "防具"].includes(byId.get(i)[3]),
          );
        assert.ok(direct.length > 1);
        for (const item of direct)
          assert.ok(
            paths(id).some((p) => p[0] === item),
            item,
          );
      }
      for (const row of rows.filter((x) => x[15])) {
        assert.ok(["技能", "被动"].includes(row[3]));
        assert.ok(!row[10]?.length);
        const owners = new Set();
        for (const path of row[15]) {
          const owner = byId.get(path[0]);
          assert.ok(owner[5] && ["武器", "防具", "物品"].includes(owner[3]));
          assert.ok(!owners.has(owner[0]));
          owners.add(owner[0]);
          path.forEach((source, i) =>
            assert.ok(byId.get(source)[7].includes(path[i + 1] || row[0])),
          );
        }
      }
    },
  );
