import { readFileSync, writeFileSync } from "node:fs";
import { getGraph } from "../src/rules.js";
import { nodeNames } from "../packages/damage/node-names.js";

const results = JSON.parse(readFileSync("docs/playtest-results.json", "utf8"));
const rows = [["规则","来源键","名称","分区","公式","渠道","直接目标分区","目标键","目标名称","预期","实测","证据","记录键"]];
const seen = new Set();
for (const honour of [true, false]) {
  const mode = honour ? "honour" : "standard";
  const {nodes, links, edgeScopes} = getGraph(honour);
  const start = rows.length;
  for (const [from, node] of nodes) {
    if (node.kind === "bonus") continue;
    for (const [formula, sources] of node.groups)
      for (const [key, label, channels] of sources)
        for (const channel of channels) {
          const targets = [];
          for (const [a,b] of links) {
            if (a !== from || !edgeScopes.get(a + ":" + b).has(channel)) continue;
            for (const [, entries] of nodes.get(b).groups)
              for (const [id, name, scope] of entries)
                if (scope.has(channel)) targets.push([b,id,name]);
          }
          if (!targets.length) targets.push(["","",""]);
          for (const [to,id,name] of targets) {
            const code = [mode,key,from,formula,channel,to,id].join("|");
            if (seen.has(code)) continue;
            seen.add(code);
            const result = results[code];
            if (result && (!result.actual || !result.evidence)) throw Error(code);
            rows.push([mode,key,label,nodeNames[from],formula,channel,nodeNames[to] ?? "",id,name,
              to ? "分区允许，需满足双方条件" : "图中无直接出边",result?.actual ?? "待测",result?.evidence ?? "",code]);
          }
        }
  }
  console.log(mode, rows.length - start);
}
for (const code in results) if (!seen.has(code)) throw Error("历史记录需复核 " + code);
writeFileSync(".stats-cache/playtest.tsv", "\uFEFF" + rows.map(r=>r.join("\t")).join("\n")+"\n");
