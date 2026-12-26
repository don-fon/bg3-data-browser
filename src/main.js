import { openEntryDetails } from "./entry-details.js";
import { getGraph, statusRiders, visiblePaths, visibleEntry } from "./rules.js";
import { nodeNames } from "../packages/damage/node-names.js";
import { layoutGraph, drawEdges } from "./layout.js";
import { createSidebar } from "./sidebar.js";
import sourceCatalog from "./source-categories.json";
import sources from "./sources.json";
const catalogNames = sourceCatalog.names ?? {};
const mergedGroups = [
  {
    id: "battle-master",
    label: "战斗大师",
    keys: [
      "Target_ManeuveringAttack",
      "Projectile_ManeuveringAttack",
      "Target_Riposte",
      "Target_DistractingStrike",
      "Projectile_DistractingStrike",
      "Target_FeintingAttack",
      "Target_DisarmingAttack",
      "Projectile_DisarmingAttack",
      "Target_MenacingAttack",
      "Projectile_MenacingAttack",
      "Target_TripAttack",
      "Projectile_TripAttack",
      "Target_GoadingAttack",
      "Projectile_GoadingAttack",
      "Target_PushingAttack",
      "Projectile_PushingAttack",
    ],
  },
  {
    id: "branding-smite",
    label: "印记斩",
    keys: ["Branding_Smite", "batch:Target_Smite_Branding"],
  },
  {
    id: "banishing-smite",
    label: "放逐斩",
    keys: ["BanishingSmiteRanged", "BanishingSmiteMelee"],
  },
  {
    id: "divine-strike-weapon",
    label: "神圣打击：武器",
    keys: [
      "Target_DivineStrike_Melee_War",
      "Projectile_DivineStrike_Ranged_War",
    ],
  },
  {
    id: "conjure-barrage",
    label: "召唤箭雨",
    keys: ["Zone_ConjureBarrage_Melee", "Zone_ConjureBarrage_Ranged"],
  },
  {
    id: "offhand-attack",
    label: "副手攻击",
    keys: ["Target_OffhandAttack", "Projectile_OffhandAttack"],
  },
];
const mergedGroupByKey = new Map();
for (const group of mergedGroups)
  for (const key of group.keys) mergedGroupByKey.set(key, group);
