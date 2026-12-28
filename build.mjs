import { build } from "esbuild";
import { readFile, writeFile, rename } from "node:fs/promises";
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
async function compile() {
  const [template, css, bugCss, growthCss, bundle] = await Promise.all([
    readFile("src/graph.html", "utf8"),
    readFile("src/graph.css", "utf8"),
    readFile("packages/damage/bugs.css", "utf8"),
    readFile("packages/damage/growth.css", "utf8"),
    build({
      entryPoints: ["src/main.js"],
      bundle: true,
      write: false,
      charset: "utf8",
      target: "es2022",
    }),
  ]);
  return template
    .replace("<!-- styles -->", () => "<style>" + css + bugCss + growthCss + "</style>")
    .replace(
      "<!-- app -->",
      () => "<script>" + bundle.outputFiles[0].text + "</script>",
    );
}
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
      /^\/(index\.html|bg3-explorer\.html|bg3-assets\/(?:data\/\d+\.js|icons\/[\w-]+\.webp|(?:app|graph|icons|standard|honour|standard-items|honour-items)\.js|app\.css))$/.test(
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
    if (url !== "/bg3-damage-riders.html") {
      response.writeHead(404).end();
      return;
    }
    try {
      const page = await compile();
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      });
      response.end(page);
    } catch (error) {
      console.error(error);
      response.writeHead(500).end("Build failed");
    }
  }).listen(5173, "127.0.0.1", () => console.log("http://127.0.0.1:5173/"));
} else {
  const output = "../bg3-damage-riders.html";
  const temporary = output + "." + process.pid + ".tmp";
  await writeFile(temporary, await compile());
  await rename(temporary, output);
}
