<script setup lang="ts">
import { computed, ref, useId } from "vue";
import type { ItemLocation, QuestReward, Recipe, Entry } from "./catalog";
import EntityIcon from "../../components/EntityIcon.vue";
import { levelLabel } from "./level-labels";

const props = defineProps<{ rows: ItemLocation[]; rewards?: QuestReward[]; recipes?: Recipe[]; index: Map<string, Entry> }>();
defineEmits<{ select: [id: string] }>();
const limit = ref(3);
const formulas = computed(() => props.recipes?.map(recipe => ({
  name: recipe.name,
  parts: recipe.parts.map(([id, count]) => ({ id, count, item: props.index.get(id) })),
})));
const routes = computed(() => [
  ...props.rows.slice(0, limit.value).map(row => ({ row, reward: undefined })),
  ...(props.rewards ?? []).map(reward => ({ row: reward.location, reward })),
]);
const tipId = useId();
function tipFor(event: Event) {
  return document.getElementById((event.currentTarget as HTMLElement).getAttribute("aria-describedby")!);
}
const tipEvents = {
  pointerenter: (e: PointerEvent) => e.pointerType === "mouse" && showTip(e),
  pointerleave: (e: PointerEvent) => e.pointerType === "mouse" && tipFor(e)?.hidePopover(),
  focus: (e: FocusEvent) => (e.target as HTMLElement).matches(":focus-visible") && showTip(e),
  blur: (e: FocusEvent) => tipFor(e)?.hidePopover(),
  click: showTip,
};
function showTip(event: Event) {
  const button = event.currentTarget as HTMLElement;
  const panel = tipFor(event);
  if (!panel) return;
  const box = button.getBoundingClientRect();
  panel.showPopover();
  panel.style.left = Math.max(8, Math.min(box.left, document.documentElement.clientWidth - panel.offsetWidth - 8)) + "px";
  panel.style.top = (box.bottom + panel.offsetHeight + 8 < window.innerHeight
    ? box.bottom + 6 : box.top - panel.offsetHeight - 6) + "px";
}
</script>

<template>
  <section class="item-locations" aria-label="物品获取途径">
    <div class="relation-row">
      <div class="axis">
        <button type="button" class="location-label" :aria-describedby="tipId"
          v-on="tipEvents">获取途径</button>
        <span :id="tipId" role="tooltip" popover="auto" class="location-tip floating-panel">获取途径由游戏文件解包获得，仅供参考。实际位置可能随剧情进展而变化。任务奖励与剧情获取的坐标取首位相关角色的位置，可能与实际领取地点不同。</span>
      </div>
      <div class="places">
        <div v-for="formula in formulas" :key="formula.name" class="place chain">
          <small :title="formula.name">合成</small>
          <span v-for="({ id, count, item }, i) in formula.parts" :key="id" class="part">
            <span v-if="i">+</span>
            <button v-if="item" type="button" :title="item.code" @click="$emit('select', id)">
              <EntityIcon :item="item" />{{ item.n }}
            </button>
            <span v-else>{{ id }}</span>
            <span v-if="count > 1">×{{ count }}</span>
          </span>
        </div>
        <div v-for="({ row, reward }, i) in routes" :key="reward ? reward.title + reward.table : i" class="place">
          <div v-if="reward" class="chain">
            <small :title="reward.table">{{ reward.story ? "剧情获取" : "任务奖励" }}<template v-if="reward.choice"> · {{ reward.choice }}</template></small>
            <span v-if="reward.story">{{ reward.npc }}</span>
            <span v-else>{{ reward.title }}<template v-if="row && reward.area">（{{ reward.area }}）</template><template v-if="reward.npc">{{ reward.title ? " · " : "相关角色 · " }}{{ reward.npc }}</template></span>
          </div>
          <div v-else-if="row?.holders" class="chain">
            <template v-for="([kind, name, code, id], j) in row.holders" :key="id">
              <span v-if="j" aria-hidden="true">›</span>
              <small :title="row.trade || row.equipment || (j === row.holders.length - 1 ? row.treasure : undefined)">{{ row.trade ? "商人出售" : row.equipment ? "角色装备" : kind === "character" ? (row.treasure && j === row.holders.length - 1 ? "角色掉落" : "随身携带") : "容器" }}</small>
              <small v-if="row.tradeUnlock && !j" class="unlock">{{ row.tradeUnlock }}</small>
              <span :title="code + ' · ' + id">{{ name }}</span>
            </template>
          </div>
          <div v-if="row" class="coords">
            <template v-if="row.initialPosition">
              <button type="button" class="location-label" :aria-describedby="tipId + '-' + i" v-on="tipEvents">
                {{ levelLabel(row.level, row.regionName, row.region, row.mapName) }}
              </button>
              <span :id="tipId + '-' + i" role="tooltip" popover="auto" class="location-tip floating-panel">
                商人初始位置，解锁商品时可能已移动。<br>{{ [row.level, row.region].filter(Boolean).join(' · ') }}
              </span>
            </template>
            <span v-else :title="[row.level, row.region].filter(Boolean).join(' · ')">{{ levelLabel(row.level, row.regionName, row.region, row.mapName) }}</span>
            <span class="position">
              <span>X: {{ row.pos[0] }}</span>
              <span>Y: {{ row.pos[2] }}</span>
              <span>高度: {{ row.pos[1] }}</span>
            </span>
            <button v-if="row.instance && index.has('template:' + row.instance)"
              :title="index.get('template:' + row.instance)?.code"
              @click="$emit('select', 'template:' + row.instance)">{{ index.get('template:' + row.instance)?.n }} ↗</button>
          </div>
          <div v-else-if="reward?.area" class="coords">{{ reward.area }}</div>
        </div>
        <div v-if="rows.length > 3" class="more">
          <button v-if="limit < rows.length" @click="limit += 20">更多位置（{{ limit }} / {{ rows.length }}）</button>
          <button v-if="limit > 3" @click="limit = 3">收起</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.places { min-width: 0; font-size: var(--font-compact); overflow-wrap: anywhere; }
.place, .more { padding: var(--row-padding); }
.location-label { color: inherit; letter-spacing: inherit; text-decoration: underline dotted; text-underline-offset: 3px; cursor: help; }
.location-tip {
  width: min(280px, calc(100vw - 16px));
  padding: 10px 12px; border: 1px solid var(--card-border); border-radius: 8px;
  box-shadow: 0 4px 16px #18355b20; color: #405678; text-align: left;
  font-size: var(--font-compact); font-weight: 400; line-height: 1.6; letter-spacing: normal;
}
.place + .place, .more { border-top: 1px solid var(--row-border); }
.coords, .chain, .more { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-xs) var(--space-lg); }
.chain { gap: var(--space-xs) var(--space-md); }
.chain small { background: var(--hover-bg); color: var(--text-label); border-radius: 4px; padding: 2px 5px; }
.chain .unlock { background: #fff3df; color: #915112; }
.part, .part button { display: inline-flex; gap: var(--space-sm); align-items: center; min-width: 0; }
.part .icon { width: 22px; height: 22px; flex-shrink: 0; }
.axis { align-items: center; padding-block: 8px; text-wrap: balance; }
.place > div + .coords { margin-top: 4px; }
.position { display: flex; flex-wrap: wrap; gap: 2px var(--space-md); color: var(--text-secondary); font-variant-numeric: tabular-nums; }
.position span { white-space: nowrap; }
button { color: var(--text-link); padding: 0; font: inherit; }
button:hover { text-decoration: underline; }
</style>
