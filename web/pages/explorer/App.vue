<script setup lang="ts">
import { ref, shallowRef, computed, watch } from "vue";
import { catalog, normalize, type Entry } from "./catalog";
import { derivation } from "./derivation";
import { sourcePages } from "./source-pages";
import { searchEntries } from "./search";
import { graph } from "../../shared/display";
import EntityIcon from "../../components/EntityIcon.vue";
import Sources from "./Sources.vue";
import Variants from "./Variants.vue";
import CategoryList from "./CategoryList.vue";
import CodeViewer from "../../components/CodeViewer.vue";
const route = () => new URLSearchParams(location.hash.slice(1));
const mode = ref(""),
  root = ref(""),
  selected = ref(""),
  query = ref(""),
  hidden = ref(false),
  error = ref("");
const index = shallowRef(new Map<string, Entry>());
const panel = ref<HTMLElement>(),
  list = ref<HTMLElement>();
const home = "UND_SwordInStone";
let generation = 0;
async function sync() {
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
    if (owner)
      history.replaceState(
        null,
        "",
        "#" +
          new URLSearchParams({
            mode: rule,
            id: owner,
            ability: selected.value,
          }),
      );
    if (!index.value.has(id)) error.value = "当前规则下没有此定义 · " + id;
    if (panel.value) panel.value.scrollTop = 0;
  } catch (e) {
    error.value = String(e);
  }
}
window.addEventListener("hashchange", sync);
sync();
function go(id: string, ability = "", rule = mode.value) {
  location.hash = new URLSearchParams({ mode: rule, id, ability }).toString();
  if (innerWidth <= 760) panel.value?.scrollIntoView();
}
const item = computed(() => index.value.get(root.value));
const active = computed(() => index.value.get(selected.value) || item.value);
const trail = computed(() => {
  if (!item.value || !active.value) return [];
  return derivation(index.value, item.value, active.value).filter(
    (x) => x === item.value || x === active.value || x.v || hidden.value,
  );
});
function crumbName(x: Entry) {
  if (x === item.value) return x.n;
  if (x.role) return x.role;
  return trail.value.some((y) => y !== x && y.n === x.n && !y.role)
    ? x.n + " · " + x.t
    : x.n;
}
const allowed = (x: Entry) => hidden.value || x.v;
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
  if (hit?.family === index.value.get(id)?.family && hit) go(hit.id);
  else go(id, hit?.id);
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
const familyOf = (row?: Entry) =>
  row ? index.value.get(row.family) : undefined;
