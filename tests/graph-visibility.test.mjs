import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  getGraph,
  statusRiders,
  visibleEntry,
  visibleGraphEntries,
} from "../packages/graph/rules.js";
import { entryId } from "../packages/stats/store.js";
import { localizedGroups } from "../packages/graph/localized-groups.js";

for (const mode of ["honour", "standard"]) {
  test(
    mode + " graph, status list and reverse links share player reachability",
    () => {
      const honour = mode === "honour";
      const file = readFileSync(
        new URL("../dist/bg3-assets/" + mode + ".js", import.meta.url),
        "utf8",
      );
      const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
      const byId = new Map(rows.map((x) => [x[0], x]));
      for (const id of [
        "ARM_WoodWoad_Shield",
        "WPN_Club_WoodWoad_Conjure",
        "LOW_RamazithsTower_Nightsong_Silver_Shield",
        "LOW_RamazithsTower_Nightsong_Silver_Sword",
        "WPN_WoodWoad_Club",
        "WPN_Mace_Deva",
        "WPN_Ogre_Club",
        "WPN_Gnoll_Bow",
        "WPN_Gnoll_Spear",
        "WPN_Redcap_Sickle",
        "WPN_Watcher_Greatsword",
        "WPN_Gnoll_Sword",
        "WPN_Gnoll_Flind_Flail",
      ]) {
        const row = byId.get(id);
        assert.ok(row && !row[5], id);
        assert.ok(!row[9]?.length, id);
      }
      for (const id of ["WPN_Longbow", "WPN_Spear", "WPN_Sickle"])
        assert.ok(byId.get(id)[5], id);
      const parts = rows.filter(([id]) => id.startsWith("TWN_TollCollector_ArmorPart_"));
      assert.equal(parts.length, 6);
      for (const part of parts) assert.ok(!part[5], part[0]);
      assert.ok(byId.get("ARM_Underwear_Humans_B")[5]);
      assert.deepEqual(byId.get("ARM_Underwear_Humans_B")[14], ["装备", "内衣"]);
      const keys = new Set(statusRiders(honour).map((r) => r.key));
      for (const node of getGraph(honour).nodes.values())
        for (const [, items] of node.groups)
          for (const [key] of items) keys.add(key);
      const labels = new Map(statusRiders(honour).map((r) => [r.key, r.label]));
      for (const [id, name] of [
        ["ALCH_TOXIN_PURPLEWORM_CONDITION", "紫虫毒素"],
        ["ALCH_TOXIN_BASIC_CONDITION", "简易毒素"],
        ["ALCH_TOXIN_SERPENTVENOM_CONDITION", "蛇牙毒素"],
        ["ALCH_TOXIN_WYVERN_CONDITION", "翼龙毒素"],
        ["ACID_ARROW", "马友夫强酸箭"],
      ]) {
        const key = "batch:" + id;
        assert.equal(labels.get(key), name);
        assert.equal(byId.get(id)[9].find(([k]) => k === key)[1], name);
      }
      const proofs = new Set();
      for (const row of rows)
        for (const [key, , proof] of row[9] || []) {
          assert.ok(keys.has(key), key);
          if (proof.length) proofs.add(key);
        }
      for (const key of keys) {
        const visible = visibleEntry(key, honour);
        assert.ok(byId.get(visible.id)?.[5], key);
        assert.ok(proofs.has(key), key);
        const view = visibleGraphEntries(key, null, honour);
        assert.ok(
          view.steps.some((x) => x.stage === "damage"),
          key,
        );
        assert.ok(localizedGroups(key, null, honour, view).length, key);
      }
      for (const id of [
        "DIPPED_POISON",
        "POISON_SERPENT_VENOM_DIPPED",
        "POISON_PURPLE_WORM_DIPPED",
        "POISON_WYVERN_DIPPED",
      ]) {
        assert.ok(byId.has(id) && !byId.get(id)[5]);
        assert.ok(!keys.has("batch:" + id));
        assert.ok(!byId.get(id)[9]?.length);
      }
      for (const toxin of ["BASIC", "PURPLEWORM", "SERPENTVENOM", "WYVERN"])
        assert.ok(keys.has("batch:ALCH_TOXIN_" + toxin + "_CONDITION"));
      const arrow = visibleGraphEntries(
        "Arrow_of_Dragon_Slaying",
        null,
        honour,
      );
      assert.ok(!arrow.ids.has("Projectile__ArrowOfXSlaying"));
      assert.ok(
        arrow.steps.some(
          (s) =>
            s.stage === "damage" &&
            entryId(s.path) === "Projectile__ArrowOfXSlaying",
        ),
      );
      const mixed = "batch:MAG_CQC_ARCANE_CHARGE";
      const view = visibleGraphEntries(mixed, null, honour);
      assert.equal(visibleEntry(mixed, honour).id, "MAG_GISH_ARCANE_CHARGE");
      assert.ok(!view.textIds.has("MAG_CQC_ARCANE_CHARGE"));
      assert.ok(
        !view.steps.some((s) => entryId(s.path) === "MAG_CQC_ARCANE_CHARGE"),
      );
      assert.ok(keys.has("Elemental_Affinity%3A_Damage"));
    },
  );
}
