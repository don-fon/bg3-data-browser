<script setup lang="ts">
import { ref, shallowRef, computed, watch, nextTick } from "vue";
import { vGrowth } from "../../shared/growth";
import { catalog, normalize, typeLabel, type Entry } from "./catalog";
import { navigate, type Visit, type Navigation } from "./visits";
import { pageChildren } from "./derivation";
import { sourcePages, variantChoices } from "./source-pages";
import { loadIcons } from "../../shared/icons";
import { loadScript } from "../../shared/asset-url.mjs";
import { unpackDirectory, type DirectoryRow } from "./directory";
import { fieldSearch } from "./field-search";
import { searchEntries } from "./search";
import QueryEditor from "./QueryEditor.vue";
import DamageGraph from "./DamageGraph.vue";
import { graphId } from "../../shared/display";
import { graphSelection, type GraphSelection } from "./graph-selection";
import EntityIcon from "../../components/EntityIcon.vue";
import StatusPairs from "./StatusPairs.vue";
import SurfaceReactions from "./SurfaceReactions.vue";
import RelationRow from "./RelationRow.vue";
import CopyId from "./CopyId.vue";
import CopySeScript from "./CopySeScript.vue";
import ItemSkills from "./ItemSkills.vue";
import Variants from "./Variants.vue";
import CategoryList from "./CategoryList.vue";
import { renderBugNotes } from "../../../packages/damage/bug-view.js";
const vBugNotes = {
  mounted(el: HTMLElement, binding: {value: string}) {
    renderBugNotes(el, binding.value);
  },
};
import "../../../packages/damage/bugs.css";
import CodeViewer from "../../components/CodeViewer.vue";
const route = () => new URLSearchParams(location.hash.slice(1));
const requestedMode = ref("honour");
const selection = shallowRef<GraphSelection>();
const overviewKey = ref(0);
const mode = ref(""),
  selected = ref(""),
  keywords = ref(""),
  expression = ref(""),
  sourcesOpen = ref(false),
  error = ref("");
// A landing snapshot contains everything needed to render, but cannot be searched.
const loadingIndex = ref(false);
const limited = ref(!!window.landing);
const fullMode = computed(() => limited.value ? "" : mode.value);
const index = shallowRef(new Map<string, Entry>());
const panel = ref<HTMLElement>(),
  list = ref<HTMLElement>();
const compact = matchMedia("(max-width: 760px), (max-width: 1000px) and (max-height: 520px) and (pointer: coarse)");
// Reserve space for the graph before switching to the node-only overview.
const narrowGraph = matchMedia("(width < 1152px)");
const narrow = ref(narrowGraph.matches);
narrowGraph.addEventListener("change", () => { narrow.value = narrowGraph.matches; });
const foldGraph = computed(() => selected.value === graphId && narrow.value);
const showDirectory = (p: URLSearchParams) =>
  p.get("view") === "directory" || (!p.get("id") && compact.matches);
