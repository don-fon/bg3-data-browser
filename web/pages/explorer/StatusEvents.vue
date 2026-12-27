<script setup lang="ts">
import { computed, ref } from "vue";
import events from "../../../packages/entities/status-events.json";
import type { Entry } from "./catalog";
const props = defineProps<{ entry: Entry; index: Map<string, Entry> }>();
defineEmits<{ select: [id: string] }>();

// Only the argument of Fetch*ApplyStatusData identifies the incoming status.
// Event names, conditions and return values can refer to other statuses.
const handlers = computed(() =>
  events.filter((e) => e.incoming === props.entry.id),
);
const selected = ref("");
const current = computed(
  () =>
    handlers.value.find((e) => e.event === selected.value) ?? handlers.value[0],
);
const tokens = computed(() =>
  (current.value?.code ?? "").split(/(\b[A-Z][A-Z_0-9]+\b)/).map((text) => {
    const page = props.index.get(text);
    return {
      text,
      link: page?.t === "状态" && text !== props.entry.id ? page : undefined,
    };
  }),
);
</script>
<template>
  <section
    v-if="current"
    class="code-card status-script"
    aria-label="gameScript"
  >
    <header>
      <strong>gameScript</strong>
      <span>{{ current.source }}</span>
    </header>
    <div v-if="handlers.length > 1" class="events">
      <button
        v-for="e of handlers"
        :key="e.event"
        :aria-pressed="current === e"
        :title="e.event"
        @click="selected = e.event"
      >
        {{ e.target === "Character" ? "角色" : "物品" }} · {{ e.event }}
      </button>
    </div>
    <pre><template v-for="({text,link}, i) in tokens" :key="i"><button v-if="link" class="code-id" :title="link.n" @click="$emit('select',link.id)">{{ text }}</button><template v-else>{{ text }}</template></template></pre>
  </section>
</template>
<style scoped>
header,
.events {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 14px;
  padding: 9px 20px;
  font-size: 12px;
  color: #516786;
  overflow-wrap: anywhere;
}
header {
  background: #f4f7fc;
}
strong {
  color: #244b8d;
}
.events {
  gap: 6px;
  padding: 10px 16px;
  border-bottom: 1px solid #e5ebf5;
}
.events button {
  padding: 5px 8px;
  border-radius: 6px;
  font: inherit;
  color: #516786;
  background: #f5f8fc;
  overflow-wrap: anywhere;
}
.events button:hover,
.events button[aria-pressed="true"] {
  background: #e6efff;
  color: #214fa5;
}
pre {
  margin: 0;
  padding: 16px 20px;
  font: 13px/1.65 monospace;
  tab-size: 2;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.code-id {
  font: inherit;
  padding: 0;
  color: #2457ae;
  text-decoration: underline;
  text-underline-offset: 3px;
  overflow-wrap: anywhere;
}
</style>
