<script setup lang="ts">
import { computed, ref } from "vue";
import { actionId } from "../../../packages/entities/surface-calls.js";
import type { Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";
import {
  ids,
  actions,
  category,
  reactions,
  contactGroups,
  operationRows,
} from "../../../packages/entities/surface-reactions.js";

const props = defineProps<{ entry: Entry; index: Map<string, Entry> }>();
defineEmits<{ select: [id: string] }>();
const operation = computed(() => props.entry.operation);
const operationInfo = computed(() =>
  operation.value ? operationRows(operation.value, cats.value) : null,
);
const current = computed(() => ids.indexOf(props.entry.id));
const cats = computed(() =>
  ids.map((id) => (id ? category(props.index.get(id)?.surface) : 0)),
);
const info = computed(() => reactions(props.entry.id, cats.value));
const page = (n: number) => props.index.get(ids[n])!;
const groupTitles: Record<string, string> = {
  covers: "覆盖以下地表",
  covered: "被以下地表覆盖",
  both: "与以下地表共存",
};
const view = ref(operation.value ? 1 : 0);
const tabs = ["地表相遇", "转化操作", "转化来源"];
type Row = {
  inputs: number[];
  result: number[];
  action: number;
  order: string;
  heading?: string;
  ordered?: boolean;
};
const rows = computed<Row[]>(() => {
  if (operationInfo.value)
    return view.value === 1
      ? operationInfo.value.changes
      : operationInfo.value.contacts;
  if (!info.value) return [];
  if (!view.value)
    return contactGroups(current.value, info.value.contact)
      .filter((g) => g.kind !== "latest")
      .flatMap((g): Row[] => {
        const row = {
          ...g,
          action: 0,
          heading: groupTitles[g.kind],
          ordered: !!g.order,
        };
        if (!g.order) return [row];
        return g.inputs.map((other: number) => ({
          ...row,
          inputs:
            g.order === "first"
              ? [current.value, other]
              : [other, current.value],
        }));
      });
  return (view.value === 1 ? info.value.changes : info.value.incoming).map(
    (row) => ({
      inputs: view.value === 1 ? [] : [row.source],
      result: row.result,
      order: "",
      action: row.action,
    }),
  );
});
const sections = computed(() =>
  view.value
    ? [{ title: "", items: rows.value }]
    : [false, true]
        .map((ordered) => ({
          title: ordered ? "区分顺序" : "不区分顺序",
          items: rows.value.filter((row) => row.ordered === ordered),
        }))
        .filter((section) => section.items.length),
);
</script>

<template>
  <section v-if="info || operationInfo" class="reactions" aria-label="地表转化">
    <header v-if="!operationInfo">
      <button
        v-for="(label, i) in tabs"
        :key="label"
        :aria-pressed="view === i"
        @click="view = i"
      >
        {{ label }}
      </button>
    </header>
    <header v-else>
      <button :aria-pressed="view === 1" @click="view = 1">
        受影响地表 · {{ operationInfo.changes.length }}
      </button>
      <button :aria-pressed="view === 2" @click="view = 2">
        地表相遇 · {{ operationInfo.contacts.length }}
      </button>
    </header>
    <div v-if="operationInfo && !entry.from.length" class="hint">
      未找到直接调用此操作的 Stats 词条
    </div>
    <div
      v-if="
        operationInfo &&
        view === 1 &&
        operationInfo.changes.some((row) => !row.result.length)
      "
      class="hint"
    >
      空层表示转化表返回 0，实际清除效果受施法范围和地表限制。
    </div>
    <div v-if="!view" class="hint">
      {{
        rows.length
          ? "未列出的组合保留后铺的地表。"
          : "与其他地表相遇时，均保留后铺的地表。"
      }}
    </div>
    <div v-else-if="!rows.length" class="hint">没有对应记录</div>
    <template v-for="section in sections" :key="section.title">
      <h3 v-if="section.title">{{ section.title }}</h3>
      <div
        v-for="(row, i) in section.items"
        :key="i"
        class="line"
        :class="{ grouped: row.heading, equation: row.ordered }"
      >
        <div v-if="row.heading" class="group-title">
          {{ row.heading }} <span>{{ row.inputs.length }}</span>
        </div>
        <div class="side">
          <template v-for="(x, pos) in row.inputs" :key="x">
            <span v-if="row.ordered && pos">+</span>
            <button
              :disabled="x === current"
              :data-order="operation && view === 2 ? pos : undefined"
              :title="ids[x]"
              @click="$emit('select', ids[x])"
            >
              <EntityIcon :item="page(x)" /><span
                >{{ page(x).n
                }}<code
                  v-if="
                    row.inputs.some((y) => y !== x && page(y).n === page(x).n)
                  "
                  class="dup"
                  >{{ ids[x] }}</code
                ></span
              >
            </button>
          </template>
          <button
            v-if="row.action"
            class="operation"
            :title="actions[row.action]"
            @click="$emit('select', actionId(actions[row.action]))"
          >
            {{ actions[row.action] }}
          </button>
        </div>
        <template v-if="!row.heading">
          <span class="arrow">→</span>
          <div class="side">
            <span v-if="!row.result.length" class="empty">空层</span>
            <template v-for="(x, j) in row.result" :key="x">
              <span v-if="j">+</span>
              <button
                :disabled="x === current"
                :title="ids[x]"
                @click="$emit('select', ids[x])"
              >
                <EntityIcon :item="page(x)" />{{ page(x).n
                }}<span v-if="x > 38" class="cloud">云雾</span>
              </button>
            </template>
          </div>
        </template>
      </div>
    </template>
    <details>
      <summary>判定依据</summary>
      <p v-if="operation">
        Surface Change = {{ operation }} · SurfaceChange({{
          actions[operation]
        }})
      </p>
      <p v-else>
        Surface Type = {{ current }} · SurfaceCategory = {{ cats[current] }}
      </p>
      <p>
        bg3_dx11.exe · RVA 0xFC6490 按新铺与原有地表的类别查
        0x552BDD0，再按操作和地表编号查
        0x5EEF020。结果可同时包含地面和云雾。空层表示表值为 0。
      </p>
      <p>按单层、未锁定格模拟。未计入技能范围、连续操作、扩散及后续伤害。</p>
    </details>
  </section>
</template>

<style scoped>
[data-order="0"]::before {
  content: "原有";
}
[data-order="1"]::before {
  content: "新铺";
}
[data-order]::before {
  font-size: 12px;
  color: #546c91;
}
.dup {
  display: block;
  font-size: 11px;
}
.cloud {
  font-size: 11px;
  color: #526989;
}
.reactions header button {
  border-radius: 0;
  background: transparent;
}
.reactions header button:hover {
  color: #2457ba;
}
.reactions {
  color: #263e62;
  font-size: 14px;
}
header,
.side,
button {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}
header {
  padding: 0 16px;
  border-bottom: 1px solid #e0e8f4;
  gap: 16px;
}
button {
  color: #27539a;
  background: transparent;
  border: 0;
  font: inherit;
  cursor: pointer;
  padding: 0;
}
header button {
  padding: 14px 0 12px;
  border-bottom: 2px solid transparent;
  color: #536987;
}
header button[aria-pressed="true"] {
  color: #2457ba;
  font-weight: 650;
  border-color: currentColor;
}
h3 {
  margin: 0;
  padding: 10px 16px;
  font-size: 14px;
  color: #385982;
  background: #f2f6fc;
  border-bottom: 1px solid #e0e8f4;
}
.line.grouped {
  grid-template-columns: minmax(0, 1fr);
  padding-block: 15px;
}
.group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}
.group-title span {
  color: #637a9e;
  font-weight: 400;
  font-size: 13px;
}
.hint,
details,
.empty,
code {
  color: #627796;
  font-size: 13px;
}
.hint,
details {
  padding: 10px 16px;
  background: #f8faff;
}
.line {
  display: grid;
  grid-template-columns: 1fr 24px 1fr;
  gap: 10px;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid #edf1f8;
}
.arrow {
  color: #7191bf;
  font-size: 19px;
  text-align: center;
}
.side {
  min-width: 0;
  overflow-wrap: anywhere;
}
.side button {
  background: #f1f5fc;
  border-radius: 7px;
  padding: 5px 9px;
  text-align: left;
  display: inline-flex;
  flex-wrap: nowrap;
  max-width: 100%;
}
.side button:hover:enabled {
  background: #e1ebff;
}
.side button:disabled {
  cursor: default;
  color: #31415d;
  background: transparent;
}
.side :deep(.icon) {
  width: 22px;
  height: 22px;
  flex: none;
  border-radius: 5px;
}
.equation {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.equation .side button:disabled {
  padding-inline: 0;
}
.equation .side {
  gap: 6px;
}
summary {
  cursor: pointer;
  width: fit-content;
}
p {
  margin: 8px 0 0;
  line-height: 1.6;
}
@media (max-width: 600px) {
  header {
    gap: 10px;
    padding: 0 10px;
  }
  .line {
    padding: 9px;
    gap: 3px;
  }
  .side button {
    padding: 4px 5px;
  }
}
</style>
