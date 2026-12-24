<script setup lang="ts">
import { computed } from "vue";
import type { Entry } from "./catalog";
const props = defineProps<{
  active: Entry;
  members: Entry[];
  index: Map<string, Entry>;
}>();
defineEmits<{ select: [id: string] }>();
const branches = computed(() => {
  const map = new Map<string, Entry[]>();
  for (const row of props.members) {
    const branch = row.variant![2] || "基础";
    if (!map.has(branch)) map.set(branch, []);
    map.get(branch)!.push(row);
  }
  return map;
});
const current = computed(() =>
  props.members.includes(props.active)
    ? props.active.variant?.[2] || "基础"
    : "",
);
const options = computed(() => branches.value.get(current.value) || []);
function equivalent(rows: Entry[]) {
  return (
    rows.find((x) => x.variant![3] === props.active.variant![3]) || rows[0]
  );
}

const axis = computed(() => {
  const labels = options.value.map((x) => x.variant![3]);
  if (labels.every((s) => /^\d+(?:、\d+)*环$/.test(s))) return "环位";
  if (labels.every((s) => s.includes("级"))) return "等级";
  if (labels.every((s) => /^d\d+$/.test(s))) return "骰型";
  return "变体";
});
function choice(row: Entry) {
  const value = row.variant![3];
  if (value === "ClassSpell" && row.classes.length) return "职业法术";
  if (/^[a-z]+_\w+$/i.test(value)) {
    const names = new Set(
      ["Target_", "Shout_", "Projectile_", "WPN_"]
        .map((prefix) => props.index.get(prefix + value)?.n)
        .filter((n) => n && n !== row.n),
    );
    if (names.size === 1) return [...names][0];
  }
  return value;
}
</script>
<template>
  <div
    class="variants"
    v-if="members.length > 1 || (members.length === 1 && !current)"
  >
    <div class="relation-row" v-if="branches.size > 1 || !current">
      <span class="axis">{{
        branches.has("近战") && branches.has("远程") ? "施放方式" : "分支"
      }}</span>
      <div class="tabs" aria-label="施放方式">
        <button
          v-for="[label, rows] of branches"
          :key="label"
          :aria-pressed="current === label"
          @click="$emit('select', equivalent(rows).id)"
        >
          {{ label }}
        </button>
      </div>
    </div>
    <div class="relation-row" v-if="options.length > 1">
      <span class="axis">{{ axis }}</span>
      <div class="tabs" :class="{ steps: axis !== '变体' }" :aria-label="axis">
        <button
          v-for="row of options"
          :key="row.id"
          :title="row.id"
          :aria-pressed="row === active"
          @click="$emit('select', row.id)"
        >
          {{ choice(row) }}
        </button>
      </div>
    </div>
  </div>
</template>
