import { build } from "vite";
import vue from "@vitejs/plugin-vue";
import { copyFile, writeFile } from "node:fs/promises";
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
  // Keep bookmarked lookup URLs working alongside the default entry point.
  await Promise.all(["index.html", "bg3-explorer.html"].map(name =>
    copyFile("index.html", "../" + name),
  ));
}
