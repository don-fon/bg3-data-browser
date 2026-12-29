// Rebuild the compact excerpts used by both offline pages from the local PAKs.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { stats } from "../../packages/stats/local-stats.mjs";

const story = JSON.parse(execFileSync("python", ["-B", "-X", "utf8", "-c", `
import json, runpy, sys
from pathlib import Path
sys.path.insert(0,'.stats-cache/python')
read = runpy.run_path('scripts/extract/extract-details.py')['read_package']
root = 'Mods/Shared/Story/RawFiles/Goals/'
ranges = {root+'GLO_Spells.txt': [(100,100),(472,483)],
          root+'_CRIME_CrimeTriggers.txt': [(3453,3468)]}
out = {}
for name, raw in read(Path(sys.argv[1])/'Shared.pak', ranges.__contains__):
    lines = raw.decode('utf-8-sig').splitlines()
    for start,end in ranges[name]:
        out[start] = dict(path='Shared.pak › '+name, code=chr(10).join(lines[start-1:end]))
print(json.dumps(out))
`, process.argv[2]], {encoding:"utf8"}));
if (!story[100].code.includes('"SAVED_AGAINST_HOSTILE_SPELL","Assault"') ||
    !story[472].code.includes("PROC_CRIME_TryRegisterAssaultLikeCrime") ||
    !story[3453].code.includes("PROC_CrimeRegisterAssault("))
  throw Error("Recheck crime script ranges against this game build");

function field(id, key, honour = false) {
  const entry = stats.get(id, {honour});
  const {path} = entry.origin(key);
  return {id, key, honour, path, code: entry.raw(key)};
}
const earth = "Target_Multiattack_Elemental_Earth";
const sword = "MAG_TheCrimson_Shortsword";
const asmPath = "tests/fixtures/steam/surface-propagation.asm";
const asm = readFileSync(asmPath, "utf8").split(/\r?\n/);
function excerpt(start, end) {
  const from = asm.findIndex(line => line.startsWith(start));
  const to = asm.findIndex(line => line.startsWith(end));
  if (from < 0 || to < from) throw Error("Recheck steam instruction ranges");
  return asm.slice(from, to + 1).join("\n");
}
function steamTrace(file, permanentFirst) {
  const path = "tests/fixtures/steam/" + file;
  const lines = readFileSync(path, "utf8").trim().split(/\r?\n/);
  const rows = lines.map(line => JSON.parse(line));
  const action = rows.find(r => r[1] === "adjacent-action" && r[3] === 3 && r[4][1] === 39);
  const merge = rows.find(r => r[1] === "merge-check" && r[0] < action[0] &&
    r[3][0] === action[4][0] && r[4][1] === 39 && r[3][2] * r[4][2] < 0);
  const result = rows.find(r => r[1] === "result" && r.at(-1) === action.at(-1) && r[3] === 39 && r[4] === 40);
  if (!merge || !result || (merge[4][2] < 0) !== permanentFirst) throw Error("Recheck " + path);
  return {path: "bg3_dx11.exe › 实测追踪", sourceFile: path, code: [merge, action, result].map(row => lines[rows.indexOf(row)]).join("\n")};
}
const fields = {
  steamMerge: {path: "bg3_dx11.exe › RVA 0x3029C57–0x3029C73", sourceFile: asmPath, code: excerpt("03029c57 ", "03029c73 ")},
  steamFlags: {path: "bg3_dx11.exe › RVA 0x552C3D0、0x2CD42C4–0x2CD42D3", sourceFile: asmPath, code: [
    excerpt("; 0x552c3d0 ", "; 0x552c3d0 "), excerpt("02cd42c4 ", "02cd42d3 "),
  ].join("\n")},
  steamAction: {path: "bg3_dx11.exe › RVA 0x3028DA5–0x3028DAC", sourceFile: asmPath, code: [
    excerpt("; category 13 ", "; category 13 "), excerpt("03028da5 ", "03028dac "),
  ].join("\n")},
  steamOutside: steamTrace("waukeen-electrify.jsonl", true),
  steamInside: steamTrace("waukeen-upstairs-electrify.jsonl", false),
  steamBarrel: steamTrace("barrel-electrify.jsonl", false),
  heat3: field("Target_HeatMetal_3", "SpellProperties"),
  heat4tip: field("Target_HeatMetal_4", "TooltipDamageList"),
  heat4: field("Target_HeatMetal_4", "SpellProperties"),
  repeat4: field("Target_HeatMetal_Reapply_4", "SpellProperties"),
  repeat5tip: field("Target_HeatMetal_Reapply_5", "TooltipDamageList"),
  repeat5: field("Target_HeatMetal_Reapply_5", "SpellProperties"),
  repeat6tip: field("Target_HeatMetal_Reapply_6", "TooltipDamageList"),
  repeat6: field("Target_HeatMetal_Reapply_6", "SpellProperties"),
  club: field("TWN_RatCatcher", "WeaponFunctors"),
  rats: field("TWN_RatCatcher_Passive", "Boosts"),
  normal: field(sword,"DefaultBoosts"),
  honour: field(sword,"DefaultBoosts",true),
  tooltip: field(earth,"TooltipDamageList"),
  hits: field(earth,"SpellSuccess"),
  prone: field("PRONE_ICE","StatusGroups"),
  jugular: field("Target_JugularStrike_Panther","SpellSuccess"),
  hook: field("Target_Multiattack_HookHorror","TargetConditions"),
  mockery: field("Target_ViciousMockery","SpellFail"),
  toll: field("Target_TollTheDead","SpellFail"),
  flags: field("SAVED_AGAINST_HOSTILE_SPELL","StatusPropertyFlags"),
  assault: story[100], event: story[472], crime: story[3453],
};
writeFileSync("data/rules/bug-evidence.json", JSON.stringify(fields,null,2)+"\n");