const directory = ref(showDirectory(route()));
const canReturn = ref(false);
let listOffset = 0;
function rememberPosition() {
  if (!panel.value || (compact.matches && directory.value) || selected.value === graphId || cursor.value < 0) return;
  const offset = panel.value.scrollTop;
  visits.value = visits.value.map((v, i) => i === cursor.value ? { ...v, offset } : v);
  history.replaceState({ ...history.state, visits: visits.value }, "");
}
function openDirectory() {
  rememberPosition();
  hint.value = undefined;
  const params = route();
  params.set("view", "directory");
  history.pushState({ ...history.state, fromDetail: true }, "", "#" + params);
  directory.value = true;
  canReturn.value = true;
}
function closeDirectory() {
  if (history.state?.fromDetail) history.back();
  else go(selected.value);
}
watch(directory, async (open) => {
  if (!open && list.value) listOffset = list.value.scrollTop;
  await nextTick();
  if (open && list.value) list.value.scrollTop = listOffset;
});
const visits = shallowRef<Visit[]>([]);
const cursor = computed(() =>
  visits.value.findIndex((x) => x.selected === selected.value),
);
let generation = 0;
// Code blocks can arrive after the entry header. Wait for enough scrollable
// content, without moving the user again after they start reading.
let stopRestore: (() => void) | undefined;
function restorePosition(el: HTMLElement, offset: number) {
  const content = el.querySelector(".content");
  if (!content) return;
  const observer = new ResizeObserver(() => {
    el.scrollTop = offset;
    if (Math.abs(el.scrollTop - offset) < 1) stop();
  });
  const stop = () => {
    observer.disconnect();
    clearTimeout(timeout);
    el.removeEventListener("wheel", stop);
    el.removeEventListener("touchstart", stop);
    stopRestore = undefined;
  };
  const timeout = setTimeout(stop, 3000);
  stopRestore = stop;
  el.addEventListener("wheel", stop);
  el.addEventListener("touchstart", stop);
  observer.observe(content);
}
async function sync(action: Navigation = "restore") {
  stopRestore?.();
  const previous =
    action === "restore"
      ? ((history.state?.visits ?? []) as Visit[])
      : visits.value;
  const at = cursor.value;
  const token = ++generation,
    p = route(),
    rule = p.get("mode") === "standard" ? "standard" : "honour";
  const sameRule = requestedMode.value === rule;
  requestedMode.value = rule;
  loadingIndex.value = false;
  const overview = action === "reset" && p.get("id") === graphId && !p.has("ref");
  const landing = window.landing ?? (limited.value && sameRule && overview ? "graph" : undefined);
  delete window.landing;
  if (!mode.value) {
    const id = p.get("id") || window.bg3Home[rule];
    // Only a shard root is a complete page. Never open one of its link summaries.
    if (!sameRule || selected.value !== id) index.value = new Map();
    selected.value = id;
    const first = window.firstPage;
    delete window.firstPage;
    if (first) void first.then(data => {
      delete window.initialPages;
      if (token !== generation || mode.value || !data?.roots.some(row => row.id === selected.value)) return;
      index.value = new Map([...data.links, ...data.roots].map(row => [row.id, row]));
    });
    if (landing === "home") {
      await first;
      if (token !== generation) return;
    }
  }
  try {
    error.value = "";
    const switching = mode.value !== rule && action === "variant";
    if (landing && (landing !== "home" || index.value.has(selected.value))) {
      mode.value = rule;
      if (landing === "directory") return;
    } else if (fullMode.value !== rule) {
      loadingIndex.value = true;
      const data = await catalog(rule);
      if (token !== generation) return;
      index.value = data;
      mode.value = rule;
      limited.value = false;
    }
    directory.value = showDirectory(p);
    canReturn.value = directory.value && !!p.get("id");
    const key = p.get("id") || window.bg3Home[rule];
    const id = index.value.has(key) ? key : [...index.value.values()].find(x=>x.instance && x.code===key)?.id || key;
    const samePage = selected.value === id && action === "restore";
    selected.value = id;
    const isGraph = selected.value === graphId;
    if (isGraph && (p.has("ref") || p.has("hit"))) {
      await loadIcons();
      if (token !== generation) return;
    }
    selection.value = isGraph ? graphSelection(index.value, rule, p) : undefined;
    const visit: Visit = { root: selected.value, selected: selected.value };
    if (isGraph && p.has("key") && !p.has("ref")) visit.graph = p.toString();
    if (isGraph && p.has("ref")) {
      visit.graph = p.toString();
      if (!selection.value) error.value = "当前规则下找不到这条伤害，点击目录中的伤害联动图查看总览。";
    }
    if (action === "restoreVisit") visit.offset = previous.find(v => v.selected === visit.selected)?.offset;
    // Discard the old graph focus even when switching on a detail page.
    // Keep the browser's earlier history state intact for Back.
    const trail = switching ? previous.map(v => v.selected === graphId
      ? { root: graphId, selected: graphId } : v) : previous;
    const saved = navigate(trail, at, visit, action);
    const from = p.get("from");
    if (visit.graph && saved.length === 1 && from && index.value.has(from))
      saved.unshift({ root: from, selected: from });
    visits.value = saved.filter(x => x.selected === graphId ||
      (index.value.has(x.root) && index.value.has(x.selected)));
    const params = visit.graph ? new URLSearchParams(visit.graph)
      : new URLSearchParams({ mode: rule, id: selected.value });
    params.set("mode", rule);
    params.delete("view");
    if (directory.value) {
      params.set("view", "directory");
      if (!canReturn.value) params.delete("id");
    }
    history.replaceState({ ...history.state, visits: visits.value }, "", "#" + params);
    if (selected.value !== graphId && !index.value.has(selected.value)) error.value = "当前规则下没有此定义 · " + selected.value;
    if (panel.value && !samePage) panel.value.scrollTop = 0;
    const offset = visits.value[cursor.value]?.offset;
    if (!samePage && offset) {
      await nextTick();
      if (token === generation && panel.value) restorePosition(panel.value, offset);
    }
  } catch (e) {
    if (token === generation) error.value = String(e);
  } finally {
    if (token === generation) loadingIndex.value = false;
  }
}
window.addEventListener("hashchange", () => sync());
sync();
function go(
  id: string,
  rule = mode.value || requestedMode.value,
  action: Navigation = "open",
) {
  const savedGraph = id === graphId && action !== "reset" && rule === mode.value
    ? visits.value.find(v => v.selected === graphId)?.graph : undefined;
  const params = savedGraph ? new URLSearchParams(savedGraph) : new URLSearchParams({ mode: rule, id });
  params.set("mode", rule);
  if ((compact.matches || foldGraph.value) && directory.value && action === "variant" && id === selected.value) {
    params.set("view", "directory");
    if (!canReturn.value) params.delete("id");
  }
  const hash = "#" + params;
  if (hash !== location.hash) {
    rememberPosition();
    history.pushState(null, "", hash);
  }
  void sync(action);
}
function openDamage(event: MouseEvent) {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const more = event.composedPath().find((el): el is HTMLButtonElement =>
    el instanceof HTMLButtonElement && !!el.dataset.query);
  if (more) {
    editorVersion.value++;
    expression.value = more.dataset.query!;
    advanced.value = true;
    listOffset = 0;
    if (list.value) list.value.scrollTop = 0;
    if (foldGraph.value) openDirectory();
    return;
  }
  // The graph lives in an open shadow root, so event.target is its host.
  const entry = event.composedPath().find((el): el is HTMLAnchorElement =>
    el instanceof HTMLAnchorElement && !!el.dataset.entry);
  if (entry?.dataset.entry) {
    event.preventDefault();
    go(entry.dataset.entry, mode.value, "restoreVisit");
    return;
  }
  const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-damage-link]");
  if (!link || !panel.value) return;
  event.preventDefault();
  const params = new URLSearchParams(link.hash.slice(1));
  params.set("from", selected.value);
  rememberPosition();
  history.pushState(null, "", "#" + params);
  void sync("open");
}
function revisit(v: Visit) {
  go(v.selected, mode.value, "restoreVisit");
}
const active = computed(() => index.value.get(selected.value));

