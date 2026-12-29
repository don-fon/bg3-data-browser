import { nodeNames } from "../../../packages/damage/node-names.js";

// Pick the first two examples present in this node under the active rules.
const examples = {
  attack: ["MainHandAttack", "Target_Topple"],
  attackBonus: ["Dip", "Caustic_Band"],
  full: ["Eldritch_Blast", "Arrow_of_Lightning"],
  restricted: ["DivineSmiteReaction", "batch:MAG_LIGHTNING_THROW", "Elemental_Cleaver"],
  terminal: ["Sneak_Attack", "batch:Target_BoomingBlade_ClassSpell"],
  passive: ["Craterflesh_Gloves", "Phalar_Aluve_Shriek", "Lightning_Blast"],
  bonus: ["Titanstring_Bow", "Callous_Glow_Ring"],
};

const overviewLabels = {
  "batch:MAG_LIGHTNING_THROW": "闪电混语·投掷",
  Elemental_Cleaver: "元素战刃·投掷",
  "batch:Target_BoomingBlade_ClassSpell": "轰鸣剑·命中",
};

// Mobile uses the same edges and traces as the desktop graph. Only the
// arrangement of the seven controls is specific to the small screen.
export function createOverview(nav, cards, links, signal) {
  const controls = new Map();
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  nav.append(svg);
  for (const [id, { box, kind }] of cards) {
    const button = document.createElement("button");
    button.className = kind;
    button.dataset.pick = id;
    const title = document.createElement("span");
    title.textContent = nodeNames[id];
    button.append(title);
    button.setAttribute("aria-label", nodeNames[id]);
    for (const key of examples[id] ?? []) {
      const link = box.querySelector('a[data-key="' + key + '"]');
      if (!link) continue;
      const row = document.createElement("span");
      row.className = "example";
      const label = overviewLabels[key] ?? link.textContent;
      row.append(link.querySelector(".game-icon").cloneNode(true), label);
      button.append(row);
      if (button.childElementCount === 3) break;
    }
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "stage");
    controls.set(id, button);
    nav.append(button);
  }
  const paths = links.map(([from, to]) => {
    const path = document.createElementNS(svg.namespaceURI, "path");
    const arrow = document.createElementNS(svg.namespaceURI, "path");
    const group = document.createElementNS(svg.namespaceURI, "g");
    group.setAttribute("class", cards.get(to).kind);
    group.append(path, arrow);
    svg.append(group);
    return { from, to, group, path, arrow };
  });
  function draw() {
    if (!nav.clientWidth) return;
    for (const { from, to, path, arrow } of paths) {
      const a = controls.get(from), b = controls.get(to);
      if (a.offsetLeft === b.offsetLeft) {
        const x = a.offsetLeft + a.offsetWidth / 2;
        const y = b.offsetTop + b.offsetHeight + 3;
        path.setAttribute("d", "M" + x + " " + a.offsetTop + " V" + y);
        arrow.setAttribute("d", "M" + x + " " + y + "l-4 6m4 -6l4 6");
      } else {
        const x = a.offsetLeft + a.offsetWidth, end = b.offsetLeft - 3;
        const ports = links.filter(pair => pair[0] === from).map(pair => controls.get(pair[1])).sort((l,r) => l.offsetTop - r.offsetTop);
        const inputs = links.filter(pair => pair[1] === to && controls.get(pair[0]).offsetLeft !== b.offsetLeft);
        const y = a.offsetTop + a.offsetHeight / 2 + (ports.indexOf(b) - (ports.length - 1) / 2) * 11;
        const dest = b.offsetTop + b.offsetHeight / 2 + (inputs.findIndex(pair => pair[0] === from) - (inputs.length - 1) / 2) * 11;
        const mid = (x + end) / 2;
        path.setAttribute("d", "M" + x + " " + y + " C" + mid + " " + y + " " + mid + " " + dest + " " + end + " " + dest);
        arrow.setAttribute("d", "M" + end + " " + dest + "l-6 -4m6 4l-6 4");
      }
    }
  }
  const observer = new ResizeObserver(draw);
  observer.observe(nav);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  return (trace, pinned) => {
    for (const [id, button] of controls) {
      button.setAttribute("aria-expanded", String(id === pinned));
      button.classList.toggle("dim", !!trace && !trace.nodes.has(id));
      cards.get(id).box.classList.toggle("detail", id === pinned);
    }
    for (const { from, to, group } of paths)
      group.classList.toggle("dim", !!trace && !trace.edges.has(from + ":" + to));
  };
}
