import { displayNode, viaStatus } from "./node-names.js";
import batchRiders from "../../data/graph/batch-riders.json" with { type: "json" };

// The catalogue supplies channel and display order. Actual owners come from
// the classified effective clauses. Rebuild before computing edges/merges.
function project(nodes, context, lookup) {
  const projected = new Map();
  const kinds = {
    attack: "source",
    full: "source",
    spell: "source",
    restricted: "limit",
    terminal: "terminal",
    passive: "event",
    received: "event",
    bonus: "bonus",
    attackBonus: "bonus",
  };
  function insert(key, label) {
    for (const { node, formula } of lookup(key) ?? []) {
      if (node === "status") continue;
      if ((node === "attackBonus" || formula === "EntityThrowDamage()") && lookup(key).length > 1) {
        const channel =
          formula === "CharacterUnarmedDamage()"
            ? "unarmed"
            : formula === "EntityThrowDamage()"
              ? "throw"
              : "weapon";
        if (context !== channel) continue;
      }
      const owner = node === "full" && nodes.has("spell") ? "spell" : displayNode(node);
      if (!projected.has(owner))
        projected.set(owner, { kind: kinds[owner], groups: [] });
      const groups = projected.get(owner).groups;
      let group = groups.find((g) => g[0] === formula);
      if (!group) {
        group = [formula, []];
        groups.push(group);
      }
      if (!group[1].some(([ref]) => ref === key)) group[1].push([key, label]);
    }
  }
  for (const { groups } of nodes.values())
    for (const [, items] of groups)
      for (const [key, label] of items) insert(key, label);
  // A reactivated spell in the old status catalogue still executes SpellProperties.
  if (context === "spellNormal")
    for (const { key, node, label } of batchRiders)
      if (node === "status" && lookup(key)?.some(p => p.node === "full")) insert(key, label);
  return projected;
}