const trail = computed(() => (visits.value.length > 1 ? visits.value : []));
const visitList = ref<HTMLOListElement>();
watch(
  [trail, cursor],
  () => {
    const list = visitList.value;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !current) return;
    const box = list.getBoundingClientRect(),
      rect = current.getBoundingClientRect();
    if (rect.left < box.left || rect.right > box.right)
      list.scrollLeft += rect.left - box.left - (box.width - rect.width) / 2;
  },
  { flush: "post" },
);
const hint = ref<{ id: string; left: number; top: number }>();
function showCode(event: Event, id: string) {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  hint.value = { id, left: rect.left, top: rect.bottom + 4 };
}
watch(trail, () => {
  hint.value = undefined;
});
const lookup = (ids: string[]) =>
  ids.map((id) => index.value.get(id)).filter((x): x is Entry => !!x);
const initialRule = requestedMode.value;
const initialRows = shallowRef<DirectoryRow[]>([]);
const summary = window.initialDirectory;
const loaded = new Set<string>();
const failed = ref(new Set<string>());
async function expandGroup(file: string) {
  if (loaded.has(file)) return;
  failed.value.delete(file);
  try {
    await loadScript(file, "high");
    if (fullMode.value || loaded.has(file)) return;
    const rows = unpackDirectory(window.directoryChunks[file]);
    loaded.add(file);
    delete window.directoryChunks[file];
    initialRows.value = initialRows.value.concat(rows);
  } catch {
    failed.value.add(file);
  }
}

