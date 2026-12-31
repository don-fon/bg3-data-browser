<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from "vue";
import { bodyOrder, categoryBasis, itemOrder } from "../../../packages/entities/definition-paths.mjs";
import type { DirectoryRow } from "./directory";
import type { Entry } from "./catalog";
import CategoryTree, { type Group } from "./CategoryTree.vue";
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
function toggle(key: string, event: MouseEvent) {
  hideBasis();
  // Restore the natural position of a pinned heading before removing its rows.
  const heading = event.currentTarget as HTMLElement;
  const category = heading.closest<HTMLElement>(".category");
  const list = heading.closest<HTMLElement>(".results");
  if (open(key) && category && list) {
    const shift = heading.parentElement!.getBoundingClientRect().top - category.getBoundingClientRect().top;
    if (shift > 0) list.scrollTop -= shift;
  }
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
</script>
<template>
  <CategoryTree :groups="groups" :open="open" :depth="0" v-slot="{ group }">
    <div class="heading-slot">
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
        @click="toggle(group.key, $event)"
      >
        <span>{{ group.label }}</span><em>{{ group.ids.size }}</em>
      </button>
    </div>
    <template v-if="open(group.key)">
      <button
        v-for="x of group.items.slice(0, limits[group.key] || pageSize)"
        :key="x.id"
        :aria-pressed="x.directoryKey ? x.directoryKey === current?.directoryKey : x.id === current?.id"
        @click="$emit('select', x.id)"
        :title="x.code || x.id"
      >
        <EntityIcon :item="x" /><span
          ><span class="result-heading">
            <span class="result-name">{{ x.variant?.[1] || x.n }}</span>
            <b v-if="!x.v" class="unusual" :title="x.excluded ? '已核实为正常游戏不可用' : '尚未确认常规来源'">非常规</b>
            <b v-if="x.variantCount ?? index.get(x.family)?.members.length" class="variant-count">
              <template v-if="x.matchCount && x.variantCount && x.matchCount < x.variantCount">命中 {{ x.matchCount }}/{{ x.variantCount }}</template>
              <template v-else>{{ x.variantCount ?? index.get(x.family)?.members.length }} 变体</template>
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
  </CategoryTree>
  <Teleport to="body">
    <div
      v-if="hint"
      id="category-basis" class="code-hint"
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
#category-basis {
  white-space: pre-line;
  max-width: min(340px, calc(100vw - 24px));
  padding: 9px 13px;
  border-radius: 7px;
  font:
    var(--font-compact)/1.65 Consolas,
    "Microsoft YaHei",
    monospace;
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
  font-size: var(--font-badge);
  text-align: center;
  border-radius: 8px;
  color: #345da2;
  background: var(--selected-bg);
}

.matched {
  color: var(--text-link);
}
.heading-slot {
  position: sticky;
  top: var(--pin-top);
  z-index: calc(10 - var(--depth));
  padding-block: 2px;
  background: white;
  scroll-margin-top: var(--pin-top);
}

button[title], .more {
  scroll-margin-top: calc(var(--pin-top) + var(--row-height));
}
.results button.group-heading {
  font-weight: 600;
  gap: var(--space-md);
  height: calc(var(--row-height) - 4px);
  margin: 0;
  color: var(--text-heading);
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
  background: var(--action-bg);
  color: #254f9d;
}
.group-heading em {
  margin-left: auto;
  background: #eef2f8;
  color: var(--text-secondary);
  border-radius: 12px;
  padding: 1px 9px;
  font-variant-numeric: tabular-nums;
}
.group-heading[aria-expanded="true"] em {
  background: var(--action-hover);
  color: #30599f;
}
.group-heading span {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.results .nested button.group-heading {
  padding: 6px 10px;
  color: var(--text-label);
  font-weight: 500;
  font-size: var(--font-compact);
}
.results .nested button.group-heading[aria-expanded="true"] {
  background: #f6f8fc;
  color: var(--text-active);
  font-weight: 600;
}
.results .more {
  justify-content: center;
  color: var(--text-link);
  font-size: var(--font-compact);
}
@media (max-height: 450px) {
  .results button.group-heading, .results .nested button.group-heading { padding-block: 2px; }
}
</style>
