import test from "node:test";
import { unavailable } from "../evidence-roll/unavailable.mjs";
import catalog from "../src/source-categories.json" with { type: "json" };
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { nodeNames } from "../packages/damage/node-names.js";
import { getGraph, visibleEntry, statusRiders } from "../src/rules.js";
import { createGraphFocus } from "../packages/damage/graph-focus.js";
import { defaultExampleKeys, withFocusedExample, exampleRows } from "../packages/damage/examples.js";
import { build } from "esbuild";
import sources from "../src/sources.json" with { type: "json" };
import { localizedGroups, localizedVariantGroups } from "../src/localized-groups.js";
import { splitVariantTabs } from "../src/variants.js";
import details from "../src/entry-details.json" with { type: "json" };

test("localized entries keep variants together and show only additional attack damage", () => {
  for (const honour of [false, true]) {
    const read = (key) => localizedGroups(key, sources[key], honour);
    for (const key of Object.keys(details.primary)) {
      const groups = read(key);
      assert.ok(groups.length, key);
      for (const group of groups) {
        assert.ok(
          group.name && (group.descriptions.length || group.bonus.length),
          key,
        );
        const text = group.descriptions.join("\n");
        assert.doesNotMatch(
          text,
          /未在本条目定义|LevelMapValue|ClassLevel|伤害伤害|\[\d+\]/,
          key,
        );
        if (key !== "Throw")
          assert.doesNotMatch(text, /从世界或你的物品栏中投掷/, key);
        if (key !== "MainHandAttack")
          assert.doesNotMatch(text, /使用装备的武器发动一次/, key);
        for (const path of details.primary[key]) {
          for (const row of details.records[path].texts) {
            if (row.template && row.field === "Description" && row.text.trim())
              assert.ok(!text.includes(row.text.trim()), key);
          }
        }
        assert.equal(
          new Set(group.descriptions).size,
          group.descriptions.length,
          key,
        );
        for (const amount of group.bonus)
          assert.ok(
            !group.descriptions.some((text) => text.includes(amount.slice(1))),
            key,
          );
      }
    }
    assert.deepEqual(
      read("Titanstring_Bow").map((group) => group.name),
      ["泰坦武器"],
    );
    assert.equal(read("Arrow_of_Dragon_Slaying").length, 1);
    assert.equal(read("batch:ABSORB_ELEMENTS_ACID_DAMAGE").length, 5);
    assert.match(
      read("batch:MAG_Force_SoulCatchingDamage_Passive")[0].descriptions[0],
      /1d10 力场/,
    );
    assert.deepEqual(read("batch:MAG_Force_Pike")[0].bonus, ["+1d4 力场"]);
    assert.doesNotMatch(
      JSON.stringify(read("batch:ALCH_ELIXIR_ENLARGE")),
      /雷鸣|巨人面貌/,
    );
    assert.match(
      read("batch:BOOMING_BLADE_DAMAGE")[0].descriptions[0],
      /移动时受到1d8／2d8／3d8 雷鸣/,
    );
    assert.deepEqual(read("Thunderous_Smite")[0].bonus, ["+2d6 雷鸣"]);
    assert.deepEqual(read("Dwarven_Thrower"), [
      {
        name: "矮人投手",
        bonus: [],
        descriptions: [
          "投掷这把战锤的矮人可以造成一个额外的1d8 钝击伤害。如果目标为大型、巨型或超巨型生物，则攻击造成一个额外的2d8 钝击伤害。",
        ],
      },
    ]);
    assert.deepEqual(read("BanishingSmiteRanged")[0].bonus, ["+5d10 力场"]);
    assert.deepEqual(read("DivineSmiteHigh"), [
      {
        name: "至圣斩",
        bonus: ["+5d8 光耀"],
        descriptions: ["对邪魔和不死生物额外造成1d8 光耀伤害。"],
      },
    ]);
    assert.equal(read("batch:Interrupt_DivineStrike_Cold").length, 9);
    assert.equal(
      read("batch:Target_BoomingBlade_ClassSpell")[0].name,
      "轰鸣剑",
    );
    assert.ok(read("Arrow_of_Lightning").every((group) => !group.bonus.length));
    assert.deepEqual(read("Crimson_Mischief_Vicious"), [
      {
        name: "猩红残暴",
        bonus: [],
        descriptions: ["发动具有优势的攻击时，目标额外受到7点穿刺伤害。"],
      },
    ]);
    const prey = read("Crimson_Mischief");
    assert.equal(prey.length, 1);
    assert.equal(prey[0].name, "弱肉强食");
    assert.deepEqual(prey[0].bonus, []);
    assert.match(prey[0].descriptions[0], /50%.*1d4 穿刺伤害/);
  }
});

test("Crimson Mischief passive 7 and weapon 1d4 are separate abilities", () => {
  const standardPassive = details.traces.standard.Crimson_Mischief_Vicious;
  assert.deepEqual(
    standardPassive
      .filter((step) => step.stage === "damage")
      .map((step) => step.path.split(" › ").at(-1)),
    ["MAG_TheCrimson_Vicious_Passive"],
  );
  assert.deepEqual(
    standardPassive
      .filter((step) => step.stage === "item")
      .map((step) => step.path.split(" › ").at(-1)),
    ["MAG_TheCrimson_Shortsword"],
  );
  assert.match(
    details.records[details.traces.standard.Crimson_Mischief[0].path].code,
    /WeaponDamage\(1d4, Piercing\)/,
  );
  assert.match(
    details.records[details.traces.honour.Crimson_Mischief_Vicious[0].path]
      .code,
    /WeaponDamage\(7, Piercing\)/,
  );
  const placement = (honour, key) =>
    [...getGraph(honour).nodes].flatMap(([node, { groups }]) =>
      groups.flatMap(([title, items]) =>
        items
          .filter(([id]) => id === key)
          .map(([, label]) => [node, title, label]),
      ),
    );
  assert.deepEqual(placement(false, "Crimson_Mischief_Vicious"), [
    ["passive", "OnDamage", "猩红残暴"],
  ]);
  assert.deepEqual(placement(false, "Crimson_Mischief"), [
    ["attackBonus", "WeaponDamage()", "弱肉强食"],
  ]);
  assert.deepEqual(placement(true, "Crimson_Mischief_Vicious"), [
    ["attackBonus", "WeaponDamage()", "猩红残暴"],
  ]);
  assert.deepEqual(placement(true, "Crimson_Mischief"), []);
});

test("root template texts resolve by UUID and inherit parent templates", () => {
  const texts = (id) => {
    const [, record] = Object.entries(details.records).find(([path]) =>
      path.endsWith(" › " + id),
    );
    return Object.fromEntries(
      (record.texts ?? [])
        .filter((row) => row.field === "DisplayName" || row.field === "Description")
        .map((row) => [row.field, [row.text, row.template]]),
    );
  };
  assert.equal(texts("MAG_TheClover_Scimitar").DisplayName[0], "苜蓿");
  assert.equal(texts("MAG_Surgeon_Bonesaw").DisplayName[0], "骨锯");
  assert.match(
    texts("MAG_Surgeon_Bonesaw").DisplayName[1],
    /SharedDev\/RootTemplates\/_merged\.lsf$/,
  );
  assert.equal(texts("MAG_JusticiarArmor_Gloves").DisplayName[0], "暗夜法官手套");
  assert.equal(texts("ARM_Robe_Body_1").DisplayName[0], "简易长袍");
  assert.equal(texts("WPN_Dagger_Shar").DisplayName[0], "匕首");
});

