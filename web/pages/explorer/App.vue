<script setup lang="ts">
import { ref, shallowRef, computed, watch } from "vue";
import { catalog, normalize, type Entry } from "./catalog";
import { navigate, type Visit, type Navigation } from "./visits";
import { directRelations } from "./derivation";
import { sourcePages } from "./source-pages";
import { searchEntries } from "./search";
import { graph } from "../../shared/display";
import EntityIcon from "../../components/EntityIcon.vue";
import Sources from "./Sources.vue";
import ItemSkills from "./ItemSkills.vue";
import Variants from "./Variants.vue";
import CategoryList from "./CategoryList.vue";
import CodeViewer from "../../components/CodeViewer.vue";
const route = () => new URLSearchParams(location.hash.slice(1));
const mode = ref(""),
  root = ref(""),
  selected = ref(""),
  query = ref(""),
  hidden = ref(false),
  sourcesOpen = ref(false),
  error = ref("");
const index = shallowRef(new Map<string, Entry>());
const panel = ref<HTMLElement>(),
  list = ref<HTMLElement>();
const home = "UND_SwordInStone";
const visits = shallowRef<Visit[]>([]);
const cursor = computed(() =>
  visits.value.findIndex((x) => x.selected === selected.value),
);
let generation = 0;
async function sync(action: Navigation = "restore") {
  const previous =
    action === "restore"
      ? ((history.state?.visits ?? []) as Visit[])
      : visits.value;
  const at = cursor.value;
  const token = ++generation,
    p = route(),
    rule = p.get("mode") === "standard" ? "standard" : "honour";
  try {
    error.value = "";
    if (mode.value !== rule) {
      const data = await catalog(rule);
      if (token !== generation) return;
      index.value = data;
      mode.value = rule;
    }
    const id = p.get("id") || home;
    const requested = p.get("ability") || id;
    const child = index.value.get(requested);
    const linked = child?.owners.some((path) => path.includes(id));
    // Old links may point to a power previously nested under a transformation.
    const power = [child?.id, ...(child?.owners.map((p) => p[0]) || [])].find(
      (k) => k && index.value.get(k)?.path[0] === "夺心魔威能",
    );
    const redirectPower =
      requested !== id &&
      !linked &&
      power &&
      !index.value.get(id)?.g.includes(requested);
    const local =
      requested !== id &&
      !index.value.get(id)?.owners.length &&
      (linked || index.value.get(id)?.g.includes(requested));
    const owner =
      !local &&
      !hidden.value &&
      (redirectPower
        ? power
        : linked
          ? child?.owners.find((path) => path.includes(id))?.[0]
          : index.value.get(id)?.owners[0]?.[0]);
    root.value = owner || id;
    selected.value = owner && !linked && !redirectPower ? id : requested;
    const visit = { root: root.value, selected: selected.value };
    const saved = navigate(previous, at, visit, action);
    visits.value = saved.filter(
      (x) => index.value.has(x.root) && index.value.has(x.selected),
    );
    const hash = owner
      ? "#" +
        new URLSearchParams({ mode: rule, id: owner, ability: selected.value })
      : location.hash;
    history.replaceState({ visits: visits.value }, "", hash || location.href);
    if (!index.value.has(id)) error.value = "当前规则下没有此定义 · " + id;
    if (panel.value) panel.value.scrollTop = 0;
  } catch (e) {
    error.value = String(e);
  }
}
window.addEventListener("hashchange", () => sync());
sync();
function go(
  id: string,
  ability = "",
  rule = mode.value,
  action: Navigation = "open",
) {
  const hash =
    "#" + new URLSearchParams({ mode: rule, id, ability }).toString();
  if (hash !== location.hash) history.pushState(null, "", hash);
  void sync(action);
  if (innerWidth <= 760) panel.value?.parentElement?.scrollIntoView();
}
function revisit(v: Visit) {
  go(v.root, v.selected === v.root ? "" : v.selected);
}
const item = computed(() => index.value.get(root.value));
const active = computed(() => index.value.get(selected.value) || item.value);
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
function crumbName(v: Visit) {
  const x = index.value.get(v.selected);
  if (!x) return v.selected;
  return x.id === v.root ? x.n : x.role || x.n;
}
const lookup = (ids: string[]) =>
  ids.map((id) => index.value.get(id)).filter((x): x is Entry => !!x);