function attackRules(honour, context, lookup) {
  let nodes = new Map();
  function add(id, kind, groups) {
    nodes.set(id, { kind, groups });
  }
  const spell = ["spellAttack", "spellNormal"].includes(context);
  const hybrid = context === "weaponSpell";
  const attackRoll = !["other", "spellNormal", "weaponSave"].includes(context);
  if (spell) {
    const channels = {
      spellAttack: [
        ["Eldritch_Blast", "魔能爆·每段"],
        ["Scorching_Ray", "灼热射线·每段"],
        ["Ice_Knife", "冰刃术·主目标2段"],
        ["Witch_Bolt", "巫术箭"],
      ],
      spellNormal: [
        ["Magic_Missile", "魔法飞弹·每段"],
        ["Ice_Knife", "冰刃术·次目标"],
        ["Ice_Storm", "冰风暴"],
        ["Flame_Strike", "焰击术"],
        ["Destructive_Wave", "湮灭波"],
        ["Chain_Lightning", "链状闪电"],
        ["Zone_ConjureBarrage_Melee", "召唤箭雨·近战武器"],
        ["Zone_ConjureBarrage_Ranged", "召唤箭雨·远程武器"],
      ],
    };
    add("spell", "source", [["DealDamage(n)", channels[context]]]);
  } else if (hybrid) {
    // IsSpell + AttackType.*WeaponAttack. Only the extra hit is shown here.
    const ranged = [
      ["Branding_Smite", "印记斩·远程"],
      ["BanishingSmiteRanged", "放逐斩·远程"],
    ];
    const melee = [
      ["Thunderous_Smite", "雷鸣斩·一环"],
      ["BanishingSmiteMelee", "放逐斩·近战"],
    ];
    add("full", "source", [
      ["DealDamage(n)", honour ? ranged : [...ranged, ...melee]],
    ]);
    if (honour)
      add("restricted", "limit", [
        ["DealDamage(ExcludeDamageBonus)", melee],
      ]);
  } else if (context === "weapon") {
    const weaponSkills = [
      ["Target_ManeuveringAttack", "策动攻击（近战）"],
      ["Projectile_ManeuveringAttack", "策动攻击（远程）"],
      ["Target_Riposte", "反击"],
      ["Target_DistractingStrike", "分神攻击（近战）"],
      ["Projectile_DistractingStrike", "分神攻击（远程）"],
      ["Target_FeintingAttack", "诡诈攻击"],
      ["Target_DisarmingAttack", "缴械攻击（近战）"],
      ["Projectile_DisarmingAttack", "缴械攻击（远程）"],
      ["Target_MenacingAttack", "恐吓攻击（近战）"],
      ["Projectile_MenacingAttack", "恐吓攻击（远程）"],
      ["Target_TripAttack", "摔绊攻击（近战）"],
      ["Projectile_TripAttack", "摔绊攻击（远程）"],
      ["Target_GoadingAttack", "挑衅攻击（近战）"],
      ["Projectile_GoadingAttack", "挑衅攻击（远程）"],
      ["Target_PushingAttack", "推撞攻击（近战）"],
      ["Projectile_PushingAttack", "推撞攻击（远程）"],
      ["Target_DreadAmbusher", "惧怖伏兵（近战）"],
      ["Projectile_DreadAmbusher", "惧怖伏兵（远程）"],
      ["Target_DivineStrike_Melee_War", "神圣打击：武器·近战"],
      ["Projectile_DivineStrike_Ranged_War", "神圣打击：武器·远程"],
      ["Rush_Charger_Attack", "冲锋：武器攻击"],
      ["Target_CommanderStrike_Attack_D8", "指挥官奇袭"],
    ];
    const improvisedWeaponSkills = [
      ["Target_OpeningAttack", "华舞"],
      ["Target_Topple", "摔绊"],
      ["Target_PostureBreaker", "摔翻打击"],
      ["Target_HinderingSmash", "弱化打击"],
      ["Rush_SpringAttack", "突进攻击"],
      ["Target_DisarmingStrike", "缴械打击"],
      ["Target_CripplingStrike", "跛足打击"],
      ["Target_PommelStrike", "剑柄打击"],
      ["Target_HeartStopper", "惊心打击"],
    ];
    const offhandWeaponSkills = [
      ["Target_OffhandAttack", "副手攻击（近战）"],
      ["Projectile_OffhandAttack", "副手攻击（远程）"],
    ];
    add("attack", "source", [
      [
        "DealDamage(MainWeapon)",
        [
          ["Arrow_of_Dragon_Slaying", "龙族必杀箭·第二武器段"],
          ["MainHandAttack", "主手攻击"],
          ["ActiveSneak", "偷袭·主动"],
          ...weaponSkills,
        ],
      ],
      ["DealDamage(ImprovisedWeapon)", improvisedWeaponSkills],
      ["DealDamage(OffhandWeapon)", offhandWeaponSkills],
    ]);
    const weaponDamage = [
      ["Dip", "蘸取火焰"],
      ["Broodmothers_Revenge", "巢穴之母的复仇"],
    ];
    const characterWeaponDamage = [
      ["Caustic_Band", "腐蚀指环"],
      ["Strange_Conduit_Ring", "奇异通道之戒"],
      ["Hunters_Mark", "猎人印记"],
      ["Arcane_Synergy_28Condition_29", "奥术协同"],
      ["Enlarge", "变巨术·武器"],
    ];
    if (honour)
      weaponDamage.push(
        ["Thorn_Blade", "荆棘之刃"],
        ["Firestoker", "引火者"],
        ["Dragons_Grasp", "巨龙之握"],
        ["Render_of_Mind_and_Body", "身心高歌"],
        ["Crimson_Mischief_Vicious", "猩红残暴"],
        ["Blooded_Greataxe", "染血巨斧"],
      );
    else {
      characterWeaponDamage.push(["Thorn_Blade", "荆棘之刃"]);
      weaponDamage.push(["Crimson_Mischief", "弱肉强食"]);
    }
    add("attackBonus", "bonus", [
      ["WeaponDamage()", weaponDamage],
      ["CharacterWeaponDamage()", characterWeaponDamage],
    ]);
    const full = [
      ["Arrow_of_Lightning", "元素箭·爆炸段"],
      honour
        ? ["DivineSmiteHigh", "至圣斩·主动4至6环"]
        : ["DivineSmite", "至圣斩"],
      ["Valiant_Damage", "英勇伤害"],
      ["Searing_Blood", "断裂之刃"],
      ["TWN_RatCatcher", "卑劣短棒·隐藏1d6穿刺"],
      ["Overwhelm", "韧性"],
      ["Zone_SweepingAttack", "横扫攻击"],
      ["Target_PolearmMaster_BonusAttack", "长柄重击"],
      ["Target_MAG_WeaponAction_PoisonMist", "毒雾"],
      ["Target_MAG_WeaponAction_Bonesaw", "断筋"],
      ["Target_MAG_WeaponAction_Leech", "放血"],
      ["Target_MAG_WeaponAction_CorrosiveStrike", "腐蚀打击"],
      ["Target_MAG_WeaponAction_SteadfastStrike", "坚定打击"],
      ["Target_MAG_WeaponAction_ShadowBlade", "浸影打击"],
      ["Zone_Mag_WeaponAction_GiantBlade", "巨大冲击"],
      ["Target_MAG_WeaponAction_SilencingBlade", "你丫闭嘴！"],
      ["Target_MAG_WeaponAction_Trepan", "劈颅"],
      ["Projectile_MAG_Victory_Longbow_RoaringShot", "天界光箭"],
      ["Zone_Mag_WeaponAction_RazorGale", "剃刀狂风"],
      ["Target_MAG_WeaponAction_MoonlightButterfly", "月光蝴蝶"],
      ["Target_MAG_WeaponAction_Fleshrend", "血肉分离"],
      ["Target_MAG_WeaponAction_RevitalizingStrike", "再生打击"],
      ["Projectile_MAG_WeaponAction_BlindingShot", "致盲射击"],
      ["Target_MAG_WeaponAction_Syringe", "注射秘药"],
    ];
    const restricted = [
      ["Target_MAG_WeaponAction_Taxblade", "血钱"],
      ...(honour
        ? [
            ["DivineSmiteLow", "至圣斩·主动1至3环"],
            ["DivineSmiteReaction", "至圣斩·反应"],
          ]
        : []),
    ];
    if (!honour)
      full.push(
        ["Sneak_Attack", "偷袭·反应"],
        ["ForcefulSneak", "追猎手套"],
        ["Divine_Strike", "神圣打击：黯蚀"],
      );
    add("full", "source", [["DealDamage(n)", full]]);
    add("restricted", "limit", [
      ["DealDamage(ExcludeDamageBonus)", restricted],
    ]);
  } else if (context === "weaponSave") {
    add("attack", "source", [
      ["DealDamage(MainWeapon)", [["Zone_ArcaneShot_PiercingArrow", "奥术射击：穿刺箭"]]],
    ]);
    add("full", "source", [
      ["DealDamage(n)", [["Target_MAG_WeaponAction_GrandSlam", "全垒打"]]],
    ]);
  } else if (context === "unarmed") {
    add("attack", "source", [
      ["DealDamage(UnarmedDamage)", [["Flurry_of_Blows", "疾风连击·2段"]]],
    ]);
    add("attackBonus", "bonus", [
      [
        "CharacterUnarmedDamage()",
        [
          ["BrawlerUnarmed", "酒馆殴斗者·徒手"],
          ["Enlarge", "变巨术·徒手"],
        ],
      ],
    ]);
    add("full", "source", [
      [
        "DealDamage(n)",
        [["Fangs_of_the_Fire_Snake", "火蛇利牙·火焰直伤"]],
      ],
    ]);
  } else if (context === "throw") {
    add("attack", "source", [
      ["DealDamage(ThrownWeapon)", [["Throw", "投掷·武器段"]]],
    ]);
    add("restricted", "limit", [
      [
        "DealDamage(ExcludeDamageBonus)",
        [
          ["HuntersMarkThrow", "猎人印记·投掷"],
          ["Dwarven_Thrower", "矮人投手·投掷"],
          ["Elemental_Cleaver", "元素战刃·投掷"],
        ],
      ],
    ]);
    if (!honour)
      add("full", "source", [
        ["DealDamage(n)", [
          ["BrawlerThrow", "酒馆殴斗者·投掷"],
          ["Sneak_Attack", "偷袭·反应"],
          ["ForcefulSneak", "追猎手套"],
        ]],
      ]);
  }
  // OnCastHit excludes active Sneak Attack. The gloves also have a direct OnDamage path.
  if (honour && (context === "weapon" || context === "throw")) {
    add("terminal", "terminal", [
      [
        "DealDamage(ExcludeDamageBonus, DisableOnDamage)",
        [
          ["Sneak_Attack", "偷袭·反应"],
          ["ForcefulSneak", "追猎手套"],
        ],
      ],
    ]);
  }
  // Gathered Swarm checks weapon, melee, unarmed or an Attack in SpellRoll.
  // Honour changes the outgoing damage flags, not the trigger.
  if (attackRoll) {
    const owner = honour ? "terminal" : spell ? "spell" : "full";
    const formula = honour ? "DealDamage(ExcludeDamageBonus, DisableOnDamage)" : "DealDamage(n)";
    if (!nodes.has(owner)) add(owner, honour ? "terminal" : "source", []);
    const items = [["Swarmkeeper", "虫群·攻击"]];
    if (honour && (context === "weapon" || hybrid))
      items.push(["Colossus_Slayer", "巨像屠夫"]);
    nodes.get(owner).groups.push([formula, items]);
  }
  const eventRiders = [];
  if (attackRoll) eventRiders.push(["Craterflesh_Gloves", "剜肉手套"]);
  if (spell || hybrid) eventRiders.push(["Lightning_Blast", "闪电护符"]);
  if (!honour && (context === "weapon" || hybrid))
    eventRiders.push(
      ["Colossus_Slayer", "巨像屠夫"],
      ["Firestoker", "引火者"],
      ["Dragons_Grasp", "巨龙之握"],
      ["Render_of_Mind_and_Body", "身心高歌"],
      ["Crimson_Mischief_Vicious", "猩红残暴"],
      ["Blooded_Greataxe", "染血巨斧"],
    );
  add("passive", "event", [
    ["OnDamage", eventRiders],
    [viaStatus.OnDamage, [["LightningDischarge", "闪电充能·满层放电"]]],
  ]);
  if (!honour)
    add("received", "event", [
      ["OnDamaged", [["Phalar_Aluve_Shriek", "生离死别"]]],
      ...(attackRoll ? [[viaStatus.OnDamaged, [["Gaping_Wounds", "开放伤口"]]]] : []),
    ]);
  const bonus = [
    [
      "DamageBonus()",
      [
        ["Callous_Glow_Ring", "无情光芒之戒"],
        ...(attackRoll ? [["Hex", "脆弱诅咒"]] : []),
        ["Hexblades_Curse_28Condition_29", "咒剑诅咒"],
        ["Lightning_Charges", "闪电充能·额外1点闪电伤害"],
        ["Dolor_Amarus", "悲惨痛击"],
        ["Titanstring_Bow", "泰坦弦弓"],
      ],
    ],
  ];
  if (context !== "weapon" && !hybrid)
    bonus[0][1] = bonus[0][1].filter(
      ([id]) => !["Dolor_Amarus", "Titanstring_Bow"].includes(id),
    );
  if (context === "throw" && honour)
    bonus[0][1].push(["BrawlerThrow", "酒馆殴斗者·投掷"]);
  if (honour)
    bonus.push([
      "DamageTakenBonus()",
      [
        ["Phalar_Aluve_Shriek", "生离死别"],
        ["Gaping_Wounds", "开放伤口"],
      ],
    ]);
  if (spell || hybrid) {
    if (attackRoll) bonus[0][1].push(["Spellmight_Gloves", "法威手套"]);
    bonus[0][1].push(
      ["Agonising_Blast", "苦痛魔爆"],
      ["Empowered_Evocation", "强效塑能"],
      ["Potent_Spellcasting", "预兆施法"],
      ["Potent_Robe", "威能长袍"],
      ["Necklace_of_Elemental_Augmentation", "元素强化项链"],
      ["Elemental_Affinity%3A_Damage", "元素亲和：伤害"],
      ["Markoheshkir", "玛科赫什基"],
      ["Poisoner%27s_Robe", "投毒者的长袍"],
    );
  }
  if (context === "throw")
    bonus.push(["EntityThrowDamage()", [["Ring_of_Flinging", "投掷之戒"]]]);
  add("bonus", "bonus", bonus);

  const mode = honour ? "honour" : "standard";
  for (const { key, label, modes, node, contexts, boost } of batchRiders) {
    if (!modes.includes(mode)) continue;
    if (!contexts.includes("all") && !contexts.includes(context)) continue;
    if (node === "counter" || node === "status") continue;
    if (node === "terminal" && !nodes.has(node)) {
      add(node, "terminal", [
        ["DealDamage(ExcludeDamageBonus, DisableOnDamage)", []],
      ]);
    }
    // Mixed passives such as Rage supply a different formula in each channel.
    if (context === "throw" && boost?.includes("EntityThrowDamage")) {
      bonus.find(([title]) => title === "EntityThrowDamage()")[1].push([key, label]);
      continue;
    }
    const owner = node === "castHit" ? "full" : node;
    if (owner === "full" && !nodes.has(owner)) add(owner, "source", []);
    const groups = nodes.get(owner).groups;
    if (node === "attackBonus" && context === "weapon" && boost?.length) {
      const titles = new Set(
        boost.map(
          (name) =>
            ({
              WeaponDamage: "WeaponDamage()",
              CharacterWeaponDamage: "CharacterWeaponDamage()",
            })[name],
        ),
      );
      const matched = groups.filter(([title]) => titles.has(title));
      for (const group of matched.length ? matched : [groups[0]])
        group[1].push([key, label]);
      continue;
    }
    let group;
    if (node === "full") {
      const title = "DealDamage(n)";
      group = groups.find(([formula]) => formula === title);
      if (!group) {
        group = [title, []];
        groups.push(group);
      }
    } else {
      group = groups[0];
    }
    group[1].push([key, label]);
  }
  const counter = batchRiders
    .filter(({ node, modes, contexts }) =>
      node === "counter" && modes.includes(mode) &&
      (contexts.includes("all") || contexts.includes(context)))
    .map(({ key, label }) => [key, label]);
  if (counter.length) {
    if (!nodes.has("full") && !nodes.has("spell")) add("full", "source", []);
    const owner = nodes.get("full") ?? nodes.get("spell");
    owner.groups.push(["DealDamage(SWAP)", counter]);
  }

  if (lookup) nodes = project(nodes,context,lookup);
  const links = [
    ["spell", "bonus"],
    ["spell", "passive"],
    ["spell", "received"],
    ["attack", "attackBonus"],
    ["attack", "passive"],
    ["attack", "bonus"],
    ["full", "passive"],
    ["full", "bonus"],
    ["restricted", "passive"],
    ["passive", "bonus"],
  ];
  if (!honour)
    links.push(
      ["attack", "received"],
      ["full", "received"],
      // Throw_Throw uses argument 7, not the event mask. See evidence/README.md.
      ["restricted", "received"],
      ["received", "bonus"],
    );
  return {
    nodes,
    links: links.filter(([a, b]) => nodes.has(a) && nodes.has(b)),
  };
}

