import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import details from "../data/graph/entry-details.json" with { type: "json" };
import { triggerChannels } from "../packages/damage/trigger-channels.js";
import { linkable } from "../packages/damage/graph-target.js";
import { nodeNames } from "../packages/damage/node-names.js";
import { getGraph, statusRiders } from "../packages/graph/rules.js";
import { createGraphFocus } from "../packages/damage/graph-focus.js";
import { classifyLink, matchesFormula, damageContext, classifyDamage } from "../packages/damage/match.js";
import { stats } from "../packages/stats/local-stats.mjs";
import { isDamageClause } from "../packages/references/index.js";
import { entryId } from "../packages/stats/store.js";

test("automatic channels preserve uncertain conditions and combine alternatives", () => {
  const scopes = new Set(["weapon", "throw", "spellAttack", "other"]);
  const select = condition => triggerChannels({ raw: () => condition },
    { ref: "StatsFunctors#0" }, "DealDamage(1,Force)", scopes, () => undefined);
  assert.equal(select("UnknownGate()"), "");
  assert.equal(select("IsWeaponAttack() or UnknownGate()"), "");
  assert.equal(select("IsWeaponAttack() or IsThrowAttackRoll()"), "weapon throw");
  assert.equal(select("not SpellId('Target_Shove')"), [...scopes].join(" "));
  assert.equal(select("SpellId('Missing')"), "");
  assert.equal(select("IsAttackType(AttackType.RangedOffHandWeaponAttack)"), "weapon");
});

test("position-only damage is not linkable, even with guards and cast wrappers", () => {
  for (const part of [
    "GROUND:DealDamage(1,Bludgeoning)",
    "CastOffhand[GROUND:DealDamage(OffhandMeleeWeapon)]",
    "Cast2[AI_IGNORE:GROUND:IF(Character() and IsAttack()):DealDamage(1,Fire)]",
    "GROUND:IF(HasStatus('BURNING')):DealDamage(2,Fire)",
  ]) assert.equal(classifyLink("SpellProperties", part), null, part);
  for (const part of [
    "TARGET:GROUND:DealDamage(1,Fire)",
    "GROUND:TARGET:IF(Character()):DealDamage(1,Fire)",
    "IF(HasStatus('GROUND')):DealDamage(1,Fire)",
  ]) assert.ok(classifyLink("SpellProperties", part)?.node, part);
});

test("graph formula checks distinguish functors, weapon bases and positional flags", () => {
  assert.equal(
    matchesFormula(
      "WeaponDamage()",
      "Boosts",
      "CharacterWeaponDamage(1d4,Fire)",
    ),
    false,
  );
  assert.equal(
    matchesFormula("WeaponDamage()", "Boosts", "WeaponDamage(1d4,Fire)"),
    true,
  );
  assert.equal(
    matchesFormula(
      "DealDamage(n)",
      "SpellProperties",
      "GROUND:DealDamage(MainMeleeWeapon,MainMeleeWeaponDamageType)",
    ),
    false,
  );
  const limited =
    "DealDamage(max(1, StrengthModifier),Force,Magical,,300,,true,false,true)";
  assert.equal(matchesFormula("DealDamage(n)", "SpellSuccess", limited), false);
  assert.equal(
    matchesFormula("DealDamage(ExcludeDamageBonus)", "SpellSuccess", limited),
    true,
  );
  assert.equal(
    matchesFormula(
      "DealDamage(ExcludeDamageBonus)",
      "SpellSuccess",
      "DealDamage(1d8,Force,Magical,,0,,true,true)",
    ),
    false,
  );
  assert.equal(
    matchesFormula(
      "DealDamage(n)",
      "TooltipDamageList",
      "DealDamage(1d8,Fire)",
    ),
    false,
  );
});

