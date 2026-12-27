<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from "vue";
import { normalize, type Entry } from "./catalog";
import type { Source } from "./source-pages";
import EntityIcon from "../../components/EntityIcon.vue";

const props = defineProps<{
  label: "来源" | "派生" | "引用模板" | "引用" | "被引用" | "移除";
  current?: Entry;
  caption?: string;
  origin?: Entry["origin"];
  entries: Source[];
}>();
const emit = defineEmits<{ select: [entry: Entry] }>();
const open = defineModel<boolean>("open", { default: false });
const panelId = useId();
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
const expanded = ref("");
const visible = computed(() => {
  const term = normalize(query.value);
  return term && filterable.value
    ? props.entries.filter(s => (s.variants ?? [s]).some(v => v.page.search.includes(term)))
    : props.entries;
});
const preview = ref("");
const previewId = useId();
const panel = ref<HTMLElement>();
watch(query, () => { preview.value = ""; expanded.value = ""; });
function closePreview() {
  panel.value?.querySelector<HTMLButtonElement>('.peek[aria-expanded="true"]')?.focus({ preventScroll: true });
  preview.value = "";
}
async function togglePreview(id: string) {
  preview.value = preview.value === id ? "" : id;
  await nextTick();
  const active = panel.value?.querySelector<HTMLElement>(".citation-preview");
  if (!active) return;
  const trigger = panel.value?.querySelector<HTMLElement>(".previewing");
  active.scrollIntoView({ block: "nearest" });
  trigger?.scrollIntoView({ block: "nearest" });
}
watch(() => props.current, () => { preview.value = ""; expanded.value = ""; });
const selected = computed(() => visible.value.flatMap(s => s.variants ?? [s]).find(({ page }) => page.id === preview.value)?.page);
const forward = computed(() => props.label === "引用" || props.label === "派生");
const caller = computed(() => forward.value ? props.current : selected.value);
const target = computed(() => forward.value ? selected.value?.id : props.current?.id);
const highlight = computed(() => {
  const page = forward.value ? selected.value : props.current;
  return page?.operation ? page.code : page?.uuid && page.id.startsWith('template:') ? page.uuid : target.value;
});
function canPreview(page: Entry) {
  if (citation.value || (forward.value ? page.operation : props.current?.operation)) return true;
  if (props.label === "派生") return props.current?.objectStatuses?.includes(page.id) || props.current?.grants?.some(([id]) => id === page.id);
  return props.label === "来源" && page.objectStatuses?.includes(props.current?.id ?? "");
}
const snippets = computed(() => {
  const id = target.value;
  if (!id || !caller.value) return [];
  const operation = forward.value ? selected.value?.operation : props.current?.operation;
  const proofs = props.label === "派生"
    ? (caller.value.grants ?? []).filter(([to]) => to === id).map(([,field,text], i) =>
        ({ref: field + "#" + i, text, targets:[id], checks:[]}))
    : [];
  const statements = caller.value.statements.filter(row => row.targets.includes(id) && (operation || citation.value !== row.ref.startsWith("StatusList#")));
  return [...proofs, ...statements].map(row => ({
    ...row, tokens: row.text.split(/([\w-]+)/),
  }));
});
const fields = computed(() => {
  const groups = new Map<string, typeof snippets.value>();
  for (const row of snippets.value) {
    const field = row.ref.split("#")[0];
    if (!groups.has(field)) groups.set(field, []);
    groups.get(field)!.push(row);
  }
  return groups;
});
const name = (x: Entry) => props.label === "来源" && x.origin && (!x.v || x.n === x.id) ? x.origin[0] + " · " + x.id : x.n;
const duplicates = computed(() => {
  const seen = new Set<string>(), repeated = new Set<string>();
  for (const { page } of props.entries) {
    const label = name(page);
    if (seen.has(label)) repeated.add(label);
    seen.add(label);
  }
  return repeated;
});
const namedByCode = (x: Entry) => name(x) === (x.code || x.id) || name(x).endsWith(" · " + (x.code || x.id));
const showCode = (x: Entry) => !namedByCode(x) &&
  (collapsible.value || (props.label !== "派生" && duplicates.value.has(name(x))));