// Each attack channel is a section in the same source and bonus nodes.
export function getCatalog(honour) {
  return assemble(honour, () => true);
}

export function getGraph(honour, lookup) {
  if (!lookup) throw Error("Graph requires classified damage evidence");
  const graph = assemble(honour, key => !!lookup(key), lookup);
  // A channel can occur only in automatic links. Keep its existing outgoing
  // rules even when the catalogue has no representative in that channel.
  for (const [id, channel] of [
    ["attack", "attack"], // e.g. Spiritual Weapon rolls a non-spell melee spell attack
    ["full", "attack"],
    ["full", "other"],
    ["restricted", "other"],
    ["full", "throw"],          // Throw_Throw, weight-based damage
    ["restricted", "unarmed"], // Target_TWN_Slam_Zombie_Brewer
  ]) {
    const node = graph.nodes.get(id);
    if (!node) continue;
    node.contexts.add(channel);
    for (const [from, to] of graph.links) {
      if (from === id && graph.nodes.get(to).contexts.has(channel))
        graph.edgeScopes.get(from + ":" + to).add(channel);
    }
  }
  // The weapon formula can reach limited bonuses even without an attack roll.
  const limited = graph.edgeScopes.get("attack:attackBonus");
  for (const channel of ["weaponSave", "spellNormal"])
    if (graph.nodes.get("attack")?.contexts.has(channel)) limited?.add(channel);
  // Moving or falling can deal limited or event damage without an attack roll.
  // Attach such entries after channel assembly, never as a saving-throw spell.
  for (const { key, label, node } of batchRiders) {
    if (node !== "status") continue;
    for (const placement of lookup(key) ?? []) {
      if (["status", "full"].includes(placement.node)) continue;
      const owner = graph.nodes.get(displayNode(placement.node));
      if (!owner) throw Error("Missing damage node for " + key);
      let group = owner.groups.find(([name]) => name === placement.formula);
      if (!group) {
        group = [placement.formula, []];
        owner.groups.push(group);
      }
      owner.contexts.add("other");
      group[1].push([key, label, new Set(["other"])]);
    }
  }
  const eventOrder = ["OnDamage", "OnDamaged", viaStatus.OnDamage, viaStatus.OnDamaged];
  // Honour retains the unused GAPING_WOUND_DAMAGE definition. Reserve
  // its route for an explicit detail link without adding an overview example.
  const events = graph.nodes.get("passive")?.groups;
  if (honour && events && !events.some(([f]) => f === viaStatus.OnDamaged))
    events.push([viaStatus.OnDamaged, []]);
  events?.sort(([a], [b]) =>
    eventOrder.indexOf(a) - eventOrder.indexOf(b));
  return graph;
}

