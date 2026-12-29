import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import details from "../data/graph/entry-details.json" with { type: "json" };
import sources from "../data/graph/sources.json" with { type: "json" };
import { entryId, isHonour, createStats } from "../packages/stats/store.js";
import { referenceIndex } from "../packages/references/index.js";
import { discoverTexts, trace } from "../packages/references/trace-stats.mjs";

for (const [mode, views] of Object.entries(details.traces)) {
  test(
    mode +
      " evidence starts with real damage and every subsequent definition has a reference",
    () => {
      assert.deepEqual(Object.keys(views), Object.keys(details.primary));
      for (const [key, steps] of Object.entries(views)) {
        const order = ["damage", "link", "description", "provider", "item"];
        const ids = new Set(steps.map((e) => entryId(e.path)));
        const edges = [],
          linked = new Set();
        assert.equal(steps[0].stage, "damage", key);
        assert.ok(
          steps.some((e) => e.fields.some((f) => f.handle)),
          key,
        );
        assert.equal(new Set(steps.map((e) => e.path)).size, steps.length, key);
        let stage = 0;
        for (const step of steps) {
          const record = details.records[step.path];
          const id = entryId(step.path);
          if (mode === "standard") assert.ok(!isHonour(step.path), key);
          assert.ok(order.indexOf(step.stage) >= stage, key);
          stage = order.indexOf(step.stage);
          if (step.stage === "damage") {
            linked.add(id);
            assert.ok(
              step.fields.some(
                (f) =>
                  f.line &&
                  /(?:Damage|DamageBonus|DamageTakenBonus)\(/.test(
                    record.code.split(/\r?\n/)[f.line - record.line],
                  ) &&
                  !/Tooltip|Description/.test(f.field),
              ),
              key + " " + id,
            );
          }
          for (const field of step.fields) {
            if (field.line)
              assert.ok(
                record.code
                  .split(/\r?\n/)
                  [field.line - record.line].includes('"' + field.field + '"'),
                key,
              );
            if (!field.target) continue;
            assert.ok(ids.has(field.target), key + " " + field.target);
            assert.ok(
              record.code.includes(field.target) ||
                step.templates.some(
                  (t) =>
                    (t.status ?? t.skill) === field.target &&
                    t.uuid &&
                    record.code.includes(t.uuid),
                ),
              key,
            );
            edges.push([id, field.target]);
          }
        }
        for (const step of steps)
          if (step.stage === "item" && !step.fields.some((f) => f.target))
            linked.add(entryId(step.path));
        for (let pass = 0; pass < ids.size; pass++)
          for (const [a, b] of edges)
            if (linked.has(a) || linked.has(b)) {
              linked.add(a);
              linked.add(b);
            }
        assert.deepEqual(linked, ids, key);
      }
    },
  );
  test(
    mode +
      " dynamic lookup preserves status intermediates, item templates and inherited text",
    () => {
      const ids = (k) => views[k].map((e) => entryId(e.path));
      assert.deepEqual(ids("Dwarven_Thrower"), [
        "Throw_Throw",
        "MAG_DWARVEN_THROWER_TECHNICAL",
        "MAG_PHB_DwarvenThrower_Passive",
        "MAG_PHB_DwarvenThrower_Warhammer",
      ]);
      const template = views.Dwarven_Thrower.at(-1).templates[0];
      assert.match(template.path, /RootTemplates/);
      assert.ok(template.offset > 0);
      for (const expected of [
        "MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE",
        "MAG_ChargedLightning_LightningDischarge_Passive",
        "MAG_CHARGED_LIGHTNING",
        "Shout_MAG_ChargedLightning_Discharge",
        "MAG_ChargedLightning_Longbow",
      ])
        assert.ok(ids("LightningDischarge").includes(expected), expected);
      assert.deepEqual(
        ids("Arrow_of_Lightning").filter((id) => id.startsWith("OBJ_")),
        [
          "OBJ_ArrowOfFire",
          "OBJ_ArrowOfIce",
          "OBJ_ArrowOfAcid",
          "OBJ_ArrowOfLightning",
        ],
      );
      assert.ok(ids("Arrow_of_Dragon_Slaying").includes("OBJ_ArrowOfDragonSlaying"));
      assert.ok(ids("Enlarge").includes("Target_Enlarge"));
      assert.ok(ids("Hunters_Mark").includes("Target_HuntersMark"));
      assert.ok(ids("Flurry_of_Blows").includes("FlurryOfBlowsUnlock"));
      assert.ok(
        ids("Caustic_Band").includes("MAG_Acid_AcidDamageOnWeaponAttack_Ring"),
      );
      assert.ok(
        ids("batch:MAG_Force_SoulCatchingDamage_Passive").includes(
          "MAG_Force_UnarmedAttack_Passive",
        ),
      );
      assert.ok(!ids("Titanstring_Bow").some((id) => id.includes("Sneak")));
    },
  );
}

test("reverse lookup uses effective exact grants and keeps multiple item sources", () => {
  const records = {};
  function add(layer, id, field, type = "Armor") {
    records["Test.pak › Public/" + layer + "/" + type + ".txt › " + id] = {
      line: 1,
      code: 'new entry "' + id + '"\n' + field,
    };
  }
  add("Shared", "Hit", 'data "Boosts" "DamageBonus(1,Fire)"', "Passive");
  add("Shared", "First", 'data "PassivesOnEquip" "Hit"');
  add("Shared", "Second", 'data "PassivesOnEquip" "Hit"');
  add("Honour", "Second", 'using "Second"\ndata "PassivesOnEquip" ""');
  add("Shared", "Other", 'data "PassivesOnEquip" "Hit_Bonus"');
  add(
    "Shared",
    "Check",
    'data "Boosts" "IF(HasPassive(\'Hit\')):Ability(Strength,1)"',
  );
  const path = Object.keys(records)[0];
  records[path].texts = [
    { field: "Description", handle: "example", text: "示例" },
  ];
  const stats = createStats(records);
  const last = (honour) =>
    trace(referenceIndex(stats, honour), ["Hit"]).map((e) =>
      entryId(e.path),
    );
  assert.deepEqual(last(false), ["Hit", "First", "Second"]);
  assert.deepEqual(last(true), ["Hit", "First"]);
});

test("template SkillID links arrow items and non-item spell sources are discovered", () => {
  const store = createStats(details.records);
  for (const honour of [false, true]) {
    const index = referenceIndex(store, honour);
    const view = honour ? details.traces.honour : details.traces.standard;
    const incoming = index.referencesOf("Projectile_ArrowOfFire").incoming;
    const arrow = incoming.find((edge) => edge.from === "OBJ_ArrowOfFire");
    assert.ok(arrow);
    assert.equal(arrow.kind, "grant");
    assert.equal(arrow.field, "RootTemplate");
    assert.equal(arrow.template.skill, "Projectile_ArrowOfFire");
    assert.match(arrow.template.path, /RootTemplates\/_merged\.lsf$/);
    assert.ok(arrow.template.offset > 0);
    assert.ok(
      index
        .codeAt({
          path: arrow.template.path,
          offset: arrow.template.offset,
        })
        .edges.includes(arrow),
    );
    const sources = index.sourceRoutes("ENLARGE");
    assert.ok(sources.sources.has("Target_Enlarge"));
    assert.ok(sources.sources.has("Shout_WildMagic_EnlargeReduce"));
    assert.equal(
      view.Arrow_of_Lightning.filter((step) => step.stage === "item").length,
      4,
    );
    assert.ok(
      view.Arrow_of_Dragon_Slaying.some(
        (step) =>
          step.stage === "item" &&
          entryId(step.path) === "OBJ_ArrowOfDragonSlaying",
      ),
    );
  }
});

test("using inheritance edges, automatic text selection and sources need no localizationEntries", () => {
  const store = createStats(details.records);
  for (const key of Object.keys(sources))
    assert.ok(!("localizationEntries" in sources[key]), key);
  for (const honour of [false, true]) {
    const index = referenceIndex(store, honour);
    const inherit = index
      .referencesOf("Projectile_ArrowOfDragonSlaying")
      .outgoing.find((edge) => edge.kind === "inherit");
    assert.ok(inherit);
    assert.equal(inherit.field, "using");
    assert.equal(inherit.to, "Projectile__ArrowOfXSlaying");
    assert.match(inherit.source.path, / › Projectile_ArrowOfDragonSlaying$/);
    const record = store.record(inherit.source.path);
    assert.match(
      record.code.split(/\r?\n/)[inherit.source.line - record.line],
      /using "Projectile__ArrowOfXSlaying"/,
    );
    assert.ok(
      index
        .codeAt({ path: inherit.source.path, line: inherit.source.line })
        .edges.includes(inherit),
    );
    const reverse = index.path(
      "Projectile__ArrowOfXSlaying",
      "Projectile_ArrowOfDragonSlaying",
    );
    assert.ok(reverse?.some(({ edge }) => edge.kind === "inherit"));
  }
  const index = referenceIndex(store, false);
  const seedUse = new Map();
  for (const paths of Object.values(details.primary))
    for (const id of new Set(paths.map(entryId)))
      seedUse.set(id, (seedUse.get(id) ?? 0) + 1);
  const texts = (key) =>
    discoverTexts(
      index,
      [...new Set(details.primary[key].map(entryId))],
      { seedUse },
    ).ids;
  assert.deepEqual(texts("Dwarven_Thrower"), ["MAG_PHB_DwarvenThrower_Passive"]);
  assert.deepEqual(texts("Hex"), ["Hex"]);
  assert.equal(texts("Markoheshkir").length, 6);
  assert.deepEqual(texts("Arrow_of_Dragon_Slaying"), [
    "Projectile_ArrowOfDragonSlaying",
  ]);
  assert.deepEqual(texts("ForcefulSneak"), ["MAG_ForcefulSneakAttack_Passive"]);
  const arrow = trace(
    index,
    [...new Set(details.primary.Arrow_of_Dragon_Slaying.map(entryId))],
    { seedUse },
  );
  assert.ok(
    arrow.some(
      (step) =>
        step.stage === "description" &&
        entryId(step.path) === "Projectile_ArrowOfDragonSlaying" &&
        step.fields.some(
          (field) =>
            field.field === "using" &&
            field.target === "Projectile__ArrowOfXSlaying",
        ),
    ),
  );
  const dwarf = trace(
    index,
    [...new Set(details.primary.Dwarven_Thrower.map(entryId))],
    { seedUse },
  );
  assert.ok(
    dwarf.some(
      (step) =>
        step.stage === "description" &&
        entryId(step.path) === "MAG_PHB_DwarvenThrower_Passive",
    ),
  );
  assert.ok(
    !dwarf.some((step) =>
      step.fields.some((field) => /Description|ExtraDescription/.test(field.field))
        && /Throw_Throw/.test(step.path),
    ),
  );
});

test("bidirectional PAK links reach the Dwarven Thrower item from Throw_Throw without source lists", () => {
  const store = createStats(details.records);
  for (const honour of [false, true]) {
    const index = referenceIndex(store, honour);
    const chain = index.path("Throw_Throw", "MAG_PHB_DwarvenThrower_Warhammer");
    assert.ok(chain, "missing chain in honour=" + honour);
    assert.deepEqual(
      chain.map(({ direction, edge }) => [
        direction,
        edge.kind,
        edge.field,
        edge.from,
        edge.to,
      ]),
      [
        ["out", "check", "SpellSuccess", "Throw_Throw", "MAG_DWARVEN_THROWER_TECHNICAL"],
        [
          "in",
          "grant",
          "RootTemplate",
          "MAG_PHB_DwarvenThrower_Warhammer",
          "MAG_DWARVEN_THROWER_TECHNICAL",
        ],
      ],
    );
    const [check, template] = chain.map((step) => step.edge);

    assert.match(check.source.path, /\/Spell_Throw\.txt › Throw_Throw$/);
    const checkRecord = store.record(check.source.path);
    assert.match(
      checkRecord.code.split(/\r?\n/)[check.source.line - checkRecord.line],
      /HasStatus\('MAG_DWARVEN_THROWER_TECHNICAL'/,
    );
    assert.equal(check.target.id, "MAG_DWARVEN_THROWER_TECHNICAL");
    assert.match(
      check.target.path,
      /Status_BOOST\.txt › MAG_DWARVEN_THROWER_TECHNICAL$/,
    );
    assert.equal(
      index.codeAt({ path: check.source.path, line: check.source.line }).owner,
      "Throw_Throw",
    );
    assert.ok(
      index
        .codeAt({ path: check.source.path, line: check.source.line })
        .edges.includes(check),
    );

    assert.match(
      template.source.path,
      /\/Weapon\.txt › MAG_PHB_DwarvenThrower_Warhammer$/,
    );
    const itemRecord = store.record(template.source.path);
    assert.match(
      itemRecord.code.split(/\r?\n/)[
        template.source.line - itemRecord.line
      ],
      /^data "RootTemplate" "596202a9-7d6b-4bcf-8748-dbf6aa55b002"/,
    );
    assert.equal(
      template.template.uuid,
      "596202a9-7d6b-4bcf-8748-dbf6aa55b002",
    );
    assert.match(template.template.path, /RootTemplates\/_merged\.lsf$/);
    assert.ok(template.template.offset > 0);
    const templateView = index.codeAt({
      path: template.template.path,
      offset: template.template.offset,
    });
    assert.ok(templateView.edges.includes(template));
    assert.equal(templateView.owner, undefined);
    assert.equal(template.target.line, store.record(template.target.path).line);

    const item = index.locate("MAG_PHB_DwarvenThrower_Warhammer");
    assert.equal(item.path, template.source.path);
    const definition = index.codeAt({ path: item.path, line: item.line });
    assert.equal(definition.owner, "MAG_PHB_DwarvenThrower_Warhammer");
    assert.ok(
      definition.entries.some(
        (entry) => entry.id === "MAG_PHB_DwarvenThrower_Warhammer",
      ),
    );
    assert.ok(index.referencesOf("Throw_Throw").outgoing.includes(check));
    assert.ok(
      index
        .referencesOf("MAG_DWARVEN_THROWER_TECHNICAL")
        .incoming.includes(template),
    );
  }
});

const fullRecords = new URL("../data/records.json", import.meta.url);
test(
  "extended functor fields expose weapon and throwable grants",
  { skip: !existsSync(fullRecords) },
  () => {
  const store = createStats(JSON.parse(readFileSync(fullRecords, "utf8")));
  for (const honour of [false, true]) {
    const index = referenceIndex(store, honour);
    const grants = (from, field) =>
      index
        .referencesOf(from)
        .outgoing.filter((edge) => edge.kind === "grant" && edge.field === field)
        .map((edge) => edge.to);
    const calls = index.referencesOf("AspectOfTheBeast_HoneyBadger").outgoing;
    for (const heart of ["Bear", "Eagle", "Elk", "Tiger", "Wolf"]) {
      const rage = "Shout_Rage_Totem_" + heart;
      assert.ok(grants("TotemSpirit_" + heart, "Boosts").includes(rage));
      assert.ok(calls.some(edge => edge.kind === "call" && edge.to === rage));
    }
    assert.ok(grants("Interrupt_RedirectAttack", "Properties").includes("Target_UnarmedStrike_Monk"));
    assert.ok(
      grants("MAG_BG_OfTheBanshee_Bow", "WeaponFunctors").includes("FRIGHTENED"),
    );
    assert.ok(
      grants("MAG_Bonded_Baneful_Shortsword", "WeaponFunctors").includes("BANE"),
    );
    for (const sword of [
      "FOR_IncompleteMasterwork_SussurGreatsword",
      "FOR_IncompleteMasterwork_SussurDagger",
      "FOR_IncompleteMasterwork_SussurSickle",
    ])
      assert.ok(grants(sword, "WeaponFunctors").includes("SILENCED"), sword);
    assert.ok(
      grants("Throw_Throw", "ThrowableSpellSuccess").includes(
        "PRONE_AFTER_THROW",
      ),
    );
    assert.ok(
      grants("Throw_Telekinesis", "ThrowableSpellProperties").includes(
        "TELEKINESIS_TECHNICAL",
      ),
    );
  }
  },
);
