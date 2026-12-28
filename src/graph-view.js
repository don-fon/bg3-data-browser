import { getGraph, statusRiders, visibleEntry } from "./rules.js";
import { nodeNames } from "../packages/damage/node-names.js";
import { createGraphFocus } from "../packages/damage/graph-focus.js";
import { defaultExampleKeys, withFocusedExample, exampleRows, types } from "../packages/damage/examples.js";
import { entryIcon } from "../web/pages/damage-graph/links.ts";
import { layoutGraph, drawEdges } from "./layout.js";
import { explorer } from "../web/shared/display.ts";
const modes = [true, false].map(honour => {
  const graph = getGraph(honour);
  return { graph, focus: createGraphFocus(graph, statusRiders(honour)) };
});
const defaults = defaultExampleKeys(modes[0].focus.entries, modes[1].focus.entries);
function badge(type, interactive) {
  const el = document.createElement(interactive ? "button" : "span");
  el.className = "type";
  el.dataset.type = type;
  el.textContent = types[type];
  return el;
}

export async function renderGraph(root, honour, signal, query = new URLSearchParams(), sidebar, selection) {
  const board = root.querySelector("#graph");
  const stage = root.querySelector("#stage");
  const viewport = root.querySelector("#viewport");
  const nodes = root.querySelector("#nodes");
  const lines = root.querySelector("svg");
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
  board.style.visibility = "hidden";
  nodes.replaceChildren();
  lines.replaceChildren();
  let pinned = null;
  let channel;
  let activeKey;
  let activeTargets;
  function pin(id, selected, key, targets) {
    board.querySelectorAll(".target-entry, .target-category").forEach(el =>
      el.classList.remove("target-entry", "target-category"));
    const same =
      id === pinned &&
      selected === channel &&
      (key === undefined || key === activeKey);
    pinned = same ? null : id;
    channel = pinned ? selected : undefined;
    activeKey = pinned ? key : undefined;
    activeTargets = pinned ? targets : undefined;
    for (const [cardKey, node] of cards) {
      node.box.classList.toggle("pinned", activeTargets?.some(t => t.node === cardKey) ?? cardKey === pinned);
      for (const toggle of node.box.querySelectorAll(
        ".node-name, .toggle, .markers button",
      ))
        toggle.setAttribute(
          "aria-pressed",
          String(activeTargets
            ? activeTargets.some(t => t.node === cardKey && t.channel === toggle.dataset.channel)
            : cardKey === pinned && toggle.dataset.channel === channel),
        );
    }
    highlight(pinned, channel);
    sidebar?.setActive(pinned, channel, activeKey);
  }
  board.addEventListener("click", (event) => {
    if (!event.target.closest("article,nav")) pin(null);
  }, { signal });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") pin(null);
  }, { signal });
  const cards = new Map();
  const { graph, focus } = modes[honour ? 0 : 1];
  const focusKey = query.get("key");
  const sameMode = (query.get("mode") !== "standard") === honour;
  const targets = selection ? selection.hits.map(hit => ({
    ...focus.resolve(hit.key, hit.destination, hit.target), hit,
  })).filter(t => t.node) : [focus.resolve(focusKey, query.get("destination"),
    sameMode ? Object.fromEntries(query) : undefined)].filter(Boolean);
  // Automatic clauses without a curated graph key live only in this view.
  const temporary = new Map();
  let examplesToShow = defaults;
  for (const t of targets) {
    const key = t.hit?.key ?? focusKey;
    if (t.hit && !t.item && key.startsWith("node:")) {
      t.item = [key, t.hit.name, new Set((t.channel || "").split(" ").filter(Boolean))];
      temporary.set(t.item, t.hit);
    }
    examplesToShow = withFocusedExample(examplesToShow, t.item?.[0] ?? key);
  }
  const byItem = new Map(targets.map(t => [t.item, t]));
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
      const itemsInGroup = focus.entries.get(id).get(formula);
      const all = [...itemsInGroup, ...targets.filter(t =>
        temporary.has(t.item) && t.node === id && t.formula === formula).map(t => t.item)];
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
          const target = byItem.get(matching.find(item => byItem.has(item)));
          const chosen = variants?.find(v => v.items.includes(target?.item)) ?? entry;
          const { key } = chosen;
          const transient = temporary.get(target?.item);
          const data = transient ? { id: transient.id, visibleIds: [] } : visibleEntry(key, honour);
          const link = document.createElement("a");
          const selected = !!target;
          const dest = selected && data.visibleIds.includes(target.source) ? target.source
            : selected && variants ? data.id : data.exampleId ?? data.id;
          link.href = explorer(honour ? "honour" : "standard", dest);
          link.dataset.key = key;
          link.dataset.scope = types[type];
          link.dataset.contexts = [...entry.contexts].join(" ");
          link.title = variants ? name : dest;
          const icon = entryIcon(key, honour, dest);
          if (transient && transient.icon.backgroundImage) {
            icon.classList.remove("missing");
            Object.assign(icon.style, transient.icon);
          }
          link.append(icon, name);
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
  if (signal.aborted) return;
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
      if (resizeRunning || signal.aborted) return;
      resizeRunning = true;
      const nextLayout = await layoutGraph(cards, graph.links);
      resizeRunning = false;
      if (signal.aborted) return;
      applyLayout(nextLayout);
    });
  };
  const activeResizeObserver = new ResizeObserver((entries) => {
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
  const stageObserver = new ResizeObserver(fit);
  stageObserver.observe(stage);
  signal.addEventListener("abort", () => {
    activeResizeObserver.disconnect();
    stageObserver.disconnect();
    cancelAnimationFrame(resizeFrame);
  }, { once: true });

  function highlight(id, selected) {
    const active = activeTargets ? focus.traceMany(activeTargets) : id ? focus.trace(id, selected) : null;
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
  sidebar?.render(honour, graph, (target) =>
    pin(target.node, target.channel, target.key),
  );
  board.style.visibility = "";
  function restore() {
    if (!targets.length || signal.aborted) return;
    pinned = null;
    const { node, channel } = targets[0];
    pin(node, channel, focusKey, targets);
    const links = targets.map(t => anchors.get(t.item)).filter(Boolean);
    for (const link of links) {
      link.classList.add("target-entry");
      link.closest("p")?.classList.add("target-category");
    }
    const element = links[0] ?? cards.get(node).box;
    if (!links.length) element.tabIndex = -1;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  restore();
  return restore;
}
