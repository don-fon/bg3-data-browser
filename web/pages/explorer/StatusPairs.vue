<script setup lang="ts">
import { computed, ref } from "vue";
import events from "../../../packages/entities/status-events.json";
import type { Entry } from "./catalog";
import { statusPairs } from "./status-pairs";
import EntityIcon from "../../components/EntityIcon.vue";
import ReactionTable from "./ReactionTable.vue";
import StatusName from "./StatusName.vue";
const props = defineProps<{ entry: Entry; index: Map<string, Entry> }>();
const emit = defineEmits<{ select: [id: string] }>();
const kind = ref("Character");
const types = [
  ["Character", "角色"],
  ["Item", "物品"],
];
const relevant = computed(() => {
  const id = props.entry.id;
  const reverse = events.filter((e) => e.incoming === id);
  return events
    .filter(
      (e) =>
        e.incoming === id ||
        reverse.some(
          (other) =>
            other.target === e.target &&
            other.cases.some((c) =>
              c.tests.some(
                ([test, v]) => test.endsWith("HasStatus") && v === e.incoming,
              ),
            ),
        ) ||
        e.cases.some(
          (c) =>
            c.result === id ||
            c.remove.includes(id) ||
            c.tests.some(([test, v]) => test.endsWith("HasStatus") && v === id),
        ),
    )
    .sort((a, b) => Number(b.incoming === id) - Number(a.incoming === id));
});
const tabs = computed(() =>
  types
    .map(([key, label]) => ({
      key,
      label,
      pairs: statusPairs(
        props.entry.id,
        relevant.value.filter((e) => e.target === key),
      ),
    }))
    .filter((tab) => tab.pairs.length),
);
const active = computed(
  () => tabs.value.find((tab) => tab.key === kind.value) ?? tabs.value[0],
);
</script>
<template>
  <section class="status-events" aria-label="状态转化" v-if="active">
    <header>
      <strong>状态转化</strong>
      <button
        v-for="{ key, label } of tabs"
        :key="key"
        :aria-pressed="active.key === key"
        @click="kind = key"
      >
        {{ label }}
      </button>
    </header>
    <ReactionTable :rows="active.pairs" :labels="['已有状态', '新施加', '结果']"
      :row-title="row => row.events.join(' / ')" v-slot="{ row, pos, result }">
      <template v-for="id in [[row.before, row.incoming, row.result][pos]]" :key="id">
        <span v-if="!id || id === 'unchanged'" class="neutral">{{ id ? "无直接转化" : "相互抵消" }}</span>
        <template v-else>
          <EntityIcon v-if="index.get(id)?.icon" :item="index.get(id)!" />
          <StatusName :id="id" :index="index" :current="entry.id" @select="emit('select', $event)" />
          <small v-if="result && row.turns !== null">{{ row.turns }} 回合</small>
        </template>
      </template>
    </ReactionTable>
  </section>
</template>
<style scoped src="./reaction-tabs.css"></style>