function displayNameOf(key) {
  const mapped = catalogNames[key] ?? key;
  return String(Array.isArray(mapped) ? mapped[0] : mapped).replace(
    /\s*·\s*(武器|徒手|投掷)$/u,
    "",
  );
}
function variantLabelOf(key, name) {
  const suffix =
    /[（(]([^()（）]+)[）)]\s*$/u.exec(name)?.[1] ??
    /·\s*([^·]+)$/u.exec(name)?.[1];
  if (suffix) return suffix.replace(/武器$/u, "");
  if (/Melee/u.test(key)) return "近战";
  if (/Ranged/u.test(key)) return "远程";
  if (/(?:^|:)Target_/u.test(key)) return "近战";
  if (/Projectile_/u.test(key)) return "远程";
  const paths = sources[key]?.paths ?? [];
  if (paths.some((path) => /Projectile/u.test(path))) return "远程";
  if (paths.some((path) => /Target/u.test(path))) return "近战";
  return name;
}
function mergedMembers(items) {
  const members = [];
  const byName = new Map();
  for (const [key, name] of items) {
    const base = displayNameOf(key);
    if (!byName.has(base)) {
      const member = { name: base, variants: [] };
      byName.set(base, member);
      members.push(member);
    }
    byName.get(base).variants.push({
      key,
      label: variantLabelOf(key, name),
      source: sources[key],
    });
  }
  return members;
}
function mergedEntryLink(group, items, honour) {
  const firstKey = items[0][0];
  const link = document.createElement("a");
  link.href = "#entry-details";
  link.dataset.wiki = sources[firstKey].wiki;
  link.textContent = group.label;
  link.setAttribute("aria-haspopup", "dialog");
  link.onclick = (event) => {
    event.preventDefault();
    openEntryDetails(firstKey, group.label, sources[firstKey], honour, {
      members: mergedMembers(items),
    });
  };
  return link;
}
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
const types = {
  weapon: "武器",
  unarmed: "徒手",
  throw: "投掷",
  spell: "法术",
  weaponSpell: "法术·斩击",
  any: "通用",
  weaponThrow: "武器／投掷",
};
const rollNames = { yes: "有攻击掷骰", no: "无攻击掷骰", any: "不限攻击掷骰" };
function rollIcon() {
  const icon = document.createElement("span");
  icon.className = "reticle";
  icon.setAttribute("role", "img");
  icon.setAttribute("aria-label", rollNames.yes);
  icon.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.3"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/><circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none"/></svg>';
  return icon;
}
// Source labels describe the parent action. Riders show only the restrictions they impose.
function labelFor(scopes, source, saveOnly) {
  if (scopes.size === 2 && scopes.has("throw") && scopes.has("weapon"))
    return ["weaponThrow", "yes"];
  if (source && scopes.has("weapon") && scopes.has("spellAttack"))
    return ["any", scopes.has("save") ? "any" : "yes"];
  if (source) {
    const [context] = scopes;
    if (context === "missile" || context === "save") return ["spell", "no"];
    return [context === "spellAttack" ? "spell" : context, saveOnly ? "no" : "yes"];
  }
  if (scopes.has("weapon") && scopes.has("spellAttack"))
    return ["any", scopes.has("save") ? "any" : "yes"];
  if (scopes.has("spellAttack"))
    return ["spell", scopes.has("save") ? "any" : "yes"];
  return [[...scopes][0], "any"];
}
function badge(type, roll, interactive) {
  const el = document.createElement(interactive ? "button" : "span");
  el.className = "type";
  el.dataset.type = type;
  el.dataset.roll = roll;
  if (roll === "yes") el.append(rollIcon());
  el.append(types[type]);
  el.setAttribute("aria-label", types[type] + " · " + rollNames[roll]);
  return el;
}
function entryLink(key, name, honour) {
  const link = document.createElement("a");
  const source = sources[key];
  link.href = "#entry-details";
  link.dataset.keys = JSON.stringify([key]);
  link.dataset.wiki = source.wiki;
  link.textContent = name;
  link.setAttribute("aria-haspopup", "dialog");
  link.onclick = (event) => {
    event.preventDefault();
    openEntryDetails(key, name, source, honour);
  };
  return link;
}

function renderOtherRiders(honour) {
  const panel = document.createElement("div");
  panel.id = "other-riders";
  for (const [mechanism, heading] of [["status", nodeNames.status]]) {
    const section = document.createElement("section");
    const title = document.createElement("h2");
    const row = document.createElement("p");
    const markers = document.createElement("span");
    const links = document.createElement("span");
    title.textContent = heading;
    markers.className = "markers";
    markers.append(badge("any", "any", false));
    links.className = "links";
    for (const { key, label } of statusRiders(honour)) {
      links.append(entryLink(key, label, honour));
    }
    row.append(markers, links);
    section.append(title, row);
    panel.append(section);
  }
  return panel;
}