test("extended functor fields feed trace provider steps", () => {
  for (const mode of ["standard", "honour"]) {
    const steps = details.traces[mode]["batch:MAG_FIRE_HEAT_CONVERGENCE"];
    assert.ok(
      steps.some(
        (step) =>
          step.stage === "provider" &&
          step.fields.some(
            (field) =>
              field.field === "ToggleOnFunctors" &&
              field.target === "MAG_FIRE_HEAT_CONVERGENCE",
          ),
      ),
      mode,
    );
  }
});

const pageUrl = new URL("../../bg3-damage-riders.html", import.meta.url).href;
const contexts = ["weapon", "unarmed", "throw"];
test("variant localized groups use their own TooltipDamageList and DescriptionParams", () => {
  const bonus = (id, honour) => localizedVariantGroups(id, honour)[0].bonus[0];
  assert.deepEqual(
    [
      "Target_Smite_Divine",
      "Target_Smite_Divine_2",
      "Target_Smite_Divine_3",
      "Target_Smite_Divine_4",
      "Target_Smite_Divine_5",
      "Target_Smite_Divine_6",
    ].map((id) => bonus(id, true)),
    ["+2d8 光耀", "+3d8 光耀", "+4d8 光耀", "+5d8 光耀", "+5d8 光耀", "+5d8 光耀"],
  );
  assert.match(
    localizedVariantGroups("Interrupt_Smite_Divine_2", true)[0].descriptions[0],
    /额外的3d8 光耀伤害/,
  );
  assert.match(
    localizedVariantGroups("Interrupt_Smite_Divine_6", true)[0].descriptions[0],
    /额外的5d8 光耀伤害/,
  );
});

test("multi-variant traces are grouped into ordered tabs", () => {
  const arrow = splitVariantTabs(
    details.traces.standard.Arrow_of_Lightning,
    false,
  );
  assert.deepEqual(
    arrow.map((variant) => variant.label),
    ["火焰箭", "寒冰箭", "强酸箭", "闪电箭"],
  );
  assert.deepEqual(
    arrow.map((variant) => variant.steps.map((step) => step.stage)),
    Array(4).fill(["damage", "item"]),
  );
  for (const [index, id] of [
    "Fire",
    "Ice",
    "Acid",
    "Lightning",
  ].entries()) {
    assert.match(arrow[index].steps[0].path, new RegExp(`Projectile_ArrowOf${id}$`));
    assert.match(arrow[index].steps[1].path, new RegExp(`OBJ_ArrowOf${id}$`));
  }

  const smite = splitVariantTabs(details.traces.standard.DivineSmite, false);
  assert.deepEqual(
    smite.map((variant) => variant.label),
    ["1环", "2环", "3环", "4环", "5环", "6环"],
  );
  assert.match(smite[0].steps[0].path, /Target_Smite_Divine$/);
  assert.match(smite[5].steps[0].path, /Target_Smite_Divine_6$/);

  const marko = splitVariantTabs(details.traces.standard.Markoheshkir, false);
  assert.deepEqual(
    marko.slice(0, 2).map((variant) => variant.label),
    ["克雷斯卡的火焰擒握", "克雷斯卡的寒冰通道"],
  );
  for (const variant of marko) {
    assert.ok(variant.steps.some((step) => step.path.endsWith("MAG_TheChromatic_Staff")));
  }
  const swarm = splitVariantTabs(details.traces.standard.Swarmkeeper, false);
  assert.deepEqual(
    swarm.map((variant) => variant.label),
    ["蜜蜂军团：攻击", "水母云：攻击", "飞蛾疾风：攻击"],
  );
  const markSwarm = splitVariantTabs(
    details.traces.standard["batch:HUNTERS_MARK_SWARM_BEE"],
    false,
  );
  assert.deepEqual(
    markSwarm.map((variant) => variant.label),
    ["猎物气息（蜜蜂）", "猎物气息（水母）", "猎物气息（飞蛾）"],
  );
  const arcane = splitVariantTabs(
    details.traces.standard["batch:ArcaneShot"],
    false,
  );
  assert.deepEqual(
    arcane.map((variant) => variant.label),
    [
      "奥术射击：欺诈箭",
      "奥术射击：虚弱箭",
      "奥术射击：缠绕箭",
      "奥术射击：追踪箭",
      "奥术射击：暗影箭",
    ],
  );
  for (const variant of arcane) {
    assert.ok(variant.steps.some((step) => step.path.endsWith(" › ArcaneShot")));
  }
  const sneak = splitVariantTabs(details.traces.standard.Sneak_Attack, false);
  assert.deepEqual(
    sneak.map((variant) => variant.label),
    ["潇洒偷袭", "偷袭"],
  );
  const honourSneak = splitVariantTabs(details.traces.honour.Sneak_Attack, true);
  assert.deepEqual(
    honourSneak.map((variant) => variant.label),
    ["潇洒偷袭", "潇洒偷袭（重击）", "偷袭", "偷袭（重击）"],
  );
  assert.equal(
    splitVariantTabs(details.traces.standard.Dwarven_Thrower, false),
    null,
  );
});

test("honour overrides drop seeded helpers whose only link was cleared", () => {
  const has = (mode, key, suffix) =>
    details.traces[mode][key].some(
      (step) => step.path.endsWith(" › " + suffix),
    );
  assert.equal(has("honour", "Gaping_Wounds", "GapingWound_Passive"), false);
  assert.equal(has("honour", "Gaping_Wounds", "GAPING_WOUND_DAMAGE"), false);
  assert.equal(has("standard", "Gaping_Wounds", "GapingWound_Passive"), true);
  assert.equal(has("standard", "Gaping_Wounds", "GAPING_WOUND_DAMAGE"), true);
  assert.equal(
    has(
      "honour",
      "Phalar_Aluve_Shriek",
      "MAG_SingingSword_Bane_ThunderDamage_Passive",
    ),
    false,
  );
  assert.equal(
    has(
      "standard",
      "Phalar_Aluve_Shriek",
      "MAG_SingingSword_Bane_ThunderDamage_Passive",
    ),
    true,
  );
  const damageSteps = (mode) =>
    details.traces[mode].Gaping_Wounds.filter((step) => step.stage === "damage")
      .map((step) => step.path.split(" › ").at(-1));
  assert.deepEqual(damageSteps("standard"), ["GAPING_WOUND_DAMAGE"]);
  assert.deepEqual(damageSteps("honour"), ["GAPING_WOUND"]);
});

function sharedDefaults() {
  const entries = honour => createGraphFocus(getGraph(honour), statusRiders(honour)).entries;
  return defaultExampleKeys(entries(true), entries(false));
}

