<script setup lang="ts">
import { ref, shallowRef, watch } from "vue";
import type { Entry } from "../pages/explorer/catalog";
import { derivedDamage } from "../pages/explorer/page-damage";
import DamageLinks from "./DamageLinks.vue";
import EntityIcon from "./EntityIcon.vue";

const props = defineProps<{ entry: Entry; index: Map<string, Entry>; mode: string }>();
defineEmits<{ select: [id: string] }>();
const groups = shallowRef<Awaited<ReturnType<typeof derivedDamage>>>([]);
const limit = 5;
const expanded = ref(false);
const error = ref("");
const icons = window.bg3Icons || {};

watch(() => [props.entry, props.mode] as const, async ([entry, mode], _, cleanup) => {
  let current = true;
  cleanup(() => { current = false; });
  groups.value = [];
  error.value = "";
  expanded.value = false;
  try {
    const data = await derivedDamage(entry, props.index, mode === "honour");
    if (current) groups.value = data;
  } catch (e) {
    if (current) error.value = String(e);
  }
}, { immediate: true });
</script>

<template>
  <p v-if="error" role="alert">派生伤害加载失败，{{ error }}</p>
  <section v-else-if="groups.length" class="derived-damage" aria-label="派生伤害">
    <header>
      <h2 class="damage-heading">派生伤害</h2>
      <button v-if="groups.length > limit" type="button" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? "收起" : "展开全部 " + groups.length + " 个词条" }}
      </button>
    </header>
    <div v-for="{ page, links } in expanded ? groups : groups.slice(0, limit)" :key="page.id" class="effect">
      <button type="button" class="definition" :title="page.code || page.id" @click="$emit('select', page.id)">
        <EntityIcon v-if="icons[page.icon]" :item="page" />
        <span>{{ page.n || page.id }}</span><small>{{ page.t }}</small>
      </button>
      <DamageLinks :links="links" :index="index" :entry-id="entry.id" :mode="mode"
        :compact="links.length === 1 && !links[0].condition" show-conditions @select="$emit('select', $event)" />
    </div>
  </section>
</template>

<style scoped>
.derived-damage { border: 1px solid #dbe5f5; border-radius: 12px; background: white; }
header, .effect { padding: 12px 16px; display: flex; align-items: center; gap: 12px; }
header { justify-content: space-between; }
header h2 { margin: 0; }
button { color: #2354ab; background: none; padding: 0; font: inherit; }
button:hover { text-decoration: underline; }
.effect { border-top: 1px solid #e6edf8; flex-wrap: wrap; }
.definition { display: flex; align-items: center; gap: 7px; text-align: left; overflow-wrap: anywhere; }
.definition .icon { width: 24px; height: 24px; flex: none; border-radius: 5px; }
small { color: #526987; flex: none; }
.effect .actions { margin: 0; min-width: 0; }
.effect .actions.compact { container-type: normal; }
.effect .actions:not(.compact) { flex-basis: 100%; }
</style>
