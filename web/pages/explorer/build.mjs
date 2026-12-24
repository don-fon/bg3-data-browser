import { build } from "vite";
import vue from "@vitejs/plugin-vue";
import { writeFile } from "node:fs/promises";
export async function compileExplorer() {
  const result = await build({
    configFile: false,
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    logLevel: "warn",
    plugins: [vue()],
    build: {
      write: false,
      target: "es2022",
      lib: {
        entry: "web/pages/explorer/main.ts",
        name: "BG3Explorer",
        formats: ["iife"],
      },
    },
  });
  const files = (Array.isArray(result) ? result[0] : result).output;
  await writeFile(
    "../bg3-assets/app.js",
    files.find((f) => f.type === "chunk").code,
  );
  await writeFile(
    "../bg3-assets/app.css",
    files.find((f) => f.fileName.endsWith(".css")).source,
  );
  await writeFile(
    "../bg3-explorer.html",
    `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>博德之门 3 · 代码查询</title><link rel="stylesheet" href="./bg3-assets/app.css"></head>
<body><div id="app">正在加载代码索引…</div>
<script>window.bg3Catalog={};window.bg3Records={}</script>
<script src="./bg3-assets/icons.js"></script>
<script src="./bg3-assets/app.js"></script></body></html>`,
  );
}
