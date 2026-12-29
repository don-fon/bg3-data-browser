<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { parseTree, printTree } from "../../../packages/entities/query.js";
import QueryGroup from "./QueryGroup.vue";
import { blankGroup, type Group } from "./query-tree";
import { fieldNames } from "./field-search";
const props = defineProps<{ mode: string; text: string; error: string; count: number; pending: boolean }>();
const emit = defineEmits<{ change: [text: string] }>();
const tree = ref<Group>(blankGroup());
const raw = ref(false);
const fields = ref<string[]>([]);
// Localized text first, followed by common graph preset fields.
const frequentFields = [
  "DisplayName", "Description",
  "SpellSuccess", "Boosts", "SpellProperties", "SpellRoll", "SpellFlags",
  "StatsFunctors", "SpellType", "StatsFunctorContext", "Conditions",
];
const modal = ref<HTMLDialogElement>();
const wide = ref(false);
const problem = ref("");
const suggestionsError = ref("");
let last = "", original = "";
function showGroups() {
  problem.value = "";
  try {
    if (last !== props.text || !props.text) tree.value = props.text ? parseTree(props.text) : blankGroup();
    original = printTree(tree.value);
    last = props.text;
    raw.value = false;
  } catch (e) {
    problem.value = String((e as Error).message);
    raw.value = true;
  }
}
showGroups();
watch(() => props.mode, async (mode,_,cleanup) => {
  let stale = false;
  cleanup(() => { stale = true; });
  suggestionsError.value = "";
  try {
    const names = await fieldNames(mode);
    if (!stale) fields.value = names;
  } catch {
    if (!stale) suggestionsError.value = "字段列表加载失败，仍可手写字段名";
  }
}, { immediate:true });
const formatted = computed(() => printTree(tree.value));
watch(formatted, text => {
  if (raw.value || text === original) return;
  original = text;
  last = text;
  emit("change", last);
});
function toggle() {
  if (raw.value) showGroups();
  else raw.value = true;
}
function enlarge() {
  wide.value = true;
  modal.value?.showModal();
}
</script>

<template>
  <div class="query-editor">
    <dialog ref="modal" aria-label="编辑查询" @close="wide = false">
      <div class="dialog-head"><strong>编辑查询</strong>
        <button @click="modal?.close()">完成</button>
      </div>
      <div class="editor-slot"></div>
      <div class="feedback">
        <span v-if="pending" class="loading-spinner"></span>
        <span v-else>{{ error || count.toLocaleString() + ' 条结果' }}</span>
      </div>
    </dialog>
    <Teleport :disabled="!wide" :to="modal?.querySelector('.editor-slot') || 'body'">
      <div class="editor-box" spellcheck="false" autocapitalize="off">
        <div class="editor-tools">
          <strong>{{ raw ? '纯文本' : '条件组' }}</strong>
          <button @click="toggle">{{ raw ? '条件组' : '纯文本' }}</button>
          <button v-if="!wide" title="展开编辑" aria-label="展开编辑" @click="enlarge">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4"/>
            </svg>
          </button>
        </div>
        <textarea v-if="raw" class="expression" role="searchbox" aria-label="查询式" :value="text"
          rows="3" placeholder="SpellSuccess = DealDamage"
          @input="problem = ''; emit('change', ($event.target as HTMLTextAreaElement).value)" />
        <div v-else class="group-body">
          <QueryGroup :group="tree" />
          <datalist id="frequent-stats-fields">
            <option v-for="field of frequentFields" :key="field" :value="field" />
          </datalist>
          <datalist id="stats-fields">
            <option v-for="field of fields" :key="field" :value="field" />
          </datalist>
        </div>
        <small v-if="problem || suggestionsError">{{ problem || suggestionsError }}</small>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.editor-box { border:1px solid #d8e3f4; border-radius:10px; overflow:hidden; }
.editor-tools, .dialog-head { display:flex; align-items:center; justify-content:space-between; }
.editor-tools { padding:4px 7px 4px 12px; font-size:13px; background:#f4f7fc; border-bottom:1px solid #e1e9f7; }
.editor-tools strong { margin-right:auto; }
.editor-tools button { color:#365b95; padding:5px 7px; display:flex; align-items:center; }
.group-body { container-type:inline-size; max-height: min(34dvh, 340px); overflow:auto; padding:10px; }
textarea.expression { border:0; border-radius:0; background:white; display:block; }
dialog { padding:0; width:min(850px,96vw); max-width:96vw; border:0; border-radius:14px; color:inherit; box-shadow:0 12px 52px #0d214438; }
dialog::backdrop { background:#13284b55; }
.dialog-head { padding:12px 16px; }
.dialog-head button { background:#305cbb; color:white; padding:6px 16px; }
dialog .editor-box { border-radius:0; border-inline:0; }
dialog .group-body, dialog textarea { max-height:60dvh; padding:16px; }
.feedback, .editor-box small { display:block; padding:10px 16px; color:#526987; overflow-wrap:anywhere; }
</style>
