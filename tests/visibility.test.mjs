import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stats } from "../packages/stats/local-stats.mjs";
import { referenceIndex } from "../packages/references/index.js";
import { reachableDefinitions } from "../packages/entities/visibility.mjs";

test("grant and reverse upcast closure crosses unnamed nodes and cycles only once", () => {
  const edges = [
    ["base", "helper", "grant"],
    ["raised", "helper", "upcast"],
    ["raised", "nested", "grant"],
    ["nested", "base", "grant"],
    ["nested", "checked", "check"],
    ["nested", "parent", "inherit"],
    ["blocked", "helper", "upcast"],
    ["blocked", "leak", "grant"],
    ["level2", "raised", "upcast"],
  ];
  const index = { incoming: new Map(), outgoing: new Map() };
  for (const [from, to, kind] of edges) {
    const edge = { from, to, kind };
    for (const [map, id] of [
      [index.incoming, to],
      [index.outgoing, from],
    ]) {
      if (!map.has(id)) map.set(id, []);
      map.get(id).push(edge);
    }
  }
  const paths = reachableDefinitions(index, ["base"], (id) => id === "blocked");
  assert.deepEqual([...paths.keys()].sort(), [
    "base",
    "helper",
    "level2",
    "nested",
    "raised",
  ]);
  assert.equal(paths.get("level2").previous, "raised");
  assert.ok(
    !reachableDefinitions(index, ["blocked"], (id) => id === "blocked").size,
  );
});
for (const honour of [true, false])
  test("player references and real PAK evidence, honour=" + honour, () => {
    const index = referenceIndex(stats, honour);
    const mode = honour ? "honour" : "standard";
    const file = readFileSync(
      new URL("../dist/bg3-assets/" + mode + ".js", import.meta.url),
      "utf8",
    );
    const byId = new Map(
      JSON.parse(file.slice(file.indexOf("=") + 1, -1)).map((x) => [x[0], x]),
    );
    const paths = [
      ["Projectile_AcidArrow", "Projectile_AcidArrow_4", "ACID_ARROW_4"],
      ["Projectile_AcidArrow", "Projectile_AcidArrow_6", "ACID_ARROW_6"],
      [
        "Target_Cloudkill",
        "Target_Cloudkill_6",
        "CLOUDKILL_CASTER_1",
        "CLOUDKILL_RECAST_1",
        "Target_Cloudkill_Recast_6",
      ],
      [
        "Shout_HellishRebuke",
        "Shout_HellishRebuke_5",
        "Interrupt_HellishRebuke_5",
        "Target_HellishRebuke_5",
      ],
      [
        "Target_HeatMetal",
        "Target_HeatMetal_4",
        "HEAT_METAL_TECHNICAL_4",
        "HEAT_METAL_REAPPLY_4",
        "Target_HeatMetal_Reapply_4",
      ],
      [
        "Shout_SpiritGuardians_Radiant",
        "Shout_SpiritGuardians_Radiant_4",
        "SPIRIT_GUARDIANS_RADIANT_AURA_4",
        "SPIRIT_GUARDIANS_RADIANT_4",
      ],
      [
        "MantleOfInspiration_Unlock2",
        "Target_MantleOfInspiration_2",
        "MANTLEOFINSPIRATION_2",
      ],
      [
        "Target_Counterspell",
        "Target_Counterspell_4",
        "Interrupt_Counterspell_4",
        "Target_Counterspell_Success",
      ],
      ["Projectile_ArrowOfRicochet", "Projectile_ArrowOfRicochet_Ricochet"],
      [
        "Wall_WallOfFire",
        "Wall_WallOfFire_6",
        "WALLOFFIRE_6",
        "WALLOFFIRE_AURA_6",
      ],
    ];
    for (const path of paths) {
      for (let i = 1; i < path.length; i++) {
        const from = path[i - 1],
          to = path[i];
        const edge =
          index.outgoing
            .get(from)
            ?.find((e) => e.kind === "grant" && e.to === to) ||
          index.incoming
            .get(from)
            ?.find((e) => e.kind === "upcast" && e.from === to);
        assert.ok(edge, from + " -> " + to);
        assert.ok(index.codeAt(edge.source).edges.includes(edge));
      }
      assert.ok(byId.get(path.at(-1))?.[5], path.at(-1));
    }
    for (const id of [
      "BOOMINGBLADE_BLOCK",
      "AttackOfOpportunity",
      "Target_Multiattack_Elemental_Earth",
      "HEAT_METAL_TECHNICAL_4",
      "CLOUDKILL_CASTER_1",
      "ArmorOfAgathys_6",
      "Target_VampiricTouch_Free_5",
      "Interrupt_Smite_Divine_Critical_4",
    ])
      assert.ok(byId.get(id)[5], id);
    for (const id of [
      "Projectile_FOR_Ogre_AcidArrow",
      "Projectile_AcidArrow_7",
      "Target_HeatMetal_Reapply_MagmaMephit",
      "Target_ArcaneEye",
      "Target_DispelMagic",
      "Projectile_ArrowOfFire_Trap",
    ])
      assert.ok(!byId.get(id)?.[5], id);
    assert.ok(
      index.unresolved.some(
        (x) =>
          x.from === "Shout_HellishRebuke_5" && x.to === "HELLISH_REBUKE_5",
      ),
    );
    assert.ok(
      !index.unresolved.some((x) =>
        ["Breast", "Gloves", "Amulet"].includes(x.to),
      ),
    );
  });
