<script setup lang="ts">
import { spriteStyle } from "../shared/display";
import type { Entry } from "../pages/explorer/catalog";
defineProps<{ item: Entry }>();
const icons = window.bg3Icons || {};
</script>
<template>
  <span
    aria-hidden="true"
    class="icon"
    :style="spriteStyle(icons[item.icon])"
    >{{ icons[item.icon] ? "" : item.t[0] }}</span
  >
</template>
