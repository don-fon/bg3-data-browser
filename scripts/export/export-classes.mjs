import { readFileSync, writeFileSync } from "node:fs";
import { stats } from "../../packages/stats/local-stats.mjs";
import { referenceIndex, isItem } from "../../packages/references/index.js";
import { entryId } from "../../packages/stats/store.js";
import details from "../../data/graph/entry-details.json" with { type: "json" };
import catalog from "../../data/graph/source-categories.json" with { type: "json" };

const grants = JSON.parse(readFileSync(0, "utf8"));
const result = {};
const evidence = [
  "mode\tstatsPath\tclass\tprogressionFile\tprogressionUUID\tlistFile\tlistUUID",
];
// Follow granting edges only. A condition mentioning another ability cannot grant it.
function resolve(index, start, mode) {
  const queue = [[start]];
  const seen = new Set([start]);
  const names = new Set();
  for (const path of queue) {
    const id = path.at(-1);
    if (grants[id]) {
      for (const [owner, source] of Object.entries(grants[id])) {
        names.add(owner);
        evidence.push(
          [
            mode,
            path.join(" <- "),
            owner,
            ...source,
            ...(source.length === 2 ? ["", ""] : []),
          ].join("\t"),
        );
      }
      continue;
    }
    // Only follow explicit spell roots and numbered ranks of the same ability.
    // A generic "using" parent may be shared by unrelated classes.
    const entry = index.get(id);
    const base = id.replace(/_\d+$/, "");
    const root =
      entry.RootSpellID ||
      (base !== id &&
        entry.inheritanceChain().some((p) => entryId(p) === base) &&
        base);
    if (root && !seen.has(root) && index.get(root)) {
      seen.add(root);
      queue.push([...path, root]);
    }
    for (const edge of index.incoming.get(id) ?? []) {
      if (
        edge.kind !== "grant" ||
        seen.has(edge.from) ||
        isItem(index.get(edge.from))
      )
        continue;
      seen.add(edge.from);
      queue.push([...path, edge.from]);
    }
  }
  // A subclass selecting a second fighting style doesn't exclude other fighters.
  return [...names].filter(
    (name) => !name.includes("（") || !names.has(name.split("（")[0]),
  );
}
for (const mode of ["standard", "honour"]) {
  const index = referenceIndex(stats, mode === "honour");
  const ids = new Set();
  for (const [key, group] of Object.entries(catalog.categories)) {
    if (group !== "class") continue;
    for (const row of details.traces[mode][key] ?? [])
      ids.add(entryId(row.path));
  }
  result[mode] = {};
  for (const id of ids) {
    const names = resolve(index, id, mode);
    if (names.length) result[mode][id] = names;
  }
}
writeFileSync("data/graph/class-origins.json", JSON.stringify(result, null, 2) + "\n");
writeFileSync("docs/audits/class-origins.tsv", evidence.join("\n") + "\n");
