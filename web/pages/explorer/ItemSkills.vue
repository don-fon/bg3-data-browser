<script setup lang="ts">
import { vGrowth } from "../../shared/growth";
import { growthLabel } from "../../../packages/damage/growth.js";
import { computed } from "vue";
import type { Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";
const props = defineProps<{ item: Entry; skills: Entry[] }>();
defineEmits<{ open: [skill: Entry] }>();
const passives = computed(() => props.skills.filter((x) => x.t === "被动"));
const actions = computed(() =>
  props.skills.filter(
    (x) =>
      x.t === "技能" &&
      !props.item.useEffects?.includes(x.id) &&
      !props.item.throwEffects?.includes(x.id) &&
      !props.item.explosionEffects?.includes(x.id),
  ),
);
const effects = computed(() =>
  [
    {
      label: "使用效果",
      entries: props.skills.filter((x) =>
        props.item.useEffects?.includes(x.id),
      ),
    },
    {
      label: "投掷效果",
      entries: props.skills.filter((x) =>
        props.item.throwEffects?.includes(x.id),
      ),
    },
    {
      label: "爆炸效果",
      entries: props.skills.filter((x) => props.item.explosionEffects?.includes(x.id)),
    },
  ].filter((group) => group.entries.length),
);
const paragraphs = (x: Entry) =>
  x.desc.flatMap((line, i) => {
    let offset = 0, cursor = 0;
    return line.trim().split(/\n\s*\n/).filter(Boolean).map(text => {
      const start = offset;
      offset += text.split(growthLabel).length - 1;
      const pos = line.indexOf(text, cursor);
      cursor = pos + text.length;
      const params = x.descParams?.[i]?.filter(([a,b]) => a >= pos && b <= cursor)
        .map(([a,b,token,raw]): [number,number,string,string] => [a-pos,b-pos,token,raw]);
      return { text, growth: x.descGrowth?.[i]?.slice(start, offset), params };
    });
  });
</script>
<template>
  <section class="item-skills" aria-label="物品技能">
    <div v-for="group in effects" :key="group.label" class="effect">
      <div v-for="x in group.entries" :key="x.id">
        <div class="effect-heading">
          <button
            :title="x.id"
            :class="{ 'open-skill': x.t === '技能' }"
            @click="$emit('open', x)"
          >
            <EntityIcon v-if="x.t === '技能' && x.icon" :item="x" />{{ x.n }}
          </button>
          <small>{{ group.label }}</small>
        </div>
        <div v-if="x.t === '状态' && x.desc.length" class="effect-text">
          <p v-for="(paragraph, i) in paragraphs(x)" :key="i" v-growth="[paragraph.text, paragraph.growth, paragraph.params]" />
        </div>
      </div>
    </div>
    <div v-for="x in passives" :key="x.id" class="passive">
      <button :title="x.id" @click="$emit('open', x)">
        {{ x.n }}
      </button>
      <span v-for="(line, i) in x.desc" :key="i" v-growth="[line, x.descGrowth?.[i] ?? undefined, x.descParams?.[i]]" />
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
  gap: var(--space-lg);
  margin-top: 12px;
  overflow-wrap: anywhere;
}
.effect {
  display: grid;
  gap: var(--space-md);
}
.effect-heading {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}
.effect-heading small {
  border-radius: 4px;
  background: #f0f4fa;
  color: var(--text-secondary);
  font-size: var(--font-caption);
  padding: 1px 6px;
  flex-shrink: 0;
}
.effect-heading button {
  padding: 0;
  background: transparent;
  font-size: var(--font-emphasis);
  text-align: left;
}
.effect-heading button:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.effect-text {
  margin-top: 6px;
}
.effect-text p {
  margin: 0;
  line-height: 1.7;
}
.effect-text p + p {
  margin-top: 4px;
}
.actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md);
}
button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-md);
  vertical-align: middle;
  color: var(--text-link);
  font-weight: 600;
  background: var(--action-bg);
}
button:hover {
  background: var(--action-hover);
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
