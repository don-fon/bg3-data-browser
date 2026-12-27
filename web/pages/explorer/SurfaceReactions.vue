<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { contact } from "../../../evidence-roll/surface-propagation.json";
import { actionId } from "../../../packages/entities/surface-calls.js";
import type { Entry } from "./catalog";
import { groupSources } from "./source-pages";
import ReactionTable from "./ReactionTable.vue";
import RelationRow from "./RelationRow.vue";
import EntityIcon from "../../components/EntityIcon.vue";
import {
  ids,
  actions,
  category,
  reactions,
  contactGroups,
  contactSources,
  operationRows,
} from "../../../packages/entities/surface-reactions.js";

const props = defineProps<{ entry: Entry; index: Map<string, Entry> }>();
defineEmits<{ select: [id: string] }>();
const operation = computed(() => props.entry.operation);
const operationInfo = computed(() =>
  operation.value ? operationRows(operation.value, cats.value) : null,
);
// Native neighbour checks run after the single-cell placement table.
const adjacent = computed(() => {
  if (!operation.value) return [];
  const pairs: Row[] = [];
  for (const row of contact) {
    if (row.action !== actions[operation.value]) continue;
    const steam = row.placed === "SurfaceWaterCloud" && row.neighbor === row.placed;
    // Probe layout: two original cells followed by two newly placed cells.
    const sides = new Set<number>(row.selected.map(cell => cell < 2 ? 0 : 1));
    const inputs = [ids.indexOf(row.neighbor), ids.indexOf(row.placed)];
    // Keep the two locations distinct even if both end up with the same surface.
    const pair = inputs.map((id, side) => sides.has(side) ? row.outputs[side].filter(Boolean) : [id]);
    pairs.push({
      inputs, pair, result: pair.flat(),
      action: 0, order: "", ordered: true,
      note: steam ? "无法合并时 [如永久 + 非永久]"
        : pair.every((group, i) => group.length === 1 && group[0] === inputs[i]) ? "不变" : undefined,
    });
  }
  // Negative control in surface-propagation.py, absent from positive matches.
  if (actions[operation.value] === "Electrify")
    pairs.push({
      inputs: [ids.indexOf("SurfaceWaterCloudElectrified"), ids.indexOf("SurfaceWaterCloud")],
      result: [], action: 0, order: "", ordered: true, outcome: "不触发",
    });
  return pairs;
});
const current = computed(() => ids.indexOf(props.entry.id));
const cats = computed(() =>
  ids.map((id) => (id ? category(props.index.get(id)?.surface) : 0)),
);
const info = computed(() => reactions(props.entry.id, cats.value));
const page = (n: number) => props.index.get(ids[n])!;
const view = ref(operation.value ? 1 : info.value ? 0 : 2);
const evidenceId = useId();
const showEvidence = ref(false);
watch(view, () => {
  showEvidence.value = false;
});
const tabs = ["地表重叠", "转化操作", "来源"];
const sources = computed(() => {
  if (!props.entry.surface || view.value !== 2) return [];
  const groups = new Map<string, Set<Entry>>();
  for (const id of props.entry.from) {
    const page = props.index.get(id);
    if (!page) continue;
    const actions = page.surfaceActions?.[props.entry.id];
    const labels = actions?.map((name) =>
      name === "OnDestroyActions"
        ? "打碎物品"
        : name === "OnUsePeaceActions"
          ? "使用物品"
          : "物品效果",
    ) ?? [page.t === "技能" ? "使用技能" : page.t];
    for (const label of labels) {
      if (!groups.has(label)) groups.set(label, new Set());
      groups.get(label)!.add(page);
    }
  }
  return [...groups].map(([caption, pages]) => ({
    caption,
    entries: groupSources(props.index, [...pages]
      .sort((a, b) => b.v - a.v || a.n.localeCompare(b.n, "zh-CN"))
      .map((page) => ({ page }))),
  }));
});
type Row = {
  inputs: number[];
  result: number[];
  action: number;
  order: string;
  outcome?: string;
  pair?: number[][];
  note?: string;
  ordered?: boolean;
};
const spreadHint = "扩散从紧邻新地表的已有格开始。即使起点不变，也会检查周围八格。只有能转化的同层格子才会继续向外扩散。";
const rows = computed<Row[]>(() => {
  if (view.value === 3) return adjacent.value;
  if (operationInfo.value)
    return view.value === 1
      ? operationInfo.value.changes
      : operationInfo.value.contacts;
  if (!info.value) return [];
  if (!view.value)
    return contactGroups(current.value, info.value.contact)
      .filter((g) => g.kind !== "latest" && g.kind !== "both")
      .flatMap((g): Row[] => g.inputs.map((other: number) => ({
        action: 0,
        order: g.order,
        ordered: !!g.order,
        inputs: g.order === "last" ? [other, current.value] : [current.value, other],
        result: g.kind === "covers" ? [current.value] : g.kind === "covered" ? [other] : g.result,
      })));
  return (view.value === 1 ? info.value.changes : info.value.incoming).map(
    (row) => ({
      inputs: view.value === 1 ? [] : [row.source],
      result: row.result,
      order: "",
      action: row.action,
    }),
  );
});
const produced = computed<Row[]>(() => {
  if (!info.value) return [];
  return contactSources(cats.value)[current.value].map((pair) => ({
    ...pair,
    action: 0,
    order: "",
  }));
});
const sections = computed(() => {
  const groups = view.value
    ? [
        {
          title: info.value && view.value === 2 ? "地表转化" : "",
          items: rows.value,
        },
      ]
    : [false, true].map((ordered) => ({
        title: ordered ? "区分顺序" : "不区分顺序",
        items: rows.value.filter((row) => row.ordered === ordered),
      }));
  if (info.value && view.value === 2) {
    for (const ordered of [false, true]) {
      groups.push({
        title: ordered ? "重叠生成 · 区分顺序" : "重叠生成 · 不区分顺序",
        items: produced.value.filter((row) => row.ordered === ordered),
      });
    }
  }
  return groups.filter((group) => group.items.length);
});
function labels(row: Row) {
  if (row.inputs.length === 2)
    return row.ordered || operation.value ? ["已有地表", "新铺地表", "结果"] : ["地表 A", "地表 B", "结果"];
  if (row.action && row.inputs.length) return ["已有地表", "转化操作", "结果"];
  return [row.action ? "转化操作" : "已有地表", "结果"];
}
const displayedIds = computed(() => [
  ...new Set(sections.value.flatMap(section => section.items.flatMap(row => [...row.inputs, ...row.result]))),
]);
function duplicate(id: number) {
  return displayedIds.value.some(x => x !== id && page(x).n === page(id).n);
}
</script>

