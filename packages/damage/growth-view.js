import { growthLabel } from "./growth.js";

function growthTerm({ expression, levels }) {
  const term = document.createElement("span");
  term.className = "growth-term";
  term.tabIndex = 0;
  term.title = "";
  term.textContent = growthLabel;
  const rows = Object.entries(levels);
  term.setAttribute("aria-label", [growthLabel, expression, ...rows.map(([n, v]) => n + "级 " + v)].join("，"));
  let tip;
  function close() {
    tip?.remove();
    tip = undefined;
  }
  function show() {
    if (tip) return;
    tip = document.createElement("div");
    tip.className = "growth-tip";
    tip.popover = "manual";
    tip.setAttribute("role", "tooltip");
    const code = document.createElement("code");
    code.textContent = expression;
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    for (const label of ["等级", "值"]) {
      const th = document.createElement("th");
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    for (const [level, value] of rows) {
      const row = body.insertRow();
      row.insertCell().textContent = level;
      row.insertCell().textContent = value;
    }
    tip.append(code, table);
    term.append(tip);
    tip.showPopover();
    const rect = term.getBoundingClientRect();
    const x = rect.left + (rect.width - tip.offsetWidth) / 2;
    const above = rect.top - 8;
    const below = innerHeight - rect.bottom - 8;
    tip.style.left = Math.max(8, Math.min(x, innerWidth - tip.offsetWidth - 8)) + "px";
    tip.style.top = (below >= tip.offsetHeight || below >= above
      ? rect.bottom + 8 : Math.max(8, above - tip.offsetHeight)) + "px";
  }
  term.onmouseenter = term.onfocus = show;
  term.onmouseleave = term.onblur = close;
  term.onkeydown = e => {
    if (e.key === "Escape" && tip) {
      e.stopPropagation();
      close();
    }
  };
  return term;
}

export function renderGrowth(el, text, growth) {
  if (!growth?.length) {
    el.textContent = text;
    return;
  }
  const [first, ...parts] = text.split(growthLabel);
  el.replaceChildren(first);
  parts.forEach((part, i) => el.append(growth[i] ? growthTerm(growth[i]) : growthLabel, part));
}
