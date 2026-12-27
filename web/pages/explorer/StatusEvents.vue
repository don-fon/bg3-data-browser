<script setup lang="ts">
import { computed, ref } from "vue";
import events from "../../../packages/entities/status-events.json";
import type { Entry } from "./catalog";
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
  return events
    .filter(
      (e) =>
        e.incoming === id ||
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
  types.filter(([key]) => relevant.value.some((e) => e.target === key)),
);
const active = computed(
  () => tabs.value.find(([t]) => t === kind.value)?.[0] ?? tabs.value[0]?.[0],
);
const rules = computed(() =>
  relevant.value
    .filter((e) => e.target === active.value)
    .sort(
      (a, b) =>
        Number(b.incoming === props.entry.id) -
          Number(a.incoming === props.entry.id) ||
        a.incoming.localeCompare(b.incoming),
    ),
);
const selected = ref("");
const current = computed(
  () => rules.value.find((e) => e.event === selected.value) ?? rules.value[0],
);
const name = (id: string) => props.index.get(id)?.n || id;
const versions = (id: string) =>
  rules.value.filter((e) => e.incoming === id).length;
</script>
<template>
  <section class="status-events" aria-label="状态转化" v-if="current">
    <header>
      <strong>状态转化</strong>
      <button
        v-for="[key, label] of tabs"
        :key="key"
        :aria-pressed="active === key"
        @click="
          kind = key;
          selected = '';
        "
      >
        {{ label }}
      </button>
    </header>
    <div class="incoming">
      <span>新施加</span>
      <button
        v-for="e of rules"
        :key="e.event"
        :title="e.event"
        :aria-pressed="current === e"
        @click="selected = e.event"
      >
        {{ name(e.incoming)
        }}<small v-if="versions(e.incoming) > 1">
          {{
            e.event.endsWith("Dev")
              ? "SharedDev"
              : e.incoming === "DRUNK"
                ? e.event
                : "Shared"
          }}</small
        >
      </button>
    </div>
    <p v-if="versions(current.incoming) > 1">
      多个脚本事件监听同一状态。下表仅展示所选事件。
    </p>
    <div :key="current.event">
      <div class="event-row caption">
        <span>{{
          current.cases.length > 1
            ? "已有状态或条件（按顺序取首个匹配）"
            : "条件"
        }}</span
        ><span>移除</span><span>施加结果</span>
      </div>
      <div class="event-row" v-for="(c, i) of current.cases" :key="i">
        <div>
          <template v-for="([test, id], j) of c.tests" :key="j">
            <span v-if="j">{{ c.expr.includes("|") ? "或" : "且" }}</span>
            <span v-if="test === 'CharacterIsPlayer'">是玩家角色</span>
            <span v-else-if="test === 'IsTagged'"
              >具有 &lt;{{ id }}&gt; 标签</span
            >
            <template v-else>
              <span v-if="test === 'IsEqual'">脚本初始结果为</span>
              <span v-else-if="c.expr.includes('!c' + (j + 1))">没有</span>
              <StatusName
                :id="id"
                :index="index"
                :current="entry.id"
                @select="emit('select', $event)"
              />
            </template>
          </template>
          <span v-if="!c.tests.length">{{ i ? "其他情况" : "无条件" }}</span>
        </div>
        <div>
          <StatusName
            v-for="id of c.remove"
            :key="id"
            :id="id"
            :index="index"
            :current="entry.id"
            @select="emit('select', $event)"
          />
          <span v-if="!c.remove.length">—</span>
        </div>
        <div>
          <span v-if="!c.result">未赋值</span>
          <span v-else-if="c.result === 'null'">取消本次施加</span>
          <StatusName
            v-else
            :id="c.result"
            :index="index"
            :current="entry.id"
            @select="emit('select', $event)"
          />
          <small v-if="c.turns !== null">{{ c.turns }} 回合</small>
          <code v-for="extra of c.extra" :key="extra">{{ extra }}</code>
        </div>
      </div>
      <details>
        <summary>脚本依据 · {{ current.event }}</summary>
        <p>{{ current.source }} · 第 {{ current.line }} 行</p>
        <pre>{{ current.code }}</pre>
      </details>
    </div>
  </section>
</template>
<style scoped>
.status-events {
  border: 1px solid #dae4f4;
  border-radius: 12px;
  background: white;
  overflow: hidden;
  font-size: 14px;
  overflow-wrap: anywhere;
}
header,
.incoming,
.event-row > div {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
}
header,
.incoming,
.event-row,
summary,
p {
  padding: 11px 16px;
}
header {
  border-bottom: 1px solid #e1e9f5;
}
header strong {
  margin-right: auto;
  font-size: 15px;
}
button {
  padding: 5px 9px;
  border: 0;
  background: transparent;
  color: #455f86;
  cursor: pointer;
  border-radius: 6px;
  font: inherit;
}
button small {
  margin-left: 5px;
  font-weight: 400;
}
button:hover,
button[aria-pressed="true"] {
  background: #eaf1ff;
  color: #2054b7;
}
button[aria-pressed="true"] {
  font-weight: 600;
}
small {
  font-size: 12px;
  color: #567094;
}
.event-row {
  display: grid;
  grid-template-columns: 1.25fr 1fr 1fr;
  gap: 10px;
  border-bottom: 1px solid #edf1f8;
}
.event-row :deep(button) {
  font: inherit;
  color: #2155b2;
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
}
.event-row :deep(button:hover) {
  text-decoration: underline;
}
.caption,
summary,
p,
.incoming > span {
  font-size: 13px;
  color: #546c91;
}
.caption {
  background: #f5f8fd;
}
summary {
  cursor: pointer;
}
p {
  margin: 0;
  padding-top: 0;
}
pre {
  padding: 14px;
  background: #f6f9fd;
  overflow: auto;
  margin: 0;
  font-size: 13px;
  tab-size: 2;
}
@media (max-width: 600px) {
  .event-row {
    font-size: 13px;
    gap: 6px;
    padding: 10px;
  }
  .caption {
    font-size: 12px;
  }
}
</style>
