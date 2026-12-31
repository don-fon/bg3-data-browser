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
.equations { font-size: 14px; overflow-wrap: anywhere; }
.unary > div { grid-template-columns: minmax(0, 1fr) 32px minmax(0, 1fr); }
.term :deep(button:disabled) { font-weight: 700; color: #263e62; cursor: default; }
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
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #edf1f8;
}
.legend {
  background: #f6f9fd;
  padding-block: 7px;
  font-size: 13px;
  color: #546c91;
}
.operator {
  text-align: center;
  color: #7191bc;
  font-size: 18px;
}
.term :deep(.neutral) {
  color: var(--text-secondary);
}
.term {
  display: flex;
  align-items: center;
  --term-gap: 7px;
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
  color: #2155b2;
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
  background: #edf3fc;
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
    gap: 4px;
    font-size: 13px;
  }
  .term {
    --term-gap: 4px;
  }
  .term :deep(.icon) {
    width: 18px;
    height: 18px;
  }
}
</style>