const compactPreview = computed(() => !forward.value && selected.value &&
  (namedByCode(selected.value) || showCode(selected.value)));
</script>
<template>
  <div class="relation-row" :aria-label="citation ? label : undefined" :class="label === '来源' ? 'sources' : citation ? 'citation' : 'derived'">
    <span class="axis">{{ caption || label }}</span>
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
        :aria-controls="panelId"
        :aria-expanded="open"
        @click="open = !open; filtering = false; query = ''; preview = ''"
      >
        <EntityIcon :item="entries[0].page" />
        <span>{{ name(entries[0].page) }}</span>
        <small>等 {{ entries.length }} 个</small>
      </button>
      <div ref="panel" :id="panelId" @keydown.esc="closePreview" :class="collapsible ? 'relation-list' : 'plain'" :hidden="collapsible && !open">
      <template v-if="!collapsible || open">
        <div v-if="filterable" class="filter-bar">
        <button ref="filterButton" class="filter-toggle"
          :aria-label="(filtering ? '关闭筛选' : '展开筛选') + label"
          :aria-expanded="filtering" @click="setFilter(!filtering)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 4h18v2l-7 8v5l-4 2v-7L3 6z"/>
          </svg>
        </button>
        <div v-if="filtering" class="source-filter">
          <input ref="searchInput" @keydown.esc.stop="setFilter(false)" type="text" :aria-label="'筛选' + label" :placeholder="'筛选' + label" v-model="query" />
          <small>{{ visible.length }} / {{ entries.length }}</small>
        </div>
        </div>
        <template v-for="{ page: x, summoned, variants } of visible" :key="x.id">
        <div :class="[canPreview(x) || variants ? 'citation-pair' : 'plain', { previewing: preview === x.id }]">
          <button
            :title="x.code || x.id"
            @click="emit('select', x)"
          >
            <EntityIcon :item="x" />
            <span>{{ name(x) }}<em v-if="showCode(x)">{{ x.code || x.id }}</em></span>
            <small v-if="summoned">施加给召唤物</small>
            <small>{{ x.instance ? "关卡实例" : x.t }}{{ !x.v ? " · 非常规" : "" }}</small>
          </button>
          <button v-if="variants" class="peek variant-count" :data-count="variants.length" :aria-expanded="expanded === x.id"
            :aria-label="'查看来源变体 ' + x.id" @click="expanded = expanded === x.id ? '' : x.id; preview = ''">
            另 {{ variants.length - 1 }} 个变体 <span aria-hidden="true">{{ expanded === x.id ? "⌃" : "⌄" }}</span>
          </button>
          <button v-if="canPreview(x)" class="peek" :title="label === '派生' ? '速览派生语句' : '速览引用语句'"
            :aria-label="'速览 ' + (x.code || x.id)" :aria-expanded="preview === x.id"
            :aria-controls="preview === x.id ? previewId : undefined"
            @click="togglePreview(x.id)">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>
        <div v-if="variants && expanded === x.id" class="source-options">
          <button v-for="{page} of variants.filter(v => v.page !== x)" :key="page.id" :title="page.id" @click="emit('select',page)">
            <span>{{ page.variant?.slice(2).filter(Boolean).join(" · ") || page.n }}<em>{{ page.id }}</em></span>
          </button>
        </div>
        <section v-if="preview === x.id && caller && snippets.length" :id="previewId"
          class="citation-preview" :class="{ compact: compactPreview }" :aria-label="label === '派生' ? '派生语句速览' : '引用语句速览'">
          <header>
            <span v-if="!compactPreview">{{ caller.code || caller.id }}</span>
            <button aria-label="关闭速览" @click="closePreview">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
                <path d="m4 4 8 8m0-8-8 8"/>
              </svg>
            </button>
          </header>
          <div v-for="[field, rows] in fields" :key="field" class="preview-field">
            <b>{{ field }}</b>
            <div>
              <code v-for="row in rows" :key="row.ref"><template v-for="(token, i) in row.tokens" :key="i"><strong v-if="token === highlight">{{ token }}</strong><template v-else>{{ token }}</template></template></code>
            </div>
          </div>
        </section>
        </template>
        <small v-if="filterable && !visible.length">没有匹配的{{ label }}</small>
      </template>
      </div>
      <div v-if="origin && evidenceOpen" class="origin-evidence">
        <div>{{ origin[1] }}</div>
        <code>{{ origin[2] }}</code>
      </div>
    </div>
  </div>
