import { build } from "esbuild";

// Use the same exported records, inheritance resolution and page filters as the reader.
const bundle = await build({
  stdin: { resolveDir: process.cwd(), contents: `
    export { catalog, definitions } from "./web/pages/explorer/catalog.ts";
    export { directDamage, forwardedDamage, derivedDamage } from "./web/pages/explorer/page-damage.ts";
    export { pageChildren } from "./web/pages/explorer/derivation.ts";
    export { sourcePages, variantChoices } from "./web/pages/explorer/source-pages.ts";
    export { graphGroup } from "./web/shared/display.ts";
    export { graphSelection } from "./web/pages/explorer/graph-selection.ts";
  ` }, platform: "node", bundle: true, write: false, format: "esm",
});
export const reader = await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].contents).toString("base64"));
globalThis.window = { bg3Catalog: {}, bg3Records: {} };
globalThis.document = {
  createElement: () => ({}),
  head: { append: script => import(new URL("../dist/" + script.src, import.meta.url)).then(script.onload, script.onerror) },
};