const familyMembers = (x?: Entry) => lookup(familyOf(x)?.members || []);
const parentOptions = computed(() => {
  const all = familyMembers(item.value);
  const choices = all.filter((x) => !x.container);
  return choices.length ? choices : all;
});
const containerCode = computed(() => {
  if (item.value?.container) return [];
  const containers = familyMembers(item.value).filter((x) => x.container);
  const direct = containers.filter((x) => x.g.includes(root.value));
  if (direct.length) return direct;
  // Some spells have one shared container even for higher slots.
  return containers.filter(
    (x) =>
      x.g.some((id) => index.value.get(id)?.family === item.value?.family) &&
      (containers.length === 1 || x.variant?.[3] === item.value?.variant?.[3]),
  );
});
function effects(parent: Entry, effect: Entry) {
  const options = effect.variant ? familyMembers(effect) : [effect];
  return options.filter(
    (x) => allowed(x) && derivation(index.value, parent, x).length > 0,
  );
}
const members = computed(() => {
  if (!active.value || !item.value || active.value === item.value) return [];
  return effects(item.value, active.value);
});
function switchParent(id: string) {
  const parent = index.value.get(id),
    current = active.value;
  if (!parent || !current || current === item.value) return go(id);
  const options = effects(parent, current);
  const match =
    options.find((x) => x === current) ||
    options.find(
      (x) =>
        x.variant?.[2] === current.variant?.[2] &&
        x.variant?.[3] === current.variant?.[3],
    ) ||
    options[0];
  go(id, match?.id);
}
const abilities = computed(() => {
  const row = item.value;
  if (!row) return [];
  const tabs = new Set<Entry>();
  for (const child of lookup(row.g)) {
    if (allowed(child)) tabs.add(child);
    if (child.container)
      for (const spell of lookup(child.g)) if (allowed(spell)) tabs.add(spell);
  }
  for (const skill of row.skills) tabs.add(skill);
  for (const status of row.statuses) tabs.add(status);
  // Intermediate passives remain available in the selected effect's code chain.
  const via = new Set(
    row.statuses.flatMap((s) =>
      s.owners
        .filter((p) => p[0] === row.id && row.t === "状态")
        .map((p) => p[1]),
    ),
  );
  const groups = new Map<string, Entry>();
  for (const x of tabs) {
    if (
      x.family === row.family ||
      (via.has(x.id) && x.t === "被动" && x !== active.value)
    )
      continue;
    if (!groups.has(x.family) || x === active.value) groups.set(x.family, x);
  }
  if (active.value && groups.has(active.value.family))
    groups.set(active.value.family, active.value);
  return [...groups.values()];
});
const showAbilities = computed(
  () =>
    abilities.value.length > 0 &&
    !(
      abilities.value.length === 1 &&
      abilities.value[0] === active.value &&
      active.value?.t === "状态" &&
      trail.value.length > 0
    ),
);
const inlineEffects = computed(
  () =>
    item.value?.t === "状态" &&
    abilities.value.some(
      (x) => x.t === "状态" && x.owners.some((p) => p[0] === root.value),
    ),
);
const actions = computed(() =>
  inlineEffects.value
    ? abilities.value
    : abilities.value.filter((x) => x.t !== "状态"),
);
const statuses = computed(() =>
  inlineEffects.value ? [] : abilities.value.filter((x) => x.t === "状态"),
);
function statusName(x: Entry) {
  const same = statuses.value.filter((y) => y.n === x.n);
  if (
    x.role &&
    (x.n === item.value?.n || same.length > 1 || item.value?.t === "状态") &&
    same.filter((y) => y.role === x.role).length === 1
  )
    return x.role;
  if (same.length > 1) return x.n + " · " + x.id;
  return x.n === item.value?.n ? "附加状态" : x.n;
}
const parents = computed(() =>
  active.value && item.value
    ? sourcePages(index.value, active.value, item.value, hidden.value)
    : [],
);
const chain = computed(() => {
  const row = active.value;
  if (!row || row === item.value) return [];
  const seen = new Set([row.id, root.value]);
  const out: Entry[] = [];
  const paths = row.owners.filter((path) => path[0] === root.value);
  const viaIds =
    (paths.length
      ? [...new Set(paths.flatMap((path) => path.slice(1)))]
      : undefined) ??
    abilities.value
      .filter((e) => e.container && e.g.includes(row.id))
      .map((e) => e.id);
  for (const via of lookup(viaIds)) {
    seen.add(via.id);
    out.push(via);
  }
  function walk(e: Entry, depth: number) {
    if (depth > 6) return;
    for (const child of lookup(e.g)) {
      if (seen.has(child.id) || out.length >= 40) continue;
      seen.add(child.id);
      out.push(child);
      walk(child, depth + 1);
    }
  }
  walk(row, 0);
  return out;
});
const compactName = (x: Entry) =>
  x.n.startsWith(item.value?.n + "：")
    ? x.n.slice(item.value!.n.length + 1)
    : x.n;
