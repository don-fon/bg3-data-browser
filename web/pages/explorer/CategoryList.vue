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
  related?: Map<string, Set<string>>;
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
function relatedEntries(row: DirectoryRow) {
  const related = props.related;
  if (!related || !row.matchedIds) return related?.get(row.id);
  return new Set(row.matchedIds.flatMap(id => [...(related.get(id) ?? [])]));
}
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
      <template
        v-for="x of group.items.slice(0, limits[group.key] || pageSize)"
        :key="x.id"
      >
      <button
        :aria-pressed="x.directoryKey === current?.directoryKey"
        @click="$emit('select', x.id)"
        :title="x.code || x.id"
      >
        <EntityIcon :item="x" /><span
          ><span class="result-heading">
            <span class="result-name">{{ x.variant?.[1] || x.n }}</span>
            <b v-if="!x.v" class="unusual" :title="x.excluded ? '已核实为正常游戏不可用' : '尚未确认常规来源'">非常规</b>
            <b v-if="x.variantCount ?? index.get(x.family)?.members.length" class="variant-count">
              <template v-if="x.matchedIds && x.variantCount && x.matchedIds.length < x.variantCount">命中 {{ x.matchedIds.length }}/{{ x.variantCount }}</template>
              <template v-else>{{ x.variantCount ?? index.get(x.family)?.members.length }} 变体</template>
            </b> </span
          ><small v-if="!x.users" class="row-id">{{ x.code || x.id }}</small
          ></span
        >
      </button>
      <button v-for="id in relatedEntries(x)" :key="id" class="related-result"
        :title="id" @click="$emit('select', id)">
        <small>关联</small>{{ index.get(id)?.n || id }}
      </button>
      </template>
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
.heading-slot {
  position: sticky;
  top: var(--pin-top);
  z-index: calc(10 - var(--depth));
  padding-block: 2px;
  background: white;
  scroll-margin-top: var(--pin-top);
}
.results button.related-result { padding: 3px 8px 6px 42px; font-size: 13px; color: #385e9a; }
button[title], .more {
  scroll-margin-top: calc(var(--pin-top) + var(--row-height));
}
.results button.group-heading {
  font-weight: 600;
  gap: 9px;
  height: calc(var(--row-height) - 4px);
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
.group-heading span {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.results .nested button.group-heading {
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
@media (max-height: 450px) {
  .results button.group-heading, .results .nested button.group-heading { padding-block: 2px; }
}
</style>
