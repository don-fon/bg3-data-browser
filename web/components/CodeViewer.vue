<script setup lang="ts">
import TemplateTable from "./TemplateTable.vue";
import { computed, shallowRef, ref, watch } from "vue";
import { definitions, type Entry } from "../pages/explorer/catalog";
import { graph } from "../shared/display";
const props = defineProps<{
  entry: Entry;
  index: Map<string, Entry>;
  mode: string;
}>();
const result = shallowRef<Awaited<ReturnType<typeof definitions>>>();
const error = ref("");
const templateLinks = computed(() =>
  [...props.entry.templateGrants, ...(props.entry.objectStatuses ?? [])]
    .filter(id => props.index.has(id)),
);
const statsOpen = ref(true);
const expanded = ref(false);
const openTemplates = ref(new Set<string>());
function toggleTemplate(path: string) {
  if (!openTemplates.value.delete(path)) openTemplates.value.add(path);
}
const visibleBlocks = computed(() =>
  !statsOpen.value
    ? []
    : (result.value?.blocks.filter(
        (block) => !block.inherited || expanded.value,
      ) ?? []),
);
function targetCondition(part: string) {
  const size = part.match(/\b(not\s+)?SizeEqualOrGreater\(Size\.Large\)/);
  if (size) return size[1] ? "目标小于大型" : "目标为大型及以上";
  if (/IF\(not (?:UndeadOrFiend\(context\.Target\)|Tagged\('FIEND'\) and not Tagged\('UNDEAD'\))\)/.test(part))
    return "其他目标";
  if (/IF\((?:UndeadOrFiend\(context\.Target\)|Tagged\('(?:FIEND|UNDEAD)'\))\)/.test(part))
    return "邪魔或不死生物";
  return "";
}
function formatLink(
  [key, name, proof, destination, labels]: Entry["graph"][number],
  refs?: Map<string, string>,
) {
  if (!refs) return [];
  const parts = proof.map(ref => refs.get(ref) || "");
  const dwarf = parts.some(Boolean) && parts.every(part => !part || /Tagged\('DWARF',\s*context\.Source\)/.test(part));
  const occurrences = new Map<string, number>();
  const groups = new Map<string, { value: string; types: Set<string>; condition: string }>();
  proof.forEach((ref, i) => {
    const part = refs.get(ref);
    if (!part) return;
    const [value, type] = labels[i];
    // Keep repeated calls in one execution field. Separate outcomes and
    // different IF guards may describe the same damage only once.
    let occurrence = 0;
    if (/\bDealDamage\(/.test(part)) {
      const clause = part.trim().replace(/^Cast\d+\[([\s\S]*)\]$/, "$1");
      const signature = ref.split("#")[0] + ":" + clause.replace(/\s+/g, "");
      occurrence = occurrences.get(signature) ?? 0;
      occurrences.set(signature, occurrence + 1);
    }
    const group = occurrence + ":" + value;
    const condition = targetCondition(part);
    if (!groups.has(group)) groups.set(group, { value, types: new Set(), condition });
    if (condition && !groups.get(group)!.condition) groups.get(group)!.condition = condition;
    groups.get(group)!.types.add(type);
  });
  const rows = Array.from(groups.values(), ({ value, types, condition }) => {
    if (types.has("随近战主手武器") && types.has("随远程主手武器")) {
      types.delete("随近战主手武器");
      types.delete("随远程主手武器");
      types.add("随主手武器");
    }
    return { condition, amount: value + " " + [...types].join("／") };
  });
  const cases = new Map<string, string[]>();
  for (const { condition, amount } of rows) {
    if (!cases.has(condition)) cases.set(condition, []);
    cases.get(condition)!.push(amount);
  }
  return Array.from(cases, ([condition, values]) => ({
    key, name, destination, damage: values.join(" · "),
    condition: [dwarf ? "矮人投掷" : "", condition || (cases.size > 1 ? "基础伤害" : "")].filter(Boolean).join("，"),
  }));
}
const visibleLinks = computed(() => {
  const shown = new Map<string, Map<string, string>>();
  for (const block of visibleBlocks.value)
    for (const field of block.fields)
      field.parts.forEach((part, i) => {
        for (const key of part.keys) {
          if (!shown.has(key)) shown.set(key, new Map());
          shown.get(key)!.set(field.name + "#" + i, part.text);
        }
      });
  const links = props.entry.graph.flatMap(link => formatLink(link, shown.get(link[0])));
  // Never forward another page's inherited links.
  for (const id of props.entry.citedBy) {
    const caller = props.index.get(id);
    if (!caller?.graph.length) continue;
    const matched = new Map(caller.statements
      .filter(row => row.checks.includes(props.entry.id))
      .map(row => [row.ref, row.text]));
    for (const link of caller.graph) {
      if (!links.some(item => item.key === link[0]))
        links.push(...formatLink(link, matched));
    }
  }
  return links;
});
const emit = defineEmits<{ select: [id: string] }>();
function follow(event: MouseEvent, id: string, position: number) {
  if (id !== (props.entry.statsId || props.entry.id)) return emit("select", id);
  const section = (event.currentTarget as HTMLElement).closest(".code");
  const next = section?.parentElement?.querySelector<HTMLElement>(
    '[data-layer="' + (position + 1) + '"]',
  );
  next?.focus({ preventScroll: true });
  next?.scrollIntoView({ block: "start" });
}
watch(
  () => [props.entry, props.mode] as const,
  async ([entry, mode], _, cleanup) => {
    let current = true;
    cleanup(() => (current = false));
    result.value = undefined;
    expanded.value = false;
    statsOpen.value = true;
    openTemplates.value.clear();
    error.value = "";
    try {
      const data = await definitions(entry, props.index, mode === "honour");
      if (current) result.value = data;
    } catch (e) {
      if (current) error.value = String(e);
    }
  },
  { immediate: true },
);
</script>
<template>
  <section
    v-if="$slots.default || visibleLinks.length"
    :class="{ description: !!$slots.default }"
  >
    <slot />
    <div class="actions" v-if="visibleLinks.length">
      <a v-for="{ key, name, destination, damage, condition } in visibleLinks"
        :key="key + ':' + condition" :href="graph(mode, key)" :title="name"
        :aria-label="[destination, name, condition, damage].filter(Boolean).join(' · ')">
        <span>{{ destination }}</span>
        <span v-if="condition" class="damage-condition">{{ condition }}</span>
        <span class="damage-value">{{ damage }}</span>
      </a>
    </div>
  </section>
  <p v-if="error" role="alert">{{ error }}</p>
  <template v-else-if="result">
    <p v-if="result.missing">缺少继承定义 {{ result.missing }}</p>
    <div class="code-card">
      <component
        :is="entry.code ? 'section' : 'details'"
        v-for="template in result.templates"
        :key="template.path"
        :open="entry.code ? undefined : true"
        class="root-template"
      >
        <summary v-if="!entry.code" class="reference-row">
          <span>RootTemplate</span><span>{{ template.uuid }}</span>
        </summary>
        <header>
          <strong>{{ template.tree.fields.Name || template.uuid }}</strong>
          <span>{{ template.path }}</span>
        </header>
        <TemplateTable
          :node="template.tree"
          :links="templateLinks"
          @select="emit('select', $event)"
        />
        <button
          v-if="template.count"
          class="reference-row parent-row"
          :aria-expanded="openTemplates.has(template.path)"
          @click="toggleTemplate(template.path)"
        >
          <span>{{
            entry.instance ? "TemplateName" : "ParentTemplateId"
          }}</span><span>{{ template.parentId }}</span>
        </button>
        <div
          v-else-if="template.parentId !== undefined"
          class="reference-row parent-row static"
        >
          <span>{{
            entry.instance ? "TemplateName" : "ParentTemplateId"
          }}</span><span>{{ template.parentId || '""' }}</span>
        </div>
        <template v-if="openTemplates.has(template.path)">
          <section
            v-for="parent in template.parents"
            :key="parent.uuid"
            class="parent-template"
          >
            <header>
              <strong>{{ parent.name || parent.uuid }}</strong>{{ parent.path }}
            </header>
            <TemplateTable
              :node="parent.tree"
              :links="templateLinks"
              @select="emit('select', $event)"
            />
          </section>
        </template>
        <p v-if="template.warning">{{ template.warning }}</p>
      </component>
      <button
        v-if="entry.statsId"
        class="reference-row"
        :aria-expanded="statsOpen"
        @click="statsOpen = !statsOpen"
      >
        <span>Stats</span><span>{{ entry.statsId }}</span>
      </button>
      <template v-for="block of visibleBlocks" :key="block.path">
        <section
          class="code"
          :class="{ inherited: block.inherited }"
          :data-layer="block.position"
          tabindex="-1"
        >
          <header>
            <button
              v-if="block.inherited || entry.statsId"
              class="code-id"
              @click="emit('select', block.id)"
            >
              {{ block.id }}
            </button>
            <strong v-else>{{ block.id }}</strong>
            <span>{{
              block.path.slice(0, block.path.lastIndexOf(" › "))
            }}</span>
            <b v-if="block.title">{{ block.title }}</b>
          </header>
          <pre v-if="block.top.length">{{ block.top.join("\n") }}</pre>
          <table v-if="block.fields.length">
            <tbody>
              <tr v-for="field of block.fields">
                <th>{{ field.name }}</th>
                <td>
                  <button
                    v-if="
                      field.name === 'RootTemplate' &&
                      index.has('template:' + field.parts[0].text)
                    "
                    class="code-id"
                    @click="emit('select', 'template:' + field.parts[0].text)"
                  >
                    {{ field.parts[0].text }}
                  </button>
                  <span
                    v-else
                    v-for="(part, i) of field.parts"
                    :class="{ hit: part.hit }"
                    >{{ part.text
                    }}{{
                      Number(i) + 1 === field.parts.length ? "" : ";"
                    }}</span
                  >
                </td>
              </tr>
            </tbody>
          </table>
          <div v-if="block.parent" class="using-row">
            <button
              v-if="
                block.parent !== (entry.statsId || entry.id) &&
                result.inheritedCount
              "
              class="reference-row"
              :aria-expanded="expanded"
              @click="expanded = !expanded"
            >
              <span>using</span><span>{{ block.parent }}</span>
            </button>
            <button
              v-else
              class="code-id reference-row"
              :title="'查看定义 ' + block.parent"
              :aria-label="'查看定义 ' + block.parent"
              @click="follow($event, block.parent, block.position)"
            >
              <span>using</span><span>{{ block.parent }}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </section>
      </template>
    </div>
  </template>
</template>
<style scoped>
.root-template {
  margin: 0;
  overflow-x: auto;
}
.code header,
.root-template header {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  padding: 9px 20px;
  font-size: 12px;
  background: #f4f7fc;
  color: #516786;
  border-top: 1px solid #dce4ef;
  overflow-wrap: anywhere;
}
.code header {
  border-top: 0;
}
.code header b {
  margin-left: auto;
  color: #516786;
  white-space: nowrap;
  font-weight: 500;
}
.code header .code-id {
  font-weight: 600;
}
.code header strong,
.root-template header strong {
  color: #244b8d;
}
.code-card .reference-row {
  display: grid;
  grid-template-columns: 26% minmax(0, 1fr) 46px;
  align-items: center;
  width: 100%;
  padding: 0;
  cursor: pointer;
  text-align: left;
  text-decoration: none;
  font: inherit;
  color: #2857aa;
  background: #f4f8fe;
  border-radius: 0;
  border-top: 1px solid #dce4ef;
  overflow-wrap: anywhere;
  list-style: none;
}
.reference-row::-webkit-details-marker {
  display: none;
}
.reference-row > span {
  padding: 10px 20px;
}
.reference-row > span:first-child {
  font-weight: 600;
}
.reference-row > span:last-child:not(:nth-child(2)) {
  padding: 0;
  text-align: center;
}
.reference-row[aria-expanded] > span:first-child::before,
summary.reference-row > span:first-child::before {
  display: inline-block;
  content: "";
  width: 6px;
  height: 6px;
  margin-right: 10px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(-45deg);
}
.reference-row[aria-expanded="true"] > span:first-child::before,
details[open] > summary.reference-row > span:first-child::before {
  transform: rotate(45deg);
}
.code-card .reference-row:hover {
  background: #e9f1ff;
}
.code + .code {
  border-top: 1px solid #dce4ef;
}
.code-id {
  color: #2457ae;
  text-decoration: underline;
  text-underline-offset: 3px;
  padding: 0;
  font: inherit;
  overflow-wrap: anywhere;
}
.code-card .parent-row {
  grid-template-columns: max(26%, 200px) minmax(0, 1fr);
}
.code-card .parent-row.static {
  cursor: default;
  background: #f9fbfe;
  color: #42536b;
}
</style>
