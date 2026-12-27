export type Sprite = [string, number, number, number, number];
export function spriteStyle(sprite?: Sprite) {
  if (!sprite) return {};
  const [file, x, y, w, h] = sprite;
  return {
    backgroundImage: 'url("./bg3-assets/icons/' + file + '.webp")',
    backgroundSize: (w / 64) * 100 + "% " + (h / 64) * 100 + "%",
    backgroundPosition:
      (x / Math.max(1, w - 64)) * 100 +
      "% " +
      (y / Math.max(1, h - 64)) * 100 +
      "%",
  };
}
export function explorer(mode: string, id = "") {
  return id ? "./bg3-explorer.html#" + new URLSearchParams({ mode, id }) : "./index.html#" + new URLSearchParams({ mode });
}
export type GraphTarget = { source: string; ref: string; node: string; formula: string; channel: string };
export function graph(mode: string, key = "", destination = "", target?: GraphTarget) {
  const params = destination ? { mode, destination, ...target, key } : { mode, key };
  return "./bg3-damage-riders.html?" + new URLSearchParams(params);
}
