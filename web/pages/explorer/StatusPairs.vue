<script setup lang="ts">
import { computed, ref } from "vue";
import events from "../../../packages/entities/status-events.json";
import type { Entry } from "./catalog";
import { statusPairs } from "./status-pairs";
import EntityIcon from "../../components/EntityIcon.vue";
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
    <div class="equations">
      <div class="equation legend">
        <span>已有状态</span><span></span><span>新施加</span><span></span
        ><span>结果</span>
      </div>
      <div
        class="equation"
        v-for="row of active.pairs"
        :key="JSON.stringify(row)"
        :title="row.events.join(' / ')"
      >
        <template
          v-for="(id, i) of [row.before, row.incoming, row.result]"
          :key="i"
        >
          <span v-if="i" class="operator">{{ i === 1 ? "+" : "→" }}</span>
          <span v-if="!id || id === 'unchanged'" class="neutral">{{
            id ? "无直接转化" : "相互抵消"
          }}</span>
          <span v-else class="term">
            <EntityIcon v-if="index.get(id)?.icon" :item="index.get(id)!" />
            <StatusName
              :id="id"
              :index="index"
              :current="entry.id"
              @select="emit('select', $event)"
            />
            <small v-if="i === 2 && row.turns !== null"
              >{{ row.turns }} 回合</small
            >
          </span>
        </template>
      </div>
    </div>
  </section>
</template>
<style scoped>
header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 11px 16px;
  font-size: 14px;
  border-bottom: 1px solid #e1e9f5;
}
header strong {
  margin-right: auto;
  font-size: 15px;
}
header button {
  padding: 5px 9px;
  border: 0;
  background: transparent;
  color: #455f86;
  cursor: pointer;
  border-radius: 6px;
  font: inherit;
}
header button:hover,
header button[aria-pressed="true"] {
  background: #eaf1ff;
  color: #2054b7;
}
header button[aria-pressed="true"] {
  font-weight: 600;
}
.status-events {
  font-size: 14px;
  overflow-wrap: anywhere;
}
.equation:last-child {
  border-bottom: 0;
}
.equation {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 24px minmax(0, 1fr) 32px minmax(
      0,
      1.25fr
    );
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #edf1f8;
}
.legend {
  background: #f6f9fd;
  padding-block: 7px;
  font-size: 13px;
  color: #546c91;
}
.operator {
  text-align: center;
  color: #7191bc;
  font-size: 18px;
}
.neutral {
  color: #526987;
}
.term {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  min-width: 0;
}
.term :deep(.icon) {
  width: 24px;
  height: 24px;
  border-radius: 5px;
  flex: none;
  background-size: cover;
}
.term :deep(button) {
  font: inherit;
  background: none;
  color: #2155b2;
  cursor: pointer;
  padding: 0;
  border: 0;
  text-align: left;
  overflow-wrap: anywhere;
}
.term :deep(button:hover) {
  text-decoration: underline;
}
.term small {
  white-space: nowrap;
  background: #edf3fc;
  border-radius: 5px;
  padding: 2px 6px;
}
@media (max-width: 600px) {
  .equation {
    grid-template-columns: minmax(0, 1fr) 12px minmax(0, 1fr) 18px minmax(
        0,
        1.25fr
      );
    padding: 9px 10px;
    gap: 4px;
    font-size: 13px;
  }
  .term {
    gap: 4px;
  }
  .term :deep(.icon) {
    width: 18px;
    height: 18px;
  }
}
</style>