test("engine weapon sources and limits classify independently of graph membership", () => {
  const classify = (part) => classifyDamage("SpellSuccess", part);
  const counter = { StatsFunctorContext: "OnDamaged" };
  for (const [call, node] of [
    ["DealDamage(MainMeleeWeapon,Slashing,,,0,,true,true)", "attack"],
    ["DealDamage(1d6,Cold,,,0,,true,true)", "terminal"],
    ["DealDamage(1d6,Cold,,,0,,true,false,true)", "restricted"],
    ["DealDamage(SWAP,1d6,Cold)", "received"],
  ]) assert.equal(classifyDamage("StatsFunctors", call, counter).node, node);
  assert.equal(classifyDamage("StatsFunctors", "DealDamage(SWAP,1d6,Cold)",
    { StatsFunctorContext: "OnAttacked" }).node, "full");
  for (const amount of [
    "MainMeleeWeapon+5",
    "(MainMeleeWeapon)/2",
    "(2d8+MainRangedWeapon)/2",
    "max(1,MainMeleeWeapon+1d8)",
  ]) {
    assert.equal(
      classify("DealDamage(" + amount + ",Slashing)").formula,
      "DealDamage(MainWeapon)",
    );
  }
  assert.equal(
    classify("DealDamage(1d8, MainMeleeWeaponDamageType)").node,
    "full",
  );
  assert.equal(
    classify("DealDamage(1d8,Bludgeoning,,,0,,,,,,MainMeleeWeapon)").node,
    "attack",
  );
  for (const part of [
    "DealDamage(1,Fire,,,0,,false,true)",
    "DealDamage(1,Fire,,,0,,true,unknown)",
    "DealDamage(1,Fire),DealDamage(2,Fire)",
  ]) {
    assert.ok(classify(part).reason);
    assert.equal(classify(part).formula, null);
  }
  assert.equal(
    classifyDamage(
      "OnApplyFunctors",
      "DealDamage(1,Fire)",
      { id: "X" },
      new Map([["X", new Set(["status", "OnDamage"])]]),
    ).formula,
    null,
  );
});

for (const honour of [false, true])
  test(
    "exclusive effective damage partitions including unlisted definitions honour=" +
      honour,
    () => {
      const origins = damageContext(stats, honour);
      const seen = new Set();
      let total = 0,
        excluded = 0, pending = 0;
      const result = (id, f, i = 0) => {
        const entry = stats.get(id, { honour });
        return classifyDamage(f, entry.raw(f).split(";")[i], entry, origins);
      };
      for (const id of stats.ids) {
        const entry = stats.get(id, { honour });
        if (!entry) continue;
        for (const field of entry.fieldNames()) {
          const value = entry.raw(field);
          if (!value || !isDamageClause(field, value)) continue;
          for (const part of value.split(";")) {
            if (!isDamageClause(field, part)) continue;
            total++;
            const c = classifyDamage(field, part, entry, origins);
            assert.ok(c);
            if (c.excluded) {
              excluded++;
              assert.equal(c.node, "full");
              assert.equal(c.formula, "DealDamage(n)");
              assert.equal(classifyLink(field, part, entry, origins), null);
              continue;
            }
            if (c.reason) {
              pending++;
              assert.equal(c.formula, null);
              continue;
            }
            assert.ok(c.formula && c.node);
            seen.add(c.formula);
          }
        }
      }
      assert.equal(total, honour ? 4876 : 4783);
      assert.equal(excluded, 4);
      assert.equal(pending, 0);
      assert.ok(seen.has("status"));
      assert.equal(
        result("MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE", "OnApplyFunctors")
          .node,
        "passive",
      );
      assert.equal(result("BURNING", "OnApplyFunctors").node, "status");
      assert.equal(
        result("MAG_Acid_AcidMeleeCounter_Cloak_Passive", "StatsFunctors")
          .formula,
        "OnDamaged",
      );
      assert.equal(
        result("ColossusSlayer", "StatsFunctors").node,
        honour ? "terminal" : "passive",
      );
      assert.equal(result("TAD_Displace_FallDamage", "StatsFunctors").node, honour ? "terminal" : "received");
      for (const id of ["BOOMING_BLADE_DAMAGE", "BOOMING_BLADE_5_DAMAGE", "BOOMING_BLADE_11_DAMAGE", "ARCANEBURSTING_DAMAGE"])
        assert.equal(result(id, "OnApplyFunctors").node, honour ? "terminal" : "status", id);
      const leech = "Target_MAG_WeaponAction_Leech";
      assert.equal(result(leech, "SpellSuccess", 1).node, "attack");
      assert.equal(result(leech, "SpellSuccess", 2).node, "full");
      assert.equal(
        result(
          "Zone_MAG_Automaton_Human_Steelwatcher_HellfireCleave",
          "SpellFail",
        ).node,
        "attack",
      );
    },
  );