<template>
  <section
    v-if="entry.surface || operationInfo"
    class="reactions"
    aria-label="地表转化"
  >
    <header>
      <template v-if="!operationInfo">
        <button
          v-for="(label, i) in tabs"
          v-show="info || i === 2"
          :key="label"
          :aria-pressed="view === i"
          @click="view = i"
        >
          {{ label }}
        </button>
      </template>
      <template v-else>
        <button :aria-pressed="view === 1" @click="view = 1">
          直接转化
        </button>
        <button :aria-pressed="view === 2" @click="view = 2">
          地表重叠
        </button>
        <button v-if="adjacent.length" :aria-pressed="view === 3" @click="view = 3">
          地表邻接
        </button>
      </template>
      <button
        v-if="info || operationInfo"
        class="evidence-toggle"
        title="判定依据"
        aria-label="判定依据"
        :aria-expanded="showEvidence"
        :aria-controls="evidenceId"
        @click="showEvidence = !showEvidence"
        @keydown.esc="showEvidence = false"
      >
        <svg
          aria-hidden="true"
          width="17"
          height="17"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        >
          <circle cx="10" cy="10" r="8" />
          <path d="M10 9v5M10 6v.2" />
        </svg>
      </button>
    </header>
    <div
      v-if="info || operationInfo"
      v-show="showEvidence"
      class="evidence"
      :id="evidenceId"
    >
      <p v-if="operation">
        Surface Change = {{ operation }} · SurfaceChange({{
          actions[operation]
        }})
      </p>
      <p v-else>
        Surface Type = {{ current }} · SurfaceCategory = {{ cats[current] }}
      </p>
      <p v-if="view === 3">
        bg3_dx11.exe · 0x30288D0 检查八邻格，0x2CD41A0 按类别或标记筛选，0x3028DAC 发起操作。
        <template v-if="entry.code === 'Electrify'">
          普通蒸汽云查 0x552C3D0 的标记 1，普通云（39）为 1，电蒸汽（40）为 0。新铺电蒸汽则查邻格类别 13。
        </template>
      </p>
      <p v-else-if="operation && view === 1">bg3_dx11.exe · 0x30053C4 检查地表能否转化，按操作和地表编号查 0x5EEF020。表值为 0 时，0x2FB0FD3–0x2FB103D 将该格加入对应层的清除队列。</p>
      <p v-else>
        bg3_dx11.exe · RVA 0xFC6490 按新铺与原有地表的类别查
        0x552BDD0，再按操作和地表编号查
        0x5EEF020。结果可同时包含地面和云雾。
      </p>
      <p v-if="operation && view === 2">只列出重叠格调用此转化且结果不同于直接铺设新地表的组合。</p>
      <p v-if="!view">0x302AD62–0x302AD81 只在当前铺设层清除空结果，另一层的原有地表保留。</p>
      <p v-if="view !== 3">仅列出单层、未锁定格的结果，不含扩散和后续伤害。</p>
    </div>
    <div v-if="operationInfo" class="hint layer-rules operation-hint">
      <div v-if="view === 1">{{ operationInfo.spreads ? "沿相连地表扩散（含斜角）" : "仅作用于指定范围" }}</div>
      <div v-else-if="view === 2">两种地表铺在同一格时发生的交互。</div>
      <div v-else>{{ spreadHint }}</div>
    </div>
    <div v-if="operationInfo" v-show="view === 1">
      <slot name="operationSources" />
      <div v-if="!entry.from.length" class="hint">暂未找到直接触发 {{ entry.code }} 的技能、状态或物品。</div>
    </div>
    <div v-if="!view" class="hint layer-rules">
      <div>未列出的同层{{ current <= 38 ? "地面" : "云雾" }}重叠时，后铺的覆盖先铺的。</div>
      <div>{{ current <= 38 ? "地面层" : "云雾层" }} · 可与所有{{ current <= 38 ? "云雾" : "地面" }}共存，铺设顺序不限。</div>
    </div>
    <div v-else-if="!sections.length && !sources.length" class="hint">
      没有对应记录
    </div>
    <RelationRow
      v-for="{ caption, entries } in sources"
      :key="caption"
      label="来源"
      :caption="caption"
      :entries="entries"
      :current="entry"
      @select="$emit('select', $event.id)"
    />
    <template v-for="section in sections" :key="section.title">
      <h3 v-if="section.title">{{ section.title }}</h3>
      <ReactionTable :class="{ adjacency: view === 3 }" :rows="section.items" :labels="labels(section.items[0])" v-slot="{ row, pos, result }">
        <span v-if="result && !row.result.length" class="neutral">{{ row.outcome || "清除地表" }}</span>
        <button v-else-if="!result && pos === row.inputs.length" class="operation"
          :title="actions[row.action]" @click="$emit('select', actionId(actions[row.action]))">
          {{ actions[row.action] }}
        </button>
        <template v-else v-for="(group, side) in result ? row.pair ?? [row.result] : [[row.inputs[pos]]]" :key="side">
          <span v-if="side">+</span>
          <span :class="result && row.pair ? 'cell-result' : 'terms'">
            <span v-if="!group.length" class="neutral">清除地表</span>
            <template v-for="(x, j) in group" :key="x">
              <span v-if="j">{{ row.pair ? "、" : "+" }}</span>
              <button :disabled="x === current"
                :data-order="!result && (row.ordered || operation && view === 2) ? pos : undefined"
                :title="ids[x]" @click="$emit('select', ids[x])">
                <EntityIcon :item="page(x)" />
                <span>{{ page(x).n }}<code v-if="duplicate(x)" class="dup">{{ ids[x] }}</code></span>
              </button>
            </template>
            <small v-if="result && row.pair && side === 0" class="spread"
              :title="spreadHint">
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"
                stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 6 2 2m0 3V2h3m5 4 4-4m-3 0h3v3m-4 5 4 4m0-3v3h-3m-5-4-4 4m3 0H2v-3"/>
              </svg>
              扩散
            </small>
          </span>
        </template>
        <span v-if="result && row.note" class="neutral result-note">{{ row.note }}</span>
      </ReactionTable>
    </template>
  </section>
