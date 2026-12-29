import { renderGraph } from "./graph-view.js";
import css from "./graph.css";

// Isolate graph card and SVG styles from the explorer's article and table rules.
export function mount(host, honour, signal, selection, legacyQuery) {
  const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  root.innerHTML = `<nav class="overview" aria-label="伤害联动节点"></nav><div id="stage"><div id="viewport"><div id="graph">
    <svg aria-hidden="true"></svg><div id="nodes"></div>
  </div></div></div>`;
  const style = document.createElement("style");
  style.textContent = css + `
    #stage { height: 100%; overflow: auto; font: 16px "Segoe UI", "Microsoft YaHei", sans-serif; }
  `;
  root.prepend(style);
  return renderGraph(root, honour, signal, new URLSearchParams(selection?.query ?? legacyQuery), selection);
}
