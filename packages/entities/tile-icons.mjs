import sharp from "sharp";
import { writeFile } from "node:fs/promises";

// Keep the original sheets for the graph. The reader only needs a handful
// of 64px icons at first paint, so serve lossless 2x2 tiles there.
export async function tileIcons(icons) {
  const output = "dist/bg3-assets";
  const sprites = {};
  const sheets = new Map();
  for (const [id, [file, x, y, w, h]] of Object.entries(icons)) {
    if (x % 64 || y % 64 || x + 64 > w || y + 64 > h) throw Error("Invalid sprite " + id);
    const left = x - x % 128, top = y - y % 128;
    const width = Math.min(128, w - left), height = Math.min(128, h - top);
    const name = file + "-" + left + "-" + top;
    if (!sheets.has(file)) sheets.set(file, { w, h, tiles: new Map() });
    const sheet = sheets.get(file);
    if (w !== sheet.w || h !== sheet.h) throw Error("Inconsistent sprite dimensions " + file);
    sheet.tiles.set(name, { left, top, width, height });
    sprites[id] = [name, x - left, y - top, width, height];
  }
  for (const [file, { w, h, tiles }] of sheets) {
    const { data, info } = await sharp("data/icons/" + file + ".webp")
      .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    // CSS uses logical 64px cells. Only the crop uses the source pixel density.
    const scale = info.width / w;
    if (!Number.isInteger(scale) || scale < 1 || info.height !== h * scale)
      throw Error("Invalid sprite density " + file);
    const entries = [...tiles];
    for (let offset = 0; offset < entries.length; offset += 8) {
      await Promise.all(entries.slice(offset, offset + 8).map(([name, { left, top, width, height }]) =>
        sharp(data, { raw: info }).extract({
          left: left * scale, top: top * scale, width: width * scale, height: height * scale,
        }).webp({ lossless: true, effort: 1 })
          .toFile(output + "/icons/" + name + ".webp")));
    }
  }
  await writeFile(output + "/icons.js", "window.bg3Icons=" + JSON.stringify(sprites) + ";");
}
