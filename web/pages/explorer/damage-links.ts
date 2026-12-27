import type { Entry } from "./catalog";
import { damageCondition } from "../../../packages/damage/conditions.js";

// Keep failure evidence for code highlighting and audits, but not for links.
// A negated saving throw inside a success field remains a valid condition.
function linkable(ref: string) {
  return !/^(?:SpellFail|OriginSpellFail|OnApplyFail|OnTickFail|Failure)#/.test(ref);
}

const tickLabels: Record<string, string> = {
  StartTurn: "回合开始", EndTurn: "回合结束", StartRound: "轮次开始", EndRound: "轮次结束",
};
function timingOf(field: string, tickType?: string | null) {
  if (field.startsWith("OnApply")) return "施加时";
  if (field.startsWith("OnRemove")) return "移除时";
  if (/^(OnTick|Tick)/.test(field)) return tickLabels[tickType || "StartTurn"] ?? "周期触发";
  return "";
}

export function formatLink(
  [key, name, proof, destination, labels]: Entry["graph"][number],
  refs?: Map<string, string>,
  tickType?: string | null,
) {
  if (!refs) return [];
  type Group = { value: string; types: Set<string> };
  const cases = new Map<string, { condition: string; raw: string; timing: string; byField: Map<string, Map<string, Group>> }>();
  // Count individual hits before formatting joins repeated dice or alternative elements.
  const kinds = new Set<string>();
  const occurrences = new Map<string, number>();
  proof.forEach((ref, i) => {
    if (!linkable(ref)) return;
    const part = refs.get(ref);
    if (!part) return;
    const [value, type] = labels[i];
    kinds.add(JSON.stringify([destination, value, type]));
    // Equal amounts or translated captions do not imply equal guards.
    const guard = damageCondition(part);
    const condition = guard.text;
    const raw = guard.scope ? guard.scope + "IF(" + guard.raw + ")" : guard.raw;
    const field = ref.split("#")[0];
    const timing = timingOf(field, tickType);
    const caseId = JSON.stringify([timing, raw]);
    if (!cases.has(caseId)) cases.set(caseId, { condition, raw, timing, byField: new Map() });
    const byField = cases.get(caseId)!.byField;
    if (!byField.has(field)) byField.set(field, new Map());
    const groups = byField.get(field)!;
    let occurrence = 0;
    if (/\bDealDamage\(/.test(part)) {
      const clause = part.trim().replace(/^Cast\d+\[([\s\S]*)\]$/, "$1");
      const signature = ref.split("#")[0] + ":" + clause.replace(/\s+/g, "");
      occurrence = occurrences.get(signature) ?? 0;
      occurrences.set(signature, occurrence + 1);
    }
    const group = occurrence + ":" + value;
    if (!groups.has(group)) groups.set(group, { value, types: new Set() });
    groups.get(group)!.types.add(type);
  });
  function amount(groups: Map<string, Group>) {
    return Array.from(groups.values(), ({ value, types }) => {
      if (types.has("随近战主手") && types.has("随远程主手")) {
        types.delete("随近战主手");
        types.delete("随远程主手");
        types.add("随主手武器");
      }
      return [value, [...types].filter(Boolean).join("／")].filter(Boolean).join(" ");
    }).join(" · ");
  }
  return [...cases.values()].flatMap(({ raw, timing, condition, byField }) => {
    const phase = timing === "施加时" ? 0 : timing === "移除时" ? 2 : 1;
    const amounts = new Set(Array.from(byField.values(), amount));
    return Array.from(amounts, damage => ({
      key, name, destination, damage, condition, raw, kinds, timing, phase,
    }));
  });
}

// Keep each caller in one row. Only merge variants with identical damage evidence.
export function callerGroups(row: Entry, callers: Entry[]) {
  type Group = { pages: Entry[]; links: ReturnType<typeof formatLink> };
  const groups = new Map<string, Group>();
  for (const caller of callers) {
    const matched = new Map(caller.statements
      .filter(statement => linkable(statement.ref) && statement.checks.includes(row.id))
      .map(statement => [statement.ref, statement.text]));
    const evidence = caller.graph.flatMap(link => {
      const refs = link[2].filter(ref => matched.has(ref));
      return refs.length ? [{ link, refs }] : [];
    });
    if (!evidence.length) continue;
    const id = JSON.stringify(evidence.map(({ link, refs }) => [
      caller.tickType, link[3], refs.map(ref => [ref.split("#")[0], matched.get(ref)]),
    ]));
    const links = evidence.flatMap(({ link }) => formatLink(link, matched, caller.tickType));
    const group = groups.get(id);
    if (!group) groups.set(id, { pages: [caller], links });
    else {
      group.pages.push(caller);
      // Prefer an exact graph entry over a generic node jump.
      links.forEach((link, i) => {
        if (group.links[i]?.key.startsWith("node:") && !link.key.startsWith("node:"))
          group.links[i] = link;
      });
    }
  }
  return [...groups.values()].map(({ pages, links }) => {
    const byName = new Map<string, Entry[]>();
    for (const page of pages) {
      const name = page.n || page.id;
      if (!byName.has(name)) byName.set(name, []);
      byName.get(name)!.push(page);
    }
    return { links, scope: {
      names: [...byName.keys()].join("、"),
      codes: pages.map(page => page.code || page.id).join("\n"),
      callers: [...byName.values()],
    } };
  });
}
