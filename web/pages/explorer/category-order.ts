import type { DirectoryRow } from "./directory";
import { bodyOrder, itemOrder, categoryBasis } from "../../../packages/entities/definition-paths.mjs";

const order = new Map(
  [
    "物品",
    "武器",
    "防具",
    "动作",
    "被动",
    "反应",
    "状态",
    "地表",
    "地面",
    "云雾",
    "转化",
    "角色",
    "食物",
    "饮品",
    ...itemOrder,
    "近战",
    "远程",
    "原材料",
    "提取物",
    "普通读物",
    "配方",
    "头部",
    "身体",
    ...bodyOrder,
    "手套",
    "靴子",
    "披风",
    "盾牌",
    "项链",
    "戒指",
    "乐器",
    "营地服装",
    "营地鞋",
    "内衣",
    "法术",
    "非法术",
    "戏法",
    "1环",
    "2环",
    "3环",
    "4环",
    "5环",
    "6环",
    "常驻被动",
    "开关被动",
    "事件触发",
    "BOOST",
  ].map((name, i) => [name, i]),
);

export type Group = {
  pending?: { count: number; file: string };
  tier: number;
  basis: string;
  label: string;
  key: string;
  items: DirectoryRow[];
  ids: Set<string>;
  children: Group[];
};

const sort = (a: Group, b: Group) =>
  a.tier - b.tier ||
  (order.get(a.label) ?? 999) - (order.get(b.label) ?? 999) ||
  a.label.localeCompare(b.label, "zh-CN");
export function groupRows(results: { row: DirectoryRow; tier: number }[], filtered = false) {
  const roots: Group[] = [],
    byPath = new Map<string, Group>();
  for (const { row, tier } of results) {
    for (const path of row.paths) {
      let siblings = roots,
        key = String(tier);
      for (const [level, label] of path.entries()) {
        key += "/" + label;
        let g = byPath.get(key);
        if (!g) {
          g = {
            tier,
            basis: categoryBasis(path.slice(0, level + 1)),
            label,
            key,
            items: [],
            children: [],
            ids: new Set(),
          };
          byPath.set(key, g);
          siblings.push(g);
        }
        g.ids.add(row.id);
        siblings = g.children;
      }
      byPath.get(key)!.items.push(row);
    }
  }
  function compact(group: Group) {
    while (!filtered && !group.items.length && group.children.length === 1) {
      const child = group.children[0];
      group.items = child.items;
      group.children = child.children;
    }
    group.children.sort(sort).forEach(compact);
  }
  roots.sort(sort).forEach(compact);
  return roots;
}

export type CategorySummary = { key: string; label: string; count: number; children: CategorySummary[] };

export function summarize(group: Group): CategorySummary {
  return {
    key: group.key, label: group.label, count: group.ids.size,
    children: group.children.map(summarize),
  };
}
