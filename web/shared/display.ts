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
export type Growth = { expression: string; levels: Record<string, string> };
export type GraphTarget = { growth?: Growth[]; source: string; ref: string; node: string; formula: string; channel: string };
export const graphId = "damage-graph";
export function graph(mode: string, from: string, key: string, destination: string, target: GraphTarget) {
  const { source, ref, node, formula, channel } = target;
  return "#" + new URLSearchParams({ mode, id: graphId, from, destination, source, ref, node, formula, channel, key });
}

export function graphGroup(mode: string, from: string, rows: { key: string; destination: string; target: GraphTarget }[]) {
  const [first, ...rest] = rows;
  const params = new URLSearchParams(graph(mode, from, first.key, first.destination, first.target).slice(1));
  for (const { key, target } of rest)
    params.append("hit", JSON.stringify([target.source, target.ref, key, target.node]));
  return "#" + params;
}
