<script setup lang="ts">
import { useIcons } from "../shared/icons";
import { computed, useId } from "vue";
import { nodeRank, type Entry } from "../pages/explorer/catalog";
import type { formatLink } from "../pages/explorer/damage-links";
import EntityIcon from "./EntityIcon.vue";
import { vGrowth } from "../shared/growth";
import { graphGroup } from "../shared/display";

const scopeId = useId();
function placeOptions(event: Event) {
  const panel = event.currentTarget as HTMLElement;
  if ((event as ToggleEvent).newState !== "open") return;
  const trigger = panel.previousElementSibling!;
  const place = () => {
    const box = trigger.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - 14;
    const above = box.top - 14;
    const up = below < Math.min(panel.scrollHeight + 2, 320) && above > below;
    panel.style.maxHeight = Math.min(320, Math.max(0, up ? above : below)) + "px";
    panel.style.top = (up ? box.top - panel.offsetHeight - 6 : box.bottom + 6) + "px";
    panel.style.left = Math.max(8, Math.min(box.left, document.documentElement.clientWidth - panel.offsetWidth - 8)) + "px";
  };
  requestAnimationFrame(() => {
    if (!panel.matches(":popover-open")) return;
    place();
    const cleanup = new AbortController();
    const options = { capture: true, signal: cleanup.signal };
    window.addEventListener("resize", place, options);
    window.addEventListener("scroll", e => {
      if (e.target !== panel) panel.hidePopover();
    }, options);
    panel.addEventListener("beforetoggle", () => cleanup.abort(), { once: true });
  });
}
const icons = useIcons();
type Links = Array<ReturnType<typeof formatLink>[number] & { scope?: { names: string; codes: string; callers: Entry[][] } }>;
const props = defineProps<{
  links: Links;
  compact: boolean;
  showConditions: boolean;
  mode: string;
  index: Map<string, Entry>;
  entryId: string;
}>();
defineEmits<{ select: [id: string] }>();
const groups = computed(() => {
  const byNode = new Map<string, Links>();
  for (const link of props.links) {
    if (!byNode.has(link.destination)) byNode.set(link.destination, []);
    const formula = link.target.formula;
    const range = formula === "EntityThrowDamage()" ? "投掷"
      : formula === "CharacterUnarmedDamage()" ? "徒手" : "";
    const guard = props.showConditions ? link.condition : "";
    const condition = range && guard ? range + " 且 （" + guard + "）" : range || guard;
    byNode.get(link.destination)!.push({ ...link, condition });
  }
  return [...byNode].sort(([a], [b]) => nodeRank(a) - nodeRank(b)).map(([name, rows]) => ({
    name, rows: rows.sort((a, b) => a.phase - b.phase),
    conditions: rows.some(row => row.condition),
  }));
});
// Borrow only the presentation of a unique direct equipment source.
function appearance(entry: Entry) {
  if (entry.n && entry.n !== entry.id) return entry;
  const sources = [...new Set(entry.from)];
  const source = sources.length === 1 ? props.index.get(sources[0]) : undefined;
  return source?.n && source.n !== source.id && ["武器", "防具"].includes(source.t)
    ? source : entry;
}
function tokens(condition: string, raw: string) {
  // Tags can share IDs with statuses. Only resolve actual entry arguments.
  const ids = new Map<string, string>();
  for (const call of raw.matchAll(/\b(HasStatus|HasAnyStatus|IsImmuneToStatus|StatusDurationLessThan|HasPassive|SpellId)\s*\(([^()]*)/g)) {
    const type = call[1] === "HasPassive" ? "被动" : call[1] === "SpellId" ? "技能" : "状态";
    for (const match of call[2].matchAll(/['"]([\w-]+)['"]/g)) ids.set(match[1], type);
  }
  return condition.split(/(<[\w-]+>|[a-zA-Z_][\w-]*)/).filter(Boolean).map(text => {
    const id = text.startsWith("<") ? text.slice(1, -1) : text;
    const entry = ids.has(id) ? props.index.get(id) : undefined;
    if (!entry || entry.t !== ids.get(id)) return { text };
    const item = appearance(entry);
    return { text: item.n || id, id, item };
  });
}
</script>

<template>
  <div v-if="links.length" class="actions damage-list" :class="{ compact }">
    <section v-for="({ name, rows, conditions }, g) in groups" :key="name" class="damage-group">
      <h3>
        <a data-damage-link :href="graphGroup(mode, entryId, rows)" :title="'查看' + name + '联动'">{{ name }}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M5 8h3V3h3M8 8v5h3"/><circle cx="3" cy="8" r="2"/><circle cx="13" cy="3" r="2"/><circle cx="13" cy="13" r="2"/>
        </svg></a>
      </h3>
      <div v-for="(row, r) in rows"
        :key="JSON.stringify([row.key, row.ref, row.scope?.codes])"
        class="damage-row" :class="{ conditional: conditions, scoped: row.scope }">
        <div class="damage-amount" :data-key="row.key" :title="row.name">
          <strong class="damage-value" v-growth="[row.damage || row.name, row.target.growth]" />
          <span v-if="row.timing" class="damage-timing">{{ row.timing }}</span>
        </div>
        <span v-if="row.condition" class="damage-condition" :title="row.raw">
          <template v-for="(token, i) in tokens(row.condition, row.raw)" :key="i">
            <button v-if="token.id && token.item" type="button" class="condition-link"
              :title="token.id" :disabled="token.id === entryId"
              @click="$emit('select', token.id)">
              <EntityIcon v-if="icons[token.item.icon]" :item="token.item" />
              <span>{{ token.text }}</span>
            </button>
            <template v-else>{{ token.text }}</template>
          </template>
        </span>
        <div v-if="row.scope" class="damage-scope">适用于 <template
          v-for="(pages, i) in row.scope.callers" :key="pages[0].id">
          <button v-if="pages.length === 1" type="button" class="condition-link"
            :title="pages[0].code || pages[0].id" @click="$emit('select', pages[0].id)">
            <EntityIcon v-if="icons[pages[0].icon]" :item="pages[0]" />
            <span>{{ pages[0].n || pages[0].id }}</span>
          </button>
          <span v-else class="scope-options">
            <button type="button" class="condition-link" :popovertarget.attr="`${scopeId}-${g}-${r}-${i}`">
              <EntityIcon v-if="icons[pages[0].icon]" :item="pages[0]" />
              <span>{{ pages[0].n }}</span> ×{{ pages.length }}
            </button>
            <span popover="auto" class="scope-panel floating-panel" :id="`${scopeId}-${g}-${r}-${i}`"
              role="group" :aria-label="pages[0].n + '变体'" @beforetoggle="placeOptions">
              <button v-for="page in pages" :key="page.id" type="button"
                :popovertarget.attr="`${scopeId}-${g}-${r}-${i}`" popovertargetaction="hide"
                @click="$emit('select', page.id)">{{ page.code || page.id }}</button>
            </span>
          </span>
        </template></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.damage-list { margin-top: 15px; container-type: inline-size; }
.damage-group { border: 1px solid var(--card-border); border-radius: 10px; overflow: hidden; }
.damage-group + .damage-group { margin-top: 10px; }
.damage-group h3 {
  margin: 0; padding: 7px 13px; font-size: var(--font-compact); line-height: 1.6;
  background: var(--panel-bg); color: var(--text-label); font-weight: 600;
}
.damage-row {
  display: grid; align-items: center; padding: 8px 13px;
  gap: var(--space-xs) var(--space-xl); line-height: 1.6; font-size: var(--font-compact);
}
.damage-row.conditional { grid-template-columns: minmax(136px, 20%) minmax(0, 1fr); }
.damage-row.scoped { grid-template-columns: minmax(136px, 20%) minmax(0, 1fr) minmax(130px, 28%); }
/* Follow the last explicit column even when the summary uses fewer tracks. */
.damage-scope { grid-column: -2 / -1; color: var(--text-secondary); text-align: right; overflow-wrap: anywhere; }
.compact .damage-scope { text-align: left; }
.scope-options { display: inline-block; max-width: 100%; vertical-align: middle; }
.scope-options > button::after { content: "▾"; }
.scope-options:has(:popover-open) > button { background: var(--action-hover); }
.scope-options:has(:popover-open) > button::after { transform: rotate(180deg); }
.scope-panel {
  padding: 4px;
  width: max-content; max-width: min(440px, 100vw - 16px); overflow: auto;
  overscroll-behavior: contain; border: 1px solid #d9e4f5; border-radius: 9px;
  box-shadow: 0 5px 20px #1d365526;
}
.scope-panel button {
  display: block; width: 100%; padding: 7px 10px; text-align: left;
  background: transparent; color: #254f94; border-radius: 5px;
  font: var(--font-compact)/1.5 monospace; overflow-wrap: anywhere;
}
.scope-panel button:is(:hover, :focus-visible) { background: var(--action-bg); }
@container (max-width: 660px) {
  .damage-row.scoped { grid-template-columns: minmax(136px, 25%) minmax(0, 1fr); }
  .damage-scope { text-align: left; }
}
.damage-row + .damage-row { border-top: 1px solid var(--row-border); }
.damage-row:hover { background: var(--subtle-bg); }
.damage-list h3 a {
  flex-wrap: wrap; max-width: 100%; border-radius: 6px;
  display: inline-flex; align-items: center; gap: var(--space-sm); vertical-align: middle;
  padding: 0; background: none; color: var(--text-link); font: inherit;
}
.damage-list h3 a:hover { text-decoration: underline; text-underline-offset: 3px; }
.damage-amount {
  display: flex; flex-wrap: wrap;
  justify-self: start; align-items: center; padding: 0; background: none;
  gap: var(--space-xs) var(--space-md); min-width: 0; overflow-wrap: anywhere;
}
.damage-value {
  color: var(--text-heading);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.damage-condition {
  flex-basis: 100%;
  overflow-wrap: anywhere; line-height: 1.65; text-wrap: wrap; word-break: normal; color: #485d7a;
}
.condition-link {
  display: inline-flex; align-items: center; vertical-align: middle; gap: var(--space-sm);
  margin: 0 3px; padding: 2px 6px 2px 4px; border-radius: 5px; max-width: calc(100% - 6px);
  background: var(--action-bg); color: #254f94; font: inherit; line-height: 1.5;
  overflow-wrap: anywhere; text-align: left;
}
.condition-link .icon { width: 18px; height: 18px; border-radius: 4px; }
.condition-link:not(:disabled):hover { color: #153f91; background: var(--action-hover); }
.condition-link:disabled { cursor: default; color: inherit; background: #eef2f7; }
.damage-timing { background: #edf2f7; color: var(--text-secondary); font-size: var(--font-caption); border-radius: 4px; padding: 0 5px; }
.compact .damage-group { display: inline-flex; align-items: baseline; gap: var(--space-md); max-width: 100%; border: 0; background: var(--action-bg); border-radius: 6px; padding: 5px 10px; }
.compact h3 { padding: 0; background: transparent; flex: none; }
.compact .damage-row { display: flex; flex-wrap: wrap; padding: 0; min-width: 0; }
@container (max-width: 500px) {
  .damage-row.conditional, .damage-row.scoped { grid-template-columns: minmax(0, 1fr); }
}
.damage-summary .damage-list { container-type: normal; min-width: 0; margin: 0; }
.damage-summary .damage-group {
  display: grid; grid-template-columns: 116px minmax(0, 1fr); align-items: center;
  border: 0; background: none; margin: 0; padding: 0; gap: 0 var(--space-md); border-radius: 0;
}
.damage-summary .damage-group + .damage-group { border-top: 1px solid var(--row-border); }
.damage-summary .damage-group h3 { grid-row: 1; background: none; padding: 9px 0; }
.damage-summary .damage-row { grid-column: 2; display: grid; padding: 9px 0; }
.damage-summary .damage-row.conditional { grid-template-columns: minmax(90px, 17%) minmax(0, 1fr); }
.damage-summary .damage-scope { text-align: left; }
@container (max-width: 800px) {
  .damage-summary .damage-row.conditional { grid-template-columns: minmax(0, 1fr); }
}
@container (max-width: 380px) {
  .damage-summary .damage-group { grid-template-columns: max-content minmax(0, 1fr); align-items: start; }
  .damage-summary .damage-row.conditional { display: flex; flex-wrap: wrap; gap: var(--space-xs) var(--space-md); }
  .compact .damage-group:has(.damage-scope) { flex-direction: column; align-items: stretch; gap: var(--space-xs); }
}
</style>
