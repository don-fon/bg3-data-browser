import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";

test("reader portraits preserve the full 2x source cell including edge tiles", async () => {
  const { icons } = JSON.parse(readFileSync("data/assets.json"));
  const script = readFileSync("dist/bg3-assets/icons.js", "utf8");
  const sprites = JSON.parse(script.slice(script.indexOf("=") + 1, -1));
  const sheet = "Summon-Portraits";
  const atlas = await sharp("data/icons/" + sheet + ".webp").ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const tiles = new Map();
  const portraits = Object.entries(icons).filter(([, [file]]) => file === sheet);
  assert.ok(portraits.length);
  for (const [id, [, x, y]] of portraits) {
    const [name, dx, dy, w, h] = sprites[id];
    if (!tiles.has(name)) {
      const tile = await sharp("dist/bg3-assets/icons/" + name + ".webp").ensureAlpha().raw()
        .toBuffer({ resolveWithObject: true });
      assert.equal(tile.info.width, w * 2, name);
      assert.equal(tile.info.height, h * 2, name);
      tiles.set(name, tile);
    }
    const tile = tiles.get(name);
    for (let line = 0; line < 128; line++) {
      const src = ((y * 2 + line) * atlas.info.width + x * 2) * 4;
      const dst = ((dy * 2 + line) * tile.info.width + dx * 2) * 4;
      assert.ok(atlas.data.subarray(src, src + 512).equals(tile.data.subarray(dst, dst + 512)), id);
    }
  }
});
