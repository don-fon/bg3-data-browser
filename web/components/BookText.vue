<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ text: string }>();
// Only interpret the three formatting tags used by the game. Render all text via Vue.
const runs = computed(() => {
  let bold = false, italic = false;
  const parts = [];
  for (const token of props.text.replace(/<br>/gi, "\n").split(/(<\/?[bi]>)/i)) {
    switch (token.toLowerCase()) {
      case "<b>": bold = true; break;
      case "</b>": bold = false; break;
      case "<i>": italic = true; break;
      case "</i>": italic = false; break;
      default: if (token) parts.push({ text: token, bold, italic });
    }
  }
  return parts;
});
</script>

<template>
  <details class="description book-text" open>
    <summary>正文</summary>
    <div><span v-for="(run, i) in runs" :key="i" :class="{ bold: run.bold, italic: run.italic }">{{ run.text }}</span></div>
  </details>
</template>

<style scoped>
summary {
  cursor: pointer;
  font-weight: 600;
  color: #385982;
}
.book-text > div {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.9;
  max-width: 44em;
  margin: 12px auto 0;
}
.bold { font-weight: 700; }
.italic { font-style: italic; }
</style>
