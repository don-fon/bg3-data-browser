import type { Entry } from "./catalog";
import { damageCondition } from "../../../packages/damage/conditions.js";

import { linkable } from "../../../packages/damage/graph-target.js";

// Shield Master mitigates one AoE. Collapse only matching full/half pairs.
function shieldMasterPair(proof: string[], refs: Map<string, string>) {
  const status = "HasStatus('SHIELD_MASTER')";
  const reaction = "HasActionResource('ReactionActionPoint',1,0,false)";
  const full = "TARGET:AOE:IF(not" + status + "ornot" + reaction + "):";
  const half = "TARGET:AOE:IF(" + status + "and" + reaction + "):";
  const clauses = new Map<string, string>();
  for (const ref of proof) {
    const part = refs.get(ref);
    if (ref.startsWith("SpellSuccess#") && part?.includes("SHIELD_MASTER"))
      clauses.set(part.replace(/\s/g, ""), ref);
  }
  for (const [part, base] of clauses) {
    if (!part.startsWith(full)) continue;
    const call = part.slice(full.length);
    const reduced = clauses.get(half + call.replace(/^DealDamage\((\d+d\d+),/, "DealDamage($1/2,"));
    if (reduced && /^DealDamage\(\d+d\d+,/.test(call)) return { base, reduced };
  }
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
  [key, name, proof, destination, labels, targets]: Entry["graph"][number],
  refs?: Map<string, string>,
  tickType?: string | null,
) {
  if (!refs) return [];
  // Each proof position represents one hit, even when dice and guards repeat.
  const kinds = new Set<string>();
  const shield = shieldMasterPair(proof, refs);
  return proof.flatMap((ref, i) => {
    if (!linkable(ref) || ref === shield?.reduced) return [];
    const part = refs.get(ref);
    if (!part) return [];
    const [value, type] = labels[i];
    kinds.add(JSON.stringify([destination, value, type, targets[i].growth?.map(g => g.expression)]));
    // Equal amounts or translated captions do not imply equal guards.
    const guard = ref === shield?.base ? { text: "", raw: "", scope: "" } : damageCondition(part);
    const condition = guard.text;
    const raw = guard.scope ? guard.scope + "IF(" + guard.raw + ")" : guard.raw;
    const field = ref.split("#")[0];
    const timing = timingOf(field, tickType);
    const phase = timing === "施加时" ? 0 : timing === "移除时" ? 2 : 1;
    const damage = [value, type].filter(Boolean).join(" ");
    return [{ key, name, destination, target: targets[i], damage, condition, raw, kinds, timing, phase, ref }];
  });
}

// Keep each caller in one row. Only merge variants with identical damage evidence.
export function callerGroups(row: Entry, callers: Entry[], claimed?: Set<string>) {
  type Group = { pages: Entry[]; links: ReturnType<typeof formatLink> };
  const groups = new Map<string, Group>();
  for (const caller of callers) {
    const matched = new Map(caller.statements
      .filter(statement => linkable(statement.ref) && statement.checks.includes(row.id)
        && !claimed?.has(caller.id + "/" + statement.ref))
      .map(statement => [statement.ref, statement.text]));
    const evidence = caller.graph.flatMap(link => {
      const refs = link[2].filter(ref => matched.has(ref));
      return refs.length ? [{ link, refs }] : [];
    });
    if (!evidence.length) continue;
    if (claimed) for (const ref of matched.keys()) claimed.add(caller.id + "/" + ref);
    const id = JSON.stringify(evidence.map(({ link, refs }) => [
      caller.tickType, link[3], refs.map(ref => {
        const { formula, channel } = link[5][link[2].indexOf(ref)];
        return [ref.split("#")[0], matched.get(ref), formula, channel];
      }),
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
