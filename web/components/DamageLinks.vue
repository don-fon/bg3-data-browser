<script setup lang="ts">
import type { formatLink } from "../pages/explorer/damage-links";
import { graph } from "../shared/display";
defineProps<{ links: ReturnType<typeof formatLink>; showConditions: boolean; mode: string }>();
</script>
<template>
  <div v-if="links.length" class="actions">
      <a v-for="{ key, name, destination, damage, condition, raw } in links"
        :key="key + ':' + destination + ':' + raw + ':' + damage" :href="graph(mode, key, destination)" :title="name"
        :aria-label="[destination, name, showConditions && condition, damage].filter(Boolean).join(' · ')">
        <span>{{ destination }}</span>
        <span class="damage-value">{{ damage }}</span>
        <span v-if="showConditions && condition" class="damage-condition" :title="raw">{{ condition }}</span>
      </a>
  </div>
</template>
