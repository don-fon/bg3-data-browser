import { build } from "esbuild";
import { readFile, copyFile } from "node:fs/promises";
import { createServer } from "node:http";

import { compileExplorer } from "./web/pages/explorer/build.mjs";
import "./packages/entities/export.mjs";
await compileExplorer();
// A classic script also loads from file:// without a module server.
await build({
  entryPoints: ["src/embedded.js"],
  outfile: "../bg3-assets/graph.js",
  bundle: true,
  globalName: "BG3DamageView",
  loader: { ".css": "text" },
  charset: "utf8",
  target: "es2022",
});
await copyFile("src/graph.html", "../bg3-damage-riders.html");
if (process.argv.includes("--serve")) {
  createServer(async (request, response) => {
    const { pathname, search, searchParams } = new URL(request.url, "http://localhost");
    const home = pathname === "/" || pathname === "/index.html";
    if (home && (searchParams.has("key") || searchParams.has("destination"))) {
      response.writeHead(302, { Location: "/bg3-damage-riders.html" + search }).end();
      return;
    }
    const url = home ? "/index.html" : pathname;
    if (
      /^\/(index\.html|bg3-damage-riders\.html|bg3-explorer\.html|bg3-assets\/(?:data\/\d+\.js|icons\/[\w-]+\.webp|(?:app|graph|icons|standard|honour|standard-items|honour-items)\.js|app\.css))$/.test(
        url,
      )
    ) {
      try {
        const data = await readFile(".." + url);
        response
          .writeHead(200, {
            "Content-Type": {
              js: "text/javascript",
              html: "text/html; charset=utf-8",
              css: "text/css",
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
