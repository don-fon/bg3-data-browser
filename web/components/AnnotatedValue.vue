<script setup lang="ts">
import { computed } from "vue";
import { annotationText } from "../../packages/entities/annotation.js";

const props = defineProps<{ value: string; text?: string; title?: string; literal?: boolean; localized?: boolean }>();
const annotation = computed(() => props.localized ? annotationText(props.text) : props.text);
</script>

<template>
  <span class="annotated-value" :class="{ localized }">
    <span :class="{ literal }">{{ value }}</span>
    <span v-if="annotation" class="value-annotation" :class="{ 'field-translation': localized }"
      :title="title ?? '页面注释'">{{ annotation }}</span>
  </span>
</template>

<style scoped>
.annotated-value {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}
.annotated-value.localized {
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-xs);
}
.localized > span {
  max-width: 100%;
}
.annotated-value .literal {
  flex: none;
}
.value-annotation {
  min-width: 0;
  padding: 1px 7px;
  border-radius: 5px;
  background: #eef3f9;
  color: var(--text-secondary);
  font-size: var(--font-caption);
  line-height: 1.5;
  user-select: none;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
</style>
