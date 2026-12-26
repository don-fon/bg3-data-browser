<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { normalize, type Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";

const props = defineProps<{
  label: "来源" | "派生" | "引用模板" | "引用" | "被引用";
  current?: Entry;
  origin?: Entry["origin"];
  entries: { page: Entry; summoned?: boolean }[];
}>();
const emit = defineEmits<{ select: [entry: Entry] }>();
const open = defineModel<boolean>("open", { default: false });
const query = ref("");
const filtering = ref(false);
const searchInput = ref<HTMLInputElement>();
const filterButton = ref<HTMLButtonElement>();
function setFilter(show: boolean) {
  filtering.value = show;
  if (!show) query.value = "";
  nextTick(() => (show ? searchInput : filterButton).value?.focus());
}
const evidenceOpen = ref(false);
const originParts = computed(() => props.origin?.[0].split(" · ") ?? []);
const citation = computed(() => ["引用", "被引用"].includes(props.label));
const collapsible = computed(() =>
  props.label !== "派生" && props.entries.length > (citation.value ? 4 : 3),
);
const filterable = computed(() => collapsible.value && props.entries.length > 12);
const visible = computed(() => {
  const term = normalize(query.value);
  return term && filterable.value
    ? props.entries.filter(({ page }) => page.search.includes(term))
    : props.entries;
});
const preview = ref("");
const selected = computed(() => visible.value.find(({ page }) => page.id === preview.value)?.page);
const forward = computed(() => props.label === "引用" || props.label === "派生");
const caller = computed(() => forward.value ? props.current : selected.value);
const target = computed(() => forward.value ? selected.value?.id : props.current?.id);
function canPreview(page: Entry) {
  if (citation.value) return true;
  if (props.label === "派生") return props.current?.objectStatuses?.includes(page.id);
  return props.label === "来源" && page.objectStatuses?.includes(props.current?.id ?? "");
}
const snippets = computed(() => {
  const id = target.value;
  if (!id || !caller.value) return [];
  return caller.value.statements.filter(row => row.targets.includes(id) && (citation.value || row.ref.startsWith("StatusList#"))).map(row => ({
    ...row, tokens: row.text.split(/([\w-]+)/),
  }));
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
  <div class="relation-row" :aria-label="citation ? label : undefined" :class="label === '来源' ? 'sources' : citation ? 'citation' : 'derived'">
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
        @click="open = !open; filtering = false; query = ''; preview = ''"
      >
        <template v-if="!open">
          <EntityIcon :item="entries[0].page" />
          <span>{{ name(entries[0].page) }}</span>
        </template>
        <small>{{ open ? "收起" : "等 " + entries.length + " 个" }}</small>
      </button>
      <template v-if="!collapsible || open">
        <button v-if="filterable" ref="filterButton" class="filter-toggle"
          :aria-label="(filtering ? '关闭筛选' : '展开筛选') + label"
          :aria-expanded="filtering" @click="setFilter(!filtering)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 4h18v2l-7 8v5l-4 2v-7L3 6z"/>
          </svg>
        </button>
        <div v-if="filterable && filtering" class="source-filter">
          <input ref="searchInput" @keydown.esc.stop="setFilter(false)" type="text" :aria-label="'筛选' + label" :placeholder="'筛选' + label" v-model="query" />
          <small>{{ visible.length }} / {{ entries.length }}</small>
        </div>
        <div v-for="{ page: x, summoned } of visible" :key="x.id" :class="canPreview(x) ? 'citation-pair' : 'plain'">
          <button
            :title="x.code || x.id"
            @click="emit('select', x)"
          >
            <EntityIcon :item="x" />
            <span>{{ name(x) }}<em v-if="label !== '派生' && duplicates.has(name(x))">{{ x.code || x.id }}</em></span>
            <small v-if="summoned">施加给召唤物</small>
            <small>{{ x.instance ? "关卡实例" : x.t }}{{ !x.v ? " · 非常规" : "" }}</small>
          </button>
          <button v-if="canPreview(x)" class="peek" title="速览引用语句"
            :aria-label="'速览 ' + (x.code || x.id)" :aria-expanded="preview === x.id"
            @click="preview = preview === x.id ? '' : x.id">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>
        <div v-if="target && caller && snippets.length" class="origin-evidence citation-preview">
          <strong>{{ caller.code || caller.id }}</strong>
          <code v-for="row in snippets" :key="row.ref"><b>{{ row.ref.split('#')[0] }}</b> <template v-for="(token, i) in row.tokens" :key="i"><strong v-if="token === target">{{ token }}</strong><template v-else>{{ token }}</template></template></code>
        </div>
        <small v-if="filterable && !visible.length">没有匹配的{{ label }}</small>
      </template>
      <div v-if="origin && evidenceOpen" class="origin-evidence">
        <div>{{ origin[1] }}</div>
        <code>{{ origin[2] }}</code>
      </div>
    </div>
  </div>
</template>
<style scoped>
.plain { display: contents; }
.citation-pair { display: flex; max-width: 100%; min-width: 0; }
.citation-pair button:first-child { border-radius: 7px 0 0 7px; }
.citation-pair .peek {
  flex: none;
  border-radius: 0 7px 7px 0;
  border-left-color: #dce4ef;
  color: #526987;
}
.peek[aria-expanded="true"] { background: #e3edff; color: #2353ae; }
.citation-preview code strong { font-weight: 700; color: #163d86; }
.citation-preview code { line-height: 1.7; }
.citation-preview b { color: #315fa3; margin-right: 6px; }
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
.tabs .filter-toggle {
  padding: 8px;
  color: #526987;
}
.tabs .filter-toggle[aria-expanded="true"] {
  background: #e3edff;
  color: #2353ae;
}
.source-filter {
  max-width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
}
input {
  min-width: 0;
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
