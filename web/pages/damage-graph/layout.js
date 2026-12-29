import ELK from "elkjs/lib/elk.bundled.js";

const elk = new ELK();
const MARGIN = 36;
const EDGE_GAP = 6;
const LAYOUT_OPTIONS = {
  "elk.algorithm": "layered",
  "elk.direction": "RIGHT",
  "elk.edgeRouting": "ORTHOGONAL",
  "elk.separateConnectedComponents": "false",
  "elk.spacing.nodeNode": "36",
  "elk.spacing.componentComponent": "80",
  "elk.spacing.edgeNode": "32",
  "elk.spacing.edgeEdge": "18",
  "elk.layered.spacing.nodeNodeBetweenLayers": "140",
  "elk.layered.spacing.edgeNodeBetweenLayers": "28",
  "elk.layered.spacing.edgeEdgeBetweenLayers": "18",
  "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
  "elk.layered.crossingMinimization.forceNodeModelOrder": "true",
  "elk.layered.nodePlacement.strategy": "SIMPLE",
};

function edgePorts(cards, links) {
  const ports = new Map();
  const edgePortIds = [];
  for (const [id, { box }] of cards) {
    const width = box.offsetWidth;
    const height = box.offsetHeight;
    const incoming = links.filter(([, to]) => to === id);
    const outgoing = links.filter(([from]) => from === id);
    const list = [];
    const add = (side, pairs) => {
      pairs.forEach((pair, index) => {
        list.push({
          id: id + ":" + side + ":" + index,
          x: side === "EAST" ? width : 0,
          y: Math.round((height * (index + 1)) / (pairs.length + 1)),
          layoutOptions: { "elk.port.side": side },
        });
      });
    };
    add("WEST", incoming);
    add("EAST", outgoing);
    ports.set(id, { width, height, list });
  }
  for (const [from, to] of links) {
    const outIndex = links
      .filter(([source]) => source === from)
      .findIndex(([source, target]) => source === from && target === to);
    const inIndex = links
      .filter(([, target]) => target === to)
      .findIndex(([source, target]) => source === from && target === to);
    edgePortIds.push({
      id: from + "-" + to,
      from,
      to,
      sources: [from + ":EAST:" + outIndex],
      targets: [to + ":WEST:" + inIndex],
    });
  }
  return { ports, edgePortIds };
}

export async function layoutGraph(cards, links) {
  const { ports, edgePortIds } = edgePorts(cards, links);
  const children = [...cards.keys()].map((id) => {
    const port = ports.get(id);
    return {
      id,
      width: port.width,
      height: port.height,
      ...(port.list.length
        ? {
            ports: port.list,
            layoutOptions: { "elk.portConstraints": "FIXED_SIDE" },
          }
        : {}),
    };
  });
  const edges = edgePortIds.filter(
    ({ from, to }) => cards.has(from) && cards.has(to),
  );
  if (
    cards.has("passive") &&
    cards.has("attackBonus") &&
    !links.some(([from, to]) => from === "passive" && to === "attackBonus")
  )
    edges.push({
      id: "layout:passive-attackBonus",
      sources: ["passive"],
      targets: ["attackBonus"],
    });
  const result = await elk.layout({
    id: "root",
    layoutOptions: LAYOUT_OPTIONS,
    children,
    edges,
  });
  const positions = new Map();
  const sections = new Map();
  for (const node of result.children)
    positions.set(node.id, {
      x: node.x,
      y: node.y,
      width: node.width,
      height: node.height,
    });
  for (const edge of result.edges ?? []) sections.set(edge.id, edge.sections ?? []);

  let maxX = 0;
  let maxY = 0;
  for (const position of positions.values()) {
    position.x += MARGIN;
    position.y += MARGIN;
    maxX = Math.max(maxX, position.x + position.width);
    maxY = Math.max(maxY, position.y + position.height);
  }
  return {
    positions,
    sections,
    margin: MARGIN,
    width: maxX + MARGIN,
    height: maxY + MARGIN,
  };
}

