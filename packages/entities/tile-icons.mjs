import sharp from "sharp";
import { writeFile } from "node:fs/promises";

// The reader uses lossless 2x2 tiles. Pack the graph's 24px examples at 2x
// density in a single sheet while each source atlas is already decoded.
export async function tileIcons(icons, graphSprites) {
  const columns = Math.ceil(Math.sqrt(graphSprites.length));
  const cell = 48, side = columns * cell;
  const graph = [];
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
    for (const [i, [source, x, y]] of graphSprites.entries()) {
      if (source !== file) continue;
      const input = await sharp(data, { raw: info })
        .extract({ left: x * scale, top: y * scale, width: 64 * scale, height: 64 * scale })
        .resize(cell, cell).raw().toBuffer();
      graph.push({ input, raw: { width: cell, height: cell, channels: 4 },
        left: i % columns * cell, top: Math.floor(i / columns) * cell });
    }
    const entries = [...tiles];
    for (let offset = 0; offset < entries.length; offset += 8) {
      await Promise.all(entries.slice(offset, offset + 8).map(([name, { left, top, width, height }]) =>
        sharp(data, { raw: info }).extract({
          left: left * scale, top: top * scale, width: width * scale, height: height * scale,
        }).webp({ lossless: true, effort: 1 })
          .toFile(output + "/icons/" + name + ".webp")));
    }
  }
  if (graph.length !== graphSprites.length) throw Error("Missing graph sprite");
  await sharp({ create: { width: side, height: side, channels: 4, background: "#0000" } })
    .composite(graph).webp({ quality: 90 }).toFile(output + "/icons/graph.webp");
  await writeFile(output + "/icons.js", "window.bg3Icons=" + JSON.stringify(sprites) + ";");
}
