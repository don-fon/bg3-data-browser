<script setup lang="ts" generic="T">
defineProps<{ rows: T[]; labels: string[]; rowTitle?: (row: T) => string }>();
</script>
<template>
  <div class="equations" :class="{ unary: labels.length === 2 }">
    <div class="legend">
      <template v-for="(label, i) in labels" :key="i">
        <span v-if="i"></span><span>{{ label }}</span>
      </template>
    </div>
    <div v-for="(row, i) in rows" :key="i" class="equation line" :title="rowTitle?.(row)">
      <template v-for="(_, pos) in labels" :key="pos">
        <span v-if="pos" class="operator">{{ pos === labels.length - 1 ? "→" : "+" }}</span>
        <span class="term" :class="{ side: pos < labels.length - 1 }">
          <slot :row="row" :pos="pos" :result="pos === labels.length - 1" />
        </span>
      </template>
    </div>
  </div>
</template>
<style scoped>
.equations { font-size: var(--font-body); overflow-wrap: anywhere; }
.unary > div { grid-template-columns: minmax(0, 1fr) 32px minmax(0, 1fr); }
.term :deep(button:disabled) { font-weight: 700; color: var(--text-heading); cursor: default; }
.term :deep(button:has(.icon)) { display: inline-flex; align-items: center; gap: var(--term-gap); min-width: 0; }
.equation:last-child {
  border-bottom: 0;
}
.legend, .equation {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 24px minmax(0, 1fr) 32px minmax(
      0,
      var(--result-width, 1.25fr)
    );
  align-items: center;
  gap: var(--space-md);
  padding: 10px 16px;
  border-bottom: 1px solid var(--row-border);
}
.legend {
  background: var(--subtle-bg);
  padding-block: 7px;
  font-size: var(--font-compact);
  color: var(--text-secondary);
}
.operator {
  text-align: center;
  color: #7191bc;
  font-size: var(--font-title);
}
.term :deep(.neutral) {
  color: var(--text-secondary);
}
.term {
  display: flex;
  align-items: center;
  --term-gap: var(--space-md);
  gap: var(--term-gap);
  flex-wrap: wrap;
  min-width: 0;
}
.term :deep(.icon) {
  width: 24px;
  height: 24px;
  border-radius: 5px;
  flex: none;
  background-size: cover;
}
.term :deep(button) {
  font: inherit;
  background: none;
  color: var(--text-link);
  cursor: pointer;
  padding: 0;
  border: 0;
  text-align: left;
  overflow-wrap: anywhere;
}
.term :deep(button:hover:enabled) {
  text-decoration: underline;
}
.term :deep(small) {
  white-space: nowrap;
  background: var(--hover-bg);
  border-radius: 5px;
  padding: 2px 6px;
}
@media (max-width: 600px) {
  .legend, .equation {
    grid-template-columns: minmax(0, 1fr) 12px minmax(0, 1fr) 18px minmax(
        0,
        var(--result-width, 1.25fr)
      );
    padding: 9px 10px;
    gap: var(--space-xs);
    font-size: var(--font-compact);
  }
  .term {
    --term-gap: var(--space-xs);
  }
  .term :deep(.icon) {
    width: 18px;
    height: 18px;
  }
}
</style>
