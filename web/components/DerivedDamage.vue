<script setup lang="ts">
import { useIcons } from "../shared/icons";
import { ref, shallowRef, watch } from "vue";
import type { Entry } from "../pages/explorer/catalog";
import { derivedDamage } from "../pages/explorer/page-damage";
import DamageLinks from "./DamageLinks.vue";
import EntityIcon from "./EntityIcon.vue";

const props = defineProps<{ entry: Entry; index: Map<string, Entry>; mode: string; preview: boolean; hasOwn: boolean }>();
defineEmits<{ select: [id: string] }>();
const groups = shallowRef<Awaited<ReturnType<typeof derivedDamage>>>([]);
const limit = 5;
const expanded = ref(false);
const error = ref("");
const icons = useIcons();

watch(() => [props.entry, props.mode] as const, async ([entry, mode], _, cleanup) => {
  let current = true;
  cleanup(() => { current = false; });
  groups.value = [];
  error.value = "";
  expanded.value = false;
  if (props.preview) return;
  try {
    const data = await derivedDamage(entry, props.index, mode === "honour");
    if (current) groups.value = data;
  } catch (e) {
    if (current) error.value = String(e);
  }
}, { immediate: true });
</script>

<template>
  <slot v-if="!groups.length" />
  <section v-else class="damage-summary" aria-label="伤害明细">
    <div v-if="hasOwn" class="effect"><slot /></div>
    <div class="derived-damage">
      <div v-for="{ page, links } in expanded ? groups : groups.slice(0, limit)" :key="page.id" class="effect">
        <DamageLinks :links="links" :index="index" :entry-id="entry.id" :mode="mode"
          :compact="false" show-conditions @select="$emit('select', $event)" />
        <div class="origin">
          <small>来自</small>
          <button type="button" class="definition" :title="page.code || page.id" @click="$emit('select', page.id)">
            <EntityIcon v-if="icons[page.icon]" :item="page" />
            <span>{{ page.n || page.id }}</span>
          </button>
        </div>
      </div>
      <button v-if="groups.length > limit" class="more" type="button" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? "收起" : "展开全部 " + groups.length + " 个派生词条" }}
      </button>
    </div>
  </section>
  <p v-if="error" role="alert">派生伤害加载失败，{{ error }}</p>
</template>

<style scoped>
.damage-summary { margin-top: 16px; container-type: inline-size; border: 1px solid var(--card-border); border-radius: 10px; overflow: hidden; }
.effect { display: grid; grid-template-columns: minmax(0, 1fr) min(21%, 170px); align-items: center; gap: var(--space-lg); padding: 0 13px; }
.effect + .effect, .effect + .derived-damage, .more { border-top: 1px solid var(--row-border); }
.effect:hover { background: var(--subtle-bg); }
.origin, .definition { display: flex; align-items: center; gap: var(--space-md); min-width: 0; }
.origin { padding-block: 9px; }
small { color: var(--text-secondary); flex: none; }
button { color: var(--text-link); background: none; padding: 0; font: inherit; }
button:hover { text-decoration: underline; }
.definition { text-align: left; overflow-wrap: anywhere; font-size: var(--font-compact); }
.definition .icon { width: 21px; height: 21px; flex: none; border-radius: 5px; }
.more { width: 100%; padding: 9px; font-size: var(--font-compact); }
@container (max-width: 650px) {
  .effect { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .origin { justify-content: end; padding-top: 0; }
}
</style>