test("shared examples cover every placement across modes, including merged variants", () => {
  const defaults = sharedDefaults();
  const shown = new Set();
  const placements = [];
  for (const honour of [true, false]) {
    const graph = getGraph(honour);
    const { statusItems } = createGraphFocus(graph, statusRiders(honour));
    const triggers = new Set();
    for (const [node, { groups }] of graph.nodes) {
      for (const [formula, items] of groups) {
        const all = node === "full" && formula === "DealDamage(n)" ? [...items, ...statusItems] : items;
        const rows = exampleRows(node, formula, all, defaults);
        // Include categories that filtering by the shared list would hide entirely.
        const complete = exampleRows(node, formula, all, new Set(all.map(([key]) => key)));
        for (const { type, examples, members } of complete) {
          for (const { name, variants, items } of examples) {
            assert.doesNotMatch(name, /\s·|·\s|[（(](?:近战|远程)|·(?:武器|徒手|投掷)$/u);
            const range = items[0][1].match(/(近战|远程)(?:武器)?[）)]?$/u)?.[1];
            if (variants) assert.doesNotMatch(name, /·(?:近战|远程)$/u);
            else if (range) assert.ok(name.endsWith("·" + range), name);
          }
          if (examples.length <= 2)
            assert.deepEqual(rows.find(row => row.type === type)?.examples.flatMap(e => e.items),
              examples.flatMap(e => e.items), [honour, node, formula, type, members.length].join(" / "));
          assert.ok(rows.find(row => row.type === type)?.examples.length,
            `Missing example: ${honour ? "honour" : "standard"} / ${node} / ${formula} / ${type}`);
        }
        const visible = new Set(rows.flatMap(row => row.examples.flatMap(e => e.items)));
        for (const item of all) {
          placements.push({ honour, node, formula, key: item[0], visible: visible.has(item) });
          if (!visible.has(item)) continue;
          shown.add(item[0]);
          if (node === "passive") triggers.add(item[0]);
        }
      }
    }
    assert.equal(triggers.size, honour ? 5 : 9);
    assert.ok(triggers.has("LightningDischarge"));
    if (!honour) assert.ok(triggers.has("ForcefulSneak"));
  }
  for (const p of placements)
    assert.equal(p.visible, shown.has(p.key), JSON.stringify(p));
});

