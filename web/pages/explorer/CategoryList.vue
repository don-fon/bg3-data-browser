<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from "vue";
import { categoryBasis } from "../../../packages/entities/definition-paths.mjs";
import type { Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";
const props = defineProps<{
  results: Entry[];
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
    "角色",
    "营地补给",
    "药水",
    "涂层",
    "卷轴",
    "箭矢",
    "投掷物",
    "读物",
    "普通读物",
    "配方",
    "炼金材料",
    "染料",
    "容器",
    "简易近战武器",
    "军用近战武器",
    "简易远程武器",
    "军用远程武器",
    "头部",
    "身体",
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
  basis: string;
  label: string;
  key: string;
  items: Entry[];
  ids: Set<string>;
  children: Group[];
};
const sort = (a: Group, b: Group) =>
  (order.get(a.label) ?? 999) - (order.get(b.label) ?? 999) ||
  a.label.localeCompare(b.label, "zh-CN");
const groups = computed(() => {
  const roots: Group[] = [],
    byPath = new Map<string, Group>();
  for (const row of props.results) {
    for (const path of row.paths) {
      let siblings = roots,
        key = "";
      for (const [level, label] of path.entries()) {
        key += "/" + label;
        let g = byPath.get(key);
        if (!g) {
          g = {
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
      group.basis = child.basis;
      group.items = child.items;
      group.children = child.children;
    }
    group.children.sort(sort).forEach(compact);
  }
  roots.sort(sort).forEach(compact);
  return roots;
});
const duplicates = computed(() => {
  const seen = new Set(),
    dups = new Set();
  for (const x of props.results) {
    const key = x.n + "|" + x.t;
    if (seen.has(key)) dups.add(key);
    seen.add(key);
  }
  return dups;
});
function sourceLabel(x: Entry) {
  const origin =
    x.owners[0]?.[0] ||
    x.from.find(
      (id) => props.index.get(id)?.v && props.index.get(id)?.n !== x.n,
    );
  return x.classes[0] || props.index.get(origin || "")?.n || "";
}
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
watch(groups, hideBasis);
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
    v-for="{ group, depth } of displayed"
    :key="group.key"
    class="category"
    :class="{ nested: depth }"
    :style="{ marginLeft: depth * 12 + 'px' }"
  >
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
            <b v-if="!x.v" class="unusual">非常规</b>
            <b v-if="index.get(x.family)?.members.length" class="variant-count">
              {{ index.get(x.family)?.members.length }} 变体
            </b> </span
          ><small v-if="!x.users" class="row-id">{{ x.code || x.id }}</small
          ><small v-if="duplicates.has(x.n + '|' + x.t) && sourceLabel(x)">{{
            sourceLabel(x)
          }}</small></span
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
</style>
