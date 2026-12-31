<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { load, type Entry } from "../pages/explorer/catalog";

type Config = { source: string; code: string };
declare global {
  interface Window { bg3Constellations?: Record<string, Config> }
}
const props = defineProps<{ name: string; filename: string; index: Map<string, Entry> }>();
const emit = defineEmits<{ select: [id: string] }>();
const modal = ref<HTMLDialogElement>();
const file = shallowRef<Config>();
const failed = ref(false);
async function show() {
  modal.value?.showModal();
  if (file.value) return;
  failed.value = false;
  try {
    await load("constellations");
    file.value = window.bg3Constellations?.[props.name];
    failed.value = !file.value;
  } catch {
    failed.value = true;
  }
}
function select(id: string) {
  modal.value?.close();
  emit("select", id);
}

// Tokenize the declarative Lua used by .clc files without executing it.
const parts = computed(() => {
  const code = file.value?.code ?? "";
  const result: { text: string; kind?: string; id?: string }[] = [];
  const tokens = /--[^\n]*|\[\[[\s\S]*?\]\]|"(?:\\.|[^"\\])*"|\b(?:true|false|nil|\d+(?:\.\d+)?)\b|\b\w+(?=\s*=(?!=))|\b[A-Z]\w*/g;
  let cursor = 0;
  for (const match of code.matchAll(tokens)) {
    const text = match[0];
    if (cursor < match.index) result.push({ text: code.slice(cursor, match.index) });
    cursor = match.index + text.length;
    const pad = text.startsWith("[[") ? 2 : text.startsWith('"') ? 1 : 0;
    if (pad) {
      const id = text.slice(pad, -pad);
      if (props.index.get(id)?.t === "技能") {
        result.push({ text: text.slice(0, pad), kind: "string" },
          { text: id, id }, { text: text.slice(-pad), kind: "string" });
      } else result.push({ text, kind: "string" });
    } else {
      const kind = text.startsWith("--") ? "comment" : /^(true|false|nil|\d)/.test(text)
        ? "literal" : /^\s*=/.test(code.slice(cursor)) ? "field" : "type";
      result.push({ text, kind });
    }
  }
  result.push({ text: code.slice(cursor) });
  return result;
});
</script>

<template>
  <span class="config-name">{{ name }}<button type="button" aria-haspopup="dialog"
    :title="'查看 ' + filename" :aria-label="'查看 ' + filename" @click="show">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />
    </svg>
  </button></span>
  <Teleport to="body">
    <dialog class="reader-dialog" ref="modal" :aria-label="filename" @click.self="modal?.close()">
      <header>
        <div><strong>{{ filename }}</strong><div v-if="file" class="path">{{ file.source }}</div></div>
        <button type="button" aria-label="关闭" autofocus @click="modal?.close()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </header>
      <p v-if="failed">配置加载失败，关闭后可重试。</p>
      <pre v-else-if="file" tabindex="0"><template v-for="(part, i) in parts" :key="i"><button
        v-if="part.id" @click="select(part.id)">{{ part.text }}</button><span v-else :class="part.kind">{{ part.text }}</span></template></pre>
      <div v-else class="loading-spinner" role="status" aria-label="正在加载配置"></div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.config-name { display: inline-flex; align-items: center; vertical-align: middle; gap: var(--space-md); max-width: 100%; }
.config-name button, header button {
  display: grid; place-items: center; flex: none; color: var(--text-secondary); padding: 4px;
}
.config-name button {
  width: 32px;
  height: 26px;
  margin-block: -3px;
  border: 1px solid #b5cdf8;
  border-radius: 6px;
  background: var(--action-bg);
  color: var(--text-link);
}
.config-name button:hover { background: var(--action-hover); border-color: #779fe7; }
.config-name button:active { background: #cbdfff; }
@media (pointer: coarse) {
  .config-name button { width: 38px; height: 34px; margin-block: -5px; }
}
header button:hover { color: var(--text-link); background: var(--selected-bg); }
dialog {
  width: min(860px, 92vw); max-width: 100vw; max-height: 86dvh;
  overflow: hidden;
}
dialog[open] { display: flex; flex-direction: column; }
header {
  display: flex; justify-content: space-between; align-items: start; gap: var(--space-lg);
  background: var(--panel-bg); padding: 14px 18px; border-bottom: 1px solid var(--card-border);
  overflow-wrap: anywhere;
}
strong { font-size: var(--font-section); }
.path { font-size: var(--font-caption); color: var(--text-secondary); margin-top: 3px; }
p, .loading-spinner { margin: 20px; }
pre {
  overflow: auto; overscroll-behavior: contain; margin: 0; padding: 18px;
  font: var(--font-compact)/1.65 Consolas, monospace; color: #394d6a;
  white-space: pre-wrap; overflow-wrap: anywhere;
}
.string { color: #116653; }
.field { color: var(--text-link); }
.literal { color: var(--code-literal); }
.type { color: #924712; }
.comment { color: #63748b; }
pre button { padding: 0; font: inherit; color: var(--text-link); text-decoration: underline; overflow-wrap: anywhere; }
@media (max-width: 760px) {
  dialog { width: 100vw; height: 100dvh; max-height: 100dvh; border-radius: 0; }
  header { padding: 12px; }
  pre { padding: 12px; font-size: var(--font-caption); flex: 1; }
}
</style>
