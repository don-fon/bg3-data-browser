<script setup lang="ts">
import { computed, ref } from "vue";
import { normalize, type Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";

const props = defineProps<{
  label: "来源" | "派生" | "引用模板";
  origin?: Entry["origin"];
  entries: { page: Entry; summoned?: boolean }[];
}>();
const emit = defineEmits<{ select: [entry: Entry] }>();
const open = defineModel<boolean>("open", { default: false });
const query = ref("");
const evidenceOpen = ref(false);
const originParts = computed(() => props.origin?.[0].split(" · ") ?? []);
const collapsible = computed(() => props.label !== "派生" && props.entries.length > 3);
const filterable = computed(() => collapsible.value && props.entries.length > 12);
const visible = computed(() => {
  const term = normalize(query.value);
  return term && filterable.value
    ? props.entries.filter(({ page }) => page.search.includes(term))
    : props.entries;
});
const name = (x: Entry) => props.label === "来源" && x.origin && !x.v ? x.origin[0] + " · " + x.id : x.n;
const duplicates = computed(() => {
  const seen = new Set<string>(), repeated = new Set<string>();
  for (const { page } of props.entries) {
    const label = name(page);
    if (seen.has(label)) repeated.add(label);
    seen.add(label);
  }
  return repeated;
});
</script>
<template>
  <div class="relation-row" :class="label === '来源' ? 'sources' : 'derived'">
    <span class="axis">{{ label }}</span>
    <div class="tabs" :class="{ choices: label === '派生' }">
      <button
        v-if="origin"
        class="origin-toggle"
        :aria-expanded="evidenceOpen"
        :title="origin[1]"
        @click="evidenceOpen = !evidenceOpen"
      >
        <span class="icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
            <path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6"/>
          </svg>
        </span>
        <span>{{ originParts[0] }}</span>
        <small v-if="originParts.length > 1">{{ originParts.slice(1).join(" · ") }}</small>
      </button>
      <button
        v-if="collapsible"
        class="source-toggle"
        :aria-expanded="open"
        @click="open = !open; query = ''"
      >
        <template v-if="!open">
          <EntityIcon :item="entries[0].page" />
          <span>{{ name(entries[0].page) }}</span>
        </template>
        <small>{{ open ? "收起" : "等 " + entries.length + " 个" }}</small>
      </button>
      <template v-if="!collapsible || open">
        <div v-if="filterable" class="source-filter">
          <input type="text" aria-label="筛选来源" placeholder="筛选来源" v-model="query" />
          <small>{{ visible.length }} / {{ entries.length }}</small>
        </div>
        <button
          v-for="{ page: x, summoned } of visible"
          :key="x.id"
          :title="x.code || x.id"
          @click="emit('select', x)"
        >
          <EntityIcon :item="x" />
          <span>{{ name(x) }}<em v-if="label !== '派生' && duplicates.has(name(x))">{{ x.code || x.id }}</em></span>
          <small v-if="summoned">施加给召唤物</small>
          <small>{{ x.instance ? "关卡实例" : x.t }}{{ !x.v ? " · 非常规" : "" }}</small>
        </button>
        <small v-if="filterable && !visible.length">没有匹配的来源</small>
      </template>
      <div v-if="origin && evidenceOpen" class="origin-evidence">
        <div>{{ origin[1] }}</div>
        <code>{{ origin[2] }}</code>
      </div>
    </div>
  </div>
</template>
<style scoped>
.origin-evidence {
  flex: 0 0 100%;
  min-width: 0;
  border-top: 1px solid #e8edf4;
  padding-top: 8px;
  font-size: 12px;
  line-height: 1.6;
  color: #526987;
  overflow-wrap: anywhere;
}
.origin-evidence code {
  display: block;
  margin-top: 4px;
  white-space: pre-wrap;
  color: #243451;
}
.origin-toggle::after,
.source-toggle::after {
  content: "";
  width: 6px;
  height: 6px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  transform: translateY(-2px) rotate(45deg);
  margin: 0 3px;
  flex: none;
}
.origin-toggle[aria-expanded="true"]::after,
.source-toggle[aria-expanded="true"]::after {
  transform: translateY(2px) rotate(225deg);
}
.source-filter {
  display: flex;
  align-items: center;
  gap: 8px;
}
input {
  width: 155px;
  padding: 6px 10px;
  border: 1px solid #ced9e9;
  border-radius: 7px;
}
em {
  display: block;
  font: 11px/1.5 Consolas, monospace;
}
</style>
