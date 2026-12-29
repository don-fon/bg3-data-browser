<script setup lang="ts">
import { nextTick } from "vue";
import { blankGroup, blankRule, type Group } from "./query-tree";
const props = defineProps<{ group: Group; nested?: boolean }>();
defineEmits<{ remove: [] }>();

async function add(event: MouseEvent, nested = false) {
  const actions = (event.currentTarget as HTMLElement).parentElement!;
  props.group.children.push(nested ? blankGroup("||") : blankRule());
  await nextTick();
  actions.previousElementSibling?.querySelector("input")?.focus();
}
</script>

<template>
  <div class="q-group" :class="{nested}" role="group" :aria-label="nested ? '子条件组' : '条件组'">
    <div class="q-head">
      <button type="button" :aria-pressed="group.logic === '&&'" @click="group.logic = '&&'">且</button>
      <button type="button" :aria-pressed="group.logic === '||'" @click="group.logic = '||'">或</button>
      <small>{{ group.logic === '&&' ? '满足全部条件' : '满足任一条件' }}</small>
      <button v-if="nested" class="discard" aria-label="删除条件组" @click="$emit('remove')">×</button>
    </div>
    <template v-for="(child,i) of group.children" :key="i">
      <QueryGroup v-if="'children' in child" :group="child" nested @remove="group.children.splice(i,1)" />
      <div v-else class="q-rule">
        <input :list="child.name.trim() ? 'stats-fields' : 'frequent-stats-fields'" autocomplete="off"
          aria-label="来源字段" placeholder="输入搜索全部字段" v-model="child.name" />
        <select v-model="child.op" aria-label="匹配方式">
          <option value="=">= 正则</option>
          <option value="==">== 等于</option>
          <option value="!=">!= 排除</option>
        </select>
        <textarea rows="1" class="pattern" v-model="child.value" :placeholder="child.op === '==' ? '完整值' : '输入正则表达式'" aria-label="匹配值" />
        <button class="discard" aria-label="删除条件" @click="group.children.splice(i,1)">×</button>
      </div>
    </template>
    <div class="q-add">
      <button @click="add($event)">＋ 条件</button>
      <button @click="add($event,true)">＋ 条件组</button>
    </div>
  </div>
</template>

<style scoped>
.q-group { min-width: 0; display: grid; gap: 9px; }
.nested { border-left: 2px solid #b7cbf2; padding-left: 12px; margin-left: 3px; }
.q-head, .q-add { display:flex; gap:3px; align-items:center; }
.q-head small { margin-left:6px; color:#657894; font-size:12px; }
button { font-size:13px; color:#2858ac; padding:5px 9px; }
.q-head button:not(.discard) { background:#f0f4fb; min-width:36px; }
.q-head button[aria-pressed=true] { color:white; background:#305cbb; }
.q-rule { display:grid; gap:5px; grid-template-columns:minmax(100px,1fr) 84px 28px; }
input,select,textarea { width:100%; min-width:0; height:34px; background:white; border:1px solid #d5e0f3; color:#233d62; border-radius:6px; padding:4px 7px; font-size:13px; }
input,textarea { font-family:Consolas,monospace; }
input:focus, select:focus, textarea:focus { outline:2px solid #8caeeb; outline-offset:-1px; }
.pattern { grid-row:2; grid-column:1/-1; field-sizing:content; height:auto; min-height:34px; max-height:7em; line-height:1.5; padding:6px 7px; overflow-wrap:anywhere; resize:vertical; }
.discard { margin-left:auto; color:#72849e; font:20px/1 system-ui; padding:4px; width:28px; }
.discard:hover { color:#b44040; background:#fff1f1; }
@container (min-width: 540px) {
  .q-rule { grid-template-columns:minmax(150px, 1fr) 94px minmax(190px, 2fr) 30px; }
  .pattern { grid-row:auto; grid-column:auto; }
}
</style>
