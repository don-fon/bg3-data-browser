export function positions(honour) {
  return {
    attack: [190, honour ? 182 : 210],
    terminal: [190, 1020],
    attackBonus: [1090, honour ? 182 : 210],
    full: [190, honour ? 525 : 621],
    restricted: [190, honour ? 865 : 987],
    passive: [640, honour ? 658 : 653],
    bonus: [1090, 690],
  };
}
export function drawEdges(lines, cards, links, honour) {
  const edges = [];
  const colors = {
    bonus: "#238778",
    event: "#c27235",
    source: "#4767bf",
  };
  function svg(tag, attrs, parent = lines) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [attr, value] of Object.entries(attrs))
      el.setAttribute(attr, value);
    parent.append(el);
    return el;
  }
  const defs = svg("defs", {});
  for (const [type, fill] of Object.entries(colors)) {
    const marker = svg(
      "marker",
      {
        id: type,
        markerWidth: 12,
        markerHeight: 12,
        refX: 10,
        refY: 6,
        orient: "auto",
        markerUnits: "userSpaceOnUse",
      },
      defs,
    );
    svg("path", { d: "M0 0 L12 6 L0 12 L3 6 Z", fill }, marker);
  }
  // Relative ports on the left and right card edges. Long links pass
  // above the event nodes, each on its own horizontal lane.
  const routes = {
    "attack-attackBonus": [0, 0],
    "attack-bonus": [0.32, -0.68, 375],
    "attack-passive": [0.76, honour ? -0.56 : -0.76],
    "full-bonus": [-0.42, honour ? -0.1 : -0.4, 438],
    "full-passive": [0.44, 0],
    "restricted-passive": [0, 0.66],
    "passive-bonus": [0, 0.18],
  };
  const bend = (x, y, u, v) =>
    `C${(x + u) / 2} ${y} ${(x + u) / 2} ${v} ${u} ${v}`;
  for (const [from, to] of links) {
    const a = cards.get(from),
      b = cards.get(to);
    const [start, end, lane] = routes[from + "-" + to];
    const x = a.x + a.box.offsetWidth / 2 + 7,
      u = b.x - b.box.offsetWidth / 2 - 7;
    const y = a.y + (start * a.box.offsetHeight) / 2,
      v = b.y + (end * b.box.offsetHeight) / 2;
    const d =
      `M${x} ${y} ` +
      (lane
        ? bend(x, y, 458, lane) + " H822 " + bend(822, lane, u, v)
        : bend(x, y, u, v));
    if (
      (from === "full" && to !== "passive") ||
      (from === "spell" && to === "bonus")
    )
      svg("path", { class: "bridge", d });
    const path = svg("path", {
      class: "edge",
      stroke: colors[b.kind],
      d,
      "marker-end": "url(#" + b.kind + ")",
    });
    path.dataset.from = from;
    path.dataset.to = to;
    edges.push({ from, to, path });
  }

  return edges;
}
