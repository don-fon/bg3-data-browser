import { getGraph, statusRiders, visibleEntry } from "./rules.js";
import { nodeNames } from "../packages/damage/node-names.js";
import { createGraphFocus } from "../packages/damage/graph-focus.js";
import { defaultExampleKeys, withFocusedExample, exampleRows, types } from "../packages/damage/examples.js";
import { entryIcon } from "../web/pages/damage-graph/links.ts";
import { layoutGraph, drawEdges } from "./layout.js";
import { createSidebar } from "./sidebar.js";
const board = document.querySelector("#graph");
const stage = document.querySelector("#stage");
const viewport = document.querySelector("#viewport");
const nodes = document.querySelector("#nodes");
const lines = document.querySelector("svg");
const buttons = document.querySelectorAll("nav button");
const sidebar = createSidebar();
let graphWidth = 1280;
let graphHeight = 1100;
function fit() {
  const scale = Math.max(
    0.56,
    Math.min(
      stage.clientWidth / graphWidth,
      stage.clientHeight / graphHeight,
      1.35,
    ),
  );
  viewport.style.width = graphWidth * scale + "px";
  viewport.style.height = graphHeight * scale + "px";
  board.style.transform = "scale(" + scale + ")";
}
function badge(type, interactive) {
  const el = document.createElement(interactive ? "button" : "span");
  el.className = "type";
  el.dataset.type = type;
  el.textContent = types[type];
  return el;
}
let renderId = 0;
let activeResizeObserver = null;
import { explorer } from "../web/shared/display.ts";
const modes = [true, false].map(honour => {
  const graph = getGraph(honour);
  return { graph, focus: createGraphFocus(graph, statusRiders(honour)) };
});
const defaults = defaultExampleKeys(modes[0].focus.entries, modes[1].focus.entries);
const query = new URLSearchParams(location.search);
async function render(honour) {
  document.querySelector('#explorer-link').href = explorer(honour?'honour':'standard');
  const currentRender = ++renderId;
  activeResizeObserver?.disconnect();
  activeResizeObserver = null;
  document.documentElement.dataset.layoutReady = "false";
  board.style.visibility = "hidden";
  nodes.replaceChildren();
  lines.replaceChildren();
  for (const button of buttons)
    button.setAttribute(
      "aria-pressed",
      String(button.value === (honour ? "honour" : "standard")),
    );
  let pinned = null;
  let channel;
  let activeKey;
  let activeFormula;
  let activeItem;
  function pin(id, selected, key, formula, item) {
    const same =
      id === pinned &&
      selected === channel &&
      (key === undefined || key === activeKey);
    pinned = same ? null : id;
    channel = pinned ? selected : undefined;
    activeKey = pinned ? key : undefined;
    activeFormula = pinned ? formula : undefined;
    activeItem = pinned ? item : undefined;
    for (const [cardKey, node] of cards) {
      node.box.classList.toggle("pinned", cardKey === pinned);
      for (const toggle of node.box.querySelectorAll(
        ".node-name, .toggle, .markers button",
      ))
        toggle.setAttribute(
          "aria-pressed",
          String(cardKey === pinned && toggle.dataset.channel === channel),
        );
    }
    highlight(pinned, channel);
    sidebar.setActive(pinned, channel, activeKey);
  }
  board.onclick = (event) => {
    if (!event.target.closest("article,nav")) pin(null);
  };
  document.onkeydown = (event) => {
    if (event.key === "Escape") pin(null);
  };
  const cards = new Map();
  const { graph, focus } = modes[honour ? 0 : 1];
  const focusKey = query.get("key");
  const sameMode = (query.get("mode") !== "standard") === honour;
  const target = focus.resolve(focusKey, query.get("destination"),
    sameMode ? Object.fromEntries(query) : undefined);
  const examplesToShow = withFocusedExample(defaults, target?.item?.[0] ?? focusKey);
  const sections = [];
  const anchors = new Map();
  function card(id, kind, groups) {
    const box = document.createElement("article");
    box.className = kind;
    box.dataset.node = id;
    const heading = document.createElement("button");
    heading.className = "node-name";
    heading.textContent = nodeNames[id];
    heading.setAttribute("aria-pressed", "false");
    heading.onmouseenter = heading.onfocus = () => {
      if (!pinned) highlight(id);
    };
    box.append(heading);
    for (const [formula, items] of groups) {
      const isSwap = id === "full" && formula === "DealDamage(SWAP)";
      const group = document.createElement(isSwap ? "div" : "section");
      if (isSwap) group.className = "subgroup";
      const channels = new Set(items.flatMap(([, , scopes]) => [...scopes]));
      const split =
        kind === "source" || kind === "terminal" || id === "attackBonus";
      if (split) group.dataset.channel = [...channels].join(" ");
      const title = document.createElement(isSwap ? "h3" : "h2");
      if (isSwap) {
        title.className = "subgroup-title";
        title.textContent = formula;
      } else {
        const toggle = document.createElement("button");
        toggle.className = "toggle";
        toggle.textContent = id === "passive" && ["OnDamage", "OnDamaged"].includes(formula)
          ? `${formula} → DealDamage(n)`
          : formula.replace(/ · 法术(攻击)?$/u, "");
        if (split) toggle.dataset.channel = group.dataset.channel;
        toggle.setAttribute("aria-pressed", "false");
        title.append(toggle);
      }
      group.dataset.formula = formula;
      group.append(title);
      const bindings = new Map();
      sections.push({ id, formula, group, title, split, bindings });
      const scopedRows = id === "attack" || (id === "full" && !isSwap);
      const all = focus.entries.get(id).get(formula);
      for (const { type, contexts, members, examples } of exampleRows(
        id, formula, all, examplesToShow,
      )) {
        const row = document.createElement("p");
        const markers = document.createElement("span");
        markers.className = "markers";
        const marker = badge(type, scopedRows);
        if (isSwap) marker.title = "实际加值取决于触发反伤的攻击或法术。";
        if (scopedRows) {
          row.dataset.channel = marker.dataset.channel = [...contexts].join(" ");
          marker.setAttribute("aria-pressed", "false");
          marker.onclick = () => pin(id, row.dataset.channel);
          row.onmouseenter = row.onfocusin = () => {
            if (!pinned) highlight(id, row.dataset.channel);
          };
        }
        markers.append(marker);
        const links = document.createElement("span");
        links.className = "links";
        row.append(markers, links);
        group.append(row);
        const shown = [];
        bindings.set(markers, { members, shown });
        for (const entry of examples) {
          const { name, items: matching, variants } = entry;
          const chosen = variants?.find(v => v.items.includes(target?.item)) ?? entry;
          const { key } = chosen;
          const data = visibleEntry(key, honour);
          const link = document.createElement("a");
          const selected = matching.includes(target?.item);
          const dest = selected && data.visibleIds.includes(target.source) ? target.source
            : selected && variants ? data.id : data.exampleId ?? data.id;
          link.href = explorer(honour ? "honour" : "standard", dest);
          link.dataset.key = key;
          link.dataset.scope = types[type];
          link.dataset.contexts = [...entry.contexts].join(" ");
          link.title = variants ? name : dest;
          link.append(entryIcon(key, honour, dest), name);
          links.append(link);
          shown.push({ link, items: matching });
          for (const item of matching) anchors.set(item, link);
        }
        if (members.some(item => !anchors.has(item))) {
          const tail = document.createElement("span");
          tail.className = "example-tail";
          const more = document.createElement("span");
          more.className = "example-ellipsis";
          more.title = "仅展示部分示例";
          more.textContent = "…";
          tail.append(links.lastElementChild, more);
          links.append(tail);
        }
      }
      box.append(group);
      if (!isSwap) {
        group.onmouseenter = () => {
          if (!pinned) highlight(id, group.dataset.channel);
        };
        group.onfocusin = (event) => {
          if (!pinned && !event.target.closest("p[data-channel]"))
            highlight(id, group.dataset.channel);
        };
      }
    }
    nodes.append(box);
    cards.set(id, { box, kind });

    box.onmouseleave = box.onfocusout = () => highlight(pinned, channel);
    box.onclick = (event) => {
      const section = event.target.closest("section");
      if (!event.target.closest("a,.markers")) {
        const row = event.target.closest("p[data-channel]");
        pin(id, row?.dataset.channel ?? section?.dataset.channel);
      }
    };
  }
  for (const [id, { kind, groups }] of graph.nodes)
    card(id, kind, groups);
  const layout = await layoutGraph(cards, graph.links);
  if (currentRender !== renderId) return;
  let edges = [];
  function applyLayout(nextLayout) {
    for (const [id, node] of cards) {
      const position = nextLayout.positions.get(id);
      if (!position) continue;
      node.box.style.left = position.x + position.width / 2 + "px";
      node.box.style.top = position.y + position.height / 2 + "px";
    }
    graphWidth = nextLayout.width;
    graphHeight = nextLayout.height;
    board.style.width = graphWidth + "px";
    board.style.height = graphHeight + "px";
    lines.setAttribute("viewBox", "0 0 " + graphWidth + " " + graphHeight);
    fit();
    lines.replaceChildren();
    edges = drawEdges(lines, cards, graph.links, nextLayout);
    if (pinned) highlight(pinned, channel);
  }
  applyLayout(layout);

  const sizes = new Map();
  for (const [id, node] of cards)
    sizes.set(id, { width: node.box.offsetWidth, height: node.box.offsetHeight });
  let resizeFrame = 0;
  let resizeRunning = false;
  const relayout = () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(async () => {
      resizeFrame = 0;
      if (resizeRunning || currentRender !== renderId) return;
      resizeRunning = true;
      const nextLayout = await layoutGraph(cards, graph.links);
      resizeRunning = false;
      if (currentRender !== renderId) return;
      applyLayout(nextLayout);
    });
  };
  activeResizeObserver = new ResizeObserver((entries) => {
    let changed = false;
    for (const entry of entries) {
      const id = entry.target.dataset.node;
      const width = entry.target.offsetWidth;
      const height = entry.target.offsetHeight;
      const previous = sizes.get(id);
      if (!previous || previous.width !== width || previous.height !== height) {
        sizes.set(id, { width, height });
        changed = true;
      }
    }
    if (changed) relayout();
  });
  for (const { box } of cards.values()) activeResizeObserver.observe(box);

  function highlight(id, selected) {
    const active = id ? focus.trace(id, selected, activeFormula, activeItem) : null;
    for (const { from, to, path } of edges)
      path.classList.toggle("fade", !!active && !active.edges.has(from + ":" + to));
    for (const [key, node] of cards)
      node.box.classList.toggle("fade", !!active && !active.nodes.has(key));
    for (const { id, formula, group, title, split, bindings } of sections) {
      const groups = active?.groups.get(id);
      const eligible = groups?.get(formula);
      (split ? group : title).classList.toggle("fade", !!groups && !eligible);
      for (const [markers, { members, shown: links }] of bindings) {
        for (const { link, items } of links) {
          const dim = !!groups && (!split || !!eligible) && !items.some(item => eligible?.has(item));
          link.classList.toggle("fade", dim);
        }
        markers.classList.toggle("fade", !!groups && (!split || !!eligible) && !members.some(item => eligible?.has(item)));
      }
    }
  }
  sidebar.render(honour, graph, (target) =>
    pin(target.node, target.channel, target.key),
  );
  board.style.visibility = "";
  if (target) {
    const { node, item, channel } = target;
    pin(node, channel, focusKey, target.formula, item);
    const link = anchors.get(item);
    const element = link ?? cards.get(node).box;
    if (link) {
      link.classList.add("target-entry");
      link.addEventListener("blur", () => link.classList.remove("target-entry"), { once: true });
    } else element.tabIndex = -1;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  document.documentElement.dataset.layoutReady = "true";
}
for (const button of buttons)
  button.onclick = () => render(button.value === "honour");
window.addEventListener("resize", fit);
fit();
render(query.get("mode") !== "standard");
