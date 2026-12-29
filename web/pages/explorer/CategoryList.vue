<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from "vue";
import { bodyOrder, categoryBasis, itemOrder } from "../../../packages/entities/definition-paths.mjs";
import { matchLabels } from "./search";
import type { DirectoryRow } from "./directory";
import type { Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";
const props = defineProps<{
  directory: boolean;
  results: { row: DirectoryRow; tier: number }[];
  index: Map<string, Entry>;
  current?: Entry;
  term: string;
}>();
defineEmits<{ select: [id: string] }>();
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
type Group = {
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
const groups = computed(() => {
  const roots: Group[] = [],
    byPath = new Map<string, Group>();
  for (const { row, tier } of props.results) {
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
    while (!props.term && !group.items.length && group.children.length === 1) {
      const child = group.children[0];
      group.items = child.items;
      group.children = child.children;
    }
    group.children.sort(sort).forEach(compact);
  }
  roots.sort(sort).forEach(compact);
  return roots;
});
const expanded = ref(new Set<string>()),
  collapsed = ref(new Set<string>()),
  limits = ref<Record<string, number>>({});
const filtered = computed(() => !!props.term);
const open = (key: string) =>
  filtered.value ? !collapsed.value.has(key) : expanded.value.has(key);
function toggle(key: string) {
  const set = filtered.value ? collapsed.value : expanded.value;
  if (set.has(key)) set.delete(key);
  else set.add(key);
}
watch(
  () => props.term,
  () => {
    collapsed.value.clear();
    limits.value = {};
  },
);
const hint = ref<{ group: Group; left: number; top: number; above: boolean }>();
function hideBasis() {
  hint.value = undefined;
}
function showBasis(event: Event, group: Group) {
  if (!group.basis) return hideBasis();
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const beside = rect.right + 370 < window.innerWidth;
  const above = rect.top > window.innerHeight / 2;
  hint.value = {
    group,
    above,
    left: beside ? rect.right + 12 : 12,
    top: above
      ? beside
        ? rect.bottom
        : rect.top - 6
      : beside
        ? rect.top
        : rect.bottom + 6,
  };
}
watch([groups, () => props.directory], hideBasis);
onMounted(() => {
  window.addEventListener("scroll", hideBasis, true);
  window.addEventListener("resize", hideBasis);
});
onUnmounted(() => {
  window.removeEventListener("scroll", hideBasis, true);
  window.removeEventListener("resize", hideBasis);
});
const pageSize = 50;
const displayed = computed(() => {
  const list: { group: Group; depth: number }[] = [];
  function visit(groups: Group[], depth: number) {
    for (const group of groups) {
      list.push({ group, depth });
      if (open(group.key)) visit(group.children, depth + 1);
    }
  }
  visit(groups.value, 0);
  return list;
});
</script>
<template>
  <div
    v-for="({ group, depth }, i) of displayed"
    :key="group.key"
    class="category"
    :class="{ nested: depth }"
    :style="{ marginLeft: 'calc(' + depth + ' * var(--indent, 12px))' }"
  >
    <div v-if="!depth && groups[0].tier !== groups[groups.length - 1].tier &&
      displayed[i - 1]?.group.tier !== group.tier" class="match-heading">{{ matchLabels[group.tier] }}</div>
    <button
      class="group-heading"
      :aria-expanded="open(group.key)"
      :aria-describedby="
        hint?.group.key === group.key ? 'category-basis' : undefined
      "
      @mouseenter="showBasis($event, group)"
      @mouseleave="hideBasis"
      @focus="showBasis($event, group)"
      @blur="hideBasis"
      @keydown.esc="hideBasis"
      @click="toggle(group.key)"
    >
      <span>{{ group.label }}</span><em>{{ group.ids.size }}</em>
    </button>
    <template v-if="open(group.key)">
      <button
        v-for="x of group.items.slice(0, limits[group.key] || pageSize)"
        :key="x.id"
        :aria-pressed="x.directoryKey === current?.directoryKey"
        @click="$emit('select', x.id)"
        :title="x.code || x.id"
      >
        <EntityIcon :item="x" /><span
          ><span class="result-heading">
            <span class="result-name">{{ x.variant?.[1] || x.n }}</span>
            <b v-if="!x.v" class="unusual" :title="x.excluded ? '已核实为正常游戏不可用' : '尚未确认常规来源'">非常规</b>
            <b v-if="x.variantCount ?? index.get(x.family)?.members.length" class="variant-count">
              {{ x.variantCount ?? index.get(x.family)?.members.length }} 变体
            </b> </span
          ><small v-if="!x.users" class="row-id">{{ x.code || x.id }}</small
          ></span
        >
      </button>
      <button
        class="more"
        v-if="group.items.length > (limits[group.key] || pageSize)"
        @click="limits[group.key] = (limits[group.key] || pageSize) + pageSize"
      >
        显示更多
      </button>
    </template>
  </div>
  <Teleport to="body">
    <div
      v-if="hint"
      id="category-basis"
      role="tooltip"
      :style="{
        left: hint.left + 'px',
        top: hint.top + 'px',
        transform: hint.above ? 'translateY(-100%)' : undefined,
      }"
    >
      {{ hint.group.basis }}
    </div>
  </Teleport>
</template>
<style scoped>
.match-heading { padding: 12px 10px 6px; color: #526987; font-size: 13px; font-weight: 600; }
#category-basis {
  position: fixed;
  z-index: 10;
  pointer-events: none;
  white-space: pre-line;
  width: max-content;
  max-width: min(340px, calc(100vw - 24px));
  padding: 9px 13px;
  border-radius: 7px;
  background: #203250;
  color: #f3f7ff;
  box-shadow: 0 3px 10px #14254026;
  font:
    13px/1.65 Consolas,
    "Microsoft YaHei",
    monospace;
  overflow-wrap: anywhere;
}
.result-heading {
  display: flex;
  align-items: center;
}
.result-name {
  overflow: hidden;
  text-overflow: ellipsis;
}
.result-heading .unusual {
  flex: none;
  margin: 0 0 0 6px;
}
.variant-count {
  display: inline-block;
  min-width: 19px;
  padding: 0 5px;
  font-size: 11px;
  text-align: center;
  border-radius: 8px;
  color: #345da2;
  background: #e9f0ff;
}

.matched {
  color: #2757ae;
}
.category {
  padding: 3px 0;
  border-bottom: 1px solid #edf0f6;
}
.results button.group-heading {
  font-weight: 600;
  gap: 9px;
  min-height: 42px;
  margin: 0;
  color: #263d60;
}
.group-heading::before {
  content: "";
  width: 6px;
  height: 6px;
  border: solid #7890ac;
  border-width: 0 1.6px 1.6px 0;
  transform: rotate(-45deg);
  margin: 0 4px 0 2px;
}
.group-heading[aria-expanded="true"]::before {
  transform: translateY(-2px) rotate(45deg);
  border-color: #3864b7;
}
.group-heading[aria-expanded="true"] {
  background: #eef4ff;
  color: #254f9d;
}
.group-heading em {
  margin-left: auto;
  background: #eef2f8;
  color: #536b8c;
  border-radius: 12px;
  padding: 1px 9px;
  font-variant-numeric: tabular-nums;
}
.group-heading[aria-expanded="true"] em {
  background: #dce8fe;
  color: #30599f;
}
.nested {
  border-left: 1px solid #dae3f2;
  margin: 4px 0 4px 14px;
  padding-left: 6px;
}
.results .nested button.group-heading {
  min-height: 35px;
  padding: 6px 10px;
  color: #466183;
  font-weight: 500;
  font-size: 13px;
}
.results .nested button.group-heading[aria-expanded="true"] {
  background: #f6f8fc;
  color: #244e98;
  font-weight: 600;
}
.results .more {
  justify-content: center;
  color: #2859b8;
  font-size: 13px;
}
@media (max-width: 760px) {
  .category { --indent: 6px; }
  .results .nested button.group-heading { min-height: 42px; }
}
</style>
