import batchRiders from "./batch-riders.json" with { type: "json" };

function attackRules(honour, context) {
  const nodes = new Map();
  function add(id, kind, groups) {
    nodes.set(id, { kind, groups });
  }
  const spell = ["spellAttack", "missile", "save"].includes(context);
  const hybrid = context === "weaponSpell";
  const attackRoll = !spell || context === "spellAttack";
  if (spell) {
    const channels = {
      spellAttack: [
        "Attack() · 法术攻击",
        [
          ["Eldritch_Blast", "魔能爆 · 每束"],
          ["Scorching_Ray", "灼热射线 · 每束"],
          ["Fire_Bolt", "火焰箭"],
          ["Ray_of_Frost", "冷冻射线"],
          ["Guiding_Bolt", "曳光弹"],
          ["Shocking_Grasp", "电爪"],
        ],
      ],
      missile: [
        "SpellProperties → DealDamage()",
        [["Magic_Missile", "魔法飞弹 · 每弹"]],
      ],
      save: [
        "SavingThrow → DealDamage()",
        [
          ["Fireball", "火球术"],
          ["Thunderwave", "雷鸣波"],
          ["Burning_Hands", "燃烧之手"],
          ["Sacred_Flame", "圣火术"],
        ],
      ],
    };
    add("spell", "source", [channels[context]]);
  } else if (hybrid) {
    // IsSpell + AttackType.*WeaponAttack. Only the extra hit is shown here.
    const ranged = [
      ["Branding_Smite", "印记斩（远程）"],
      ["BanishingSmiteRanged", "放逐斩(远程)"],
    ];
    const melee = [
      ["Thunderous_Smite", "雷鸣斩 · 一环"],
      ["BanishingSmiteMelee", "放逐斩(近战)"],
    ];
    add("full", "source", [
      ["DealDamage()", honour ? ranged : [...ranged, ...melee]],
    ]);
    if (honour)
      add("restricted", "limit", [
        ["DealDamage(ExcludeDamageBonus=True)", melee],
      ]);
  } else if (context === "weapon") {
    add("attack", "source", [
      [
        "DealDamage()",
        [
          ["Arrow_of_Dragon_Slaying", "必杀箭 · 第二武器段"],
          ["MainHandAttack", "主手攻击"],
          ["ActiveSneak", "主动偷袭"],
        ],
      ],
    ]);
    const weaponRiders = [
      ["Caustic_Band", "腐蚀指环"],
      ["Strange_Conduit_Ring", "奇异通道之戒"],
      ["Hunters_Mark", "猎人印记"],
      ["Arcane_Synergy_28Condition_29", "奥术协同"],
      ["Enlarge", "巨化 · 武器"],
      ["Dip", "蘸取火焰"],
      ["Broodmothers_Revenge", "巢穴之母的复仇"],
    ];
    weaponRiders.push(["Thorn_Blade", "荆棘之刃"]);
    if (honour)
      weaponRiders.push(
        ["Firestoker", "引火者"],
        ["Dragons_Grasp", "巨龙之握"],
        ["Render_of_Mind_and_Body", "身心高歌"],
        ["Crimson_Mischief_Vicious", "猩红残暴"],
        ["Blooded_Greataxe", "染血巨斧"],
      );
    else weaponRiders.push(["Crimson_Mischief", "弱肉强食"]);
    add("attackBonus", "bonus", [
      ["WeaponDamage · CharacterWeaponDamage", weaponRiders],
    ]);
    const full = [
      ["Arrow_of_Lightning", "元素箭 · 爆炸段"],
      honour
        ? ["DivineSmiteHigh", "主动至圣斩 4–6 环"]
        : ["DivineSmite", "至圣斩"],
      ["Valiant_Damage", "英勇伤害"],
      ["Searing_Blood", "断裂之刃"],
    ];
    const restricted = [
      ...(honour
        ? [
            ["DivineSmiteLow", "主动至圣斩 1–3 环"],
            ["DivineSmiteReaction", "反应至圣斩"],
          ]
        : []),
    ];
    if (!honour)
      full.push(
        ...restricted,
        ["Sneak_Attack", "反应偷袭"],
        ["ForcefulSneak", "追猎手套"],
        ["Divine_Strike", "神圣打击：黯蚀"],
        ["Swarmkeeper", "虫群 · 攻击"],
      );
    add("full", "source", [["DealDamage()", full]]);
    if (honour)
      add("restricted", "limit", [
        ["DealDamage(ExcludeDamageBonus=True)", restricted],
      ]);
  } else if (context === "unarmed") {
    add("attack", "source", [
      ["DealDamage()", [["Flurry_of_Blows", "疾风连击 · 每击"]]],
    ]);
    add("attackBonus", "bonus", [
      [
        "CharacterUnarmedDamage()",
        [
          ["BrawlerUnarmed", "酒馆殴斗者 · 徒手"],
          ["Enlarge", "巨化 · 徒手"],
        ],
      ],
    ]);
    add("full", "source", [
      ["DealDamage()", [["Fangs_of_the_Fire_Snake", "火蛇利牙 · 火焰直伤"]]],
    ]);
  } else {
    add("attack", "source", [
      ["DealDamage()", [["Throw", "投掷武器 · 武器段"]]],
    ]);
    add("attackBonus", "bonus", [
      ["EntityThrowDamage()", [["Ring_of_Flinging", "投掷之戒"]]],
    ]);
    add("restricted", "limit", [
      [
        "DealDamage(ExcludeDamageBonus=True)",
        [
          ["HuntersMarkThrow", "猎人印记 · 投掷"],
          ["Dwarven_Thrower", "矮人投手 · 投掷"],
          ["Elemental_Cleaver", "元素战刃 · 投掷"],
        ],
      ],
    ]);
    if (!honour)
      add("full", "source", [
        ["OnAttack → DealDamage()", [["BrawlerThrow", "酒馆殴斗者 · 投掷"]]],
      ]);
  }
  // OnCastHit excludes active Sneak Attack. The gloves also have a direct OnDamage path.
  if (honour && (context === "weapon" || context === "throw")) {
    add("terminal", "terminal", [
      [
        "DealDamage(ExcludeDamageBonus, DisableOnDamage)",
        [
          ["Sneak_Attack", "反应偷袭"],
          ["ForcefulSneak", "追猎手套"],
        ],
      ],
    ]);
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
    ["OnDamage → DealDamage()", eventRiders],
    [
      "OnDamage → ApplyStatus → DealDamage",
      [["LightningDischarge", "闪电充能 · 满层放电 1d8"]],
    ],
  ]);
  if (!honour)
    add("received", "event", [
      [
        "OnDamaged → DealDamage()",
        [
          ["Phalar_Aluve_Shriek", "生离死别"],
          ...(attackRoll ? [["Gaping_Wounds", "开放伤口"]] : []),
        ],
      ],
    ]);
  const bonus = [
    [
      "DamageBonus()",
      [
        ["Callous_Glow_Ring", "无情光芒之戒"],
        ...(attackRoll ? [["Hex", "脆弱诅咒"]] : []),
        ["Hexblades_Curse_28Condition_29", "咒剑诅咒"],
        ["Lightning_Charges", "闪电充能 +1"],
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
    bonus[0][1].push(["BrawlerThrow", "酒馆殴斗者 · 投掷"]);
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
  add("bonus", "bonus", bonus);

  const mode = honour ? "honour" : "standard";
  for (const { key, label, modes, node, contexts } of batchRiders) {
    if (!modes.includes(mode)) continue;
    if (!contexts.includes("all") && !contexts.includes(context)) continue;
    if (node === "counter" || node === "status") continue;
    if (node === "terminal" && !nodes.has(node)) {
      add(node, "terminal", [
        ["DealDamage(ExcludeDamageBonus, DisableOnDamage)", []],
      ]);
    }
    const groups = nodes.get(node === "castHit" ? "full" : node).groups;
    let group;
    if (node === "full") {
      const title = "OnAttack → DealDamage()";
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
export function getGraph(honour) {
  const nodes = new Map(),
    edges = new Map(),
    edgeScopes = new Map();
  for (const context of [
    "weapon",
    "unarmed",
    "throw",
    "weaponSpell",
    "spellAttack",
    "missile",
    "save",
  ]) {
    const attack = attackRules(honour, context);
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
      target.groups.push(...nodes.get(id).groups);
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
