<script setup lang="ts">
import { computed } from "vue";
import type { Entry, TemplateNode } from "../pages/explorer/catalog";
import actionTypes from "../pages/explorer/action-types.json";

const actions: Record<string, string> = actionTypes;
const props = defineProps<{
  node: TemplateNode;
  links: string[];
  index: Map<string, Entry>;
  number?: number | null;
}>();
defineEmits<{ select: [id: string] }>();
// A single display order for scalar and nested rows. Stable sorting keeps list order.
const order = [
  "MapKey",
  "Name",
  "Stats",
  "TemplateName",
  "ParentTemplateId",
  "ConstellationConfigName",
  "ConstellationConfigGlobalParameters",
  "DisplayName",
  "Description",
  "Icon",
  "CanBePickedUp",
  "RollConditions",
  "StatusId",
];
const rank = (name: string) => {
  const index = order.indexOf(name);
  return index < 0 ? order.length : index;
};
const rows = computed(() =>
  [
    ...Object.entries(props.node.fields).map(([name, value]) => ({
      name,
      value,
      id: name,
    })),
    ...props.node.children.map((child, id) => ({
      name: child.name,
      child,
      id,
    })),
  ].sort((a, b) => rank(a.name) - rank(b.name)),
);
// Named properties stay in the key column even when their value is a table.
function isItem(name: string) {
  return [
    "Action",
    "Tag",
    "Script",
    "Parameter",
    "Status",
    "StatusData",
    "ConstellationConfigParameter",
  ].includes(name);
}
function ordinal(child: TemplateNode) {
  const siblings = props.node.children.filter((x) => x.name === child.name);
  return siblings.length > 1 ? siblings.indexOf(child) + 1 : null;
}
</script>
<template>
  <table class="template-node" :aria-label="node.name" :data-node="node.name">
    <colgroup>
      <col class="key-column" />
      <col />
    </colgroup>
    <thead v-if="isItem(node.name) && !(node.name === 'StatusData' && node.children.length)">
      <tr>
        <th colspan="2" scope="colgroup">
          {{ node.name }}<small v-if="number">{{ number }}</small>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.id">
        <template v-if="'value' in row">
          <th scope="row">{{ row.name }}</th>
          <td>
            <span
              v-if="
                row.name === 'ActionType' && Object.hasOwn(actions, row.value)
              "
              class="action-value"
            >
              <span class="literal">{{ row.value }}</span>
              <span class="action-info" title="页面注释">{{
                actions[row.value]
              }}</span>
            </span>
            <span v-else-if="node.tagName && row.name === 'Object'" class="action-value">
              <span>{{ row.value }}</span>
              <span class="action-info" title="标签名">{{ node.tagName }}</span>
            </span>
            <button
              v-else-if="(row.name === 'SurfaceType' && index.get(row.value)?.surface) || links.includes(row.value) || (row.name === 'StatusId' && index.get(row.value)?.t === '状态')"
              class="code-id"
              @click="$emit('select', row.value)"
            >
              {{ row.value }}
            </button>
            <span
              v-else
              :class="{
                literal: /^(true|false|-?\d+(\.\d+)?)$/.test(row.value),
              }"
              >{{ row.value || '""' }}</span
            >
          </td>
        </template>
        <template v-else>
          <th v-if="!isItem(row.name)" class="branch" scope="row">
            {{ row.name }}
          </th>
          <td :colspan="isItem(row.name) ? 2 : 1" class="nested">
            <span
              v-if="
                !row.child.children.length &&
                !Object.keys(row.child.fields).length
              "
              class="empty-list"
              >[]</span
            >
            <TemplateTable
              v-else
              :number="ordinal(row.child)"
              :node="row.child"
              :links="links"
              :index="index"
              @select="$emit('select', $event)"
            />
          </td>
        </template>
      </tr>
    </tbody>
  </table>
</template>
<style scoped>
.template-node {
  border-collapse: separate;
  border-spacing: 0;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
th,
td {
  padding: 6px 10px;
  border-top: 1px solid #e3eaf4;
  white-space: pre-wrap;
  vertical-align: top;
}
.key-column {
  width: 224px;
}
[data-node="Action"] > colgroup > .key-column,
[data-node="Script"] > colgroup > .key-column,
[data-node="Parameter"] > colgroup > .key-column {
  width: 124px;
}
[data-node="ConstellationConfigParameter"] > colgroup > .key-column,
[data-node="Scalar"] > colgroup > .key-column,
[data-node="String"] > colgroup > .key-column,
[data-node="Value"] > colgroup > .key-column {
  width: 74px;
}
[data-node="GameObjects"] > colgroup > .key-column {
  width: 175px;
}
tbody th.branch {
  background: #eff4fb;
  color: #315585;
  font-weight: 600;
}
tbody td:not(.nested) {
  background: white;
}
tbody th {
  background: #f9fbfe;
  border-right: 1px solid #e3eaf4;
}
thead th {
  width: auto;
  padding: 6px 12px;
  background: #eaf1fb;
  color: #244b83;
  font-weight: 600;
  border-top-color: #cedbed;
}
/* Only a child table supplies its own top border. */
td.nested:has(> table) {
  padding: 0;
  border-top: 0;
}
[data-node="Attributes"] > tbody > tr:first-child > * {
  border-top-color: #cedbed;
}
small {
  display: inline-block;
  margin-left: 7px;
  background: #dfe9fa;
  color: #365c96;
  padding: 0 5px;
  border-radius: 4px;
  font:
    11px/17px Consolas,
    monospace;
}
.action-value {
  display: flex;
  align-items: center;
  gap: 10px;
}
.action-value .literal {
  flex: none;
}
.action-info {
  min-width: 0;
  padding: 1px 7px;
  border-radius: 5px;
  background: #eef3f9;
  color: #506682;
  font-size: 12px;
  line-height: 1.5;
  user-select: none;
  white-space: normal;
}
.literal {
  color: #7352a2;
}
.code-id {
  padding: 0;
  background: transparent;
  font: inherit;
  color: #2457ae;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-align: left;
  overflow-wrap: anywhere;
}
</style>