for (const mode of ["honour", "standard"])
  test(mode + " graph links require more than inherited descriptions", () => {
    const file = readFileSync(
      new URL("../dist/bg3-assets/" + mode + ".js", import.meta.url),
      "utf8",
    );
    const rows = JSON.parse(file.slice(file.indexOf("=") + 1, -1));
    const origins = damageContext(stats,mode === "honour");
    const byId = new Map(rows.map((x) => [x[0], x]));
    const honour = mode === "honour";
    const graph = getGraph(honour);
    const focus = createGraphFocus(graph, statusRiders(honour));
    function targets(id) {
      const row = byId.get(id);
      return [...row[9] || [], ...row[25] || []].flatMap(l => l[5]);
    }
    for (const id of ["Projectile_IceKnife", "Projectile_IceKnife_2", "Projectile_LightningArrow"]) {
      const hits = targets(id).filter(t => t.ref.startsWith("SpellSuccess"));
      assert.deepEqual(hits.map(t => t.channel),
        id === "Projectile_LightningArrow" ? ["spellNormal", "spellAttack"] : ["spellAttack", "spellNormal"]);
    }
    assert.equal(targets("Projectile_MagicMissile_2")[0].channel, "spellNormal");
    assert.equal(targets("Zone_BreathWeapon_Fire_Cone")[0].channel, "other");
    assert.equal(targets("Shout_WitchBolt_Activate")[0].channel, "spellNormal");
    for (const id of ["Projectile_ChromaticOrb_Acid_Monk", "Target_ShockingGrasp_Monk", "Target_FlameBlade_Attack", "Target_MainHandAttack_SpiritualWeapon_Maul"])
      assert.equal(targets(id)[0].channel, "attack", id);
    for (const id of ["Projectile_AirBlast_Elemental_Air", "Target_LOW_DevilsFee_Gold", "Shout_MAG_Martial_Exertion"])
      assert.equal(targets(id)[0].channel, "other", id);
    assert.equal(targets("Target_SoberingRealisation")[0].channel, "unarmed");
    for (const id of ["Interrupt_Smite_Divine_Critical", "Interrupt_DivineStrike_Cold_Critical"])
      assert.equal(targets(id)[0].channel, "weapon");
    assert.equal(targets("Interrupt_SneakAttack_Critical")[0].channel, "weapon throw");
    assert.deepEqual(targets("MartialAdvantage").map(t => t.channel),
      ["weapon weaponSpell", "weapon weaponSpell"]);
    assert.equal(targets("MAG_Shove_DealDamage")[0].channel, "other");
    assert.equal(targets("OgreCurse")[0].channel, "unarmed throw");
    assert.equal(targets(honour ? "AgonizingBlast_VlaakithKillers_Technical" :
      "LOW_RaphaelImp_AgonizingBlast")[0].channel, "spellAttack");
    assert.equal(targets("GAPING_WOUND_DAMAGE")[0].channel.includes("spellNormal"), false);
    if (!honour) {
      const brawler = targets("TavernBrawler");
      assert.equal(brawler.find(t => t.ref === "StatsFunctors#0").channel, "throw");
      assert.deepEqual(new Set(brawler.find(t => t.ref === "Boosts#3").channel.split(" ")),
        graph.nodes.get("bonus").contexts);
    }
    assert.equal(targets("ACID_ARROW_3")[0].channel, "other");
    assert.equal(targets("Projectile_HailOfThorns").find(t => t.node === "full").channel, "spellNormal");
    for (const id of ["Zone_ArcaneShot_PiercingArrow", "Zone_ConjureBarrage_Melee", "Zone_ConjureBarrage_Ranged", "Zone_MAG_Automaton_Human_Steelwatcher_HellfireCleave"]) {
      const t = targets(id).find(t => t.ref.startsWith("SpellSuccess") && t.node === "attack");
      const spell = id !== "Zone_ArcaneShot_PiercingArrow";
      assert.equal(t.channel, spell ? "spellNormal" : "weaponSave");
      const active = focus.trace(t.node, t.channel, t.formula);
      assert.deepEqual([...active.nodes.get("attackBonus")], ["weapon"]);
      const keys = [...active.groups.get("bonus").get("DamageBonus()")].map(i => i[0]);
      assert.ok(!keys.includes("Hex") && !keys.includes("Spellmight_Gloves"));
      assert.equal(keys.includes("batch:MAG_CQC_ARCANE_CHARGE"), spell);
    }
    const counter = id => new Set(targets(id).find(t => t.formula === "DealDamage(SWAP)").channel.split(" "));
    for (const suffix of ["_2", "_3", "_4", "_5", "_6"])
      assert.deepEqual(counter("ArmorOfAgathys" + suffix), counter("ArmorOfAgathys"));
    assert.deepEqual(counter("MAG_FlamingFist_BlazingRetaliation_Passive"), counter("ArmorOfAgathys"));
    assert.ok(counter("StaticDischarge_Aura").has("throw"));
    assert.ok(!counter("StaticDischarge_Aura").has("spellNormal"));
    assert.deepEqual(counter("MAG_Githborn_Circlet_Passive"), graph.nodes.get("full").contexts);
    assert.equal(targets("Projectile_EnsnaringStrike").find(t => t.node === "attack").channel, "weapon");
    assert.deepEqual(targets("MAG_INFERNAL_BURNING").map(t => t.source),
      Array(3).fill("MAG_INFERNAL_BURNING"));
    for (const row of rows) {
      for (const [key, , refs, destination, , positions] of [...row[9] || [], ...row[25] || []]) {
        assert.equal(positions.length, refs.length);
        positions.forEach((t, i) => {
          assert.equal(t.ref, refs[i]);
          assert.equal(t.source, row[0]);
          const query = new URLSearchParams(t);
          const resolved = focus.resolve(key, destination, Object.fromEntries(query));
          assert.equal(resolved.ref, t.ref);
          assert.ok(graph.nodes.get(t.node).groups.some(([f]) => f === t.formula));
          if (!key.startsWith("node:")) assert.equal(resolved.item[0], key);
          if (key === "Ice_Knife") assert.deepEqual([...resolved.item[2]], [t.channel]);
          const active = focus.trace(t.node, t.channel, t.formula, resolved.item);
          assert.deepEqual([...active.groups.get(t.node).keys()], [t.formula]);
          if (linkable(t.ref)) {
            assert.ok(t.channel, t.source + " " + t.ref);
            for (const c of t.channel.split(" ")) assert.ok(graph.nodes.get(t.node).contexts.has(c));
          }
          for (const set of active.edges.values())
            for (const c of set) assert.ok(t.channel.split(" ").includes(c));
        });
      }
    }
    const has = (id, key) => byId.get(id)[9]?.some(([k]) => k === key);
    const proof = (id, key) =>
      byId.get(id)[9]?.find(([k]) => k === key)?.[2] || [];
    assert.deepEqual(proof("Target_Dip", "Dip"), []);
    assert.deepEqual(proof("DIPPED_FIRE", "Dip"), ["Boosts#0"]);
    assert.equal(proof("Throw_Throw", "Dwarven_Thrower").length, 2);
    assert.equal(proof("Throw_Throw", "HuntersMarkThrow").length, 1);
    assert.equal(proof("Throw_Throw", "batch:BURNING").length, 0);
    for (const row of rows) {
      for (const [key, , refs, , labels] of row[9] || []) {
        assert.equal(labels.length, refs.length, key);
        for (const [value, type] of labels) {
          assert.ok(value && typeof type === "string", row[0]);
          assert.doesNotMatch(type, /类型未指定|随武器/, row[0]);
          assert.doesNotMatch(value + type, /[a-ce-zA-Z]/, row[0]);
        }
      }
    }
    const labels = (id, key) => byId.get(id)[9].find(t => t[0] === key)[4];
    assert.deepEqual(labels("Throw_Throw", "Dwarven_Thrower"), [["1d8", "钝击"], ["2d8", "钝击"]]);
    assert.deepEqual(labels("Interrupt_SneakAttack", "ForcefulSneak"), [["1d4", "力场"]]);
    assert.deepEqual(labels("Interrupt_SneakAttack", "Sneak_Attack"), [
      ["等级成长值", "随近战主手"], ["等级成长值", "随远程主手"],
    ]);
    const dest = (id, key) => byId.get(id)[9].find((r) => r[0] === key)[3];
    assert.equal(
      dest(
        "Target_PolearmMaster_BonusAttack",
        "Target_PolearmMaster_BonusAttack",
      ),
      "一等伤害段",
    );
    assert.equal(
      dest("MAG_ForcefulSneakAttack_Passive", "ForcefulSneak"),
      mode === "honour" ? "四等伤害段" : "触发伤害段",
    );
    assert.equal(
      dest("Interrupt_SneakAttack", "ForcefulSneak"),
      mode === "honour" ? "四等伤害段" : "二等伤害段",
    );
    assert.deepEqual(
      proof("Target_MAG_WeaponAction_Leech", "Target_MAG_WeaponAction_Leech"),
      ["SpellSuccess#2"],
    );
    const formulas = new Map();
    for (const { groups } of getGraph(mode === "honour").nodes.values())
      for (const [title, items] of groups)
        for (const [k] of items)
          formulas.set(k, [...(formulas.get(k) || []), title]);
    assert.deepEqual(formulas.get("Target_MAG_WeaponAction_Taxblade"), [
      "DealDamage(ExcludeDamageBonus)",
    ]);
    const proven = new Set();
    let total = 0;
    for (const row of rows) {
      for (const link of [...(row[9] || []), ...(row[25] || [])]) {
        for (const ref of link[2]) {
          const [field, i] = ref.split("#");
          const entry = stats.get(row[0], { honour: mode === "honour" });
          const part = entry.raw(field).split(";")[i];
          assert.doesNotMatch(part, /(?:^|\[|AI_IGNORE:)\s*GROUND:\s*(?:IF\(|DealDamage\()/, row[0]+" "+ref);
        }
      }
      const covered = new Set((row[9] || []).flatMap(link => link[2]));
      for (const [key, , refs, destination, labels] of row[25] || []) {
        const entry = stats.get(row[0], { honour: mode === "honour" });
        assert.equal(labels.length, refs.length);
        for (const ref of refs) {
          assert.ok(!covered.has(ref));
          covered.add(ref);
          const [field, i] = ref.split("#");
          const owner = classifyDamage(field, entry.raw(field).split(";")[i], entry, origins).node;
          const node = owner === "status" ? "full" : owner === "received" ? "passive" : owner;
          assert.equal(key, "node:" + node + ":" + row[0]);
          assert.equal(destination, nodeNames[node]);
        }
      }
      total += covered.size;
    }
    assert.equal(total, mode === "honour" ? 4122 : 4035);
    for (const row of rows)
      for (const [k, , parts, destination] of row[9] || []) {
        const id = row[0];
        const entry = stats.get(id, { honour: mode === "honour" });
        for (const part of parts) {
          const [name, i] = part.split("#");
          const origin = entry.origin(name);
          assert.ok(
            details.traces[mode][k].some(
              (step) =>
                step.stage === "damage" &&
                step.path === origin.path &&
                step.fields.some(
                  (f) => f.field === name && f.line === origin.line,
                ),
            ),
            id + " -> " + k,
          );
          assert.ok(
            (formulas.get(k) || ["status"]).some((f) =>
              matchesFormula(f, name, origin.value.split(";")[i], entry, origins),
            ),
            k,
          );
          const owner = classifyDamage(name,origin.value.split(";")[i],entry,origins).node;
          assert.equal(destination,nodeNames[owner==="status"?"full":owner==="received"?"passive":owner], id+" "+part);
          proven.add(k);
        }
      }
    assert.deepEqual(
      [...formulas.keys()].filter((k) => !proven.has(k)),
      [],
    );
    const moon = "Target_MAG_WeaponAction_MoonlightButterfly";
    assert.ok(!has("Target_Slash_New", moon));
    assert.ok(has("Target_Slash_New", "batch:BLEEDING"));
    assert.ok(has(moon, moon));
    assert.ok(has("MAG_Moonlight_Glaive", moon));
    assert.ok(has("MAG_Thorn_Blade_Passive", "Thorn_Blade"));
    assert.ok(has("BOOMING_BLADE", "batch:BOOMING_BLADE_DAMAGE"));
    assert.ok(has("Target_HeatMetal", "batch:Target_HeatMetal_Reapply"));
    for (const row of rows)
      for (const [key] of row[9] || []) {
        const steps = details.traces[mode][key];
        const own = steps.filter((s) => entryId(s.path) === row[0]);
        if (
          !own.length ||
          own.some((s) => s.stage !== "description") ||
          details.primary[key].map(entryId).includes(row[0])
        )
          continue;
        const trace = new Set(steps.map((s) => entryId(s.path)));
        const seen = new Set([row[0]]);
        for (const id of seen)
          for (const next of byId.get(id)?.[7] || [])
            if (trace.has(next)) seen.add(next);
        assert.ok(
          steps.some(
            (s) =>
              seen.has(entryId(s.path)) &&
              ["provider", "damage", "item"].includes(s.stage),
          ),
          row[0] + " -> " + key,
        );
      }
  });