</script>
<template>
  <nav>
    <strong>博德之门 3</strong><b>代码查询</b
    ><a :href="graph(mode)">伤害联动图 ↗</a>
    <div class="modes">
      <button
        v-for="(name, key) of { honour: '荣誉', standard: '非荣誉' }"
        :aria-pressed="mode === key"
        @click="go(root, selected, key)"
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
    <article ref="panel">
      <p v-if="error" role="alert">{{ error }}</p>
      <div class="content" v-else-if="item && active">
        <header class="hero">
          <EntityIcon :item="item" />
          <div>
            <small>{{
              [item.t, ...item.classes, !item.v ? "隐藏内容" : ""]
                .filter(Boolean)
                .join(" · ")
            }}</small>
            <h1>
              <button
                v-if="active !== item && !trail.length"
                class="root-name"
                @click="go(root)"
              >
                {{ item.variant?.[1] || item.n }}
              </button>
              <template v-else>{{ item.variant?.[1] || item.n }}</template>
            </h1>
            <span>{{ item.en }}</span>
          </div>
        </header>
        <section
          v-if="
            parentOptions.length > 1 || (item.container && parentOptions.length)
          "
          class="relations"
          aria-label="技能版本"
        >
          <Variants
            :active="item"
            :members="parentOptions"
            :index="index"
            @select="switchParent"
          />
        </section>
        <nav v-if="trail.length" class="trail" aria-label="衍生路径">
          <ol>
            <li v-for="x in trail" :key="x.id">
              <span v-if="x === active" :title="x.id" aria-current="page">{{
                crumbName(x)
              }}</span>
              <button
                v-else
                :title="x.id"
                @click="go(root, x === item ? '' : x.id)"
              >
                {{ crumbName(x) }}
              </button>
            </li>
          </ol>
        </nav>
        <section
          v-if="showAbilities || members.length > 1"
          class="relations"
          aria-label="词条关系"
        >
          <div class="relation-row" v-if="showAbilities">
            <span class="axis">词条</span>
            <div
              class="tabs choices"
              :class="{ 'status-tabs': !actions.length && statuses.length }"
            >
              <button
                v-for="x of actions.length ? [] : statuses"
                :key="x.id"
                :title="x.id"
                @click="go(root, x.id)"
                :aria-pressed="x === active"
              >
                <EntityIcon :item="x" /><span>{{ statusName(x) }}</span
                ><small>状态</small>
              </button>
              <button
                v-for="x of actions"
                :key="x.id"
                :title="x.id"
                @click="go(root, x.id)"
                :aria-pressed="x === active"
              >
                <EntityIcon :item="x" /><span>{{
                  x.role ||
                  (x.n === item.n && x.id.includes("_Destroy_")
                    ? "破碎效果"
                    : compactName(x))
                }}</span>
                <small
                  v-if="!x.role && actions.some((a) => a !== x && a.n === x.n)"
                  >{{ x.id.match(/_(D\d+)$/)?.[1].toLowerCase() || x.t }}</small
                >
              </button>
            </div>
          </div>
          <div class="relation-row" v-if="statuses.length && actions.length">
            <span class="axis">状态</span>
            <div class="tabs status-tabs" aria-label="附属状态">
              <button
                v-for="x of statuses"
                :key="x.id"
                :title="x.id"
                @click="go(root, x.id)"
                :aria-pressed="x === active"
              >
                <EntityIcon :item="x" />{{ statusName(x) }}
              </button>
            </div>
          </div>
          <Variants
            :active="active"
            :index="index"
            :members="members"
            @select="go(root, $event)"
          />
        </section>
        <section class="description">
          <h2 v-if="active !== item" class="selected-effect">
            <EntityIcon :item="active" />{{ active.n
            }}<small>{{ active.t }}</small>
          </h2>
          <code>{{ active.id }}</code>
          <p v-for="line of active.desc">{{ line }}</p>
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
            v-if="parents.length"
            :key="mode + active.id"
            :parents="parents"
            @select="go($event === item.family ? root : $event)"
          />
        </section>
        <CodeViewer :entry="active" :index="index" :mode="mode" />
        <details
          class="linked"
          v-for="x in containerCode"
          :key="'container-' + x.id"
        >
          <summary>
            技能组定义 <code>{{ x.id }}</code>
          </summary>
          <CodeViewer :entry="x" :index="index" :mode="mode" />
        </details>
        <template v-if="chain.length"
          ><h2>关联实现</h2>
          <details class="linked" v-for="x of chain" :key="x.id">
            <summary>
              <EntityIcon :item="x" /><span
                >{{ x.n }} <code v-if="x.n !== x.id">{{ x.id }}</code></span
              ><small>{{ x.t }}</small>
            </summary>
            <button
              v-if="
                item.g.includes(x.id) || x.owners.some((p) => p[0] === root)
              "
              @click="go(root, x.id)"
            >
              页内查看
            </button>
            <button v-else @click="go(x.id)">单独查看 ↗</button>
            <CodeViewer :entry="x" :index="index" :mode="mode" /></details
        ></template>
      </div>
    </article>
  </main>
</template>
