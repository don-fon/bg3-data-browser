import { renderGraph } from "./graph-view.js";
import { createSidebar } from "./sidebar.js";
import { explorer } from "../web/shared/display.ts";

const buttons = document.querySelectorAll("#rules button");
const sidebar = createSidebar();
const query = new URLSearchParams(location.search);
let current;

async function render(honour) {
  current?.abort();
  current = new AbortController();
  const { signal } = current;
  document.documentElement.dataset.layoutReady = "false";
  document.querySelector("#explorer-link").href = explorer(honour ? "honour" : "standard");
  for (const button of buttons)
    button.setAttribute(
      "aria-pressed",
      String(button.value === (honour ? "honour" : "standard")),
    );
  await renderGraph(document, honour, signal, query, sidebar);
  if (!signal.aborted) document.documentElement.dataset.layoutReady = "true";
}
for (const button of buttons)
  button.onclick = () => render(button.value === "honour");
render(query.get("mode") !== "standard");