test("only the honour terminal is isolated and every entry has a source", () => {
  for (const honour of [true, false]) {
    const { nodes, links } = getGraph(honour);
    assert.deepEqual(
      [...nodes.keys()].filter((id) => !links.flat().includes(id)),
      honour ? ["terminal"] : [],
    );
    for (const { groups } of nodes.values())
      for (const [, items] of groups)
        for (const [id] of items) {
          assert.match(sources[id].wiki, /^https:\/\/bg3\.wiki\//);
          assert.ok(sources[id].paths.length);
        }
  }
  const { links } = getGraph(true);
  assert.deepEqual(
    links.filter(([a]) => a === "restricted"),
    [["restricted", "passive"]],
  );
  assert(links.some(([a, b]) => a === "passive" && b === "bonus"));
});
test("honour sneak reaction and force dice have no outgoing edges", () => {
  for (const honour of [true, false]) {
    const { nodes, links, edgeScopes } = getGraph(honour);
    const has = (node, key) =>
      nodes
        .get(node)
        .groups.some(([, items]) => items.some(([id]) => id === key));
    assert.ok(has("attack", "MainHandAttack"));
    assert.ok(has("attack", "ActiveSneak"));
    assert.equal(nodes.has("terminal"), honour);
    for (const key of ["Colossus_Slayer", "Swarmkeeper"]) {
      const owner = honour ? "terminal" : key === "Swarmkeeper" ? "full" : "passive";
      const entries = nodes.get(owner).groups.flatMap(([, items]) => items);
      const item = entries.find(([id]) => id === key);
      assert.ok(item, key);
      assert.deepEqual(item[2], new Set(key === "Swarmkeeper"
        ? ["weapon", "unarmed", "throw", "weaponSpell", "spellAttack", "attack"]
        : ["weapon", "weaponSpell"]));
    }
    const channelsFor = (node, key) => nodes.get(node).groups.flatMap(([, items]) =>
      items.filter(([id]) => id === key).flatMap(([, , channels]) => [...channels]));
    for (const id of ["Sneak_Attack", "ForcefulSneak"])
      assert.deepEqual(channelsFor(honour ? "terminal" : "full", id), ["weapon", "throw"]);
    assert.deepEqual(channelsFor("attackBonus", "batch:Karlach_Infernal_Fury"), ["weapon", "unarmed"]);
    assert.deepEqual(channelsFor("attackBonus", "batch:MAG_CHARGED_LIGHTNING_LIGHTNING_WEAPON"), ["weapon"]);
    assert.deepEqual(channelsFor("restricted", "batch:MAG_LIGHTNING_THROW"), ["throw"]);
    assert.deepEqual(channelsFor(honour ? "attackBonus" : "full", "batch:FullSwing_Passive"), ["weapon"]);
    assert.ok(channelsFor("passive", "batch:MAG_Druid_Ironvine_Shield_Passive").includes("throw"));
    assert.deepEqual(channelsFor("full", "batch:ArmorOfAgathys"), ["weapon", "unarmed", "weaponSpell", "attack", "spellAttack"]);
    assert.deepEqual(channelsFor("full", "batch:Interrupt_TAD_PsionicBacklash"), ["weaponSpell", "spellAttack", "spellNormal"]);
    if (honour) {
      assert.ok(
        !links.some(([, to]) => ["terminal", "restricted"].includes(to)),
      );
      assert.deepEqual(
        [...nodes.get("terminal").contexts],
        ["weapon", "unarmed", "throw", "weaponSpell", "spellAttack", "attack", "other"],
      );
    }
  }
});
test("batch entries follow their rule and damage mechanism", () => {
  for (const honour of [false, true]) {
    const { nodes } = getGraph(honour);
    function placement(id) {
      return [...nodes].flatMap(([node, { groups }]) =>
        groups.flatMap(([title, entries]) =>
          entries
            .filter(([key]) => key === "batch:" + id)
            .map(([, , scopes]) => [node, title, [...scopes]]),
        ),
      );
    }
    assert.deepEqual(placement("MAG_Monk_Magic_Gloves_Passive"), [
      ["attackBonus", "EntityThrowDamage()", ["throw"]],
    ]);
    assert.deepEqual(
      placement("Lifedrinker").map(([node]) => node),
      [honour ? "attackBonus" : "full"],
    );
    assert.deepEqual(placement("MAG_LowHP_IncreasedSpellDamage_Passive"), []);
    assert.deepEqual(placement("SHA_Skeleton_NecroticStrike"), []);
  }
});
test("merge only nodes with identical incoming and outgoing neighbours", () => {
  for (const honour of [true, false]) {
    const { nodes, links, edgeScopes } = getGraph(honour);
    assert.deepEqual(
      links.filter(([, b]) => b === "attackBonus"),
      [["attack", "attackBonus"]],
    );
    assert.deepEqual(
      nodes.get("attack").groups.map(([title]) => title),
      [
        "DealDamage(MainWeapon)",
        "DealDamage(ImprovisedWeapon)",
        "DealDamage(OffhandWeapon)",
        "DealDamage(UnarmedDamage)",
        "DealDamage(ThrownWeapon)",
      ],
    );
    // Conjure Barrage reads the weapon source even on its saving-throw branch.
    assert.deepEqual([...nodes.get("attack").contexts], [...contexts, "spellNormal", "weaponSave", "attack"]);
    assert.deepEqual(
      nodes.get("full").groups.map(([title, items]) => [title, items.length > 0]),
      [
        ["DealDamage(n)", true],
        ["DealDamage(SWAP)", true],
      ],
    );
    assert.deepEqual(
      nodes.get("attackBonus").groups.map(([title]) => title),
      [
        "WeaponDamage()",
        "CharacterWeaponDamage()",
        "CharacterUnarmedDamage()",
        "EntityThrowDamage()",
      ],
    );
    assert.deepEqual(
      [
        ...new Set(
          nodes
            .get("attackBonus")
            .groups.map(([, items]) => [...items[0][2]][0]),
        ),
      ],
      contexts,
    );
    const signatures = [...nodes.keys()].map((id) =>
      JSON.stringify([
        links
          .filter(([, b]) => b === id)
          .map(([a]) => [a, [...edgeScopes.get(a + ":" + id)].sort()])
          .sort(),
        links
          .filter(([a]) => a === id)
          .map(([, b]) => b)
          .sort(),
      ]),
    );
    assert.equal(new Set(signatures).size, nodes.size);
    assert.equal(
      new Set(links.map((pair) => JSON.stringify(pair))).size,
      links.length,
    );
    if (!honour) {
      assert.ok(!nodes.has("received"));
      assert.equal(nodes.get("passive").groups.length, 2);
      const target = nodes.get("passive");
      assert.ok(links.some(([a, b]) => a === "restricted" && b === "passive"));
      assert.ok(!links.some(([a, b]) => a === "restricted" && b === "bonus"));
      assert.deepEqual(
        target.groups.map(([title]) => title),
        ["OnDamage", "OnDamaged"],
      );
      assert.ok(
        target.groups[1][1].some(([key]) => key === "Phalar_Aluve_Shriek"),
      );
    }
  }
});
test("real pointer and keyboard input across all views", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 900 },
    });
    page.setDefaultTimeout(3000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(pageUrl);
    // Legacy details are still used by the sidebar. Exercise the full trace
    // renderer independently of which examples are currently on the board.
    const detailsBundle = await build({ entryPoints: ["src/entry-details.js"],
      bundle: true, write: false, globalName: "traceDialog" });
    await page.addScriptTag({content: detailsBundle.outputFiles[0].text});
    const waitLayout = () =>
      page.waitForFunction(
        () => document.documentElement.dataset.layoutReady === "true",
      );
    await waitLayout();
    for (const rule of ["standard", "honour"]) {
      await page.locator("button[value=" + rule + "]").click();
      await waitLayout();
      {
        const defaults = sharedDefaults();
        const graph = getGraph(rule === "honour");
        if (process.env.PREVIEW) await page.screenshot({ path: rule + ".png" });
        assert.equal(
          await page
            .locator(
              ".legend,#types,article:not([data-node=attack]):not([data-node=full]) .markers button",
            )
            .count(),
          0,
        );
        assert.equal(await page.locator(".reticle,[data-roll]").count(), 0);
        const groups = await page.locator("article [data-formula]").evaluateAll(els => els.map(el => ({
          node: el.closest("article").dataset.node, formula: el.dataset.formula,
          keys: [...el.querySelectorAll("a")].map(a => {
            const icon = a.querySelector(".game-icon");
            const params = new URL(a.href).hash.slice(1);
            return [a.dataset.key, new URLSearchParams(params).get("id"), icon?.style.backgroundImage];
          }),
        })));
        const honour = rule === "honour";
        const marks = await page.locator("article .links").evaluateAll(rows =>
          rows.map(row => row.querySelector(".example-ellipsis")?.textContent ?? ""));
        const { statusItems } = createGraphFocus(graph, statusRiders(honour));
        const expectedMarks = [...graph.nodes].flatMap(([node, { groups }]) =>
          groups.flatMap(([formula, items]) => {
            const all = node === "full" && formula === "DealDamage(n)" ? [...items, ...statusItems] : items;
            return exampleRows(node, formula, all, defaults).map(row =>
              row.members.some(([key]) => !defaults.has(key)) ? "…" : "");
          }));
        assert.deepEqual(marks, expectedMarks);
        const catalog = [...graph.nodes.values()].flatMap(v => v.groups.flatMap(g => g[1]));
        catalog.push(...statusRiders(honour).map(r => [r.key, r.label]));
        function show(slug, name) {
          const item = catalog.find(([key, label]) => (key === slug || sources[key].wiki?.endsWith("/" + slug)) &&
            (!name || name === label));
          assert.ok(item, slug);
          const [key, label] = item;
          return page.evaluate(args => window.traceDialog.openEntryDetails(...args),
            [key, label.replace(/\s*·\s*(武器|徒手|投掷)$/u, ""), sources[key], honour]);
        }
        const taxblade = "Target_MAG_WeaponAction_Taxblade";
        assert.equal(await page.locator('article [data-key="' + taxblade + '"]').count(), 1);
        const selected = await browser.newPage();
        try {
          await selected.goto(pageUrl + "?mode=" + rule + "&key=" + taxblade);
          const link = selected.locator('article[data-node="restricted"] .target-entry');
          assert.match(await link.getAttribute("href", {timeout: 5000}), /id=Target_MAG_WeaponAction_Taxblade$/);
          assert.equal(await link.innerText(), "血钱");
          for (const [key, name] of [["Zone_ConjureBarrage_Ranged", "召唤箭雨"], ["Projectile_OffhandAttack", "副手攻击"]]) {
            await selected.goto(pageUrl + "?mode=" + rule + "&key=" + key);
            const active = selected.locator("article .target-entry");
            assert.equal(await active.innerText(), name);
            assert.equal(new URLSearchParams(new URL(await active.getAttribute("href"), pageUrl).hash.slice(1)).get("id"), key);
          }
        } finally {
          await selected.close();
        }
        assert.equal(groups.length, [...graph.nodes.values()].reduce((n,v) => n + v.groups.length, 0));
        for (const name of ["印记斩", "放逐斩"]) {
          const names = await page.locator("article a").filter({ hasText: name }).allTextContents();
          assert.deepEqual(names.sort(), honour ? [name + "·近战", name + "·远程"].sort() : [name]);
        }
        const barrage = page.locator('article a').filter({ hasText: "召唤箭雨" });
        assert.deepEqual(await barrage.allTextContents(), ["召唤箭雨"]);
        assert.deepEqual(await page.locator("article a").filter({ hasText: "副手攻击" }).allTextContents(), ["副手攻击"]);
        await page.locator('article[data-node="full"] a[data-scope="武器"][data-key="Arrow_of_Lightning"]').waitFor();
        const shownKeys = new Set(groups.flatMap(g => g.keys.map(([key]) => key)));
        for (const key of ["ActiveSneak", "Sneak_Attack", "Hunters_Mark", "HuntersMarkThrow",
          "BrawlerUnarmed", "BrawlerThrow", "LightningDischarge", "Lightning_Charges",
          "Target_Topple", "Target_PommelStrike", "batch:BURNING", "Elemental_Cleaver",
          "batch:ELEMENTAL_CLEAVER_ACID", "batch:MAG_LIGHTNING_THROW", "batch:MAG_CHARGED_LIGHTNING_LIGHTNING_WEAPON",
          "Titanstring_Bow", "batch:MAG_SPELLBLADE_ACID_ENERGY", "Agonising_Blast", "Potent_Robe", "Spellmight_Gloves"])
          assert.ok(shownKeys.has(key), rule + " " + key);
        for (const key of ["Dwarven_Thrower", "batch:Projectile_ArrowOfSmokepowder"])
          assert.ok(!shownKeys.has(key), rule + " " + key);
        const smites = groups.flatMap(g => g.keys.map(([key]) => key)).filter(k => k.startsWith("DivineSmite"));
        assert.deepEqual(smites, honour ?
          ["DivineSmiteHigh", "DivineSmiteLow", "DivineSmiteReaction"] : ["DivineSmite"]);
        for (const { node, formula, keys } of groups) {
          assert.ok(keys.length >= 1, formula);
          const items = graph.nodes.get(node).groups.find(([f]) => f === formula)[1];
          if (node === "passive" && honour)
            assert.deepEqual(new Set(keys.map(([key]) => key)), new Set(items.map(([key]) => key)));
          for (const [key, id, icon] of keys) {
            assert.ok(items.some(i => i[0] === key) || statusRiders(honour).some(r => r.key === key));
            const entry = visibleEntry(key, honour);
            assert.equal(id, entry.exampleId ?? entry.id);
            assert.match(icon, /webp/);
          }
          for (const item of items) {
            const rows = exampleRows(node, formula, items, withFocusedExample(defaults, item[0]));
            const shown = rows.flatMap(r => r.examples);
            assert.ok(shown.some(e => e.items.includes(item)), item[0]);
          }
        }
        assert.equal(await page.locator('article:is([data-node=bonus],[data-node=attackBonus],[data-node=passive]) .type:text-is("其他")').count(), 0);
        await page
          .locator("article[data-node=bonus] .markers .type")
          .first()
          .click();
        assert.equal(await page.locator("article.pinned").count(), 0);
        if (rule === "honour") {
          const sneakTerminal = page.locator(
            "article[data-node=terminal] button.toggle",
          );
          assert.equal(
            await sneakTerminal.innerText(),
            "DealDamage(ExcludeDamageBonus, DisableOnDamage)",
          );
          assert.equal(
            await sneakTerminal.evaluate(
              (el) => el.closest("article").offsetLeft,
            ),
            await page
              .locator("article[data-node=attack]")
              .evaluate((el) => el.offsetLeft),
          );
          assert.ok(
            await sneakTerminal.evaluate(
              (el) => el.scrollWidth <= el.clientWidth && el.offsetHeight < 26,
            ),
          );
          assert.ok(
            await page.evaluate(() => {
              const bottom = document
                .querySelector("article[data-node=terminal]")
                .getBoundingClientRect();
              const smite = document
                .querySelector("article[data-node=restricted]")
                .getBoundingClientRect();
              return (
                bottom.top > smite.bottom &&
                bottom.bottom <=
                  document.querySelector("#viewport").getBoundingClientRect()
                    .bottom
              );
            }),
          );
          await sneakTerminal.click();
          assert.equal(await page.locator("path.edge:not(.fade)").count(), 0);
          await sneakTerminal.click();
        }
        const pendant = page.locator(
          'article[data-node=passive] a[data-key="Lightning_Blast"]',
        );
        assert.equal(await pendant.getAttribute("data-scope"), "法术");
        assert.equal(
          await pendant.evaluate(
            (a) => a.closest("section").querySelector("button").textContent,
          ),
          "OnDamage → DealDamage(n)",
        );
        for (const event of ["OnDamage", "OnDamaged"]) {
          const title = page.locator(`article[data-node=passive] [data-formula="${event}"] .toggle`);
          assert.equal(await title.textContent(), `${event} → DealDamage(n)`);
        }
        assert.equal(
          await page.locator("article[data-node=spellEvent]").count(),
          0,
        );
        for (const type of contexts) {
          const button = page
            .locator(
              "article[data-node=attack] .markers button[data-channel~=" +
                type +
                "]",
            )
            .first();
          await button.click();
          assert.ok(
            await pendant.evaluate((a) => a.classList.contains("fade")),
          );
          await button.click();
        }
        {
          const btn = page.locator(
            "article[data-node=full] .markers button[data-type=spell]",
          );
          await btn.click();
          assert.ok(await pendant.evaluate((a) => !a.closest(".fade")));
          assert.deepEqual(new Set((await btn.getAttribute("data-channel")).split(" ")), new Set(["spellAttack", "spellNormal"]));
          assert.equal(await page.locator('article a[data-key="Agonising_Blast"]:not(.fade)').count(), 1);
          assert.equal(
            await page
              .locator("path[data-from=full][data-to=passive]:not(.fade)")
              .count(),
            1,
          );
          assert.equal(
            await page
              .locator(
                'article[data-node=passive]:not(.fade) a[data-key="Phalar_Aluve_Shriek"]:not(.fade)',
              )
              .count(),
            rule === "honour" ? 0 : 1,
          );
          assert.equal(
            await page
              .locator("path[data-from=passive][data-to=bonus]:not(.fade)")
              .count(),
            1,
          );
          await btn.click();
        }
        const restricted = page.locator(
          "article[data-node=restricted] .toggle",
        );
        assert.equal(
          await restricted.innerText(),
          "DealDamage(ExcludeDamageBonus)",
        );
        await restricted.click();
        assert.equal(
          await pendant.evaluate((a) => a.classList.contains("fade")),
          rule === "standard",
        );
        const shriek = page.locator(
          'article:not(.fade) a[data-key="Phalar_Aluve_Shriek"]:not(.fade)',
        );
        assert.equal(await shriek.count(), 1);
        assert.equal(
          await shriek.evaluate((a) => a.closest("article").dataset.node),
          rule === "standard" ? "passive" : "bonus",
        );

        await restricted.click();
        assert.equal(await page.locator("nav button").count(), 2);
        await show("BanishingSmiteRanged");
        const banishing = page.getByRole("dialog", { name: "放逐斩" });
        const translation = await banishing
          .locator("#entry-chinese")
          .innerText();
        assert.match(translation, /放逐斩\(远程\)/);
        assert.doesNotMatch(translation, /近战|远程攻击|主手攻击/);
        assert.doesNotMatch(
          await banishing.locator("#entry-code").innerText(),
          /Target_Smite_Banishing/,
        );
        await page.keyboard.press("Escape");
        if (rule === "honour") {
          await show("DivineSmiteHigh");
          assert.deepEqual(
            await page.locator("#entry-chinese > *").allTextContents(),
            ["至圣斩 +5d8 光耀", "对邪魔和不死生物额外造成1d8 光耀伤害。"],
          );
          await page.keyboard.press("Escape");
          await show("DivineSmiteReaction");
          const reactionDialog = page.getByRole("dialog", {
            name: "至圣斩·反应",
          });
          const reactionTabs = reactionDialog.locator('.trace-tabs [role="tab"]');
          assert.deepEqual(await reactionTabs.allTextContents(), [
            "1环",
            "2环",
            "3环",
            "4环",
            "5环",
            "6环",
          ]);
          const overrides = [];
          const inherited = [];
          const locations = [];
          const reactionTexts = [];
          for (let index = 0; index < 6; index++) {
            await reactionTabs.nth(index).click();
            reactionTexts.push(
              await page.locator("#entry-chinese").innerText(),
            );
            const code = reactionDialog.locator("#entry-code");
            locations.push(
              ...(await code.locator("details > summary").allTextContents()),
            );
            overrides.push(
              ...(await code.locator("tr.origin-override > th").allTextContents()),
            );
            inherited.push(
              ...(await code.locator("tr.origin-inherited > th").allTextContents()),
            );
          }
          assert.deepEqual(
            reactionTexts.map(
              (text) => text.match(/额外的(\d+d\d+) 光耀伤害/)?.[1],
            ),
            ["2d8", "3d8", "4d8", "5d8", "5d8", "5d8"],
          );
          const levels = (locations) =>
            locations.map((location) =>
              Number(
                location.match(/Interrupt_Smite_Divine(?:_(\d+))?$/)[1] ?? 1,
              ),
            );
          assert.equal(locations.length, 6);
          assert.ok(locations.every((location) => location.includes("/Honour/")));
          assert.deepEqual(levels(locations), [1, 2, 3, 4, 5, 6]);
          assert.ok(overrides.includes("Properties"));
          assert.ok(inherited.includes("DisplayName"));
          assert.ok(inherited.includes("Description"));
          assert.equal(
            await reactionDialog.locator("#entry-code h5").count(),
            0,
          );
          await reactionTabs.nth(0).click();
          const smiteText = await page.locator("#entry-chinese").innerText();
          assert.match(smiteText, /2d8 光耀伤害/);
          assert.doesNotMatch(smiteText, /5d8 光耀伤害/);
          assert.match(
            smiteText,
            /你的武器造成一个额外的2d8 光耀伤害，攻击邪魔或不死生物时增加1d8 光耀伤害。/,
          );
          assert.doesNotMatch(smiteText, /伤害说明|查看游戏原文/);
          assert.equal(await page.locator("#entry-chinese a").count(), 0);
          assert.match(smiteText, /1d8 光耀/);
          assert.doesNotMatch(smiteText, /\[[12]\]/);
          await page.keyboard.press("Escape");
        }
        if (rule === "honour") {
          await show("DivineSmiteLow");
          const active = page.getByRole("dialog", {
            name: "至圣斩·主动1至3环",
          });
          const activeTabs = active.locator('#entry-tabs [role="tab"]');
          assert.deepEqual(await activeTabs.allTextContents(), [
            "1环",
            "2环",
            "3环",
          ]);
          const activeTexts = [];
          for (let index = 0; index < 3; index++) {
            await activeTabs.nth(index).click();
            activeTexts.push(
              await active.locator("#entry-chinese").innerText(),
            );
          }
          assert.deepEqual(
            activeTexts.map(
              (text) => text.match(/[+]\d+d\d+ 光耀/)?.[0],
            ),
            ["+2d8 光耀", "+3d8 光耀", "+4d8 光耀"],
          );
          assert.ok(
            activeTexts.every((text) =>
              text.includes("对邪魔和不死生物额外造成1d8 光耀伤害。"),
            ),
          );
          await page.keyboard.press("Escape");
        }
        const swap = page.locator('article[data-node="full"] .subgroup');
        assert.equal(await swap.getByText("随原攻击", { exact: true }).count(), 1);
        assert.equal(await swap.getByText("随原法术", { exact: true }).count(), 1);
        await show("batch:MAG_Barbarian_Armor_BoneSpike_Passive");
        const counter = page.getByRole("dialog", { name: "骨刺装束" });
        assert.match(
          await counter.locator("#entry-code").innerText(),
          /MAG_Barbarian_Armor_BoneSpike_Passive/,
        );
        await page.keyboard.press("Escape");
        await show("Titanstring_Bow");
        const bow = page.getByRole("dialog", { name: "泰坦弦弓" });
        assert.doesNotMatch(await bow.textContent(), /偷袭|SneakAttack/);
        assert.equal(
          await bow
            .locator("mark, .trace-fields, th[title], tr[data-line]")
            .count(),
          0,
        );
        const bowEntries = await bow.locator("summary").allTextContents();
        assert.equal(bowEntries.length, 2);
        for (const location of bowEntries)
          assert.match(
            location,
            / › MAG_(StrongString_Longbow|StrengthBonusToWeaponDamage_Passive)$/,
          );
        const weapon = bow.locator('[data-stage="item"]');
        if (rule === "honour") {
          assert.equal(await weapon.locator("h5").count(), 0);
          assert.deepEqual(await weapon.locator("summary").allTextContents(), [
            "Gustav.pak › Public/Honour/Stats/Generated/Data/Weapon.txt › MAG_StrongString_Longbow",
          ]);
        }
        const bowBase = weapon.locator("details").last();
        await bowBase.locator("summary").click();
        assert.match(
          await bowBase.locator("pre").innerText(),
          /using "WPN_Longbow_1"/,
        );
        assert.doesNotMatch(
          await bowBase.locator("table").innerText(),
          /using "WPN_Longbow_1"/,
        );
        if (rule === "honour") {
          assert.deepEqual(
            await bowBase.locator("tr.origin-override > th").allTextContents(),
            ["ValueScale"],
          );
          assert.ok(
            (
              await bowBase.locator("tr.origin-inherited > th").allTextContents()
            ).includes("PassivesOnEquip"),
          );
        }
        await page.keyboard.press("Escape");
        if (rule === "honour") {
          await show("Gaping_Wounds");
          const wound = page.getByRole("dialog", { name: "开放伤口" });
          const woundCode = await wound.locator("#entry-code").innerText();
          assert.doesNotMatch(woundCode, /GapingWound_Passive|GAPING_WOUND_DAMAGE/);
          assert.equal(await wound.locator('[data-stage="item"]').count(), 0);
          assert.doesNotMatch(woundCode, /WPN_Dagger/);
          const damage = wound.locator('[data-stage="damage"]');
          assert.equal(await damage.locator("h5").count(), 0);
          const woundCard = damage.locator(
            'details[data-entry="GAPING_WOUND"]',
          );
          assert.equal(await woundCard.count(), 1);
          assert.equal(
            await woundCard.locator("summary").textContent(),
            "Gustav.pak › Public/Honour/Stats/Generated/Data/Status_BOOST.txt › GAPING_WOUND",
          );
          const woundSummaries = (
            await wound.locator("summary").allTextContents()
          ).filter((location) => location.endsWith(" › GAPING_WOUND"));
          assert.deepEqual(woundSummaries, [
            "Gustav.pak › Public/Honour/Stats/Generated/Data/Status_BOOST.txt › GAPING_WOUND",
          ]);
          await woundCard.locator("summary").click();
          assert.deepEqual(
            await woundCard
              .locator("tr.origin-override > th")
              .allTextContents(),
            ["Boosts", "Passives"],
          );
          const inheritedFields = await woundCard
            .locator("tr.origin-inherited > th")
            .allTextContents();
          for (const field of [
            "DisplayName",
            "Description",
            "DescriptionParams",
            "Icon",
            "TickFunctors",
          ])
            assert.ok(inheritedFields.includes(field), field);
          const woundRows = await woundCard.locator("tr").evaluateAll((rows) =>
            Object.fromEntries(
              rows.map((row) => [
                row.querySelector("th").textContent,
                {
                  value: row.querySelector("td").innerText,
                  override: row.classList.contains("origin-override"),
                  inherited: row.classList.contains("origin-inherited"),
                },
              ]),
            ),
          );
          assert.equal(woundRows.Boosts.value, "DamageTakenBonus(2)");
          assert.equal(woundRows.Boosts.override, true);
          assert.equal(woundRows.Passives.value, "");
          assert.equal(woundRows.Passives.override, true);
          assert.equal(woundRows.TickFunctors.inherited, true);
          assert.notEqual(
            await woundCard
              .locator("tr.origin-override > th")
              .first()
              .evaluate((cell) => getComputedStyle(cell).backgroundColor),
            await woundCard
              .locator("tr.origin-inherited > th")
              .first()
              .evaluate((cell) => getComputedStyle(cell).backgroundColor),
          );
          await page.keyboard.press("Escape");
        }
        {
          await show("Dwarven_Thrower");
          const stages = page.locator("#entry-code .trace-stage");
          assert.deepEqual(
            await stages.evaluateAll((nodes) =>
              nodes.map((n) => n.dataset.stage),
            ),
            ["damage", "link", "description", "item"],
          );
          const status = stages.nth(1).locator("details").first();
          await status.locator("summary").click();
          assert.match(
            await status.locator("pre").innerText(),
            /data "StatusType" "BOOST"/,
          );
          assert.ok(
            !(await status.locator("th").allTextContents()).includes(
              "StatusType",
            ),
          );
          await stages.first().locator("summary").first().click();
          assert.match(
            await stages.first().locator("table").first().innerText(),
            /MAG_DWARVEN_THROWER_TECHNICAL/,
          );
          const highlighted = await stages
            .first()
            .locator(".code-reference")
            .allTextContents();
          assert.equal(highlighted.length, 2);
          for (const part of highlighted) {
            assert.match(part, /MAG_DWARVEN_THROWER_TECHNICAL.*DealDamage/);
          }
          const itemDetails = stages.last().locator("details").last();
          await itemDetails.locator("summary").click();
          const jump = itemDetails
            .locator(
              '.code-reference[data-target="MAG_PHB_DwarvenThrower_Passive"]',
            )
            .first();
          assert.ok(await jump.count());
          await jump.click();
          const description = stages.nth(2).locator("details").first();
          assert.ok(await description.evaluate((node) => node.open));
          const templateRef = itemDetails.locator(
            '.template-evidence .code-reference[data-target="MAG_DWARVEN_THROWER_TECHNICAL"]',
          );
          assert.ok(await templateRef.count());
          await status.evaluate((node) => {
            node.open = false;
          });
          await templateRef.click();
          assert.ok(await status.evaluate((node) => node.open));
          assert.match(
            await stages.last().textContent(),
            /StatusList.Status.Object = MAG_DWARVEN_THROWER_TECHNICAL/,
          );
          await page.keyboard.press("Escape");
        }
        await show("Arcane_Shot:_Bursting_Arrow");
        const burstingDialog = page.getByRole("dialog", {
          name: "奥术射击：爆裂箭·爆炸",
        });
        const burstingRefs = await burstingDialog
          .locator("#entry-code .code-reference")
          .allTextContents();
        assert.ok(burstingRefs.some((text) => text.includes("DealDamage(2d6")));
        assert.ok(
          !burstingRefs.some(
            (text) =>
              text.includes("MainRangedWeapon") ||
              text.includes("MainRangedWeaponDamageType"),
          ),
        );
        await page.keyboard.press("Escape");
        await show("Aura_of_Hate");
        const auraDialog = page.getByRole("dialog", { name: "仇恨灵光" });
        const auraRefs = await auraDialog
          .locator('#entry-code details[data-entry="AURA_OF_HATE"] .code-reference')
          .allTextContents();
        assert.ok(
          auraRefs.some((text) =>
            text.includes("ApplyStatus(AURA_OF_HATE_BUFF)"),
          ),
        );
        await page.keyboard.press("Escape");
        await show("Arrow_of_Lightning");
        const arrowDialog = page.getByRole("dialog", {
          name: "元素箭·爆炸段",
        });
        const arrowTabs = arrowDialog.locator('#entry-tabs [role="tab"]');
        assert.equal(await arrowDialog.locator("#entry-code .trace-tabs").count(), 0);
        assert.deepEqual(await arrowTabs.allTextContents(), [
          "火焰箭",
          "寒冰箭",
          "强酸箭",
          "闪电箭",
        ]);
        assert.equal(await arrowTabs.first().getAttribute("aria-selected"), "true");
        let arrowCode = await arrowDialog.locator("#entry-code").innerText();
        let arrowChinese = await arrowDialog.locator("#entry-chinese").innerText();
        assert.match(arrowCode, /Projectile_ArrowOfFire/);
        assert.match(arrowCode, /OBJ_ArrowOfFire/);
        assert.doesNotMatch(arrowCode, /Projectile_ArrowOfIce/);
        assert.match(arrowChinese, /火焰箭/);
        assert.match(arrowChinese, /火焰爆炸/);
        assert.doesNotMatch(arrowChinese, /寒冰爆炸/);
        await arrowTabs.nth(3).click();
        assert.equal(await arrowTabs.nth(3).getAttribute("aria-selected"), "true");
        assert.equal(await arrowTabs.first().getAttribute("aria-selected"), "false");
        arrowCode = await arrowDialog.locator("#entry-code").innerText();
        arrowChinese = await arrowDialog.locator("#entry-chinese").innerText();
        assert.match(arrowCode, /Projectile_ArrowOfLightning/);
        assert.match(arrowCode, /OBJ_ArrowOfLightning/);
        assert.doesNotMatch(arrowCode, /Projectile_ArrowOfFire/);
        assert.match(arrowChinese, /闪电箭/);
        assert.match(arrowChinese, /闪电爆炸/);
        const origin = page.locator("#entry-origin strong");
        assert.equal(await origin.innerText(), "物品 · 箭矢 · 闪电箭");
        assert.doesNotMatch(arrowChinese, /火焰爆炸/);
        await arrowTabs.nth(3).press("ArrowLeft");
        assert.equal(await arrowTabs.nth(2).getAttribute("aria-selected"), "true");
        await page.keyboard.press("Escape");
        await show("Target_MAG_WeaponAction_SilencingBlade");
        assert.equal(await origin.innerText(), "装备 · 近战武器 · 巫术破除");
        await page.keyboard.press("Escape");
        for (const [slug, expected] of [
          ["Tenacity", "来自链枷等 26 种武器"],
          ["Duelling", "职业能力 · 战士、圣武士、游侠、吟游诗人（剑刃学院）"],
          ["Potent_Spellcasting", "职业能力 · 牧师（知识领域）、牧师（光明领域）"],
          ["Arcane_Synergy_%28Condition%29", "装备 · 奥术协同王冠、奥术协同戒指"],
          ["Dip", "动作 · 蘸取"],
          ["Shadow_Possession", "装备 · 生死相依"],
          ["Lathander_Boon", "谜题奖励 · 玫瑰晨曦修道院的仪式武器谜题"],
          ["Target_PommelStrike", "来自巨剑等 23 种武器"],
        ]) {
          await show(slug);
          assert.equal(await origin.innerText(), expected);
          await page.keyboard.press("Escape");
        }
        await show("Ice_Knife", "冰刃术·主目标2段");
        assert.equal(await origin.innerText(), "法术 · 1环");
        const dialog = page.getByRole("dialog", { name: "冰刃术·主目标2段" });
        assert.ok(await dialog.isVisible());
        assert.match(
          await dialog.locator("#entry-chinese").innerText(),
          /投掷一个冰块/,
        );
        const block = dialog.locator("details").first();
        assert.match(
          await block.locator("summary").innerText(),
          /Spell_Projectile.txt.*Projectile_IceKnife/,
        );
        await block.locator("summary").click();
        assert.match(
          await block.locator("pre").innerText(),
          /new entry "Projectile_IceKnife"/,
        );
        assert.match(
          await block.locator("pre").innerText(),
          /data "SpellType" "Projectile"/,
        );
        const headers = await block.locator("th").allTextContents();
        assert.ok(headers.includes("Level"));
        assert.ok(headers.includes("SpellSchool"));
        assert.ok(headers.includes("SpellProperties"));
        const cells = await block.locator("td").allInnerTexts();
        assert.ok(cells.includes("1"));
        assert.ok(cells.includes("Conjuration"));
        assert.match(cells.join("\n"), /GROUND:SurfaceChange\(Freeze\)/);
        assert.equal(
          await block.locator("tr").count(),
          await block.locator("td").count(),
        );
        assert.equal(
          await dialog.getByRole("link", { name: /Wiki/ }).getAttribute("href"),
          "https://bg3.wiki/wiki/Ice_Knife",
        );
        assert.equal(page.url(), pageUrl);
        await page.keyboard.press("Escape");
        assert.ok(!(await dialog.isVisible()));

        assert.equal(await page.locator("article").count(), graph.nodes.size);
        assert.equal(
          await page.locator("path.edge").count(),
          graph.links.length,
        );
        const columns = await page.evaluate(() =>
          Object.fromEntries(
            [...document.querySelectorAll("article")].map((card) => [
              card.dataset.node,
              { x: card.offsetLeft, y: card.offsetTop },
            ]),
          ),
        );
        assert.equal(columns.attack.x, columns.full.x);
        assert.equal(columns.attack.x, columns.restricted.x);
        assert.equal(columns.attackBonus.x, columns.bonus.x);
        assert.ok(
          columns.attack.x < columns.passive.x &&
            columns.passive.x < columns.attackBonus.x,
        );
        assert.ok(
          columns.attack.y < columns.full.y &&
            columns.full.y < columns.restricted.y,
        );
        assert.ok(columns.attackBonus.y < columns.bonus.y);
        if (rule === "honour") {
          assert.equal(columns.terminal.x, columns.attack.x);
          assert.ok(columns.terminal.y > columns.restricted.y);
        }
        const spans = await page.evaluate((rule) => {
          const cards = [...document.querySelectorAll("article")];
          const span = (ids) => {
            const selected = ids
              .map((id) => cards.find((card) => card.dataset.node === id))
              .filter(Boolean);
            const top = Math.min(
              ...selected.map((card) => card.offsetTop - card.offsetHeight / 2),
            );
            const bottom = Math.max(
              ...selected.map((card) => card.offsetTop + card.offsetHeight / 2),
            );
            return { top, bottom, height: bottom - top };
          };
          return {
            left: span(
              rule === "honour"
                ? ["attack", "full", "restricted", "terminal"]
                : ["attack", "full", "restricted"],
            ),
            right: span(["attackBonus", "bonus"]),
          };
        }, rule);
        const leftCenter = (spans.left.top + spans.left.bottom) / 2;
        const rightCenter = (spans.right.top + spans.right.bottom) / 2;
        assert.ok(
          Math.abs(leftCenter - rightCenter) < 30,
          rule + " left/right vertical centers differ",
        );
        // Columns have different numbers of formulas. Neither may crop a row.
        assert.ok(await page.locator("article").evaluateAll(cards =>
          cards.every(card => card.scrollHeight <= card.clientHeight + 1)));
        const issues = await page.evaluate(() => {
          const cards = [...document.querySelectorAll("article")];
          const issues = [];
          for (const a of cards)
            for (const b of cards) {
              if (a === b) continue;
              if (
                Math.abs(a.offsetLeft - b.offsetLeft) <
                  (a.offsetWidth + b.offsetWidth) / 2 &&
                Math.abs(a.offsetTop - b.offsetTop) <
                  (a.offsetHeight + b.offsetHeight) / 2
              )
                issues.push(a.dataset.node + " overlaps " + b.dataset.node);
            }
          for (const edge of document.querySelectorAll("path.edge")) {
            const length = edge.getTotalLength();
            const name = edge.dataset.from + " → " + edge.dataset.to;
            const start = edge.getPointAtLength(0);
            const end = edge.getPointAtLength(length);
            const matrix = edge.ownerSVGElement.getScreenCTM();
            const startScreen = new DOMPoint(start.x, start.y).matrixTransform(matrix);
            const endScreen = new DOMPoint(end.x, end.y).matrixTransform(matrix);
            const fromCard = document.querySelector(
              'article[data-node="' + edge.dataset.from + '"]',
            );
            const toCard = document.querySelector(
              'article[data-node="' + edge.dataset.to + '"]',
            );
            const startGap =
              startScreen.x - fromCard.getBoundingClientRect().right;
            const endGap =
              toCard.getBoundingClientRect().left - endScreen.x;
            if (startGap < 0.5 || startGap > 14)
              issues.push(name + " detached from source " + startGap);
            if (endGap < 0.5 || endGap > 14)
              issues.push(name + " detached from target " + endGap);
            let previous = -Infinity;
            for (let i = 0; i <= 100; i++) {
              const { x, y } = edge.getPointAtLength((length * i) / 100);
              if (x < previous - 0.001) issues.push(name + " reverses");
              previous = x;
              for (const card of cards) {
                if (
                  Math.abs(x - card.offsetLeft) <= card.offsetWidth / 2 &&
                  Math.abs(y - card.offsetTop) <= card.offsetHeight / 2
                )
                  issues.push(name + " overlaps " + card.dataset.node);
              }
            }
          }
          return issues;
        });
        assert.deepEqual(issues, [], rule + " " + issues[0]);
        for (const key of graph.nodes.keys()) {
          const card = page.locator("article[data-node=" + key + "]");
          const toggle = card.locator(".node-name");
          assert.equal(await toggle.innerText(), nodeNames[key]);
          await toggle.click();
          assert.equal(await toggle.getAttribute("aria-pressed"), "true");
          await toggle.click();
          assert.equal(await toggle.getAttribute("aria-pressed"), "false");
          await card.locator("a").first().click({ trial: true });
        }
      }
      await page
        .locator(
          "article[data-node=attack] .markers button[data-channel=unarmed]",
        )
        .click();
      assert.equal(await page.locator('article[data-node=bonus] a[data-key="Agonising_Blast"].fade').count(), 1);
      assert.equal(
        await page
          .locator(
            "article[data-node=attackBonus] section[data-channel=unarmed].fade",
          )
          .count(),
        0,
      );
      assert.equal(
        await page
          .locator(
            "article[data-node=attackBonus] section[data-channel=weapon].fade",
          )
          .count(),
        2,
      );
      for (const type of contexts) {
        await page
          .locator(
            "article[data-node=attackBonus] button[data-channel=" + type + "]",
          )
          .first()
          .click();
        assert.equal(
          await page
            .locator(
              "article[data-node=attack] section:not(.fade) p[data-channel]",
            )
            .first()
            .getAttribute("data-channel").then(s => s.split(" ")[0]),
          type,
        );
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("button[value=honour]").click();
    await waitLayout();
    const smite = page.locator("article[data-node=restricted] .toggle");
    await smite.press("Enter");
    assert.equal(await page.locator("article.pinned").count(), 1);
    assert.equal(await page.locator("path.edge:not(.fade)").count(), 2);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("article.pinned").count(), 0);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("unavailable abilities and item owners stay out of both rule sets", () => {
  for (const key of [...Object.keys(catalog.categories), ...Object.keys(sources)])
    assert.equal(unavailable.has(key.replace(/^batch:/, "")), false, key);
  for (const mode of Object.values(details.traces))
    for (const steps of Object.values(mode))
      for (const { path } of steps)
        assert.equal(unavailable.has(path.split(" › ").at(-1)), false, path);
  assert.deepEqual(catalog.names.Target_MAG_WeaponAction_Fleshrend, ["血肉裁决者"]);
  assert.ok(sources["batch:ALCH_OIL_DAMAGEATTACKBUFF_DIPPED"]);
});

test("Hunter's Mark exposes both directly applied statuses and the throw reference", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const mode of ["honour", "standard"]) {
      const page = await browser.newPage();
      page.setDefaultTimeout(5000);
      await page.goto(new URL("../../bg3-explorer.html#mode=" + mode + "&id=Target_HuntersMark", import.meta.url).href);
      await page.locator('.derived button[title="HUNTERS_MARK_OWNER"]').waitFor();
      await page.locator('.derived button[title="HUNTERS_MARK"]').click();
      const refs = page.locator('.citation[aria-label="被引用"]');
      await refs.waitFor();
      const toggle = refs.locator('.source-toggle[aria-expanded="false"]');
      if (await toggle.count()) await toggle.click();
      await refs.locator('button[title="Throw_Throw"]').click();
      await page.locator(".hero code").filter({ hasText: /^Throw_Throw$/ }).waitFor();
      await page.locator(".damage-row").filter({ hasText: "猎人印记猎物" }).first().waitFor();
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
