<script lang="ts">
import type { DirectoryRow } from "./directory";

export type Group = {
  tier: number;
  basis: string;
  label: string;
  key: string;
  items: DirectoryRow[];
  ids: Set<string>;
  children: Group[];
};
</script>

<script setup lang="ts">
import { matchLabels } from "./search";

defineProps<{ groups: Group[]; depth: number; open: (key: string) => boolean }>();
defineSlots<{ default(props: { group: Group }): any }>();
</script>

<template>
  <template v-for="(group, i) in groups" :key="group.key">
    <div v-if="!depth && groups[0].tier !== groups[groups.length - 1].tier &&
      groups[i - 1]?.tier !== group.tier" class="match-heading">{{ matchLabels[group.tier] }}</div>
    <div class="category" :class="{ nested: depth }" :style="{ '--depth': depth }">
      <slot :group="group" />
      <CategoryTree v-if="group.children.length && open(group.key)"
        :groups="group.children" :depth="depth + 1" :open="open" v-slot="child">
        <slot v-bind="child" />
      </CategoryTree>
    </div>
  </template>
</template>

<style scoped>
.match-heading { padding: 12px 10px 6px; color: var(--text-secondary); font-size: var(--font-compact); font-weight: 600; }
.category {
  --root-height: 46px;
  --sub-height: 40px;
  --row-height: var(--root-height);
  --pin-top: 0px;
  border-bottom: 1px solid var(--row-border);
}
.nested {
  --row-height: var(--sub-height);
  --pin-top: calc(var(--root-height) + (var(--depth) - 1) * var(--sub-height));
  border-left: 1px solid var(--card-border);
  margin: 3px 0 3px 6px;
  padding-left: 5px;
}
@media (max-width: 760px) {
  .category { --sub-height: 46px; }
  .nested { margin-left: 3px; padding-left: 2px; }
}
@media (max-height: 450px) {
  .category { --root-height: 34px; --sub-height: 34px; }
}
</style>
