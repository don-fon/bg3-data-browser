import batchRiders from "./batch-riders.json";
import { openEntryDetails } from "./entry-details.js";
import sourceCatalog from "./source-categories.json";
import sources from "./sources.json";

const categoryGroups = sourceCatalog.groups;
const categoryByKey = sourceCatalog.categories;
const sourceNames = sourceCatalog.names ?? {};

function safeDecode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

function detailName(name) {
  return name.replace(/\s*·\s*(武器|徒手|投掷)$/u, "");
}

function searchTextFor(item) {
  const slug = sources[item.key]?.wiki?.split("/").pop() ?? "";
  const key = item.key.replace(/^batch:/, "");
  return [
    item.name,
    item.key,
    key,
    safeDecode(key),
    slug,
    slug.replace(/_/g, " "),
    item.groupLabel,
    item.formula,
    item.alias,
  ]
    .join(" ")
    .toLowerCase();
}

function makeItem(key, name, scopes, node, groupLabel, formula, alias) {
  const item = {
    key,
    name,
    alias,
    node,
    groupLabel,
    formula,
    channel: [...scopes].join(" "),
  };
  item.searchText = searchTextFor(item);
  return item;
}

function buildCatalog(honour, graph) {
  const mode = honour ? "honour" : "standard";
  const roots = [];
  const leaves = new Map();
  for (const group of categoryGroups) {
    if (group.children) {
      const root = { id: group.id, label: group.label, children: [] };
      for (const child of group.children) {
        const leaf = {
          id: child.id,
          label: child.label,
          items: [],
          parentLabel: group.label,
        };
        root.children.push(leaf);
        leaves.set(child.id, leaf);
      }
      roots.push(root);
    } else {
      const leaf = { id: group.id, label: group.label, items: [] };
      roots.push(leaf);
      leaves.set(group.id, leaf);
    }
  }
  const seen = new Set();
  const seenNames = new Map();
  const add = (key, name, scopes, node, formula) => {
    const category = categoryByKey[key] ?? "other";
    const leaf = leaves.get(category);
    if (!leaf) return;
    const mapped = sourceNames[key] ?? name;
    const displayNames = Array.isArray(mapped) ? mapped : [mapped];
    const groupLabel = leaf.parentLabel
      ? leaf.parentLabel + " " + leaf.label
      : leaf.label;
    for (const displayName of displayNames) {
      const seenKey = key + "\0" + displayName;
      if (seen.has(seenKey)) continue;
      const seenName = category + "\0" + displayName;
      const existing = seenNames.get(seenName);
      if (existing) {
        seen.add(seenKey);
        if (existing.key !== key) {
          existing.related.push(key);
          const skipped = makeItem(
            key,
            displayName,
            scopes,
            node,
            groupLabel,
            formula,
            name,
          );
          existing.searchText += " " + skipped.searchText;
        }
        continue;
      }
      seen.add(seenKey);
      const item = makeItem(
        key,
        displayName,
        scopes,
        node,
        groupLabel,
        formula,
        name,
      );
      item.related = [];
      seenNames.set(seenName, item);
      leaf.items.push(item);
    }
  };
  for (const [node, { groups }] of graph.nodes) {
    for (const [formula, entries] of groups) {
      const normalized = formula.replace(/ · 法术(攻击)?$/u, "");
      for (const [key, name, scopes] of entries) {
        add(key, name, scopes, node, normalized);
      }
    }
  }
  for (const rider of batchRiders) {
    if (rider.node !== "status") continue;
    if (!rider.modes.includes(mode)) continue;
    add(rider.key, rider.label, new Set(), null, "");
  }
  return roots.filter((group) =>
    group.children
      ? group.children.some((child) => child.items.length)
      : group.items.length,
  );
}

