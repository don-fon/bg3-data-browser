import type { ObjectDirective } from "vue";
import { renderGrowth } from "../../packages/damage/growth-view.js";
import type { Growth } from "./display";
import "../../packages/damage/growth.css";

export const vGrowth: ObjectDirective<HTMLElement, [string, Growth[] | undefined, ([number, number, string, string][] | null)?]> = {
  mounted(el, { value }) { renderGrowth(el, ...value); },
  updated(el, { value, oldValue }) {
    if (value[0] !== oldValue?.[0] || value[1] !== oldValue[1] || value[2] !== oldValue[2]) renderGrowth(el, ...value);
  },
};