let renderId = 0;
let activeResizeObserver = null;
import { explorer } from "../web/shared/display.ts";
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
  function pin(id, selected, key) {
    const same =
      id === pinned &&
      selected === channel &&
      (key === undefined || key === activeKey);
    pinned = same ? null : id;
    channel = pinned ? selected : undefined;
    activeKey = pinned ? key : undefined;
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
    if (!event.target.closest("article,nav,#other-riders")) pin(null);
  };
  document.onkeydown = (event) => {
    if (event.key === "Escape") pin(null);
  };
  const cards = new Map();
  const graph = getGraph(honour);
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
    let mainSection = null;
    for (const [formula, items] of groups) {
      const isSwap = id === "full" && formula === "DealDamage(SWAP)";
      const group = document.createElement(isSwap ? "div" : "section");
      if (isSwap) group.className = "subgroup";
      else mainSection = group;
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
        toggle.textContent = formula.replace(/ · 法术(攻击)?$/u, "");
        if (split) toggle.dataset.channel = group.dataset.channel;
        toggle.setAttribute("aria-pressed", "false");
        title.append(toggle);
      }
      group.append(title);
      const rows = new Map();
      const scopedRows = id === "attack" || (id === "full" && !isSwap);
      const entries = [];
      const buckets = new Map();
      for (const item of items) {
        const mergedGroup = mergedGroupByKey.get(item[0]);
        if (!mergedGroup) {
          entries.push([item]);
          continue;
        }
        if (!buckets.has(mergedGroup.id)) {
          const bucket = { group: mergedGroup, items: [] };
          buckets.set(mergedGroup.id, bucket);
          entries.push(bucket);
        }
        buckets.get(mergedGroup.id).items.push(item);
      }
      for (const entry of entries) {
        const bucket = entry.group ? entry : null;
        const entryItems = bucket ? bucket.items : entry;
        const [key, name, contexts] = entryItems[0];
        const merged = bucket && entryItems.length > 1;
        const mergedContexts = new Set(
          entryItems.flatMap(([, , scopes]) => [...scopes]),
        );
        const a = merged
          ? mergedEntryLink(bucket.group, entryItems, honour)
          : bucket
            ? entryLink(key, bucket.group.label, honour)
            : entryLink(
                key,
                name.replace(/\s*·\s*(武器|徒手|投掷)$/u, ""),
                honour,
              );
        a.dataset.keys = JSON.stringify(entryItems.map(([id])=>id));
        a.dataset.contexts = [...mergedContexts].join(" ");
        const sourceRow = kind === "source" || kind === "limit";
        const [type, roll] = isSwap
          ? ["any", "any"]
          : labelFor(mergedContexts, sourceRow,
              entryItems.every(([id]) => visibleEntry(id, honour)?.saveOnly));
        const rowKey = type + "-" + roll;
        a.dataset.scope = types[type];
        if (!rows.has(rowKey)) {
          const row = document.createElement("p");
          const markers = document.createElement("span");
          markers.className = "markers";
          const marker = badge(type, roll, scopedRows);
          if (scopedRows) {
            marker.setAttribute("aria-pressed", "false");
            marker.onclick = () => pin(id, row.dataset.channel);
            row.onmouseenter = () => {
              if (!pinned) highlight(id, row.dataset.channel);
            };
            row.onfocusin = row.onmouseenter;
          }
          markers.append(marker);
          const links = document.createElement("span");
          links.className = "links";
          row.append(markers, links);
          rows.set(rowKey, { links, row, marker, contexts: new Set() });
          group.append(row);
        }
        const slot = rows.get(rowKey);
        slot.links.append(a);
        if (scopedRows)
          for (const scope of mergedContexts) slot.contexts.add(scope);
        a.title = entryItems
          .flatMap(([entryKey]) => visiblePaths(entryKey, sources[entryKey].paths, honour))
          .filter((path) => honour || !path.includes("/Honour"))
          .join("\n");
        if (merged)
          a.title =
            "合并显示相同伤害机制的技能：\n" +
            entryItems.map(([, entryName]) => entryName).join("、") +
            "\n" +
            a.title;
        if (key === "ActiveSneak")
          a.title = "偷袭骰并入武器段，不再触发反应偷袭。\n" + a.title;
        if (key === "Sneak_Attack")
          a.title = "OnCastHit · 武器或投掷命中，排除主动偷袭。\n" + a.title;
        if (key === "ForcefulSneak")
          a.title =
            "主动偷袭由 OnDamage 触发，反应偷袭在 Interrupt 内直接追加。\n" +
            a.title;
        if (honour && (key === "Sneak_Attack" || key === "ForcefulSneak"))
          a.title = "跳过 DamageBonus 和来源侧 OnDamage。\n" + a.title;
        if (key === "Spellmight_Gloves")
          a.title = "SpellAttackCheck() → DamageBonus(1d8)\n" + a.title;
        if (key === "Lightning_Blast")
          a.title = "OnDamage · IsSpell() → DealDamage()\n" + a.title;
        if (key === "Overwhelm")
          a.title =
            "Interrupt_Overwhelm · 近战武器攻击未命中或重击未命中时消耗反应，造成 max(1,力量调整值) 钝击伤害。\n" +
            a.title;
        if (key === "Target_OpeningAttack")
          a.title =
            "Target_OpeningAttack · 近战武器动作：DealDamage(ImprovisedWeapon, Bludgeoning)（按目标类型区分非魔法/非致命）+ ExecuteWeaponFunctors(MainHand)。\n" +
            a.title;
        if (!honour && key === "Phalar_Aluve_Shriek") {
          a.title +=
            "\nbg3_dx11.exe · RVA 0x36EA65D → 0x36EB41C → 0x32BA195\n正伤害、命中且未重定向。独立触发次数未实测。";
        }
      }
      if (scopedRows)
        for (const { row, marker, contexts } of rows.values()) {
          const selected = [...contexts].join(" ");
          row.dataset.channel = selected;
          marker.dataset.channel = selected;
        }
      if (isSwap) {
        mainSection?.append(group);
      } else {
        box.append(group);
        group.onmouseenter = () => {
          if (!pinned) highlight(id, group.dataset.channel);
        };
        group.onfocusin = (event) => {
          if (!pinned && !event.target.closest("p[data-channel]"))
            highlight(id, group.dataset.channel);
        };
      }
    }
    if (id === "full" || id === "spell") {
      if (
        groups.some(([, items]) =>
          items.some(([, , scopes]) => scopes.has("spellAttack")),
        )
      )
        box.append(renderOtherRiders(honour));
    }
    nodes.append(box);
    cards.set(id, { box, kind });

    box.onmouseleave = box.onfocusout = () => highlight(pinned, channel);
    box.onclick = (event) => {
      const section = event.target.closest("section");
      if (!event.target.closest("a,.markers,#other-riders")) {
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
    const scope = selected
      ? new Set(selected.split(" "))
      : graph.nodes.get(id)?.contexts;
    const matches = (contexts) =>
      !scope || [...contexts].some((c) => scope.has(c));
    const allowed = (edge) =>
      !scope ||
      [...scope].some((c) =>
        graph.edgeScopes.get(edge.from + ":" + edge.to).has(c),
      );
    const active = new Set([id]);
    const pending = [id];
    while (pending.length) {
      const parent = pending.pop();
      for (const edge of edges) {
        if (allowed(edge) && edge.from === parent && !active.has(edge.to)) {
          active.add(edge.to);
          pending.push(edge.to);
        }
      }
    }
    const related = new Set(active);
    for (const edge of edges) {
      if (allowed(edge) && edge.to === id) related.add(edge.from);
      edge.path.classList.toggle(
        "fade",
        !allowed(edge) || (!!id && !active.has(edge.from) && edge.to !== id),
      );
    }

    for (const [key, node] of cards) {
      const dim =
        (!!id && !related.has(key)) || !matches(graph.nodes.get(key).contexts);
      node.box.classList.toggle("fade", dim);
      for (const section of node.box.querySelectorAll(":scope > section")) {
        const links = [...section.querySelectorAll("a")];
        const eligible = (a) => matches(a.dataset.contexts.split(" "));
        const any = links.some(eligible);
        section.classList.toggle(
          "fade",
          !dim && !any && !!section.dataset.channel,
        );
        section
          .querySelector("h2")
          .classList.toggle("fade", !dim && !any && !section.dataset.channel);
        for (const a of links) {
          const muted =
            !dim && !eligible(a) && (any || !section.dataset.channel);
          a.classList.toggle("fade", muted);
        }
        for (const row of section.querySelectorAll("p")) {
          row
            .querySelector(".markers")
            .classList.toggle("fade", !row.querySelector("a:not(.fade)"));
        }
      }
    }
  }
  sidebar.render(honour, graph, (target) =>
    pin(target.node, target.channel, target.key),
  );
  board.style.visibility = "";
  const focusKey=query.get('key')
  const matches = focusKey ? [...document.querySelectorAll('a[data-keys]')].filter(a=>JSON.parse(a.dataset.keys).includes(focusKey)) : [];
  const link = matches.find(a=>nodeNames[a.closest("article")?.dataset.node] === query.get("destination")) ?? matches[0];
  if (focusKey?.startsWith("node:")) {
    const id = focusKey.split(":")[1];
    const target = id === "status" ? document.querySelector("#other-riders") : cards.get(id)?.box;
    if (target) {
      if (id !== "status") pin(id);
      target.tabIndex = -1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"nearest",inline:"nearest"});
    }
  } else if(link){
    const node=link.closest('[data-node]')?.dataset.node
    if(node)pin(node,link.closest('p')?.dataset.channel??link.closest('section')?.dataset.channel,focusKey)
    link.classList.add('target-entry')
    link.scrollIntoView({block:'nearest',inline:'nearest'})
    link.addEventListener('blur',()=>link.classList.remove('target-entry'),{once:true})
    link.focus({preventScroll:true})
  }
  document.documentElement.dataset.layoutReady = "true";
}
for (const button of buttons)
  button.onclick = () => render(button.value === "honour");
window.addEventListener("resize", fit);
fit();
render(query.get("mode") !== "standard");