</template>

<style scoped src="./reaction-tabs.css"></style>
<style scoped>
.adjacency { --result-width: 1.9fr; }
.result-note {
  font-size: 13px;
  text-wrap: balance;
  border-inline-start: 1px solid #d8e2f1;
  padding-inline-start: var(--term-gap);
}
.terms { display: contents; }
.cell-result {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  gap: var(--term-gap);
  flex-wrap: wrap;
}
.spread {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #315e99;
  cursor: help;
}
.dup {
  display: block;
  font-size: 11px;
}
.reactions :deep(.sources) {
  border-bottom: 1px solid #e0e8f4;
}
.reactions {
  color: #263e62;
  font-size: 14px;
}
h3 {
  margin: 0;
  padding: 10px 16px;
  font-size: 14px;
  color: #385982;
  background: #f2f6fc;
  border-bottom: 1px solid #e0e8f4;
}
.hint,
.evidence,
code {
  color: #627796;
  font-size: 13px;
}
.hint,
.evidence {
  padding: 10px 16px;
  background: #f8faff;
}
.layer-rules {
  line-height: 1.65;
  border-bottom: 1px solid #e0e8f4;
}
.layer-rules > :first-child {
  color: #263e62;
  font-size: 14px;
}
.reactions header .evidence-toggle {
  margin-left: auto;
  height: 32px;
  width: 32px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  justify-content: center;
  color: #7586a2;
}
.reactions
  header
  .evidence-toggle:is(:hover, :focus-visible, [aria-expanded="true"]) {
  background: #edf3fc;
  color: #27539a;
}
.evidence {
  border-bottom: 1px solid #e0e8f4;
}
.evidence p:first-child {
  margin: 0;
}
p {
  margin: 8px 0 0;
  line-height: 1.6;
}
@media (max-width: 600px) {
  header { padding: 9px 10px; gap: 3px; }
  header button { padding-inline: 6px; }
}
</style>
