<script setup lang="ts">
import { ref, onUnmounted } from "vue";
const props = defineProps<{ id: string; label?: string }>();
const message = ref("");
let timer: number | undefined;
onUnmounted(() => clearTimeout(timer));
async function copy() {
  try {
    await navigator.clipboard.writeText(props.id);
    message.value = "已复制";
  } catch {
    message.value = "复制失败";
  }
  clearTimeout(timer);
  timer = window.setTimeout(() => (message.value = ""), 1800);
}
</script>
<template>
  <button class="copy-text" :class="{ 'copy-id': !label }" :title="id" :aria-label="(label || '复制代码名') + ' ' + id" @click="copy">
    <code>{{ id }}</code>
    <svg v-if="!message" width="15" height="15" viewBox="0 0 20 20" fill="none"
      stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      <rect x="7" y="7" width="10" height="11" rx="2" />
      <path d="M13 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h1" />
    </svg>
    <strong role="status">{{ message }}</strong>
  </button>
</template>
<style scoped>
.copy-text {
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  padding: 3px 0;
  font-size: 13px;
  gap: 7px;
  color: #62728a;
  white-space: nowrap;
}
.copy-text:hover, .copy-text:focus-visible {
  color: #244e98;
  background: #e6eefb;
}
code {
  color: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
}
svg, strong {
  flex: none;
}
strong:empty {
  display: none;
}
</style>
