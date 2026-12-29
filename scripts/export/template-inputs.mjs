// Read the same effective Stats chain used by the explorer before resolving templates.
import { readFileSync } from "node:fs";
import { createStats, entryId } from "../../packages/stats/store.js";
const stats = createStats(JSON.parse(readFileSync(0, "utf8")));
const rows = [];
for (const honour of [false, true]) {
  for (const id of stats.ids) {
    const e = stats.get(id, { honour });
    if (!e?.RootTemplate) continue;
    const chain = e.inheritanceChain();
    rows.push({
      mode: honour ? "honour" : "standard",
      id, path: chain[0], uuid: e.RootTemplate,
      inherited: entryId(e.origin("RootTemplate").path) !== id,
      ancestors: chain.slice(1).map(entryId),
    });
  }
}
process.stdout.write(JSON.stringify(rows));
