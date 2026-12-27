<script setup lang="ts">
import { bracketParts } from "../../packages/damage/brackets.js";
import { summonTokens } from "../pages/explorer/summons";
import { surfaceTokens } from "../pages/explorer/surfaces";
import StatusEvents from "../pages/explorer/StatusEvents.vue";
import BookText from "./BookText.vue";
import TemplateTable from "./TemplateTable.vue";
import { computed, shallowRef, ref, watch } from "vue";
import { definitions, type Entry } from "../pages/explorer/catalog";
import { scopedParts } from "../../packages/damage/functor.js";
import { callerGroups, formatLink } from "../pages/explorer/damage-links";
import DamageLinks from "./DamageLinks.vue";
const props = defineProps<{
  entry: Entry;
  statusPreview?: { noTick: boolean };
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
const appliedStatuses = computed(() => props.entry.surface
  ? props.entry.g.flatMap(id => {
      const page = props.index.get(id);
      const noTick = props.entry.surface!.layers[0].tree.children.some(group =>
        group.children.some(({ fields }) => fields.StatusId === id && fields.DontTickWhileOnSurface === "true"));
      return page ? [{ page, noTick }] : [];
    }) : []);
const visibleBlocks = computed(() =>
  !statsOpen.value
    ? []
    : (result.value?.blocks.filter(
        (block) => !block.inherited || expanded.value,
      ) ?? []),
);
// Only the code table follows disclosure state. Definitions already resolve overrides.
const effectiveLinks = computed(() => {
  const matchedRefs = new Map<string, Map<string, string>>();
  for (const block of result.value?.blocks ?? [])
    for (const field of block.fields) {
      const scoped = scopedParts(field.parts.map(p => p.text).join(";"));
      field.parts.forEach((part, i) => {
        for (const key of part.keys) {
          if (!matchedRefs.has(key)) matchedRefs.set(key, new Map());
          matchedRefs.get(key)!.set(field.name + "#" + i, scoped[i]);
        }
      });
    }
  return props.entry.graph.flatMap(link => formatLink(link, matchedRefs.get(link[0]), props.entry.tickType));
});
const forwarded = computed(() => callerGroups(props.entry,
  props.entry.citedBy.flatMap(id => props.index.get(id) ?? []),
).flatMap(({ links, scope }) => links.map(link => ({
  ...link, scope,
}))));
const compact = computed(() => effectiveLinks.value.length + forwarded.value.length === 1);
const showConditions = computed(() => {
  const links = [...effectiveLinks.value, ...forwarded.value];
  return new Set(links.flatMap(link => [...link.kinds])).size > 1;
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
    v-if="(!statusPreview && (entry.desc.length || (entry.code && !entry.surface && !entry.actor))) || effectiveLinks.length || forwarded.length"
    :class="{ description: !!$slots.default || statusPreview, 'status-preview': statusPreview }"
  >
    <h2 v-if="statusPreview" class="damage-heading">关联状态 · <button class="code-id"
      :title="entry.id" @click="emit('select', entry.id)">{{ entry.n }}</button></h2>
    <p v-if="statusPreview?.noTick" class="surface-note" title="DontTickWhileOnSurface = true">此地表设置了停留期间暂停该状态的周期结算。下方列出状态本身的伤害规则。</p>
    <slot />
    <h2 v-if="effectiveLinks.length && forwarded.length" class="damage-heading">自身效果</h2>
    <DamageLinks :index="index" :entry-id="entry.id" @select="emit('select', $event)"
      :links="effectiveLinks" :compact="compact" :show-conditions="showConditions" :mode="mode" />
    <div v-if="forwarded.length" class="forwarded-damage">
      <h2 class="damage-heading">以此{{ entry.t }}为条件的效果</h2>
      <DamageLinks :index="index" :entry-id="entry.id" @select="emit('select', $event)"
        :links="forwarded" :compact="compact" :show-conditions="showConditions" :mode="mode" />
    </div>
  </section>
  <BookText v-for="(text, i) in result?.templates[0]?.books" :key="entry.id + i" :text="text" />
  <slot name="notes" />
  <slot name="after-description" />
  <CodeViewer v-for="status in appliedStatuses" :key="status.page.id"
    :entry="status.page" :index="index" :mode="mode" :status-preview="status" @select="emit('select', $event)" />
  <p v-if="error" role="alert">{{ error }}</p>
  <template v-else-if="result && !statusPreview">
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
          :index="index" :links="templateLinks"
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
              <button v-if="entry.surface && index.get(parent.name)?.surface"
                class="code-id" @click="emit('select', parent.name)">{{ parent.name }}</button>
              <strong v-else>{{ parent.name || parent.uuid }}</strong>{{ parent.path }}
            </header>
            <TemplateTable
              :node="parent.tree"
              :index="index" :links="templateLinks"
              @select="emit('select', $event)"
            />
          </section>
        </template>
        <p v-if="template.warning">{{ template.warning }}</p>
      </component>
      <details v-for="group in entry.actor?.groups" :key="group.name" class="script-info">
        <summary class="reference-row"><span>{{ group.name }}</span><span>{{ group.path }}</span></summary>
        <p v-if="!group.code">未找到对应的组定义。</p>
        <p v-else v-for="line in group.code.split('\n')"><template v-for="part in line.split(/(&quot;[^&quot;]+&quot;)/)">
          <button v-if="templateLinks.includes(part.slice(1,-1))" class="code-id"
            @click="emit('select', part.slice(1,-1))">{{ part }}</button><template v-else>{{ part }}</template>
        </template></p>
      </details>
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
                    ><template v-for="token of surfaceTokens(part.text, index, field.name).flatMap(t => t.id ? [t] : summonTokens(t.text, index))"><button
                      v-if="token.id" class="code-id" :title="token.id"
                      @click="emit('select', token.id)">{{ token.text }}</button><template
                      v-else-if="entry.id === 'Target_Multiattack_Elemental_Earth' && field.name === 'SpellSuccess'"><template
                        v-for="piece in bracketParts(token.text)"><strong v-if="piece.style" :class="piece.style">{{ piece.text }}</strong><template
                        v-else>{{ piece.text }}</template></template></template><template
                      v-else>{{ token.text }}</template></template>{{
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
    <StatusEvents v-if="entry.t === '状态'" :key="entry.id" :entry="entry" :index="index" @select="emit('select', $event)" />
  </template>
</template>
<style scoped>
.surface-note { font-size: 13px; color: #526987; }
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
.script-info {
  overflow-wrap: anywhere;
  font: 13px/1.6 monospace;
}
.script-info p {
  margin: 0;
  padding: 8px 16px;
  border-top: 1px solid #e5ebf5;
  color: #526886;
}
</style>
