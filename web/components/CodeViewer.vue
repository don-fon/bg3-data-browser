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
const expanded = ref(false);
const openTemplates = ref(new Set<string>());
function toggleTemplate(path: string) {
  if (!openTemplates.value.delete(path)) openTemplates.value.add(path);
}
const visibleBlocks = computed(
  () =>
    result.value?.blocks.filter(
      (block) => !block.inherited || expanded.value,
    ) ?? [],
);
const hasDamage = computed(() =>
  visibleBlocks.value.some((block) =>
    block.fields.some((field) => field.parts.some((part) => part.hit)),
  ),
);
const visibleLinks = computed(() => {
  const keys = new Set(
    visibleBlocks.value.flatMap((b) =>
      b.fields.flatMap((f) => f.parts.flatMap((p) => p.keys)),
    ),
  );
  return props.entry.graph.filter(([key]) => keys.has(key));
});
const emit = defineEmits<{ select: [id: string] }>();
function follow(event: MouseEvent, id: string, position: number) {
  if (id !== props.entry.id) return emit("select", id);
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
    v-if="$slots.default || hasDamage"
    :class="{ description: !!$slots.default }"
  >
    <slot />
    <div class="actions" v-if="hasDamage">
      <a v-for="[key, name] in visibleLinks" :key="key" :href="graph(mode, key)"
        >联动图 · {{ name }} ↗</a
      >
      <a v-if="!entry.graph.length" :href="graph(mode)">联动图总览 ↗</a>
    </div>
  </section>
  <p v-if="error" role="alert">{{ error }}</p>
  <template v-else-if="result">
    <p v-if="result.missing">缺少继承定义 {{ result.missing }}</p>
    <div class="code-card">
      <template v-for="block of visibleBlocks" :key="block.path">
        <section
          class="code"
          :class="{ inherited: block.inherited }"
          :data-layer="block.position"
          tabindex="-1"
        >
          <header>
            <b v-if="block.title">{{ block.title }}</b>
            <template v-if="block.inherited"
              >{{ block.path.slice(0, -block.id.length)
              }}<button class="code-id" @click="emit('select', block.id)">
                {{ block.id }}
              </button></template
            >
            <template v-else>{{ block.path }}</template>
          </header>
          <pre
            v-if="block.top.length"
          ><template v-for="(line,i) in block.top" :key="i">{{i ? "\n" : ""}}<template v-if="line.link">using "<button class="code-id" @click="follow($event,line.link,block.position)">{{line.link}}</button>"</template><template v-else>{{line.raw}}</template></template></pre>
          <table v-if="block.fields.length">
            <tbody>
              <tr v-for="field of block.fields">
                <th>{{ field.name }}</th>
                <td>
                  <span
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
          <button
            v-if="
              !block.inherited && result.blocks[block.position + 1]?.inherited
            "
            class="field-toggle"
            :aria-expanded="expanded"
            @click="expanded = !expanded"
          >
            {{ expanded ? "隐藏" : "显示" }}继承字段（{{
              result.inheritedCount
            }}）
          </button>
        </section>
      </template>
      <details
        v-for="template in result.templates"
        :key="template.path"
        open
        class="root-template"
      >
        <summary><b>RootTemplate</b>{{ template.path }}</summary>
        <TemplateTable
          :node="template.tree"
          :links="entry.templateGrants.filter((id) => index.has(id))"
          @select="emit('select', $event)"
        />
        <button
          v-if="template.count"
          class="field-toggle"
          :aria-expanded="openTemplates.has(template.path)"
          @click="toggleTemplate(template.path)"
        >
          {{ openTemplates.has(template.path) ? "隐藏" : "显示" }}继承字段（{{
            template.count
          }}）
        </button>
        <template v-if="openTemplates.has(template.path)">
          <section
            v-for="parent in template.parents"
            :key="parent.uuid"
            class="parent-template"
          >
            <header>
              <strong>{{ parent.name || parent.uuid }}</strong
              >{{ parent.path }}
            </header>
            <TemplateTable
              :node="parent.tree"
              :links="entry.templateGrants.filter((id) => index.has(id))"
              @select="emit('select', $event)"
            />
          </section>
        </template>
        <p v-if="template.warning">{{ template.warning }}</p>
      </details>
    </div>
  </template>
</template>
<style scoped>
.root-template {
  margin: 0;
  border-top: 1px solid #dce4ef;
  overflow-x: auto;
}
.parent-template header {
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
.parent-template strong {
  color: #244b8d;
}
.root-template summary {
  background: #eaf0f9;
  color: #516786;
  padding: 13px 20px;
  cursor: pointer;
  overflow-wrap: anywhere;
}
.root-template b {
  color: #244b8d;
  margin: 0 12px 0 5px;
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
.field-toggle {
  width: 100%;
  padding: 12px 20px;
  border-top: 1px solid #dce4ef;
  border-radius: 0;
  color: #2857aa;
  text-align: left;
  background: #f7faff;
  font-size: 13px;
}
.field-toggle::before {
  display: inline-block;
  content: "";
  width: 6px;
  height: 6px;
  margin-right: 12px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(-45deg);
}
.field-toggle[aria-expanded="true"]::before {
  transform: rotate(45deg);
}
.field-toggle:hover {
  background: #ecf3ff;
}
.code.inherited header {
  padding: 9px 20px;
  font-size: 12px;
  background: #f4f7fc;
}
</style>
