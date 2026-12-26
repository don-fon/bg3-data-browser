// Rebuild the compact excerpts used by both offline pages from the local PAKs.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { stats } from "./local-stats.mjs";

const story = JSON.parse(execFileSync("python", ["-B", "-X", "utf8", "-c", `
import json, runpy, sys
from pathlib import Path
sys.path.insert(0,'.stats-cache/python')
read = runpy.run_path('evidence-roll/extract-details.py')['read_package']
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
const fields = {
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
  mockery: field("Target_ViciousMockery","SpellFail"),
  toll: field("Target_TollTheDead","SpellFail"),
  flags: field("SAVED_AGAINST_HOSTILE_SPELL","StatusPropertyFlags"),
  assault: story[100], event: story[472], crime: story[3453],
};
writeFileSync("packages/damage/bug-evidence.json", JSON.stringify(fields,null,2)+"\n");
