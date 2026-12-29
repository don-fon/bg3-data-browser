import {readFileSync,writeFileSync} from "node:fs";
import {stats} from "../../packages/stats/local-stats.mjs";
import {functorFields} from "../../packages/references/index.js";

const actors = JSON.parse(readFileSync("data/summons.json","utf8"));
const other = JSON.parse(readFileSync(".stats-cache/summon-other.json","utf8"));
function lineage(uuid) {
  const result = [];
  const seen = new Set();
  while (uuid && actors[uuid] && !seen.has(uuid)) {
    seen.add(uuid);
    result.push({uuid,...actors[uuid]});
    uuid = actors[uuid].parent;
  }
  return {chain:result, unresolved:uuid};
}

for (const mode of ["honour","standard"]) {
  const data = readFileSync("dist/bg3-assets/"+mode+".js","utf8");
  const pages = new Map(JSON.parse(data.slice(data.indexOf("=")+1,-1)).map(r=>[r[0],r]));
  const get = id => stats.get(id,{honour:mode==="honour"});
  const calls = [];
  for (const id of stats.ids) {
    const e = get(id);
    if (!e) continue;
    for (const field of e.fieldNames().filter(f=>functorFields.test(f))) {
      for (const [i,part] of e.raw(field).split(";").entries()) {
        if (part.includes("AI_ONLY:")) continue;
        for (const m of part.matchAll(/\bSummon\s*\(\s*([^,()]+?)\s*,/g)) {
          const uuid = m[1];
          const {chain,unresolved} = lineage(uuid);
          const label = chain.find(x=>x.label)?.label;
          const actor = chain.find(x=>x.stats)?.stats;
          const entry = actor && get(actor);
          const skills = (chain[0]?.actorSkills??[]).map(([skill,offset])=>({
            skill,offset,link:pages.has(skill), name:pages.get(skill)?.[1],
          }));
          const attributes = {};
          if (entry) for (const key of ["Strength","Dexterity","Constitution","Intelligence","Wisdom","Charisma","Armor","Vitality","Passives","ActionResources"])
            attributes[key] = entry.raw(key);
          calls.push({id,field,i,part,uuid,other:other[uuid],regular:!!pages.get(id)?.[5],label,actor,
            statsPath:entry?.inheritanceChain(),attributes,skills,chain,unresolved});
        }
      }
    }
  }
  writeFileSync(".stats-cache/summons-"+mode+".json",JSON.stringify(calls,null,2));
  for (const scope of [calls,calls.filter(c=>c.regular)]) {
    const ids = new Set(scope.map(x=>x.id));
    const unique = [...new Map(scope.map(x=>[x.uuid,x])).values()];
    const skills = new Set(unique.flatMap(x=>x.skills.map(y=>y.skill)));
    const multi = [...ids].filter(id=>scope.filter(x=>x.id===id).length>1);
    console.log(mode,{calls:scope.length,definitions:ids.size,moreThanOne:multi.length,example:multi[0],
      unique:unique.length,nonActor:unique.filter(x=>!x.chain.length && x.other).length,missing:unique.filter(x=>!x.chain.length && !x.other).length,
      broken:unique.filter(x=>x.chain.length && x.unresolved).length,
      labels:unique.filter(x=>x.label).length,stats:unique.filter(x=>x.statsPath).length,
      ownSkills:unique.filter(x=>x.skills.length).length,
      inheritedOnly:unique.filter(x=>!x.skills.length && x.chain.slice(1).some(y=>y.actorSkills.length)).length,
      distinctSkills:skills.size,links:[...skills].filter(x=>pages.has(x)).length});
  }
}
