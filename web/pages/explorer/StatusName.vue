<script setup lang="ts">
import type { Entry } from "./catalog";
defineProps<{ id: string; current: string; index: Map<string, Entry> }>();
defineEmits<{ select: [id: string] }>();
</script>
<template>
  <strong v-if="id === current" :title="id">{{
    index.get(id)?.n || id
  }}</strong>
  <button
    v-else-if="index.get(id)?.t === '状态'"
    :title="id"
    @click="$emit('select', id)"
  >
    {{ index.get(id)?.n }}
  </button>
  <code v-else>{{ id }}</code>
</template>
