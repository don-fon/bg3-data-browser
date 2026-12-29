import { viaStatus } from "./node-names.js";
import { damageSyntax } from "./functor.js";
import { isDamageClause, functorFields } from "../references/index.js";

export function isStrictOrProportionalWeaponDamage(amount) {
  if (!/\b(?:MainMeleeWeapon|MainRangedWeapon|MainWeapon)\b/.test(amount))
    return false;
  return !/[+-]/.test(amount);
}

// Commas inside max(), LevelMapValue(), etc. do not occupy argument slots.
export function argumentsOf(call) {
  let depth = 0,
    start = 0;
  const args = [];
  for (let i = 0; i < call.length; i++) {
    if (!depth && (call[i] === "," || call[i] === ")")) {
      args.push(call.slice(start, i).trim());
      if (call[i] === ")") break;
      start = i + 1;
    } else if (call[i] === "(") depth++;
    else if (call[i] === ")") depth--;
  }
  return args;
}

// Reverse the direct ApplyStatus edge only. A normal duration effect can be
// applied by many unrelated spells and is not itself an OnDamage functor.
export function damageContext(stats, honour, eventSources) {
  const origins = new Map();
  for (const id of stats.ids) {
    const e = stats.get(id, { honour });
    if (!e) continue;
    for (const field of e.fieldNames()) {
      const value = e.raw(field);
      if (!functorFields.test(field) || !/\bApplyStatus\s*\(/.test(value))
        continue;
      for (const part of value.split(";")) {
        if (part.includes("AI_ONLY:")) continue;
        for (const hit of part.matchAll(/\bApplyStatus\s*\(/g)) {
          const args = argumentsOf(part.slice(hit.index + hit[0].length));
          if (/^(SELF|TARGET|SWAP|OWNER|OBSERVER_SOURCE)$/.test(args[0]))
            args.shift();
          const [status, , duration] = args;
          if (
            !status ||
            !stats
              .get(status, { honour })
              ?.OnApplyFunctors?.includes("DealDamage")
          )
            continue;
          if (!origins.has(status)) origins.set(status, new Set());
          const event =
            field === "StatsFunctors" &&
            /^(OnDamage|OnDamaged)$/.test(e.StatsFunctorContext);
          if (eventSources && event && duration === "0") {
            if (!eventSources.has(status)) eventSources.set(status, []);
            eventSources.get(status).push({ entry: e, part });
          }
          origins
            .get(status)
            .add(event && duration === "0" ? e.StatsFunctorContext : "status");
        }
      }
    }
  }
  return origins;
}

const weaponSources = new Map([
  ["MainWeapon", "MainWeapon"],
  ["MainMeleeWeapon", "MainWeapon"],
  ["MainRangedWeapon", "MainWeapon"],
  ["OffhandWeapon", "OffhandWeapon"],
  ["OffhandMeleeWeapon", "OffhandWeapon"],
  ["OffhandRangedWeapon", "OffhandWeapon"],
  ["SourceWeapon", "SourceWeapon"],
  ["UnarmedDamage", "UnarmedDamage"],
  ["ThrownWeapon", "ThrownWeapon"],
  ["ImprovisedWeapon", "ImprovisedWeapon"],
]);
const pending = (reason) => ({ formula: null, node: null, reason });
const route = (node, formula) => ({ node, formula });
const status = () => route("status", "status");

// Exactly one result per executable clause. No graph key, label or requested
// destination is available here. Unresolved cases are still audited.
export function classifyDamage(field, part, entry, origins) {
  if (!isDamageClause(field, part)) return null;
  part = damageSyntax(part);
  const calls = [
    ...part.matchAll(
      /\b(DealDamage|WeaponDamage|CharacterWeaponDamage|CharacterUnarmedDamage|EntityThrowDamage|DamageBonus|DamageTakenBonus)\s*\(/g,
    ),
  ];
  if (calls.length !== 1) return pending("分句含多个伤害调用");
  const [hit] = calls;
  if (hit[1] !== "DealDamage")
    return route(
      /^(?:Damage|EntityThrowDamage)/.test(hit[1]) ? "bonus" : "attackBonus",
      hit[1] + "()",
    );
  const args = argumentsOf(part.slice(hit.index + hit[0].length));
  const target = /^(SELF|SWAP|OBSERVER_SOURCE)$/.test(args[0])
    ? args.shift()
    : "";
  if (args[0] === "0") return { ...route("full", "DealDamage(n)"), excluded: "固定零伤害，归二等但不显示链接" };
  if (
    !args[0] ||
    (/\)\s*,\s*\w+\)\]?\s*$/.test(part.slice(hit.index)) &&
      args.length === 1) ||
    /::\s*DealDamage/.test(part) ||
    /\)\s*,\s*IF\s*\(/.test(part)
  )
    return pending("调用分隔符或参数异常");
  if ([args[6], args[7]].some((v) => v && !/^(true|false)$/i.test(v)))
    return pending("限制参数不是布尔值");
  const excluded = /^true$/i.test(args[6]),
    disabled = /^true$/i.test(args[7]);
  if (disabled && !excluded) return pending("单独禁用 OnDamage");
  // bg3_dx11 1040AE5..1040C7E searches substrings, not just the first term.
  const implicit = [...weaponSources.keys()].filter((token) =>
    args[0].includes(token),
  );
  const source = args[10] || implicit[0];
  if (
    implicit.length > 1 ||
    (source && !weaponSources.has(source)) ||
    (args[10] && implicit.length && implicit[0] !== args[10])
  )
    return pending("武器来源冲突或未识别");
  // Classify the outgoing damage before considering how it was triggered.
  if (source)
    return route("attack", "DealDamage(" + weaponSources.get(source) + ")");
  if (excluded)
    return disabled
      ? route("terminal", "DealDamage(ExcludeDamageBonus, DisableOnDamage)")
      : route("restricted", "DealDamage(ExcludeDamageBonus)");
  let event = field === "StatsFunctors" ? entry?.StatsFunctorContext : "";
  if (field === "OnApplyFunctors") {
    const via = origins?.get(entry?.id);
    if (via?.size > 1) return pending("状态同时具有多种直接触发路径");
    event = via?.values().next().value;
    if (!event || event === "status") return status();
  } else if (/^(?:OnTick|Tick|OnRemove|OnApply)/.test(field)) return status();
  if (event?.includes(";")) {
    const flags = [
      ...part.matchAll(
        /\bcontext\.HasContextFlag\(StatsFunctorContext\.(\w+)\)/g,
      ),
    ];
    if (
      flags.length === 1 &&
      part.trim().startsWith("IF(" + flags[0][0] + " and ") &&
      event.split(";").includes(flags[0][1])
    )
      event = flags[0][1];
    else if (event.split(";").every((v) => v.startsWith("OnStatus")))
      return status();
    else return pending("多个触发上下文");
  }
  if (
    event?.startsWith("OnStatus") ||
    event === "OnLongRest" ||
    (event === "OnAttacked" &&
      !target &&
      /\bIsLastConditionRollSuccess\(ConditionRollType\.ConditionSavingThrow\)/.test(
        entry?.Conditions,
      ))
  )
    return status();
  if (event === "OnDamage" || event === "OnDamaged")
    return route(event === "OnDamage" ? "passive" : "received",
      field === "OnApplyFunctors" ? viaStatus[event] : event);
  if (target === "SWAP" || target === "OBSERVER_SOURCE")
    return route("full", "DealDamage(SWAP)");
  return route("full", "DealDamage(n)");
}

