<script setup lang="ts">
import { computed } from "vue";
import type { Entry } from "../pages/explorer/catalog";
import type { formatLink } from "../pages/explorer/damage-links";
import { graph } from "../shared/display";

type Links = ReturnType<typeof formatLink>;
const props = defineProps<{
  links: Links;
  showConditions: boolean;
  mode: string;
  index: Map<string, Entry>;
  entryId: string;
}>();
defineEmits<{ select: [id: string] }>();
const groups = computed(() => {
  const byNode = new Map<string, Links>();
  for (const link of props.links) {
    if (!byNode.has(link.destination)) byNode.set(link.destination, []);
    byNode.get(link.destination)!.push(link);
  }
  return [...byNode].map(([name, rows]) => ({
    name, rows: rows.sort((a, b) => a.phase - b.phase),
    conditions: props.showConditions && rows.some(row => row.condition),
  }));
});
function tokens(condition: string, raw: string) {
  return condition.split(/([A-Za-z_][A-Za-z_0-9]*)/).filter(Boolean).map(text => ({
    text,
    link: text !== props.entryId && props.index.get(text)?.t === "状态" &&
      raw.split(/[^A-Za-z_0-9]+/).includes(text),
  }));
}
</script>

<template>
  <div v-if="links.length" class="actions damage-list" :class="{ compact: links.length === 1 }">
    <section v-for="{ name, rows, conditions } in groups" :key="name" class="damage-group">
      <h3 v-if="links.length > 1">{{ name }}</h3>
      <div v-for="row in rows"
        :key="JSON.stringify([row.key, row.raw, row.damage, row.timing])"
        class="damage-row" :class="{ conditional: conditions }">
        <a :href="graph(mode, row.key, name)" :title="row.name"
          :aria-label="[name, row.name, row.timing, row.damage, showConditions && row.condition].filter(Boolean).join(' · ')">
          <span v-if="links.length === 1">{{ name }}</span>
          <span class="damage-value">{{ row.damage || row.name }}</span>
          <span v-if="row.timing" class="damage-timing">{{ row.timing }}</span>
        </a>
        <span v-if="showConditions && row.condition" class="damage-condition" :title="row.raw">
          <template v-for="({text, link}, i) in tokens(row.condition, row.raw)" :key="i">
            <button v-if="link" type="button" class="status-link" @click="$emit('select', text)">{{ text }}</button>
            <template v-else>{{ text }}</template>
          </template>
        </span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.actions.damage-list { display: block; container-type: inline-size; }
.damage-group { border: 1px solid #dee7f4; border-radius: 10px; overflow: hidden; }
.damage-group + .damage-group { margin-top: 10px; }
.damage-group h3 {
  margin: 0; padding: 7px 13px; font-size: 13px; line-height: 1.6;
  background: #f3f7fc; color: #425e87; font-weight: 600;
}
.damage-row {
  display: grid; align-items: center; padding: 8px 13px;
  gap: 4px 16px; line-height: 1.6; font-size: 13px;
}
.damage-row.conditional { grid-template-columns: minmax(136px, 20%) minmax(0, 1fr); }
.damage-row + .damage-row { border-top: 1px solid #eaf0f7; }
.damage-row:hover { background: #f9fbff; }
.damage-list .damage-row a {
  justify-self: start; align-items: center; padding: 0; background: none;
  gap: 4px 8px; min-width: 0; overflow-wrap: anywhere;
}
.damage-list .damage-value { color: #2354ab; }
.damage-list .damage-condition {
  font-size: inherit; line-height: 1.65; text-wrap: wrap; word-break: normal; color: #485d7a;
}
.status-link {
  padding: 0; border-radius: 3px; color: #2859a8; text-decoration: underline; text-decoration-color: #bbcce8; text-underline-offset: 3px;
  font: 1em/1.5 Consolas, monospace;
  overflow-wrap: anywhere; max-width: 100%; text-align: left; vertical-align: baseline;
}
.status-link:hover { text-decoration-color: currentColor; }
.damage-timing { background: #edf2f7; color: #536981; font-size: 12px; border-radius: 4px; padding: 0 5px; }
.compact .damage-group { border: 0; overflow: visible; }
.compact .damage-row { display: inline-flex; flex-wrap: wrap; background: #edf3ff; border-radius: 6px; padding: 5px 10px; }
.compact .damage-condition { flex-basis: 100%; }
@container (max-width: 500px) {
  .damage-row.conditional { grid-template-columns: minmax(0, 1fr); }
}
</style>
