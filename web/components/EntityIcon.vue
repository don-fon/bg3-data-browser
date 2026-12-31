<script setup lang="ts">
import { useIcons } from "../shared/icons";
import { spriteStyle } from "../shared/display";
import { typeLabel, type Entry } from "../pages/explorer/catalog";
defineProps<{ item: Pick<Entry, "t" | "paths" | "icon"> }>();
const icons = useIcons();
</script>
<template>
  <span
    aria-hidden="true"
    class="icon"
    :style="spriteStyle(icons[item.icon])"
    >{{ icons[item.icon] ? "" : typeLabel(item)[0] }}</span
  >
</template>