// Cache columns without building the list until the user opens a category.
function warmDirectory() {
  const queue = summary!.groups.slice().sort((a, b) => a.count - b.count);
  function schedule() {
    if (!queue.length || !limited.value || loadingIndex.value) return;
    if (window.requestIdleCallback) window.requestIdleCallback(next);
    else window.setTimeout(next, 200);
  }
  async function next() {
    if (!limited.value || loadingIndex.value) return;
    const { file } = queue.shift()!;
    if (!loaded.has(file) && !failed.value.has(file)) {
      try { await loadScript(file, "low"); } catch { /* Retry on demand. */ }
      if (!limited.value) delete window.directoryChunks[file];
    }
    schedule();
  }
  schedule();
}
if (summary && limited.value) window.addEventListener("load", warmDirectory, { once: true });
watch(fullMode, () => {
  initialRows.value = [];
  window.directoryChunks = {};
});
const advanced = ref(false);
const editorVersion = ref(0);
const query = computed(() => advanced.value ? expression.value : keywords.value);
const hits = shallowRef<Awaited<ReturnType<typeof fieldSearch>>>();
const searchError = ref("");
const searching = ref(false);
const fieldQuery = computed(() => advanced.value && !!expression.value.trim());
watch([query, fullMode, advanced], ([text, rule], _, cleanup) => {
  if (limited.value && !loadingIndex.value && text.trim()) void sync();
  hits.value = undefined;
  searchError.value = "";
  searching.value = !!rule && fieldQuery.value;
  if (!searching.value) return;
  const controller = new AbortController();
  const timer = setTimeout(async () => {
    try {
      const matches = await fieldSearch(rule, text, controller.signal, index.value);
      if (!controller.signal.aborted) hits.value = matches;
    } catch (e) {
      if (!controller.signal.aborted) searchError.value = e instanceof Error ? e.message : String(e);
    } finally {
      if (!controller.signal.aborted) searching.value = false;
    }
  }, 160);
  cleanup(() => { clearTimeout(timer); controller.abort(); });
});
const preview = computed(() => !fullMode.value && initialRule === requestedMode.value &&
  !normalize(query.value) && !fieldQuery.value ? summary : undefined);
