import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { stats } from "../../packages/stats/local-stats.mjs";
import { functorFields } from "../../packages/references/index.js";

const require = createRequire(import.meta.url);
global.window = { bg3Catalog: {} };
global.document = { createElement: () => ({}), head: { append(s) {
  require("../../dist/" + s.src);
  s.onload();
} } };
const bundle = buildSync({stdin: {contents:
  "export * from './web/pages/explorer/catalog.ts';export * from './web/pages/explorer/source-pages.ts'",
  resolveDir:process.cwd()},platform:"node",bundle:true,write:false,format:"cjs"});
const api = {};
new Function("module",bundle.outputFiles[0].text)(api);
const {catalog,sourcePages} = api.exports;

for (const mode of ["honour","standard"]) {
  const index = await catalog(mode);
  const get = id => stats.get(id,{honour:mode==="honour"});
  const hidden = new Set([...index.values()].filter(x=>!x.v && x.t==="状态").map(x=>x.id));
  const links = new Map();
  const groups = [];
  for (const row of index.values()) {
    if (!row.v || row.users) continue;
    if (!row.container) for (const id of row.from) {
      const p = index.get(id);
      if (p?.container && p.family===row.family && p.g.includes(row.id))
        groups.push([row.id,id,sourcePages(index,row).some(x=>x.page===p)]);
    }
    function add(id, kind, field) {
      if (!hidden.has(id)) return;
      if (!links.has(id)) links.set(id,new Map());
      links.get(id).set([row.id,field,kind].join("\t"),kind);
    }
    for (const id of row.objectStatuses ?? []) add(id,"授予","StatusList");
    for (const id of row.g) add(id,"授予","目录直接派生");
    const e = get(row.statsId ?? row.id);
    if (!e) continue;
    for (const field of e.fieldNames()) {
      if (!functorFields.test(field) && !/Conditions$|^(SpellRoll|StatusOnEquip|StatusInInventory|ItemWallStatus|RemoveCondition|BoostConditions|RequirementConditions)$/.test(field)) continue;
      for (const [i,part] of e.raw(field).split(";").entries()) {
        if (part.includes("AI_ONLY:")) continue;
        for (const m of part.matchAll(/[\w-]+/g)) {
          if (!hidden.has(m[0])) continue;
          const before = part.slice(0,m.index);
          const call = [...before.matchAll(/(\w+)\s*\(/g)].at(-1)?.[1] ?? "";
          // Tags and statuses may have identical IDs.
          if (["Tag","Tagged","Untag"].includes(call)) continue;
          const kind = /^(RemoveStatus|RemoveStatusByGroup)$/.test(call) ? "移除" :
            /^(ApplyStatus|ApplyEquipmentStatus|DownedStatus)$/.test(call) || /^(StatusOnEquip|StatusInInventory|ItemWallStatus)$/.test(field) ? "授予" :
            /^(Has.*Status.*|Status.*|IsStatus.*|IsImmuneToStatus|HasHigherPriorityExtraAttackQueued)$/.test(call) ? "检查" : "其他";
          add(m[0],kind,field+"#"+i);
        }
      }
    }
  }
  const counts = {};
  const rows = [["状态","主分类","标记","来源","字段","行为"]];
  for (const [id,refs] of [...links].sort(([a],[b])=>a.localeCompare(b))) {
    const kinds = new Set(refs.values());
    const group = kinds.has("授予") ? "含授予" : kinds.size>1 ? "混合" : "仅"+[...kinds][0];
    const e = get(id);
    const flag = /DisableOverhead|DisablePortrait|DisableCombatlog/i.test(e.StatusPropertyFlags??"") ? "有隐藏标记" : "";
    const reason = index.get(id).n===id ? "无独立名称" : /_TECHNICAL(?:_|$)/.test(id) ? "技术命名" : flag || "有名称";
    const key = group+" "+reason;
    counts[key] = (counts[key]??0)+1;
    for (const ref of refs.keys()) rows.push([id,group,reason,...ref.split("\t")]);
  }
  writeFileSync(".stats-cache/status-audit-"+mode+".tsv",rows.map(x=>x.join("\t")).join("\n")+"\n");
  console.log(mode,links.size,counts,"容器关系",groups.length,"缺少来源",groups.filter(r=>!r[2]).length);
}
