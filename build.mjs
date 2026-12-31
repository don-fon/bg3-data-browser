import { assetUrl, loadScript } from "./web/shared/asset-url.mjs";
import sharp from "sharp";
import { build } from "esbuild";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { createServer } from "node:http";

import { compileExplorer } from "./web/pages/explorer/build.mjs";
import { tileIcons } from "./packages/entities/tile-icons.mjs";
import { chunks, icons, itemHandles, graphSprites } from "./packages/entities/export.mjs";
import { pageBucket, writePages } from "./packages/entities/first-page.mjs";
await compileExplorer();
const [sheet, left, top] = icons.Action_AstralKnowledge;
const favicon = sharp("data/icons/" + sheet + ".webp").extract({ left, top, width: 64, height: 64 });
await Promise.all([
  favicon.clone().resize(16).png().toFile("dist/favicon-16.png"),
  favicon.clone().resize(32).png().toFile("dist/favicon.png"),
  favicon.clone().resize(180).png().toFile("dist/apple-touch-icon.png"),
]);
const html = await readFile("index.html", "utf8");
const home = {};
// Build a compact first view without pulling in code, relationships or description searches.
const directory = await build({
  entryPoints: ["web/pages/explorer/directory.ts"],
  platform: "node", format: "esm", bundle: true, write: false,
});
const { directoryRows, makeCatalog, damageDescendants } = await import("data:text/javascript;base64," +
  Buffer.from(directory.outputFiles[0].contents).toString("base64"));
for (const mode of ["honour", "standard"]) {
  const readCatalog = async suffix => {
    const script = await readFile("dist/bg3-assets/" + mode + suffix + ".js", "utf8");
    return JSON.parse(script.slice(script.indexOf("=") + 1, -1));
  };
  const records = await readCatalog("");
  const index = makeCatalog(records, await readCatalog("-items"));
  // The graph modules read the rule-specific mappings generated during export.
  const { writeSearch } = await import("./packages/entities/search-index.mjs");
  writeSearch(mode, index, records, itemHandles);
  home[mode] = index.get("UND_SwordInStone")?.users?.[0] || "UND_SwordInStone";
  await writePages(mode, index, chunks, index.get(home[mode]), damageDescendants);
  const rows = directoryRows(index);
  await writeFile("dist/bg3-assets/" + mode + "-directory.js",
    "window.directoryRows=" + JSON.stringify(rows) + ";");
}
await writeFile("dist/index.html", html
  .replace("/* assetUrl */", assetUrl.toString())
  .replace("/* loadScript */", loadScript.toString())
  .replace("{/* home entries */}", JSON.stringify(home))
  .replace("/* pageBucket */", pageBucket.toString()));
// A classic script also loads from file:// without a module server.
await build({
  entryPoints: ["web/pages/damage-graph/embedded.js"],
  outfile: "dist/bg3-assets/graph.js",
  bundle: true,
  globalName: "BG3DamageView",
  minify: true,
  loader: { ".css": "text" },
  charset: "utf8",
  target: "es2022",
});
// Discard obsolete generated sheets from earlier builds before publishing tiles.
await rm("dist/bg3-assets/icons", { recursive: true, force: true });
await mkdir("dist/bg3-assets/icons", { recursive: true });
await tileIcons(icons, graphSprites);
await writeFile("dist/bg3-assets/constellations.js",
  "window.bg3Constellations=" + JSON.stringify(JSON.parse(await readFile("data/constellations.json", "utf8"))) + ";");
if (process.argv.includes("--serve")) {
  createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    const url = pathname === "/" ? "/index.html" : pathname;
    if (
      /^\/(index\.html|favicon(?:-16)?\.png|apple-touch-icon\.png|bg3-assets\/(?:data\/\d+\.js|pages\/(?:honour|standard)-(?:\d+|home)\.js|icons\/[\w-]+\.webp|(?:app|graph|icons|standard|honour|standard-items|honour-items|standard-directory|honour-directory)\.js|app\.css))$/.test(
        url,
      )
    ) {
      try {
        const data = await readFile("dist" + url);
        response
          .writeHead(200, {
            "Content-Type": {
              js: "text/javascript",
              html: "text/html; charset=utf-8",
              css: "text/css",
              png: "image/png",
              webp: "image/webp",
            }[url.split(".").pop()],
          })
          .end(data);
      } catch {
        response.writeHead(404).end();
      }
      return;
    }
    response.writeHead(404).end();
  }).listen(5173, "127.0.0.1", () => console.log("http://127.0.0.1:5173/"));
}
