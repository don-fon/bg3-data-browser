<script setup lang="ts">
import { shallowRef, ref, watch } from "vue";
import { definitions, type Entry } from "../pages/explorer/catalog";
import { isDamageClause } from "../../packages/references/index.js";
const props = defineProps<{
  entry: Entry;
  index: Map<string, Entry>;
  mode: string;
}>();
const result = shallowRef<Awaited<ReturnType<typeof definitions>>>();
const error = ref("");
watch(
  () => props.entry,
  async (entry, _, cleanup) => {
    let current = true;
    cleanup(() => (current = false));
    result.value = undefined;
    error.value = "";
    try {
      const data = await definitions(
        entry,
        props.index,
        props.mode === "honour",
      );
      if (current) result.value = data;
    } catch (e) {
      if (current) error.value = String(e);
    }
  },
  { immediate: true },
);
</script>
<template>
  <p v-if="error" role="alert">{{ error }}</p>
  <template v-else-if="result">
    <p v-if="result.missing">缺少继承定义 {{ result.missing }}</p>
    <section class="code" v-for="block of result.blocks" :key="block.path">
      <header>
        <b>{{ block.title }}</b> {{ block.path }}
      </header>
      <pre>{{ block.top }}</pre>
      <table>
        <tbody>
          <tr v-for="field of block.fields">
            <th>{{ field.name }}</th>
            <td>
              <span
                v-for="(part, i) of field.parts"
                :class="{ hit: isDamageClause(field.name, part) }"
                >{{ part
                }}{{ Number(i) + 1 === field.parts.length ? "" : ";" }}</span
              >
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </template>
</template>