function assemble(honour, include, lookup) {
  const nodes = new Map(),
    edges = new Map(),
    edgeScopes = new Map();
  for (const context of [
    "weapon",
    "unarmed",
    "throw",
    "weaponSpell",
    "spellAttack",
    "attack",
    "spellNormal",
    "weaponSave",
    "other",
  ]) {
    const attack = attackRules(honour, context, lookup);
    for (const [id, node] of attack.nodes) {
      node.groups = node.groups
        .map(([title, items]) => [title, items.filter(([key]) => include(key))])
        .filter(([, items]) => items.length);
      if (!node.groups.length) attack.nodes.delete(id);
    }
    for (const [id, { kind, groups }] of attack.nodes) {
      if (!nodes.has(id))
        nodes.set(id, { kind, groups: [], contexts: new Set() });
      const node = nodes.get(id);
      node.contexts.add(context);
      for (const [title, items] of groups) {
        let group = node.groups.find(([label]) => label === title);
        if (!group) {
          group = [title, []];
          node.groups.push(group);
        }
        for (const [ref, name] of items) {
          let entry = group[1].find(
            ([source, label]) => source === ref && label === name,
          );
          if (!entry) {
            entry = [ref, name, new Set()];
            group[1].push(entry);
          }
          entry[2].add(context);
        }
      }
    }
    for (const pair of attack.links) {
      if (!pair.every(id => attack.nodes.has(id))) continue;
      const key = pair.join(":");
      edges.set(key, pair);
      if (!edgeScopes.has(key)) edgeScopes.set(key, new Set());
      edgeScopes.get(key).add(context);
    }
  }
  return mergeEquivalent(nodes, [...edges.values()], edgeScopes);
}

