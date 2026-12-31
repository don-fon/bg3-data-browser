<script lang="ts">
import { assetUrl } from "../../shared/asset-url.mjs";
import type { GraphSelection } from "./graph-selection";
type GraphView = {
  mount(host: HTMLElement, honour: boolean, signal: AbortSignal, selection?: GraphSelection, legacyQuery?: string): Promise<(() => void) | undefined>;
};
declare global {
  interface Window { BG3DamageView?: GraphView }
}
let loading: Promise<GraphView> | undefined;
function loadGraph() {
  if (window.BG3DamageView) return Promise.resolve(window.BG3DamageView);
  return loading ??= new Promise<GraphView>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = assetUrl("graph.js");
    script.onload = () => window.BG3DamageView ? resolve(window.BG3DamageView) : reject();
    script.onerror = () => reject();
    document.head.append(script);
  }).catch(error => {
    loading = undefined;
    throw error;
  });
}
</script>

<script setup lang="ts">
import { vGrowth } from "../../shared/growth";
import { ref, watchEffect } from "vue";
const props = defineProps<{ mode: string; selection?: GraphSelection; legacyQuery?: string }>();
const restore = ref<() => void>();
const host = ref<HTMLElement>();
const status = ref("loading");
watchEffect(async onCleanup => {
  const el = host.value;
  if (!el) return;
  const honour = props.mode === "honour";
  const { selection, legacyQuery } = props;
  const controller = new AbortController();
  const { signal } = controller;
  onCleanup(() => controller.abort());
  status.value = "loading";
  try {
    const view = await loadGraph();
    if (signal.aborted) return;
    const reset = await view.mount(el, honour, signal, selection, legacyQuery);
    if (signal.aborted) return;
    restore.value = reset;
    status.value = "ready";
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    status.value = "error";
  }
});
</script>

<template>
  <section class="damage-graph" aria-label="伤害联动图" :data-status="status" :data-mode="mode">
    <div v-if="selection" class="focus-bar">
      <strong :title="selection.id">{{ selection.name }}</strong>
      <button type="button" :disabled="status !== 'ready'" :title="'高亮' + selection.name + '的相关链路'"
        @click="restore?.()">{{ selection.destination }}</button>
      <span v-if="selection.damage" :title="selection.ref">· <span v-growth="[selection.damage, selection.hits[0].target.growth]" /></span>
      <small class="scope-note">高亮表示可能联动，实际触发取决于各词条的条件。</small>
    </div>
    <div ref="host" class="canvas" />
    <span v-if="status === 'loading'" class="loading-spinner" role="status" aria-label="正在加载伤害联动图"></span>
    <span v-if="status === 'error'" role="alert">伤害联动图加载失败，请检查 bg3-assets/graph.js 后刷新。</span>
  </section>
</template>

<style scoped>
.damage-graph {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  background: radial-gradient(#d7dbe4 0.85px, transparent 0.95px) 0 0 / 20px 20px;
}
.canvas { flex: 1; min-height: 0; }
.focus-bar {
  display: flex;
  align-items: center;
  gap: var(--space-xs) var(--space-md);
  flex-wrap: wrap;
  padding: 8px 16px;
  background: white;
  border-bottom: 1px solid var(--card-border);
  color: var(--text-label);
}
.scope-note { margin-left: auto; color: var(--text-secondary); }
.focus-bar strong { color: var(--text-primary); overflow-wrap: anywhere; }
.focus-bar button {
  padding: 3px 0; background: transparent; color: var(--text-link); font: inherit;
  font-weight: 600; text-decoration: underline; text-decoration-color: #b8cbed;
  text-underline-offset: 4px; flex-shrink: 0;
}
.focus-bar button:is(:hover, :focus-visible) { text-decoration-color: currentColor; }
@media (width < 816px), (max-width: 1000px) and (max-height: 520px) and (pointer: coarse) {
  .focus-bar { font-size: var(--font-compact); padding: 4px 12px 8px; gap: 0 var(--space-md); max-height: 32%; overflow: auto; overflow-wrap: anywhere; }
  .focus-bar button { min-height: 36px; }
  .scope-note { margin-left: 0; font-size: var(--font-caption); }
}
.damage-graph > span {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--text-label);
}
</style>
