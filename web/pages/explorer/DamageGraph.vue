<script lang="ts">
type GraphView = {
  mount(host: HTMLElement, honour: boolean, signal: AbortSignal): Promise<void>;
};
declare global {
  interface Window { BG3DamageView?: GraphView }
}
let loading: Promise<GraphView> | undefined;
function loadGraph() {
  if (window.BG3DamageView) return Promise.resolve(window.BG3DamageView);
  return loading ??= new Promise<GraphView>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "./bg3-assets/graph.js";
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
import { ref, watchEffect } from "vue";
const props = defineProps<{ mode: string }>();
const host = ref<HTMLElement>();
const status = ref("loading");
watchEffect(async onCleanup => {
  const el = host.value;
  if (!el) return;
  const honour = props.mode === "honour";
  const controller = new AbortController();
  const { signal } = controller;
  onCleanup(() => controller.abort());
  status.value = "loading";
  try {
    const view = await loadGraph();
    if (signal.aborted) return;
    await view.mount(el, honour, signal);
    if (!signal.aborted) status.value = "ready";
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    status.value = "error";
  }
});
</script>

<template>
  <section class="damage-graph" aria-label="伤害联动图" :data-status="status" :data-mode="mode">
    <div ref="host" class="canvas" />
    <span v-if="status === 'loading'" role="status">正在加载伤害联动图…</span>
    <span v-if="status === 'error'" role="alert">伤害联动图加载失败，请检查 bg3-assets/graph.js 后刷新。</span>
  </section>
</template>

<style scoped>
.damage-graph {
  height: 100%;
  position: relative;
  background: radial-gradient(#d7dbe4 0.85px, transparent 0.95px) 0 0 / 20px 20px;
}
.canvas { height: 100%; }
.damage-graph > span {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #425f89;
}
</style>