export function drawEdges(lines, cards, links, layout) {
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
  const offset = layout.margin;
  const routePoints = (sections) => {
    const points = [];
    for (const [index, section] of sections.entries()) {
      const start = {
        x: section.startPoint.x + offset + (index === 0 ? EDGE_GAP : 0),
        y: section.startPoint.y + offset,
      };
      const end = {
        x:
          section.endPoint.x +
          offset -
          (index === sections.length - 1 ? EDGE_GAP : 0),
        y: section.endPoint.y + offset,
      };
      if (!points.length) points.push(start);
      for (const bend of section.bendPoints ?? [])
        points.push({ x: bend.x + offset, y: bend.y + offset });
      points.push(end);
    }
    return points.filter((point, index, list) => {
      const previous = list[index - 1];
      return (
        !previous ||
        Math.abs(point.x - previous.x) > 0.01 ||
        Math.abs(point.y - previous.y) > 0.01
      );
    });
  };
  const smooth = (points) => {
    if (points.length < 3)
      return (
        "M" +
        points.map((point) => point.x + " " + point.y).join(" L")
      );
    let d = "M" + points[0].x + " " + points[0].y;
    const radius = 14;
    for (let index = 1; index < points.length - 1; index++) {
      const previous = points[index - 1];
      const current = points[index];
      const next = points[index + 1];
      const v1x = previous.x - current.x;
      const v1y = previous.y - current.y;
      const v2x = next.x - current.x;
      const v2y = next.y - current.y;
      const len1 = Math.hypot(v1x, v1y);
      const len2 = Math.hypot(v2x, v2y);
      if (!len1 || !len2) continue;
      const cross = Math.abs((v1x * v2y - v1y * v2x) / (len1 * len2));
      if (cross < 0.001) {
        d += " L" + current.x + " " + current.y;
        continue;
      }
      const r = Math.min(radius, len1 / 2, len2 / 2);
      const inX = current.x + (v1x / len1) * r;
      const inY = current.y + (v1y / len1) * r;
      const outX = current.x + (v2x / len2) * r;
      const outY = current.y + (v2y / len2) * r;
      d +=
        " L" +
        inX.toFixed(2) +
        " " +
        inY.toFixed(2) +
        " Q" +
        current.x +
        " " +
        current.y +
        " " +
        outX.toFixed(2) +
        " " +
        outY.toFixed(2);
    }
    const last = points.at(-1);
    d += " L" + last.x + " " + last.y;
    return d;
  };
  const columnXs = [
    ...new Set([...layout.positions.values()].map((p) => Math.round(p.x))),
  ].sort((a, b) => a - b);
  const columnOf = (id) => {
    const position = layout.positions.get(id);
    return position ? columnXs.indexOf(Math.round(position.x)) : -1;
  };
  const skipRoute = (from, to, sections) => {
    const source = layout.positions.get(from);
    const target = layout.positions.get(to);
    const fromCol = columnOf(from);
    const toCol = columnOf(to);
    if (!source || !target || !sections.length || toCol - fromCol < 2)
      return null;
    const first = sections[0];
    const last = sections.at(-1);
    const x1 = source.x + source.width + EDGE_GAP;
    const y1 = first.startPoint.y + offset;
    const x2 = target.x - EDGE_GAP;
    const y2 = last.endPoint.y + offset;
    const middle = [...layout.positions.entries()]
      .filter(([id]) => {
        const col = columnOf(id);
        return col > fromCol && col < toCol;
      })
      .map(([, position]) => position);
    const cx = (x1 + x2) / 2;
    const clear = middle.every((box) => {
      for (let step = 1; step < 64; step++) {
        const t = step / 64;
        const rest = 1 - t;
        const x =
          rest ** 3 * x1 +
          3 * rest ** 2 * t * cx +
          3 * rest * t * t * cx +
          t ** 3 * x2;
        const y =
          rest ** 3 * y1 +
          3 * rest ** 2 * t * y1 +
          3 * rest * t * t * y2 +
          t ** 3 * y2;
        if (
          x > box.x - 16 &&
          x < box.x + box.width + 16 &&
          y > box.y - 16 &&
          y < box.y + box.height + 16
        )
          return false;
      }
      return true;
    });
    if (!clear) return null;
    return (
      "M" +
      x1 +
      " " +
      y1 +
      " C" +
      cx +
      " " +
      y1 +
      " " +
      cx +
      " " +
      y2 +
      " " +
      x2 +
      " " +
      y2
    );
  };
  for (const [from, to] of links) {
    const sections = layout.sections.get(from + "-" + to) ?? [];
    let d = skipRoute(from, to, sections);
    if (!d) {
      const points = routePoints(sections);
      if (points.length < 2) continue;
      d = smooth(points);
    }
    if (from === "full" && to !== "passive")
      svg("path", { class: "bridge", d });
    const kind = cards.get(to)?.kind ?? "source";
    const path = svg("path", {
      class: "edge",
      stroke: colors[kind],
      d,
      "marker-end": "url(#" + kind + ")",
    });
    path.dataset.from = from;
    path.dataset.to = to;
    edges.push({ from, to, path });
  }
  return edges;
}