// Only suppress position-only clauses in explorer links. Keep raw classification
// available for the full syntax audit. See docs/research/damage/ground.md.
export function isGroundOnlyDamage(part) {
  if (part.includes("GROUND")) {
    const prefix = part.match(
      /^\s*(?:Cast\w+\[\s*)?((?:(?:GROUND|AI_IGNORE)\s*:\s*)+)(?=(?:IF|DealDamage)\s*\()/,
    );
    if (prefix?.[1].includes("GROUND") && /\bDealDamage\s*\(/.test(part))
      return true;
  }
  return false;
}

export function classifyLink(field, part, entry, origins) {
  if (isGroundOnlyDamage(part)) return null;
  const result = classifyDamage(field, part, entry, origins);
  return result?.excluded ? null : result;
}

export function matchesFormula(formula, field, part, entry, origins) {
  return (
    !!formula &&
    classifyDamage(field, part, entry, origins)?.formula === formula
  );
}
// Choose the named effect within a trace without using its legacy graph node.
// A spell's ordinary weapon hit, a surface preview and an equipment boost
// can all be present in the same trace as its extra damage.
export function selectEffect(active, channels) {
  const thrown = active.filter(
    (p) => p.result.formula === "DealDamage(ThrownWeapon)",
  );
  if (thrown.length && channels.has("throw")) return thrown;
  const extras = active.filter((p) => p.result.node !== "attack");
  if (!extras.length) {
    const primary = active.filter((p) => !p.part.includes("CastOffhand["));
    return primary.length ? primary : active;
  }
  const damage = extras.filter(
    (p) => !["attackBonus", "bonus", "status"].includes(p.result.node),
  );
  const boost = extras.filter(
    (p) => p.result.node === "bonus" && p.result.formula !== "EntityThrowDamage()",
  );
  const unarmed = extras.filter(
    (p) => p.result.formula === "CharacterUnarmedDamage()",
  );
  if (unarmed.length && channels.size === 1 && channels.has("unarmed"))
    return unarmed;
  if (damage.length) return damage;
  if (boost.length) return boost;
  if (extras.some((p) => p.result.node === "status"))
    return extras.filter((p) => p.result.node === "status");
  return extras;
}

// A link is justified by a specific clause in a winning field. The client
// checks visibility separately when the user expands inherited fields.
export function damageProof(entry, steps) {
  const proof = new Set();
  for (const step of steps) {
    if (step.stage !== "damage") continue;
    const targets = new Set(
      step.fields.filter((f) => f.line && f.target).map((f) => f.target),
    );
    const candidates = [];
    for (const field of new Set(step.fields.map((f) => f.field))) {
      const origin = entry.origin(field);
      if (
        origin?.path !== step.path ||
        !origin.line ||
        !step.fields.some((f) => f.field === field && f.line === origin.line)
      )
        continue;
      origin.value.split(";").forEach((part, i) => {
        if (!isDamageClause(field, part)) return;
        const targeted = part
          .split(/[^\w-]+/)
          .some((token) => targets.has(token));
        candidates.push({ field, i, part, targeted });
      });
    }
    // Shared spells such as Throw_Throw carry several riders in different fields.
    const scoped = candidates.some((c) => c.targeted);
    for (const { field, i, part, targeted } of candidates)
      if (!scoped || targeted) proof.add(field + "#" + i);
  }
  return [...proof];
}
