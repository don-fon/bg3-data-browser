import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, extname, relative, join } from "node:path";
import { assetUrl } from "../web/shared/asset-url.mjs";

const source = "dist/bg3-assets";
const output = ".stats-cache/pages";

async function packagePages() {
  // Keep dist intact for offline use, data audits and the development server.
  await rm(output, { recursive: true, force: true });
  const hashes = Object.create(null);
  const files = (await readdir(source, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile())
    .map(entry => relative(source, join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
    .sort();
  async function emit(name, bytes) {
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 20);
    const ext = extname(name);
    const path = output + "/assets/" + name.slice(0, -ext.length) + "." + hash + ext;
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
    return hash;
  }
  const icons = Object.create(null);
  // Load the sprite map with icons.js, outside the critical HTML path.
  for (const name of files) {
    if (name === "icons.js") continue;
    const map = name.startsWith("icons/") && name !== "icons/graph.webp" ? icons : hashes;
    map[name] = await emit(name, await readFile(source + "/" + name));
  }
  const sprites = await readFile(source + "/icons.js", "utf8");
  hashes["icons.js"] = await emit("icons.js",
    "Object.assign(window.bg3Hashes," + JSON.stringify(icons) + ");\n" + sprites);
  for (const name of ["favicon.png", "favicon-16.png", "apple-touch-icon.png"])
    hashes[name] = await emit(name, await readFile("dist/" + name));
  const html = await readFile("dist/index.html", "utf8");
  if (!html.includes("{/* asset hashes */}")) throw Error("Missing asset manifest slot");
  const page = html.replace(/(src|href)="\.\/(?:bg3-assets\/)?([^"]+)"/g, (_, attr, name) => {
    if (!hashes[name]) throw Error("Missing entry asset " + name);
    return attr + '="' + assetUrl(name, hashes) + '"';
  }).replace("{/* asset hashes */}", () => JSON.stringify(hashes).replaceAll("<", "\\u003c"));
  await writeFile(output + "/index.html", page);
  await writeFile(output + "/_headers", "/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n");
}

await packagePages();
