import { writeFile, mkdir } from "node:fs/promises";
import { entryId, isHonour } from "../stats/store.js";

// Embedded in index.html too, so a shared link needs no manifest request.
export function pageBucket(id) {
  let hash = 0;
  for (const char of id) hash = Math.imul(hash, 31) + char.codePointAt(0);
  return hash & 511;
}

export async function writePages(mode, index, chunks, home, damageDescendants) {
  const parents = new Map();
  for (const records of chunks.values()) {
    for (const [path, record] of Object.entries(records)) {
      if (!record.code || (mode === "standard" && isHonour(path))) continue;
      const parent = record.code.match(/^\s*using "([^"]+)"/m)?.[1];
      if (!parent) continue;
      const id = entryId(path);
      if (!parents.has(id)) parents.set(id, new Set());
      parents.get(id).add(parent);
    }
  }
  const surfacePages = [...index.values()].filter(x => x.surface || x.operation);
  const groups = new Map();
  for (const row of index.values()) {
    const bucket = pageBucket(row.id);
    if (!groups.has(bucket)) groups.set(bucket, []);
    groups.get(bucket).push(row);
  }
  // The landing page must stay usable even if no search index is requested.
  groups.set("home", [home]);
  const dir = "dist/bg3-assets/pages";
  await mkdir(dir, { recursive: true });
  for (const [bucket, roots] of groups) {
    const related = new Map();
    const blocks = {};
    const landing = bucket === "home";
    const dependencies = landing ? [home, ...damageDescendants(index, home)] : roots;
    for (const row of dependencies) {
      if (row.operation || row.surface) for (const page of surfacePages) related.set(page.id, page);
      const ids = new Set([...row.from, ...row.g, ...row.cites, ...row.citedBy,
        ...row.removes ?? [], ...row.users ?? [], row.forwardTemplate, row.family,
        ...row.objectStatuses ?? [], ...row.surfaceRefs?.creates ?? [],
        ...(row.surfaceRefs?.operations ?? []).map(op => op.target)]);
      const chain = new Set([row.statsId || row.id]);
      for (const id of chain) {
        ids.add(id);
        for (const parent of parents.get(id) ?? []) chain.add(parent);
      }
      blocks[row.id] = [...new Set([row.id, ...chain].map(id => index.get(id)?.b)
        .filter(b => Number.isInteger(b) && b >= 0))];
      for (const id of ids) {
        const page = index.get(id);
        if (!page) continue;
        ids.add(page.family);
        for (const member of page.members) ids.add(member);
        related.set(id, page);
      }
    }
    for (const row of roots) related.delete(row.id);
    // Neighbours supply link labels, variant choices, evidence and item effects.
    // Full damage traversal and search wait for the complete index.
    const links = Array.from(related.values(), page => {
      if (landing) return page;
      if (page.surface) return { id: page.id, n: page.n, t: page.t, icon: page.icon,
        paths: page.paths, v: page.v, family: page.family, members: page.members,
        surface: page.surface, g: page.g, search: page.search, statements: page.statements,
        objectStatuses: page.objectStatuses, surfacePath: page.surfacePath, desc: page.desc,
        code: page.code, uuid: page.uuid, surfaceActions: page.surfaceActions };
      const { id, code, n, t, paths, icon, uuid, b, v, family, members, variant,
        container, summonEquipment, operation, objectStatuses, g, surfacePath, desc,
        descGrowth, descParams, statements, search, excluded, surfaceActions } = page;
      return { id, code, n, t, paths, icon, uuid, b, v, family, members, variant,
        container, summonEquipment, operation, objectStatuses, g, surfacePath, desc,
        descGrowth, descParams, statements, search, excluded, surfaceActions };
    });
    await writeFile(dir + "/" + mode + "-" + bucket + ".js",
      "window.initialPages=" + JSON.stringify({ roots, links, blocks }) + ";");
  }
}
