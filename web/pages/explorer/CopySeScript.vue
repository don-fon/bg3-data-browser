<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";

import type { Entry } from "./catalog";

const props = defineProps<{ entry: Entry }>();
const character = "Osi.GetCurrentCharacter(Osi.GetReservedUserID(Osi.GetHostCharacter()))";
const action = computed(() => {
  const { id, t, actor, uuid, spawnUuid, instance } = props.entry;
  if (actor && uuid) return {
    code: `do local c = assert(${character}); local f = assert(Osi.CreateAtObject("${uuid}", c, 1, 1, "", 0)); Osi.AddPartyFollower(f, c) end`,
    hint: "在主机当前操控角色身旁创建该模板的随从，不附加原召唤法术的时限、专注或额外效果。",
  };
  if (t === "被动") return {
    code: `Osi.AddPassive(${character}, ${JSON.stringify(id)})`,
    hint: "为主机当前操控角色添加此被动。",
  };
  if (t === "技能") return {
    code: `Osi.AddSpell(${character}, ${JSON.stringify(id)}, 1, 1)`,
    hint: "让主机当前操控角色学习此技能及其容器子技能。",
  };
  if (spawnUuid) return {
    code: `Osi.TemplateAddTo("${spawnUuid}", ${character}, 1, 1)`,
    hint: "将 1 件物品放入主机当前操控角色的背包。" +
      (instance ? "使用原模板，不含关卡实例覆盖。" : ""),
  };
  return null;
});
const label = computed(() => props.entry.instance ? "复制 SE 脚本（原模板）" : "复制 SE 脚本");
const message = ref("");
let timer: number | undefined;
onUnmounted(() => clearTimeout(timer));
async function copy() {
  if (!action.value) return;
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(action.value.code);
    message.value = "已复制";
  } catch {
    message.value = "复制失败";
  }
  timer = window.setTimeout(() => (message.value = ""), 2000);
}
</script>

<template>
  <button v-if="action" type="button" class="copy-se" :aria-label="label" @click="copy"
    :title="label + '。在 SE 服务端控制台运行，' + action.hint">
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
