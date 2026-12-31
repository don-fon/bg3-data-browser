import { getGraph, statusRiders, visibleEntry } from "../../../packages/graph/overview.js";
import { nodeNames, isStatusTrigger } from "../../../packages/damage/node-names.js";
import { createGraphFocus } from "../../../packages/damage/graph-focus.js";
import { defaultExampleKeys, withFocusedExample, exampleRows, types } from "../../../packages/damage/examples.js";
import { rowQuery } from "../../../packages/damage/row-query.js";
import { entryIcon } from "./links.ts";
import { createOverview } from "./overview.js";
import { layoutGraph, drawEdges } from "./layout.js";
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

function statusHelp(root, formula, signal) {
  const button = document.createElement("button");
  button.className = "status-help";
  button.textContent = "i";
  button.setAttribute("aria-label", "状态中转说明");

  const tip = document.createElement("div");
  tip.className = "status-tip";
  tip.id = "status-tip-" + formula.split(" ")[0];
  button.setAttribute("aria-describedby", tip.id);
  tip.popover = "auto";
  tip.setAttribute("role", "tooltip");
  tip.textContent = "施加状态后立即结算伤害，重新创建命中记录。原攻击类型和投掷判定不会继承，仍可获得满足条件的泛型伤害加值。";
  root.append(tip);
  let locked = false;
  const open = () => {
    if (!tip.matches(":popover-open")) tip.showPopover();
    const box = button.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8,
      box.left + box.width / 2 - tip.offsetWidth / 2)) + "px";
    tip.style.top = Math.max(8, box.bottom + 8 + tip.offsetHeight <= innerHeight
      ? box.bottom + 8 : box.top - tip.offsetHeight - 8) + "px";
  };
  const close = () => { if (!locked) tip.hidePopover(); };
  button.onpointerenter = e => { if (e.pointerType === "mouse") open(); };
  button.onpointerleave = button.onblur = close;
  button.onfocus = () => { if (button.matches(":focus-visible")) open(); };
  button.onclick = e => {
    e.stopPropagation();
    locked = !locked;
    if (locked) open(); else close();
  };
  tip.onbeforetoggle = e => { if (e.newState === "closed") locked = false; };
  signal.addEventListener("abort", () => tip.remove(), { once: true });
  return button;
}