export function createSidebar() {
  const input = document.querySelector("#search-input");
  const status = document.querySelector("#search-status");
  const results = document.querySelector("#search-results");
  const state = {
    honour: true,
    groups: [],
    total: 0,
    query: "",
    locate: null,
    active: null,
  };
  input.addEventListener("input", () => {
    state.query = input.value;
    apply();
  });

  function render(honour, graph, locate) {
    state.honour = honour;
    state.groups = buildCatalog(honour, graph);
    state.locate = locate;
    state.active = null;
    const keys = new Set();
    for (const group of state.groups)
      for (const item of group.children ? group.children.flatMap((c) => c.items) : group.items)
        keys.add(item.key);
    state.total = keys.size;
    apply();
  }

  function summaryFor(label, count, className = "group-title") {
    const summary = document.createElement("summary");
    const title = document.createElement("span");
    title.className = className;
    title.textContent = label;
    const badge = document.createElement("span");
    badge.className = "group-count";
    badge.textContent = count;
    summary.append(title, badge);
    return summary;
  }

  function listFor(items, visibleKeys) {
    const list = document.createElement("ul");
    list.className = "source-items";
    for (const item of items) {
      visibleKeys.add(item.key);
      list.append(rowFor(item));
    }
    return list;
  }

  function apply() {
    const tokens = state.query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const searching = tokens.length > 0;
    const visibleKeys = new Set();
    const fragment = document.createDocumentFragment();
    for (const group of state.groups) {
      if (group.children) {
        const children = [];
        let total = 0;
        for (const child of group.children) {
          const items = child.items.filter((item) =>
            tokens.every((token) => item.searchText.includes(token)),
          );
          if (!items.length) continue;
          children.push({ ...child, items });
          total += items.length;
        }
        if (!children.length) continue;
        const section = document.createElement("div");
        section.className = "source-group";
        section.dataset.category = group.id;
        const details = document.createElement("details");
        details.open = searching;
        details.append(summaryFor(group.label, total));
        if (children.length === 1) {
          details.append(listFor(children[0].items, visibleKeys));
        } else {
          const subgroups = document.createElement("div");
          subgroups.className = "source-subgroups";
          for (const child of children) {
            const leaf = document.createElement("div");
            leaf.className = "source-subgroup";
            leaf.dataset.category = child.id;
            const leafDetails = document.createElement("details");
            leafDetails.open = searching;
            leafDetails.append(
              summaryFor(child.label, child.items.length, "subgroup-title"),
              listFor(child.items, visibleKeys),
            );
            leaf.append(leafDetails);
            subgroups.append(leaf);
          }
          details.append(subgroups);
        }
        section.append(details);
        fragment.append(section);
      } else {
        const items = group.items.filter((item) =>
          tokens.every((token) => item.searchText.includes(token)),
        );
        if (!items.length) continue;
        const section = document.createElement("div");
        section.className = "source-group";
        section.dataset.category = group.id;
        const details = document.createElement("details");
        details.open = searching;
        details.append(
          summaryFor(group.label, items.length),
          listFor(items, visibleKeys),
        );
        section.append(details);
        fragment.append(section);
      }
    }
    results.replaceChildren(fragment);
    if (!visibleKeys.size) {
      const empty = document.createElement("div");
      empty.className = "source-empty";
      empty.textContent = "没有匹配的伤害来源";
      results.append(empty);
    }
    paintActive();
    status.textContent = !visibleKeys.size
      ? "没有匹配的伤害来源"
      : searching
        ? "匹配 " + visibleKeys.size + " / " + state.total + " 个来源"
        : "共 " + state.total + " 个伤害来源";
  }

  function rowFor(item) {
    const row = document.createElement("li");
    row.className = "source-row";
    row.dataset.key = item.key;
    if (item.node) {
      row.dataset.node = item.node;
      row.dataset.channel = item.channel;
    }
    const main = document.createElement("button");
    main.type = "button";
    main.className = "source-main";
    main.title = "查看详情 · " + item.key.replace(/^batch:/, "");
    const name = document.createElement("span");
    name.className = "source-name";
    name.textContent = item.name;
    main.append(entryIcon(item.key,state.honour), name);
    main.onclick = () => openDetails(item);
    row.append(main);
    return row;
  }

  function openDetails(item) {
    const options = { hideCode: true };
    if (item.related?.length)
      options.related = item.related.map((key) => ({
        key,
        source: sources[key],
      }));
    if (item.node && state.locate) {
      options.locate = state.locate;
      options.target = {
        node: item.node,
        channel: item.channel,
        key: item.key,
      };
    }
    openEntryDetails(
      item.key,
      detailName(item.name),
      sources[item.key],
      state.honour,
      options,
    );
  }

  function paintActive() {
    const active = state.active;
    for (const row of results.querySelectorAll(".source-row")) {
      const on =
        !!active &&
        row.dataset.key === active.key &&
        row.dataset.node === active.node &&
        row.dataset.channel === active.channel;
      row.classList.toggle("active", on);
    }
  }

  function setActive(node, channel, key) {
    state.active = node && key ? { node, channel: channel ?? "", key } : null;
    paintActive();
  }

  return { render, setActive };
}

import { entryIcon } from "../web/pages/damage-graph/links.ts";
