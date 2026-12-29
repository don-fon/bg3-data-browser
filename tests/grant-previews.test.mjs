import { unpackCatalog } from "../packages/entities/item-columns.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

for (const mode of ["honour", "standard"]) {
  test(mode + " direct derived targets have matching preview evidence", () => {
    global.window = { bg3Catalog: {} };
    require("../dist/bg3-assets/" + mode + "-items.js");
    require("../dist/bg3-assets/" + mode + ".js");
    const {
      items,
      summons: { pages, calls },
      previews,
      surfaces,
      refs,
    } = unpackCatalog(window.bg3Catalog[mode + "Items"]);
    const rows = window.bg3Catalog[mode];
    const status = new Set(
      rows.filter((r) => r[3] === "状态").map((r) => r[0]),
    );
    function check(id, grants, base) {
      const targets = new Set([
        ...grants,
        ...(calls[base || id]?.targets ?? []),
        ...(refs[id]?.creates ?? []),
      ]);
      const code = [...(previews[id] ?? []), ...(previews[base] ?? [])];
      for (const k of targets) {
        if (
          calls[base || id]?.shortcuts.includes(k) ||
          refs[id]?.via?.includes(k)
        )
          continue;
        assert.ok(
          code.some(([to, field, clause]) => to === k && field && clause),
          id + " → " + k,
        );
      }
    }
    for (const row of rows)
      if (!["物品", "防具", "武器"].includes(row[3]))
        check(row[0], row[7] || []);
    for (const item of items) check(item.id, item.g, item.statsId);
    for (const [id, actor] of Object.entries(pages))
      check(id, actor.grants, actor.statsId);
    for (const [id, surface] of Object.entries(surfaces)) {
      for (const [to, field, code] of previews[id] ?? [])
        if (field === "StatusData") assert.equal(code, "StatusId = " + to, id);
      const groups =
        surface.layers.find((l) => l.tree.children.length)?.tree.children ?? [];
      check(
        id,
        groups.flatMap((g) =>
          g.children
            .filter(
              (c) =>
                c.fields.Remove !== "true" && status.has(c.fields.StatusId),
            )
            .map((c) => c.fields.StatusId),
        ),
      );
    }
  });
}
