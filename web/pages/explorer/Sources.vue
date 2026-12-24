<script setup lang="ts">
import { ref, computed } from "vue";
import EntityIcon from "../../components/EntityIcon.vue";
import { normalize, type Entry } from "./catalog";
const props = defineProps<{ parents: { page: Entry; summoned: boolean }[] }>();
defineEmits<{ select: [id: string] }>();
const open = defineModel<boolean>("open", { required: true });
const query = ref("");
const visible = computed(() =>
  props.parents.filter(({ page }) =>
    page.search.includes(normalize(query.value)),
  ),
);
const name = (x: Entry) =>
  x.origin && !x.v ? x.origin[0] + " · " + x.id : x.variant?.[1] || x.n;
const duplicates = computed(() => {
  const seen = new Set<string>(),
    dups = new Set<string>();
  for (const { page } of props.parents) {
    const n = name(page);
    if (seen.has(n)) dups.add(n);
    seen.add(n);
  }
  return dups;
});
</script>
<template>
  <details class="sources" :open="open">
    <summary @click.prevent="open = !open">
      {{
        parents.length === 1 && parents[0].page.origin
          ? "来源 · " + parents[0].page.origin[0]
          : "相关来源"
      }}<b>{{ parents.length }}</b>
    </summary>
    <div v-if="parents.length > 12" class="source-filter">
      <input
        type="text"
        aria-label="筛选来源"
        placeholder="按名称或 ID 筛选来源"
        v-model="query"
      />
      <small>{{ visible.length }} / {{ parents.length }}</small>
    </div>
    <div class="source-grid">
      <button
        v-for="{ page: x, summoned } of visible"
        :key="x.id"
        @click="$emit('select', x.id)"
        :title="x.id"
      >
        <EntityIcon :item="x" /><span
          >{{ name(x) }}<small v-if="summoned">施加给召唤物</small
          ><small v-if="duplicates.has(name(x))">{{ x.id }}</small></span
        >
        <small>{{ x.t }}</small>
      </button>
    </div>
    <p v-if="!visible.length">没有匹配的来源</p>
  </details>
</template>
<style scoped>
.sources {
  border-top: 1px solid #e7ecf3;
  padding-top: 12px;
}
summary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 0;
  color: #344e73;
  font-weight: 600;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
summary:before {
  content: "";
  width: 6px;
  height: 6px;
  border: solid currentColor;
  border-width: 0 1.6px 1.6px 0;
  transform: rotate(-45deg);
  margin: 0 5px 0 2px;
}
[open] summary:before {
  transform: rotate(45deg) translateY(-2px);
}
summary b {
  font-size: 12px;
  background: #eff3fa;
  border-radius: 6px;
  padding: 0 6px;
  color: #50688c;
}
.source-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(236px, 100%), 1fr));
  gap: 5px;
  margin-top: 10px;
  max-height: 340px;
  overflow: auto;
  scrollbar-width: thin;
}
.source-grid button {
  display: flex;
  align-items: center;
  text-align: left;
  gap: 9px;
  padding: 7px;
  background: #f6f8fc;
  min-width: 0;
  color: #243c5e;
}
.source-grid button:hover {
  background: #e8f0ff;
}
.source-grid span:not(.icon) {
  flex: 1;
  min-width: 0;
}
.source-grid small {
  display: block;
  overflow-wrap: anywhere;
}
.source-filter {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
}
input {
  min-width: 0;
  flex: 1;
  padding: 7px 11px;
  border: 1px solid #dbe3ed;
  border-radius: 8px;
  background: #fafbfd;
}
</style>
