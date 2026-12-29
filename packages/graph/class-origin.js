import classes from "../../data/graph/class-origins.json" with { type: "json" };
import { entryId } from "../stats/store.js";

// These abilities share the sidebar group but are acquired outside class progression.
const otherOrigins = {
  "batch:LOW_Astarion_VampireAscendant": "角色能力 · 阿斯代伦（飞升吸血鬼）",
};

export function classOrigin(key, steps, honour) {
  if (otherOrigins[key]) return otherOrigins[key];
  if (/^batch:(Interrupt_)?TAD_/.test(key)) return "夺心魔能力";
  const origins = classes[honour ? "honour" : "standard"];
  // Prefer the selected damage variant. An upcast may only link to its base spell.
  for (const stage of ["damage", "link", "description", "provider"]) {
    const names = new Set();
    for (const step of steps) {
      if (step.stage !== stage) continue;
      for (const name of origins[entryId(step.path)] ?? []) names.add(name);
    }
    if (names.size) return "职业能力 · " + [...names].join("、");
  }
  return "职业来源尚未查明";
}