const featured = [
  home,
  "MAG_Giantslayer_Greatsword",
  "Target_Smite_Divine",
  "Projectile_EldritchBlast",
  "MAG_Spellbreaker_Battleaxe",
  "Interrupt_Smite_Divine",
];
const matches = computed(() =>
  searchEntries(index.value, query.value, hidden.value, featured),
);
const results = computed(() => matches.value.results);
function choose(id: string) {
  const hit = matches.value.selected.get(id);
  if (hit?.family === index.value.get(id)?.family && hit)
    go(hit.id, "", mode.value, "reset");
  else go(id, hit?.id, mode.value, "reset");
}
watch([query, hidden], () => {
  if (list.value) list.value.scrollTop = 0;
});
watch(hidden, (v) => {
  if (!v && item.value?.owners.length) {
    go(item.value.owners[0][0], item.value.id);
    return;
  }
  if (!v && item.value && (!item.value.v || !active.value?.v))
    go(item.value.v ? root.value : home);
});
// A page owner is a search and routing context only. The selected Stats
// definition alone determines its options and outgoing relationships.
const members = computed(() => {
  const row = active.value;
  if (!row) return [];
  const all = lookup(index.value.get(row.family)?.members || []);
  const choices = all.filter((x) => !x.container);
  return choices.length ? choices : all;
});
const containerCode = computed(() => {
  const row = active.value;
  return row && !row.container
    ? lookup(row.from).filter(
        (x) => x.container && x.family === row.family && x.g.includes(row.id),
      )
    : [];
});
const direct = computed(() => {
  const row = active.value;
  if (!row) return [];
  return directRelations(index.value, row, hidden.value);
});
const itemSkills = computed(() =>
  active.value && ["物品", "武器", "防具"].includes(active.value.t)
    ? direct.value.filter((x) => x.t === "技能")
    : [],
);
const related = computed(() =>
  direct.value.filter((entry) => !itemSkills.value.includes(entry)),
);
function openEntry(x: Entry, variant = false) {
  const context = item.value;
  const action = variant ? "variant" : "open";
  const local =
    context &&
    x !== context &&
    x.family !== context.family &&
    (context.g.includes(x.id) || x.owners.some((p) => p[0] === context.id));
  go(local ? context.id : x.id, local ? x.id : "", mode.value, action);
}
function relationLabel(x: Entry) {
  const same = related.value.filter((y) => y.n === x.n);
  const role =
    x.role && same.filter((y) => y.role === x.role).length === 1 ? x.role : "";
  if (role) return x.n === active.value?.n ? role : x.n + " · " + role;
  if (same.length > 1) {
    const suffix = x.variant?.slice(2).filter(Boolean).join(" · ");
    return (
      x.n +
      " · " +
      (suffix || (same.some((y) => y !== x && y.t === x.t) ? x.id : x.t))
    );
  }
  return x.n;
}
const parents = computed(() =>
  active.value && item.value
    ? sourcePages(index.value, active.value, item.value, hidden.value)
    : [],
);
</script>
<template>
  <nav class="topbar">
    <strong>博德之门 3</strong><b>代码查询</b
    ><a :href="graph(mode)">伤害联动图 ↗</a>
    <div class="modes">
      <button
        v-for="(name, key) of { honour: '荣誉', standard: '非荣誉' }"
        :aria-pressed="mode === key"
        @click="go(root, selected, key, 'variant')"
      >
        {{ name }}
      </button>
    </div>
  </nav>
  <main>
    <aside>
      <div class="controls">
        <input
          type="search"
          v-model="query"
          placeholder="搜索名称、分类或 ID"
          aria-label="搜索名称或 ID"
          autofocus
        />
        <div class="filters">
          <label
            ><input
              type="checkbox"
              role="switch"
              v-model="hidden"
            />包含隐藏内容</label
          >
          <small>{{ results.length.toLocaleString() }} 条结果</small>
        </div>
      </div>
      <div class="results" ref="list">
        <CategoryList
          :results="results"
          :index="index"
          :current="item"
          :term="normalize(query)"
          :hits="matches.selected"
          @select="choose"
        />
        <p v-if="!results.length && mode">没有匹配的条目</p>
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
                  <span class="crumb-label">{{ crumbName(v) }}</span>
                  <small class="crumb-type">{{
                    index.get(v.selected)?.t
                  }}</small>
                </span>
              </component>
            </li>
          </ol>
          <code
            v-if="hint"
            id="visit-code"
            role="tooltip"
            :style="{ '--hint-left': hint.left + 'px', top: hint.top + 'px' }"
            >{{ hint.id }}</code
          >
        </div>
      </nav>
      <article ref="panel">
        <p v-if="error" role="alert">{{ error }}</p>
        <div class="content" v-else-if="item && active">
          <header class="hero">
            <EntityIcon :item="active" />
            <div class="identity">
              <small>{{
                [
                  active.t,
                  ...(active.path[0] === "法术" ? [] : active.classes),
                  !active.v ? "隐藏内容" : "",
                ]
                  .filter(Boolean)
                  .join(" · ")
              }}</small>
              <h1>{{ active.n }}</h1>
              <span v-if="active.en && active.en !== active.n">{{
                active.en
              }}</span>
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
          <section
            v-if="related.length"
            class="relations"
            aria-label="相关词条"
          >
            <div class="relation-row">
              <span class="axis">相关词条</span>
              <div class="tabs choices">
                <button
                  v-for="x in related"
                  :key="x.id"
                  :title="x.id"
                  @click="openEntry(x)"
                >
                  <EntityIcon :item="x" /><span>{{ relationLabel(x) }}</span
                  ><small>{{ x.t }}</small>
                </button>
              </div>
            </div>
          </section>
          <section class="description">
            <code>{{ active.id }}</code>
            <p v-for="line of active.desc">{{ line }}</p>
            <ItemSkills
              v-if="itemSkills.length"
              :key="mode + active.id"
              :skills="itemSkills"
              @open="openEntry"
            />
            <div class="actions" v-if="active.graph.length">
              <a v-for="[key, name] of active.graph" :href="graph(mode, key)"
                >联动图 · {{ name }} ↗</a
              >
            </div>
            <details v-if="active.origin">
              <summary>来源 · {{ active.origin[0] }}</summary>
              <p>{{ active.origin[1] }}</p>
              <code style="white-space: pre-wrap; overflow-wrap: anywhere">{{
                active.origin[2]
              }}</code>
            </details>
            <Sources
              v-model:open="sourcesOpen"
              v-if="parents.length"
              :key="mode + active.id"
              :parents="parents"
              @select="go($event === item.family ? root : $event)"
            />
          </section>
          <CodeViewer
            :entry="active"
            :index="index"
            :mode="mode"
            @select="go($event)"
          />
          <details
            class="linked"
            v-for="x in containerCode"
            :key="'container-' + x.id"
          >
            <summary>
              技能组定义 <code>{{ x.id }}</code>
            </summary>
            <CodeViewer
              :entry="x"
              :index="index"
              :mode="mode"
              @select="go($event)"
            />
          </details>
        </div>
      </article>
    </div>
  </main>
</template>
