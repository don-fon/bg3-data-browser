<script setup lang="ts">
import { computed, ref } from "vue";
import type { Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";
const props = defineProps<{
  skills: Entry[];
}>();
defineEmits<{ open: [skill: Entry] }>();
const selected = ref("");
const skill = computed(
  () => props.skills.find((x) => x.id === selected.value) ?? props.skills[0],
);
</script>
<template>
  <section class="item-skills" aria-label="物品技能">
    <div class="heading">
      <strong v-if="skills.length > 1">物品技能</strong>
      <template v-else
        ><EntityIcon :item="skill" /><strong>{{ skill.n }}</strong></template
      >
      <button class="open-skill" @click="$emit('open', skill)">
        查看技能页 →
      </button>
    </div>
    <div
      class="tabs"
      v-if="skills.length > 1"
      role="group"
      aria-label="切换物品技能"
    >
      <button
        v-for="x in skills"
        :key="x.id"
        :title="x.id"
        :aria-pressed="x.id === skill.id"
        @click="selected = x.id"
      >
        <EntityIcon :item="x" />{{ x.n
        }}<small
          v-if="skills.some((other) => other !== x && other.n === x.n)"
          >{{ x.id }}</small
        >
      </button>
    </div>
    <p v-for="line in skill.desc">{{ line }}</p>
  </section>
</template>
<style scoped>
.item-skills {
  --tint: #315eb1;
  --soft: #eaf1ff;
  border-top: 1px solid #dce4ef;
  margin-top: 16px;
  padding-top: 14px;
  overflow-wrap: anywhere;
}
.heading,
.tabs {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}
.heading {
  margin-bottom: 12px;
  font-size: 16px;
}
.open-skill {
  margin-left: auto;
  color: #2859b8;
  font-size: 13px;
  background: #edf3ff;
}
.open-skill:hover {
  background: #dce9ff;
}
.tabs {
  padding: 0;
}
</style>