export async function renderGraph(root, honour, signal, query, selection) {
  const board = root.querySelector("#graph");
  const stage = root.querySelector("#stage");
  const viewport = root.querySelector("#viewport");
  const nodes = root.querySelector("#nodes");
  const lines = root.querySelector("svg");
  let graphWidth = 1280;
  let graphHeight = 1100;
  const mobile = matchMedia("(width < 816px), (max-width: 1000px) and (max-height: 520px) and (pointer: coarse)");
  function fit() {
    if (mobile.matches || !stage.clientWidth || !stage.clientHeight) return;
    // Scroll vertically on short screens, never clip the right-hand nodes.
    const scale = Math.min(stage.clientWidth / graphWidth, Math.max(0.56, stage.clientHeight / graphHeight), 1.35);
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
            ? activeTargets.some(t => t.node === cardKey && (cardKey === "passive"
              ? t.formula === toggle.closest("section")?.dataset.formula
              : t.channel === toggle.dataset.channel))
            : cardKey === pinned && toggle.dataset.channel === channel),
        );
    }
    highlight(pinned, channel);
  }
  board.addEventListener("click", (event) => {
    if (!event.target.closest("article,nav")) pin(null);
  }, { signal });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !root.querySelector(".status-tip:popover-open")) pin(null);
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
    for (const [formula] of groups) {
      const itemsInGroup = focus.entries.get(id).get(formula);
      const all = [...itemsInGroup, ...targets.filter(t =>
        temporary.has(t.item) && t.node === id && t.formula === formula).map(t => t.item)];
      if (!all.length) continue;
      const isSwap = id === "full" && formula === "DealDamage(SWAP)";
      const group = document.createElement(isSwap ? "div" : "section");
      if (isSwap) group.className = "subgroup";
      const channels = new Set(all.flatMap(([, , scopes]) => [...scopes]));
      const split =
        kind === "source" || kind === "terminal" || id === "attackBonus" ||
        formula === "EntityThrowDamage()";
      if (split || isStatusTrigger(formula)) group.dataset.channel = [...channels].join(" ");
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
        if (isStatusTrigger(formula)) title.append(statusHelp(root, formula, signal));
      }
      group.dataset.formula = formula;
      group.append(title);
      const bindings = new Map();
      sections.push({ id, formula, group, title, split, bindings });
      const scopedRows = id === "attack" || (id === "full" && !isSwap);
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
          // A proof selects a row, never its presentation or destination.
          // Merged variants keep the same representative as the overview.
          const { key, name, items: matching, variants } = entry;
          const transient = temporary.get(matching[0]);
          const data = visibleEntry(key, honour);
          const dest = data ? data.exampleId ?? data.id : transient.id;
          const link = document.createElement("a");
          link.href = "#" + new URLSearchParams({ mode: honour ? "honour" : "standard", id: dest });
          link.dataset.entry = dest;
          link.dataset.key = key;
          link.dataset.scope = types[type];
          link.dataset.contexts = [...entry.contexts].join(" ");
          link.title = variants ? name : dest;
          const icon = entryIcon(data, transient?.icon);
          link.append(icon, name);
          links.append(link);
          shown.push({ link, items: matching });
          for (const item of matching) anchors.set(item, link);
        }
        if (members.some(item => !anchors.has(item))) {
          const tail = document.createElement("span");
          tail.className = "example-tail";
          const more = document.createElement("button");
          more.type = "button";
          more.className = "example-ellipsis";
          more.dataset.query = rowQuery(id, formula, type);
          more.title = "查询全部匹配词条";
          more.setAttribute("aria-label", more.title);
          more.textContent = "…";
          tail.append(links.lastElementChild, more);
          links.append(tail);
        }
      }
      box.append(group);
      if (!isSwap) {
        const preview = () => highlight(id, group.dataset.channel, id === "passive" ? formula : undefined);
        group.onmouseenter = () => {
          if (!pinned) preview();
        };
        group.onfocusin = (event) => {
          if (!pinned && !event.target.closest("p[data-channel]"))
            preview();
        };
      }
    }
    nodes.append(box);
    cards.set(id, { box, kind });

    box.onmouseleave = box.onfocusout = () => highlight(pinned, channel);
    box.onclick = (event) => {
      if (mobile.matches) {
        if (event.target.closest(".node-name")) pin(null);
        return;
      }
      const section = event.target.closest("section");
      if (!event.target.closest("a,.markers,.example-ellipsis")) {
        const row = event.target.closest("p[data-channel]");
        if (id === "passive" && section) {
          const formula = section.dataset.formula;
          pin(id, section.dataset.channel, formula, [{ node: id, formula, channel: section.dataset.channel }]);
        } else {
          pin(id, row?.dataset.channel ?? section?.dataset.channel);
        }
      }
    };
  }
  for (const [id, { kind, groups }] of graph.nodes)
    card(id, kind, groups);
  // Mobile shows only one card, so category filters have no visible peers.
  const filters = board.querySelectorAll(".toggle, .markers button");
  function syncFilters() {
    for (const button of filters) button.disabled = mobile.matches;
  }
  syncFilters();
  mobile.addEventListener("change", () => {
    syncFilters();
    if (mobile.matches && pinned && !activeTargets?.some(t => t.hit) && activeKey !== focusKey) pin(null);
  }, { signal });
  const nav = root.querySelector(".overview");
  const overview = createOverview(nav, cards, graph.links, signal);
  // Include the gutters outside the centered diagram, but leave the detail
  // panel and its popovers to their own handlers.
  root.host.addEventListener("click", event => {
    if (!mobile.matches) return;
    const path = event.composedPath();
    if (!path.includes(nav) && path[0] !== root.host) return;
    const id = path[0].closest("[data-pick]")?.dataset.pick;
    if (pinned) pin(null);
    else if (id) pin(id);
    stage.scrollTop = 0;
  }, { signal });
  const layout = mobile.matches ? null : await layoutGraph(cards, graph.links);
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
  if (layout && !mobile.matches) applyLayout(layout);

  const sizes = new Map();
  for (const [id, node] of cards)
    sizes.set(id, { width: node.box.offsetWidth, height: node.box.offsetHeight });
  let resizeFrame = 0;
  let resizeRunning = false;
  const relayout = () => {
    if (mobile.matches || resizeFrame) return;
    resizeFrame = requestAnimationFrame(async () => {
      resizeFrame = 0;
      if (resizeRunning || signal.aborted) return;
      resizeRunning = true;
      const nextLayout = await layoutGraph(cards, graph.links);
      resizeRunning = false;
      if (signal.aborted || mobile.matches) return;
      applyLayout(nextLayout);
    });
  };
  const activeResizeObserver = new ResizeObserver((entries) => {
    let changed = false;
    for (const entry of entries) {
      const id = entry.target.dataset.node;
      const width = entry.target.offsetWidth;
      const height = entry.target.offsetHeight;
      if (!width || !height) continue; // Hidden while the directory is open.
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
  mobile.addEventListener("change", () => {
    if (!mobile.matches) relayout();
  }, { signal });
  stageObserver.observe(stage);
  signal.addEventListener("abort", () => {
    activeResizeObserver.disconnect();
    stageObserver.disconnect();
    cancelAnimationFrame(resizeFrame);
  }, { once: true });

  function highlight(id, selected, formula) {
    const active = activeTargets ? focus.traceMany(activeTargets) : id ? focus.trace(id, selected, formula) : null;
    overview(active, pinned);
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
