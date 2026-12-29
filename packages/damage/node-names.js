export const nodeNames = {
  attack: "一等伤害段",
  full: "二等伤害段",
  restricted: "三等伤害段",
  terminal: "四等伤害段",
  passive: "触发伤害段",
  attackBonus: "限定伤害加值",
  bonus: "泛型伤害加值",
};

// Presentation only. Keep the original formula for evidence matching.
export function displayNode(node) {
  return node === "status" ? "full" : node === "received" ? "passive" : node;
}

export const viaStatus = {
  OnDamage: "OnDamage → ApplyStatus → DealDamage(n)",
  OnDamaged: "OnDamaged → ApplyStatus → DealDamage(n)",
};
export const isStatusTrigger = formula =>
  formula === viaStatus.OnDamage || formula === viaStatus.OnDamaged;