const results = computed(() => {
  if (fieldQuery.value) return hits.value ? searchEntries(index.value, query.value, hits.value.result, hits.value.localized) : [];
  if (fullMode.value) return searchEntries(index.value, query.value);
  if (!preview.value) return [];
  return initialRows.value.map(row => ({ row, tier: 0 }));
});
const resultCount = computed(() => preview.value?.total ?? results.value.length);
const mobile = ref(compact.matches);
compact.addEventListener("change", () => {
  mobile.value = compact.matches;
  if (!mobile.value && limited.value && !active.value && selected.value !== graphId) void sync();
});
const canFoldQuery = computed(() => mobile.value && fieldQuery.value && results.value.length > 0);
const queryFolded = ref(false);
watch([canFoldQuery, editorVersion, advanced], () => { queryFolded.value = false; });
function toggleExpression() {
  if (canFoldQuery.value) queryFolded.value = !queryFolded.value;
  advanced.value = true;
}
let swipeStart = 0;
function browseResults(event: TouchEvent | WheelEvent) {
  if (!canFoldQuery.value || queryFolded.value) return;
  if ("touches" in event) {
    if (event.touches.length !== 1) return;
    const y = event.touches[0].clientY;
    if (event.type === "touchstart") swipeStart = y;
    else if (swipeStart - y > 12) queryFolded.value = true;
  } else if (!event.ctrlKey && event.deltaY > 0) queryFolded.value = true;
}
function choose(id: string) {
  go(id, mode.value || requestedMode.value, "reset");
}
watch(query, () => {
  listOffset = 0;
  if (list.value) list.value.scrollTop = 0;
});
const members = computed(() => active.value ? variantChoices(index.value, active.value) : []);
const direct = computed(() => active.value ? pageChildren(index.value, active.value) : []);
const itemSkills = computed(() =>
  active.value && ["物品", "武器", "防具"].includes(active.value.t)
    ? direct.value.filter((x) => x.t === "技能" || (x.t === "被动" && (x.n !== x.id || x.desc.length)) ||
        active.value?.useEffects?.includes(x.id) || active.value?.throwEffects?.includes(x.id))
    : [],
);
const related = computed(() =>
  direct.value.filter((entry) => !itemSkills.value.includes(entry)),
);
function openEntry(x: Entry, variant = false) {
  go(x.id, mode.value || requestedMode.value, variant ? "variant" : "open");
}
const removals = computed(() => lookup(active.value?.removes ?? []).map(page => ({ page })));
const citations = computed(() => {
  const row = active.value;
  if (!row) return [];
  return (["cites", "citedBy"] as const).flatMap(direction => {
    // Deduplicate navigation only. Damage evidence still needs the full citation index.
    const shown = direction === "cites"
      ? related.value.filter(page => page.t === "状态")
      : row.t === "状态" ? parents.value.flatMap(s => (s.variants ?? [s]).map(v => v.page)) : [];
    const ids = new Set(shown.map(page => page.id));
    const entries = lookup(row[direction]).filter(page => !ids.has(page.id)).map(page => ({ page }));
    const label = direction === "cites" ? "引用" : "被引用";
    return entries.length ? [{ label, entries, direction } as const] : [];
  });
});
const parents = computed(() =>
  active.value && !active.value.surface ? sourcePages(index.value, active.value) : [],
);
</script>
<template>
  <nav class="topbar" :class="{ folded: foldGraph }" aria-label="主导航">
    <strong :class="{ 'desktop-label': !directory || canReturn }"><span>博德之门 3 · </span>数据查询</strong>
    <button v-if="!directory" class="directory-toggle" aria-controls="directory" @click="openDirectory">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11" />
      </svg>目录
    </button>
    <button v-else-if="canReturn" class="directory-toggle" @click="closeDirectory">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m14 6-6 6 6 6" />
      </svg>返回
    </button>
    <div class="modes">
      <span v-if="mode && loadingIndex && !error" class="loading-spinner" role="status"
        :aria-label="requestedMode !== mode ? '正在切换规则' : '正在加载完整索引'"></span>
      <button
        v-for="(name, key) of { honour: '荣誉', standard: '非荣誉' }"
        :aria-pressed="(mode || requestedMode) === key"
        :value="key" @click="go(selected, key, 'variant')"
      >
        {{ name }}
      </button>
    </div>
  </nav>
  <main :class="{ 'show-directory': directory, folded: foldGraph }">
    <aside id="directory">
      <div class="controls">
        <div class="search-mode" role="group" aria-label="搜索方式">
          <button :aria-pressed="!advanced" @click="advanced = false">关键词</button>
          <button :aria-pressed="advanced" :aria-expanded="canFoldQuery ? !queryFolded : undefined"
            :aria-controls="canFoldQuery ? 'expression-editor' : undefined" @click="toggleExpression">
            表达式<svg v-if="canFoldQuery" width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path :d="queryFolded ? 'm6 9 6 6 6-6' : 'm6 15 6-6 6 6'" />
            </svg>
          </button>
          <small v-if="queryFolded">{{ resultCount.toLocaleString() }} 条结果</small>
          <button v-else-if="advanced" class="clear-query" @click="expression = ''; editorVersion++">清空</button>
        </div>
        <div class="query-panel" :class="{ collapsed: queryFolded }" :inert="queryFolded">
          <div>
            <QueryEditor v-if="advanced" id="expression-editor" :key="editorVersion" :mode="mode || requestedMode"
              :text="expression" :count="resultCount" :error="searchError" :pending="searching"
              @change="expression = $event" />
            <input v-else
              type="search"
              enterkeyhint="search"
              @keydown.enter="compact.matches && !$event.isComposing && ($event.currentTarget as HTMLInputElement).blur()"
              v-model="keywords"
              placeholder="名称、代码名或描述，空格分词"
              aria-label="搜索名称、代码名或描述"
              :autofocus="!compact.matches"
            />
            <div class="filters">
              <a class="graph-link" :href="'#mode=' + requestedMode + '&id=' + graphId"
                 :aria-current="selected === graphId ? 'page' : undefined"
                 @click.exact.prevent="overviewKey++; go(graphId, requestedMode, 'reset')">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                  <path d="M6 9 13 5M6 11l7 4" />
                  <circle cx="4" cy="10" r="2.5" /><circle cx="15.5" cy="4" r="2.5" /><circle cx="15.5" cy="16" r="2.5" />
                </svg>伤害联动图
              </a>
              <span v-if="searching || (!fullMode && !resultCount && !error)" class="loading-spinner" role="status" aria-label="正在加载索引"></span>
              <small v-else>{{ resultCount.toLocaleString() }} 条结果</small>
            </div>
            <details v-if="advanced" class="query-help">
              <summary>查询语法</summary>
              <div>用 = 匹配正则，== 匹配完整值，!= 排除正则。区分大小写，Stats 字段包含继承值。</div>
              <div>DisplayName 和 Description 查询译文，保留 [1] 等占位符。用 == 也能查完整原值（含版本号）。</div>
              <div><code>DisplayName == 魔法飞弹</code></div>
              <div><code>SpellSuccess = DealDamage\(.*ImprovisedWeapon</code> 查找成功时造成临时武器伤害的词条。</div>
              <div><code>SpellType == Target && SpellSuccess = DealDamage</code></div>
              <div><code>DealDamage[1,11] = MainMeleeWeapon</code> 查第 1 或第 11 个参数。同名函数的条件须在同一次调用中满足。</div>
              <div><code>ApplyStatus[字段] == SpellSuccess</code> 限定所在字段，用 [语句] 检查整条分句。</div>
              <div>用空格隔开 &&（且）和 ||（或），先算且。分组括号内外也留空格。</div>
              <div><code>引用方.ApplyStatus[1,3=0].StatsFunctorContext == OnDamage</code> 查 OnDamage 时通过第 1 个参数施加、且第 3 个参数为 0 的状态。</div>
            </details>
          </div>
        </div>
      </div>
      <div class="results" ref="list" :class="{ 'swipe-to-fold': canFoldQuery && !queryFolded }" @wheel.passive="browseResults"
        @touchstart.passive="browseResults" @touchmove.passive="browseResults">
        <CategoryList
          :directory="directory"
          :results="results"
          :summary="preview"
          :failed="failed"
          @expand="expandGroup"
          :index="index"
          :current="active"
          :term="normalize(query) ? query : ''"
          @select="choose"
        />
        <p v-if="searchError" role="alert">{{ searchError }}</p>
        <p v-else-if="!results.length && fullMode && !searching">没有匹配的条目</p>
      </div>
    </aside>
    <div class="reader">
      <nav v-if="trail.length" class="trail" aria-label="词条访问记录">
        <div class="trail-inner">
          <svg
            class="history-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2" />
          </svg>
          <ol
            ref="visitList"
            @scroll="hint = undefined"
            @keydown.esc="hint = undefined"
          >
            <li v-for="(v, i) in trail" :key="v.selected">
              <component
                :is="i === cursor ? 'span' : 'button'"
                class="crumb"
                :data-id="v.selected"
                :aria-describedby="
                  hint?.id === v.selected ? 'visit-code' : undefined
                "
                :tabindex="i === cursor ? 0 : undefined"
                @mouseenter="showCode($event, v.selected)"
                @mouseleave="hint = undefined"
                @focus="showCode($event, v.selected)"
                @blur="hint = undefined"
                :aria-current="i === cursor ? 'page' : undefined"
                @click="i !== cursor && revisit(v)"
              >
                <EntityIcon
                  v-if="index.get(v.selected)"
                  :item="index.get(v.selected)!"
                />
                <span class="crumb-text">
                  <span class="crumb-label">{{
                    v.selected === graphId ? "伤害联动图" : index.get(v.selected)?.n ?? v.selected
                  }}</span>
                  <small class="crumb-type">{{
                    v.selected === graphId ? "联动" : index.has(v.selected) ? typeLabel(index.get(v.selected)!) : ""
                  }}</small>
                </span>
              </component>
            </li>
          </ol>
          <code
            v-if="hint"
            id="visit-code" class="code-hint"
            role="tooltip"
            :style="{ '--hint-left': hint.left + 'px', top: hint.top + 'px' }"
            >{{ index.get(hint.id)?.code || hint.id }}</code
          >
        </div>
      </nav>
      <article ref="panel" @click="openDamage">
        <p v-if="error && (mode || !active)" role="alert">{{ error }}</p>
        <span v-else-if="!mode && !active" class="loading-spinner" role="status" aria-label="正在加载词条"></span>
        <DamageGraph v-else-if="selected === graphId" :mode="mode" :selection="selection" :legacy-query="visits[cursor]?.graph" :key="overviewKey" />
        <div class="content" v-else-if="active">
          <header class="hero">
            <EntityIcon :item="active" />
            <div class="identity">
              <small :title="active.statsFile">{{
                [
                  typeLabel(active),
                  ...(active.paths[0][1] === "法术" ? [] : active.classes),
                ]
                  .filter(Boolean)
                  .join(" · ")
              }}</small>
              <b v-if="!active.v" class="unusual" :title="active.excluded ? '已核实为正常游戏不可用' : '尚未确认常规来源'">非常规</b>
              <h1 v-if="active.n !== (active.code || active.id)">{{ active.n }}</h1>
              <component :is="active.n === (active.code || active.id) ? 'h1' : 'div'" class="code-actions">
                <CopyId :key="active.id" :id="active.code || active.id" />
                <CopySeScript :key="'se:' + active.id" :entry="active" />
              </component>
            </div>
          </header>
          <section
            v-if="members.length > 1 || (active.container && members.length)"
            class="relations"
            aria-label="词条变体"
          >
            <Variants
              :active="active"
              :members="members"
              :index="index"
              @select="openEntry(index.get($event)!, true)"
            />
          </section>
          <section v-if="active.forwardTemplate || active.users?.length" class="relations" aria-label="引用模板">
            <RelationRow v-if="active.forwardTemplate" label="指定模板"
              :entries="lookup([active.forwardTemplate]).map(page => ({ page }))" @select="openEntry($event)" />
            <RelationRow v-if="active.users?.length" label="引用模板" :key="active.id"
              :entries="lookup(active.users).map(page => ({ page }))" @select="openEntry($event)" />
          </section>
          <section v-if="!active.operation && (active.origin || parents.length || related.length || citations.length || removals.length)" class="relations" aria-label="来源与派生">
            <RelationRow
              v-if="active.origin || parents.length"
              :key="mode + active.id"
              v-model:open="sourcesOpen"
              label="来源"
              :entries="parents"
              :current="active"
              :origin="active.origin"
              @select="go($event.id)"
            />
            <RelationRow
              v-if="related.length"
              label="派生"
              :current="active"
              :entries="related.map(page => ({ page }))"
              @select="openEntry($event)"
            />
            <RelationRow
              v-if="removals.length"
              label="移除"
              :entries="removals"
              @select="openEntry($event)"
            />
            <RelationRow
              v-for="{ direction, label, entries } in citations"
              :key="mode + active.id + direction"
              :current="active"
              :label="label"
              :entries="entries"
              @select="openEntry($event)"
            />
          </section>
          <p v-if="!mode && error" role="alert">完整索引加载失败，搜索和伤害联动暂不可用。<button @click="sync()">重试</button></p>
          <span v-else-if="!mode" class="loading-spinner" role="status" aria-label="正在加载完整索引"></span>
          <SurfaceReactions v-if="active.operation" :key="active.id" :entry="active" :index="index" @select="go($event)">
            <template #operationSources>
              <RelationRow
                v-if="parents.length"
                :key="mode + active.id"
                v-model:open="sourcesOpen"
                label="来源"
                :entries="parents"
                :current="active"
                @select="go($event.id)"
              />
            </template>
            <template #adjacencyNotes>
              <div v-bug-notes="active.id" role="note" class="entry-notes" aria-label="词条说明" />
            </template>
          </SurfaceReactions>
          <CodeViewer v-else-if="!active.operation"
            :partial="!mode"
            :entry="active"
            :index="index"
            :mode="mode || requestedMode"
            @select="go($event)"
          >
            <template #after-description>
              <StatusPairs v-if="mode && active.t === '状态'" :key="active.id" :entry="active" :index="index" @select="go($event)" />
              <SurfaceReactions v-if="active.surface" :key="active.id" :entry="active" :index="index" @select="go($event)" />
            </template>
            <template #notes>
              <div
                :key="'notes-' + mode + active.id"
                v-bug-notes="active.statsId || active.id"
                role="note"
                class="entry-notes"
                aria-label="词条说明"
              />
            </template>
            <ItemSkills
              v-if="itemSkills.length"
              :key="mode + active.id"
              :skills="itemSkills"
              :item="active"
              @open="openEntry"
            />
            <p v-for="(line, i) of active.desc" :class="{ lore: itemSkills.length }" v-growth="[line, active.descGrowth?.[i] ?? undefined, active.descParams?.[i]]" />
          </CodeViewer>
        </div>
      </article>
    </div>
  </main>
</template>
