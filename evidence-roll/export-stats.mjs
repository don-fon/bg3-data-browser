import { referenceIndex } from "../src/stat-references.js";
import { discoverTexts, trace } from "./trace-stats.mjs";
import { stats, records } from "./local-stats.mjs";
import { entryId } from "../src/stats-store.js";
import { readFileSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8").replace(/^\uFEFF/, "");
const save = (path, data) =>
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
const sources = JSON.parse(read("src/sources.json"));
const scan = process.argv.includes("--scan");
const groups = [];
const unique = (values) => [...new Set(values)];
function reachableFrom(index, starts, target) {
  const seen = new Set(starts);
  const queue = [...starts];
  for (const id of queue) {
    for (const edge of index.outgoing.get(id) ?? []) {
      if (edge.kind !== "grant" && edge.kind !== "inherit") continue;
      if (edge.to === target) return true;
      if (seen.has(edge.to)) continue;
      seen.add(edge.to);
      queue.push(edge.to);
    }
  }
  return false;
}
// Drop seeded helpers that only lost their reference chain because an honour
// override cleared the linking field (for example Passives "").
function filterModeSeeds(ids, index, standardIndex) {
  let remaining = ids.slice();
  for (;;) {
    const next = remaining.filter((id) => {
      const others = remaining.filter((other) => other !== id);
      if (!others.length) return true;
      if (!reachableFrom(standardIndex, others, id)) return true;
      if (reachableFrom(index, others, id)) return true;
      return (index.incoming.get(id) ?? []).some(
        (edge) => edge.kind === "grant" && !ids.includes(edge.from),
      );
    });
    if (next.length === remaining.length) return remaining;
    remaining = next;
  }
}
const damage =
  /\b(?:DamageBonus|DamageTakenBonus|WeaponDamage|CharacterWeaponDamage|CharacterUnarmedDamage|EntityThrowDamage|DealDamage)\(/;
const expected = {
  attackBonus:
    /\b(?:WeaponDamage|CharacterWeaponDamage|CharacterUnarmedDamage|EntityThrowDamage)\(/,
  bonus: /\bDamageBonus\(/,
  restricted: /\bDealDamage\([^;]*,\s*true,\s*false\)/,
  terminal: /\bDealDamage\([^;]*true,\s*true\)/,
};
const modesAll = ["standard", "honour"];
const values = (entry) => entry.fieldNames().map((field) => entry.raw(field));
if (scan) {
  for (const key in sources) if (key.startsWith("batch:")) delete sources[key];
  for (const line of read("evidence-roll/rider-groups.txt").split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [node, scope, slug, title, list] = line
      .split("|")
      .map((part) => part.trim());
    const ids = list.split(/\s+/);
    const key = "batch:" + ids[0];
    const scopes = scope.split(/\s+/);
    let modes = modesAll.filter((mode) => scopes.includes(mode));
    if (!modes.length) modes = modesAll;
    const contexts = scopes.filter((item) => !modes.includes(item));
    const paths = unique(ids.flatMap(stats.versions));
    const pattern = expected[node] ?? /\bDealDamage\(/;
    let label = title;
    for (const mode of modes) {
      const active = ids
        .map((id) => stats.get(id, { honour: mode === "honour" }))
        .filter(Boolean);
      if (
        !active.some((entry) =>
          values(entry).some((value) => pattern.test(value)),
        )
      )
        throw Error(mode + " " + key + " lacks " + node);
      label ||= active.find((entry) => entry.DisplayName)?.DisplayName.trim();
    }
    if (!label) throw Error("Missing label " + key);
    sources[key] = { wiki: "https://bg3.wiki/wiki/" + slug, paths };
    groups.push({ key, label, modes, node, contexts });
  }
}
const primary = {},
  localization = {},
  entries = {},
  used = new Set();
const seedUse = new Map();
for (const source of Object.values(sources))
  for (const id of unique(source.paths.map(entryId)))
    seedUse.set(id, (seedUse.get(id) ?? 0) + 1);
const standardIndex = referenceIndex(stats, false);
for (const [key, source] of Object.entries(sources)) {
  const ids = unique(source.paths.map(entryId));
  const discovered = discoverTexts(standardIndex, ids, { seedUse });
  const textIds = discovered.ids.length ? discovered.ids : ids;
  primary[key] = ids.flatMap(stats.versions);
  localization[key] = textIds.flatMap(stats.versions);
  const paths = new Set();
  for (const id of unique([...ids, ...textIds])) {
    if (!stats.versions(id).length) throw Error("Missing " + id);
    for (const honour of [false, true]) {
      const entry = stats.get(id, { honour });
      if (!entry) continue;
      if (entry.missingParent)
        throw Error(id + " missing " + entry.missingParent);
      for (const path of entry.inheritanceChain())
        for (const version of stats.versions(entryId(path))) paths.add(version);
    }
  }
  entries[key] = [...paths];
  for (const path of paths) used.add(path);
}
if (scan) {
  const known = new Set(),
    batch = new Set();
  for (const [key, paths] of Object.entries(primary))
    for (const path of paths)
      (key.startsWith("batch:") ? batch : known).add(entryId(path));
  const lines = [];
  const fields = [
    "Boosts",
    "StatsFunctors",
    "OnApplyFunctors",
    "DefaultBoosts",
    "TickFunctors",
    "Properties",
    "SpellSuccess",
    "SpellProperties",
  ];
  for (const id of [...stats.ids].sort()) {
    const state = batch.has(id)
      ? "batch"
      : known.has(id)
        ? "existing"
        : "unclassified";
    const hits = new Map();
    for (const mode of modesAll) {
      const entry = stats.get(id, { honour: mode === "honour" });
      if (!entry) continue;
      if (entry.missingParent)
        throw Error(id + " missing " + entry.missingParent);
      if (
        entry.inheritanceChain()[0].includes("/Spell_") &&
        values(entry).join(";").split("DealDamage(").length < 3
      )
        continue;
      for (const field of fields) {
        const raw = entry.raw(field);
        if (!raw || !damage.test(raw)) continue;
        const { path, line } = entry.origin(field);
        const hit = [id, path, line, field, raw].join("\t");
        if (!hits.has(hit)) hits.set(hit, []);
        hits.get(hit).push(mode);
      }
    }
    for (const [hit, modes] of hits)
      lines.push([state, modes.join(","), hit].join("\t"));
  }
  writeFileSync(
    "evidence-roll/effective-riders.tsv",
    ["state\tmodes\tid\torigin\tline\tfield\tvalue", ...lines].join("\n") +
      "\n",
  );
  save("src/sources.json", sources);
  save("src/batch-riders.json", groups);
  console.log(groups.length, "placements,", lines.length, "effective hits");
}
const traces = {};
for (const mode of modesAll) {
  const index = referenceIndex(stats, mode === "honour");
  traces[mode] = {};
  for (const key of Object.keys(primary)) {
    const seedIds = unique(
      (sources[key]?.seeds?.[mode] ?? primary[key]).map(entryId),
    );
    const steps = trace(
      index,
      filterModeSeeds(seedIds, index, standardIndex),
      { seedUse },
    );
    traces[mode][key] = steps;
    for (const { path } of steps) {
      if (!records[path]) throw Error("Unknown reference " + path);
      for (const version of stats.versions(entryId(path))) used.add(version);
      for (const honour of [false, true]) {
        for (const parent of stats
          .get(entryId(path), { honour })
          ?.inheritanceChain() ?? [])
          for (const version of stats.versions(entryId(parent)))
            used.add(version);
      }
    }
  }
}
const maps = JSON.parse(read(".stats-cache/level-maps.json"));
const levelMaps = {};
for (const path of used)
  for (const [, name] of records[path].code.matchAll(
    /LevelMapValue\((\w+)\)/g,
  )) {
    if (maps[name]) levelMaps[name] = maps[name];
  }
save("src/entry-details.json", {
  levelMaps,
  traces,
  entries,
  primary,
  localization,
  records: Object.fromEntries(
    Object.entries(records).filter(([path]) => used.has(path)),
  ),
});
console.log(stats.ids.length, "IDs,", used.size, "definitions exported");
