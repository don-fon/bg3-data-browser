export const growthLabel = "等级成长值";

export function translateGrowth(raw, maps, growth) {
  return raw.replace(/\bLevelMapValue\(\s*(\w+)\s*\)/g, (expression, key) => {
    const levels = maps[key]?.levels;
    if (!levels || !Object.keys(levels).length) return expression;
    growth.push({ expression, levels });
    return growthLabel;
  });
}
