import sources from "../../evidence-roll/general-origins.json" with { type: "json" };
// Do not rely on a damage-trace mention alone for these entries. A real
// playable grant may still make them reachable in another ruleset.
export const reviewOnly = new Map();
for (const [reason, ids] of [
  [
    "怪物或剧情 NPC 的动作",
    [
      "Projectile_Belch_Fire_Brewer",
      "Projectile_FireballRetaliate_Dragon",
      "Projectile_Fireball_Dragon",
      "Shout_DiamondScalesBurst_Bulette",
      "Shout_MixChangeExplosion_Fire_Brewer",
      "Target_Bite_Cloaker",
      "Target_Hook",
      "Target_Multiattack_Cloaker",
      "Target_Multiattack_Dragon",
      "Target_Multiattack_HookHorror",
      "Target_OpenWounds_Redcap",
      "Target_Slam_BloodSkeleton",
    ],
  ],
  [
    "继承基类或内部辅助定义",
    [
      "Projectile_ALCHEMY_PROJECTILES",
      "Projectile_AiHelper_HungerOfHadar",
      "Projectile__ArrowOfXSlaying",
      "Target_Slash",
    ],
  ],
  [
    "未核实玩家授予路径",
    [
      "Projectile_Dipped_Fire",
      "Target_Dipped_Fire",
      "Projectile_MAG_Automaton_FireballShot_Recreate",
      "Shout_MAG_ChargedLightning_Discharge",
      "MAG_CHARGED_LIGHTNING_DISCHARGE",
      "Shout_WildMagic_EnlargeReduce",
      "Throw_Throw_Bugbear",
      "Throw_Throw_MageHand",
      "Throw_MAG_TheThorns_Throw",
      "Throw_MAG_WeaponAction_CometThrow",
    ],
  ],
  [
    "本规则的状态已不授予此被动",
    [
      "GapingWound_Passive",
      "MAG_SingingSword_Bane_ThunderDamage_Passive",
      "GAPING_WOUND_DAMAGE",
    ],
  ],
])
  for (const id of ids) reviewOnly.set(id, reason);
export const external = sources.external;
export function classifyGeneral(rows, routes, independent, classes) {
  for (const x of Object.values(rows)) {
    if (!x.v) continue;
    if (external[x.id]) {
      x.path = external[x.id].slice(0, 2);
      independent.add(x.id);
    }
    if (x.path[0] !== "通用") continue;
    const parents = (x.from || [])
      .filter((i) => routes.has(i))
      .map((i) => rows[i]);
    const hidden = parents.filter((y) => (!y.v || y.n === y.id) && y.classes && classes[y.id]);
    if (!hidden.length || parents.some((y) => y.v && y.n !== y.id)) continue;
    x.classes = [...new Set(hidden.flatMap((y) => y.classes))];
    const jobs = [...new Set(x.classes.map((c) => c.split("（")[0]))];
    x.path = ["职业", jobs.length === 1 ? jobs[0] : "多职业共用"];
    x.classEvidence = [
      x.classes.join("、"),
      [
        ...new Set(
          hidden.flatMap((y) => Object.values(classes[y.id]).map((v) => v[0])),
        ),
      ].join(" · "),
      hidden
        .map(
          (y) =>
            Object.values(classes[y.id])[0][1] + " → " + y.id + " → " + x.id,
        )
        .join("\n"),
    ];
    independent.add(x.id);
  }
  // A container's primary display variant may be one of its choices.
  for (const x of Object.values(rows)) {
    if (!x.members || x.path[0] !== "通用") continue;
    const grant = x.members
      .map((id) => rows[id])
      .find((y) => y.classes && y.path[0] === "职业");
    if (grant) {
      x.classes = grant.classes;
      x.path = grant.path;
    }
  }
}
