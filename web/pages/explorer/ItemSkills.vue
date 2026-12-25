<script setup lang="ts">
import { computed } from "vue";
import type { Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";
const props = defineProps<{ skills: Entry[] }>();
defineEmits<{ open: [skill: Entry] }>();
const passives = computed(() => props.skills.filter((x) => x.t === "被动"));
const actions = computed(() => props.skills.filter((x) => x.t === "技能"));
</script>
<template>
  <section class="item-skills" aria-label="物品技能">
    <div v-for="x in passives" :key="x.id" class="passive">
      <button :title="x.id" @click="$emit('open', x)">
        {{ x.n }}
      </button>
      <span v-for="line in x.desc" :key="line">{{ line }}</span>
    </div>
    <div v-if="actions.length" class="actions">
      <button
        v-for="x in actions"
        :key="x.id"
        class="open-skill"
        :title="x.id"
        @click="$emit('open', x)"
      >
        <EntityIcon :item="x" />{{ x.n }}
      </button>
    </div>
  </section>
</template>
<style scoped>
.item-skills {
  display: grid;
  gap: 12px;
  margin-top: 12px;
  overflow-wrap: anywhere;
}
.actions {
  margin-top: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  vertical-align: middle;
  color: #2859b8;
  font-weight: 600;
  background: #edf3ff;
}
button:hover {
  background: #dce9ff;
}
.passive {
  line-height: 1.8;
  white-space: pre-line;
}
.passive button {
  padding: 0;
  background: transparent;
  margin-right: 10px;
  font-size: inherit;
}
.passive button:hover {
  text-decoration: underline;
}
.passive > span + span {
  display: block;
}
</style>