// Compare direct neighbours only, after filtering the current rule set.
// Identical neighbours mean every retained edge already exists on the first node.
function mergeEquivalent(nodes, links, edgeScopes) {
  const ids = new Map();
  const active = links.filter(([from, to]) => nodes.has(from) && nodes.has(to));
  const neighbours = new Map();
  for (const id of nodes.keys()) neighbours.set(id, [new Set(), new Set()]);
  for (const [from, to] of active) {
    neighbours.get(from)[1].add(to);
    neighbours.get(to)[0].add(from);
  }
  const representatives = new Map();
  for (const [id, sides] of neighbours) {
    const signature = JSON.stringify([
      [...sides[0]]
        .sort()
        .map((from) => [from, [...edgeScopes.get(from + ":" + id)].sort()]),
      [...sides[1]].sort(),
    ]);
    if (representatives.has(signature)) {
      const first = representatives.get(signature);
      ids.set(id, first);
      const target = nodes.get(first);
      for (const [title, items] of nodes.get(id).groups) {
        let group = target.groups.find(([formula]) => formula === title);
        if (!group) {
          group = [title, []];
          target.groups.push(group);
        }
        for (const [ref, name, scopes] of items) {
          let entry = group[1].find(
            ([source, label]) => source === ref && label === name,
          );
          if (!entry) {
            entry = [ref, name, new Set()];
            group[1].push(entry);
          }
          for (const scope of scopes) entry[2].add(scope);
        }
      }
      for (const ctx of nodes.get(id).contexts) target.contexts.add(ctx);
      nodes.delete(id);
    } else {
      representatives.set(signature, id);
      ids.set(id, id);
    }
  }
  const merged = new Map();
  for (const [from, to] of active) {
    const key = ids.get(from) + ":" + ids.get(to);
    if (!merged.has(key)) merged.set(key, new Set());
    for (const c of edgeScopes.get(from + ":" + to)) merged.get(key).add(c);
  }
  return {
    nodes,
    links: active.filter(([a, b]) => nodes.has(a) && nodes.has(b)),
    edgeScopes: merged,
  };
}
