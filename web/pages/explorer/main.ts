import { createApp } from "vue";
import App from "./App.vue";
import "./style.css";
import "./reaction-tabs.css";
import "./shared.css";

// Keep the user's actions from the static directory while the application downloads.
const root = document.getElementById("app")!;
const shell = root.querySelector("#directory");
const input = shell?.querySelector("input");
const focused = input && document.activeElement === input;
const offset = shell?.querySelector(".results")?.scrollTop ?? 0;
const mode = root.querySelector<HTMLButtonElement>('.modes button[aria-pressed="true"]')?.value;
createApp(App).mount(root);
if (shell) {
  const click = (selector: string) => root.querySelector<HTMLElement>(selector)?.click();
  if (mode) click('.modes button[value="' + mode + '"][aria-pressed="false"]');
  const list = root.querySelector(".results");
  if (list) list.scrollTop = offset;
  const search = root.querySelector("input");
  if (input && search && (focused || input.value)) {
    search.value = input.value;
    if (focused) {
      search.focus({ preventScroll: true });
      search.setSelectionRange(input.selectionStart, input.selectionEnd);
    }
    search.dispatchEvent(new Event("input"));
  }
  if (shell.querySelector('.search-mode button:last-child[aria-pressed="true"]'))
    click(".search-mode button:last-child");
  if (shell.querySelector(".graph-link[aria-current]")) click(".graph-link");
}