</template>
<style scoped>
.plain { display: contents; }
.source-options { grid-column:1/-1; display:flex; flex: 1 0 100%; flex-wrap:wrap; gap:6px; min-width:0; }
.source-options em { display:block; font:12px monospace; color:#526788; overflow-wrap:anywhere; }
.citation-pair .peek.variant-count { width:auto; white-space:nowrap; font-size:12px; padding:0 9px; }
.tabs .source-toggle {
  width: 100%;
  padding-inline: 9px 12px;
  gap: 8px;
}
.source-toggle span:not(.icon) {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.tabs .source-toggle::after { margin-left: auto; }
.tabs .source-toggle[aria-expanded="true"] {
  color: #244e98;
  background: #edf3ff;
}
.relation-list:not([hidden]) {
  width: 100%;
  min-width: 0;
  display: grid;
  /* Fill the other half of a row before the full-width preview. */
  grid-auto-flow: row dense;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 6px;
  align-items: stretch;
}
.relation-list .citation-pair button:first-child { flex: 1; }
.relation-list button:not(.peek, .filter-toggle) > span:not(.icon) {
  min-width: 0;
  flex: 1;
}
.relation-list em {
  color: #607798;
  overflow-wrap: anywhere;
}
.relation-list .citation-preview, .relation-list > small { grid-column: 1 / -1; }
.filter-bar { display: flex; align-items: center; gap: 8px; grid-column: 1 / -1; }
.filter-bar .source-filter { min-width: 0; }
.filter-bar .source-filter small { white-space: nowrap; }
.relation-list em { text-wrap: balance; }
.citation-pair { display: flex; max-width: 100%; min-width: 0; }
.citation-pair button:first-child { border-radius: 7px 0 0 7px; }
.citation-pair .peek {
  flex: none;
  border-radius: 0 7px 7px 0;
  border-left-color: #dce4ef;
  color: #526987;
}
.tabs .previewing > button { background: #eaf1ff; color: #214c9e; border-color: #b6ccf5; }
.tabs .previewing .peek { background: #315fb7; color: white; border-color: #315fb7; }
.citation-preview {
  flex: 0 0 100%;
  min-width: 0;
  border-radius: 8px;
  border: 1px solid #cdddf6;
  overflow: hidden;
  overflow-wrap: anywhere;
  background: #fcfdff;
  scroll-margin-block: 10px;
}
.citation-preview header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 3px 6px 3px 12px;
  color: #244a8c;
  background: #eef4ff;
  font: 600 13px/1.5 Consolas, monospace;
}
.citation-preview header button {
  flex: none;
  background: transparent;
  min-height: 28px;
  padding: 5px;
}
.citation-preview header button:hover { background: #dce8fd; }
.preview-field {
  display: grid;
  grid-template-columns: 130px minmax(0, 1fr);
  gap: 10px;
  padding: 10px 12px;
  border-top: 1px solid #dfe8f6;
  font: 12px/1.7 Consolas, monospace;
}
.citation-preview.compact { position: relative; }
.compact header { position: absolute; top: 4px; right: 5px; background: transparent; padding: 0; }
.compact header + .preview-field { border-top: 0; padding-right: 40px; }
.preview-field b { color: #506a93; }
.preview-field code {
  display: block;
  font: inherit;
  white-space: pre-wrap;
  color: #243451;
}
.preview-field code + code { border-top: 1px solid #dfe8f6; margin-top: 8px; padding-top: 8px; }
.preview-field strong { font-weight: 700; color: #154ca9; background: #e4edff; }
@media (max-width: 900px) {
  .compact header + .preview-field { padding-right: 10px; }
  .compact header + .preview-field b { padding-right: 32px; }
  .preview-field { grid-template-columns: minmax(0,1fr); gap: 3px; padding: 8px 10px; }
}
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
