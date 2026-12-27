<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";

const props = defineProps<{ uuid: string; instance?: boolean }>();
const script = computed(() =>
  `Osi.TemplateAddTo("${props.uuid}", Osi.GetCurrentCharacter(Osi.GetReservedUserID(Osi.GetHostCharacter())), 1, 1)`,
);
const label = computed(() => props.instance ? "复制 SE 脚本（原模板）" : "复制 SE 脚本");
const message = ref("");
let timer: number | undefined;
onUnmounted(() => clearTimeout(timer));
async function copy() {
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(script.value);
    message.value = "已复制";
  } catch {
    message.value = "复制失败";
  }
  timer = window.setTimeout(() => (message.value = ""), 2000);
}
</script>

<template>
  <button type="button" class="copy-se" :aria-label="label" @click="copy"
    :title="label + '。在 SE 服务端控制台运行，将 1 件物品放入主机当前操控角色的背包。' +
      (instance ? '使用原模板，不含关卡实例覆盖。' : '')">
    <svg v-if="!message" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
      stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="16" height="14" rx="3" />
      <path d="m5.5 7 3 3-3 3M11 13h3.5"/>
    </svg>
    <span role="status">{{ message }}</span>
  </button>
</template>

<style scoped>
.copy-se {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  min-width: 28px;
  min-height: 28px;
  padding: 4px;
  color: #62728a;
  background: transparent;
  white-space: nowrap;
  font-size: 13px;
}
.copy-se:hover, .copy-se:focus-visible { color: #244e98; background: #e6eefb; }
</style>
