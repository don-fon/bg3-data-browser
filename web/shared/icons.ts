import { shallowRef } from "vue";
import { loadScript } from "./asset-url.mjs";
import type { Sprite } from "./display";

const icons = shallowRef<Record<string, Sprite>>({});
let pending: Promise<void> | undefined;

export function loadIcons() {
  return pending ??= loadScript("icons").then(() => {
    icons.value = window.bg3Icons;
  }).catch(() => {
    // Keep the type fallback visible and let a later mount retry.
    pending = undefined;
  });
}

export function useIcons() {
  void loadIcons();
  return icons;
}
