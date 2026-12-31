import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { assetUrl } from "../web/shared/asset-url.mjs";

test("Pages fingerprints lazy resources and invalidates only changed files", async t => {
  const cwd = await mkdtemp(join(tmpdir(), "bg3-pages-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const dist = join(cwd, "dist");
  const out = join(cwd, ".stats-cache/pages");
  const files = ["app.css", "app.js", "icons.js", "icons/test.webp", "icons/graph.webp", "graph.js",
    "honour.js", "standard.js", "pages/standard-1.js", "query/honour-1.js", "data/1.js"];
  for (const dir of ["icons", "pages", "query", "data"])
    await mkdir(join(dist, "bg3-assets", dir), { recursive: true });
  for (const name of files)
    await writeFile(join(dist, "bg3-assets", name), name === "icons.js" ? "" : name);
  for (const name of ["favicon.png", "favicon-16.png", "apple-touch-icon.png"])
    await writeFile(join(dist, name), name);
  await writeFile(join(dist, "index.html"), await readFile("dist/index.html"));
  async function pack() {
    execFileSync(process.execPath, [resolve("scripts/package-pages.mjs")], { cwd });
    const html = await readFile(join(out, "index.html"), "utf8");
    const hashes = JSON.parse(html.match(/window\.bg3Hashes = (.*);/)[1]);
    assert.ok(hashes["icons/graph.webp"]);
    assert.ok(hashes["icons.js"]);
    runInNewContext(await readFile(join(out, assetUrl("icons.js", hashes)), "utf8"),
      { window: { bg3Hashes: hashes } });
    for (const name of files) {
      const path = assetUrl(name, hashes);
      assert.match(path, /^\.\/assets\/.+\.[a-f0-9]{20}\.\w+$/);
      await readFile(join(out, path));
    }
    for (const name of ["app.js", "app.css", "favicon.png"])
      assert.ok(html.includes(assetUrl(name, hashes)));
    return hashes;
  }
  const before = await pack();
  assert.equal(await readFile(join(out, "_headers"), "utf8"),
    "/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n");
  await writeFile(join(dist, "bg3-assets/app.css"), "updated");
  const after = await pack();
  assert.deepEqual(Object.keys(after).filter(k => after[k] !== before[k]), ["app.css"]);
  assert.equal((await readdir(join(out, "assets"))).filter(f => f.endsWith(".css")).length, 1);
});
