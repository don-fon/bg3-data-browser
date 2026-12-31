<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from "vue";
import { groupRows, type Group, type CategorySummary } from "./category-order";
import { categoryBasis } from "../../../packages/entities/definition-paths.mjs";
import type { DirectoryRow, DirectorySummary } from "./directory";
import type { Entry } from "./catalog";
import CategoryTree from "./CategoryTree.vue";
import EntityIcon from "../../components/EntityIcon.vue";
const props = defineProps<{
  directory: boolean;
  summary?: DirectorySummary;
  failed: Set<string>;
  results: { row: DirectoryRow; tier: number }[];
  index: Map<string, Entry>;
  current?: Entry;
  term: string;
}>();
const emit = defineEmits<{ expand: [file: string]; select: [id: string] }>();
const groups = computed(() => {
  const rows = groupRows(props.results, !!props.term);
  if (!props.summary) return rows;
  const loaded = new Map(rows.map(group => [group.key, group]));
  function placeholder(node: CategorySummary, file: string): Group {
    const { label, key, count, children } = node;
    return {
      key, label, pending: { file, count }, basis: categoryBasis(key.split("/").slice(1)),
      tier: 0, items: [], ids: new Set(), children: children.map(child => placeholder(child, file)),
    };
  }
  return props.summary.groups.map(root => loaded.get(root.key) ?? placeholder(root, root.file));
});
const expanded = ref(new Set(props.summary?.expanded)),
  collapsed = ref(new Set<string>()),
  limits = ref<Record<string, number>>({});
const filtered = computed(() => !!props.term);
const open = (key: string) =>
  filtered.value ? !collapsed.value.has(key) : expanded.value.has(key);
function toggle({ key, pending }: Group, event: MouseEvent) {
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
  else {
    set.add(key);
    if (pending && props.summary?.groups.some(root => root.key === key)) emit("expand", pending.file);
  }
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
  for (const root of props.summary?.groups ?? [])
    if (expanded.value.has(root.key)) emit("expand", root.file);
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
        @click="toggle(group, $event)"
      >
        <span>{{ group.label }}</span><span v-if="group.pending && !group.children.length && open(group.key) && !failed.has(group.pending.file)"
          class="loading-spinner" role="status" aria-label="正在加载分类"></span>
        <em>{{ group.pending?.count ?? group.ids.size }}</em>
      </button>
    </div>
    <template v-if="open(group.key)">
      <button v-if="group.pending && !group.children.length && failed.has(group.pending.file)" @click="emit('expand', group.pending.file)">
        加载失败，点击重试
      </button>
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
button[title], .more {
  scroll-margin-top: calc(var(--pin-top) + var(--row-height));
}
</style>

<style>
.heading-slot {
  position: sticky;
  top: var(--pin-top);
  z-index: calc(10 - var(--depth));
  padding-block: 2px;
  background: white;
  scroll-margin-top: var(--pin-top);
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
