<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";
import catalog from "../../../src/source-categories.json";
const props = defineProps<{
  results: Entry[];
  index: Map<string, Entry>;
  hits: Map<string, Entry>;
  current?: Entry;
  term: string;
  kind: string;
}>();
defineEmits<{ select: [id: string] }>();
const order = new Map(
  [
    ...catalog.groups.flatMap((group) => [
      group.label,
      ...(group.children || []).map((child) => child.label),
    ]),
    "卷轴",
    "炼金材料",
    "食物与饮品",
    "书籍与信件",
    "容器",
    "其他物品",
    "营地服装",
    "营地鞋",
    "内衣",
    "乐器",
    "技能",
    "被动",
    "反应",
    "角色",
  ].map((name, i) => [name, i]),
);
type Group = {
  label: string;
  key: string;
  items: Entry[];
  count: number;
  children: Group[];
};
const sort = (a: Group, b: Group) =>
  (order.get(a.label) ?? 999) - (order.get(b.label) ?? 999) ||
  a.label.localeCompare(b.label, "zh-CN");
// Use the full catalog so filtering to one spell level keeps its heading.
const singleBranch = computed(() => {
  const branches = new Map<string, Set<string>>();
  for (const {
    path: [root, child],
  } of props.index.values()) {
    if (!child) continue;
    if (!branches.has(root)) branches.set(root, new Set());
    branches.get(root)!.add(child);
  }
  return new Set(
    [...branches]
      .filter(([, children]) => children.size === 1)
      .map(([root]) => root),
  );
});
const groups = computed(() => {
  const roots: Group[] = [],
    byPath = new Map<string, Group>();
  for (const row of props.results) {
    let siblings = roots,
      key = "";
    const path = singleBranch.value.has(row.path[0])
      ? row.path.slice(0, 1)
      : row.path;
    for (const label of path) {
      key += "/" + label;
      let g = byPath.get(key);
      if (!g) {
        g = { label, key, count: 0, items: [], children: [] };
        byPath.set(key, g);
        siblings.push(g);
      }
      g.count++;
      siblings = g.children;
    }
    byPath.get(key)!.items.push(row);
  }
  for (const group of roots) group.children.sort(sort);
  return roots.sort(sort);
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
  return x.classes[0] || props.index.get(origin || "")?.n || x.id;
}
const expanded = ref(new Set<string>()),
  collapsed = ref(new Set<string>()),
  limits = ref<Record<string, number>>({});
const filtered = computed(() => !!props.term || props.kind !== "全部");
const open = (key: string) =>
  filtered.value ? !collapsed.value.has(key) : expanded.value.has(key);
function toggle(key: string) {
  const set = filtered.value ? collapsed.value : expanded.value;
  if (set.has(key)) set.delete(key);
  else set.add(key);
}
watch(
  () => [props.term, props.kind],
  () => {
    collapsed.value.clear();
    limits.value = {};
  },
);
const pageSize = 50;
</script>
<template>
  <div v-for="group of groups" :key="group.key" class="category">
    <button
      class="group-heading"
      :aria-expanded="open(group.key)"
      @click="toggle(group.key)"
    >
      <span>{{ group.label }}</span><em>{{ group.count }}</em>
    </button>
    <div v-if="open(group.key)" :class="{ nested: group.children.length }">
      <div
        v-for="leaf of group.children.length ? group.children : [group]"
        :key="leaf.key"
      >
        <button
          v-if="leaf !== group"
          class="group-heading"
          :aria-expanded="open(leaf.key)"
          @click="toggle(leaf.key)"
        >
          <span>{{ leaf.label }}</span><em>{{ leaf.count }}</em>
        </button>
        <template v-if="open(leaf.key)">
          <button
            v-for="x of leaf.items.slice(0, limits[leaf.key] || pageSize)"
            :key="x.id"
            :aria-pressed="x.family === current?.family"
            @click="$emit('select', x.id)"
            :title="x.id"
          >
            <EntityIcon :item="x" /><span
              >{{ x.variant?.[1] || x.n }}
              <b
                class="variant-count"
                v-if="index.get(x.family)?.members.length"
                >{{ index.get(x.family)?.members.length }} 变体</b
              ><small class="matched" v-if="hits.has(x.id)"
                >{{
                  hits.get(x.id)?.family === x.family
                    ? "变体"
                    : hits.get(x.id)?.t
                }}
                · {{ hits.get(x.id)?.n }}</small
              ><small>{{ x.en || x.id }}</small
              ><small v-if="duplicates.has(x.n + '|' + x.t)">{{
                sourceLabel(x)
              }}</small></span
            ><em>{{ x.t }}</em>
          </button>
          <button
            class="more"
            v-if="leaf.count > (limits[leaf.key] || pageSize)"
            @click="
              limits[leaf.key] = (limits[leaf.key] || pageSize) + pageSize
            "
          >
            显示更多
          </button>
        </template>
      </div>
    </div>
  </div>
</template>
<style scoped>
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
