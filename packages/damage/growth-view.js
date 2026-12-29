import { growthLabel } from "./growth.js";

function termWithTip(label, growth, param) {
  const expression = growth?.expression;
  const term = document.createElement("span");
  term.className = growth ? "growth-term" : "description-param";
  if (param) {
    term.classList.add("description-param");
    term.dataset.placeholder = param[2];
  }
  term.tabIndex = 0;
  term.title = "";
  term.textContent = label;
  const rows = Object.entries(growth?.levels ?? {});
  const heading = param ? "动态参数 " + param[2] + "  ·  " + param[3] : expression;
  term.setAttribute("aria-label", [label, heading, ...rows.map(([n, v]) => n + "级 " + v)].join("，"));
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
    code.textContent = heading;
    tip.append(code);
    if (growth) {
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
      tip.append(table);
    }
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

export function renderGrowth(el, text, growth, params) {
  if (!growth?.length && !params?.length) {
    el.textContent = text;
    return;
  }
  const fragment = document.createDocumentFragment();
  let index = 0, cursor = 0;
  function append(value, param) {
    if (!value) return;
    if (!growth?.length || !value.includes(growthLabel)) {
      fragment.append(param ? termWithTip(value, null, param) : value);
      return;
    }
    if (param && value.split(growthLabel).length === 2) {
      fragment.append(termWithTip(value, growth[index++], param));
      return;
    }
    const holder = param ? document.createElement("span") : fragment;
    if (param) {
      holder.className = "description-param";
      fragment.append(holder);
    }
    const [first, ...parts] = value.split(growthLabel);
    holder.append(first);
    for (const part of parts) {
      const term = growth[index++];
      holder.append(term ? termWithTip(growthLabel, term, param) : growthLabel, part);
    }
  }
  for (const range of params ?? []) {
    const [start,end] = range;
    append(text.slice(cursor,start));
    append(text.slice(start,end),range);
    cursor = end;
  }
  append(text.slice(cursor));
  el.replaceChildren(fragment);
}
