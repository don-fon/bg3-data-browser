import { entryId } from "./stats-store.js";

export const isItem = (entry) =>
  /\/(Weapon|Armor|Object)\.txt › /.test(entry.inheritanceChain()[0]);

// Presentation and source tracing must select the same variants.
export function descriptionEntries(entries, ids) {
  const effects = entries.filter((e) => !isItem(e));
  const candidates = effects.length ? effects : entries;
  return candidates.filter((data) => {
    const chain = data.inheritanceChain();
    const root =
      data.RootSpellID ||
      chain.map(entryId).find((parent) => parent !== data.id);
    const slot = data.Cost ?? data.HitCosts ?? "";
    if (
      root &&
      root !== data.id &&
      ids.has(root) &&
      (data.RootSpellID || /SpellSlotsGroup:\d+:\d+:[2-9]\b/.test(slot))
    )
      return false;
    if (
      !ids.has(entryId(data.origin("DisplayName")?.definition ?? "")) &&
      candidates.some(
        (other) =>
          other !== data &&
          other.inheritanceChain().some((path) => entryId(path) === data.id),
      )
    )
      return false;
    return (
      isItem(data) ||
      data.origin("Description")?.text ||
      data.origin("ExtraDescription")?.text
    );
  });
}

const functorFields =
  /^(?:SpellSuccess|SpellProperties|SpellFail|Properties|Boosts|DefaultBoosts|BoostsOnEquip(?:Main|Off)Hand|StatsFunctors|OnApplyFunctors|OnRemoveFunctors|TickFunctors|AuraStatuses)$/;
const listFields =
  /^(?:Passives(?:OnEquip|MainHand|OffHand)?|StatusOnEquip|ContainerSpells)$/;
const hit =
  /\b(?:DamageBonus|DamageTakenBonus|WeaponDamage|CharacterWeaponDamage|CharacterUnarmedDamage|EntityThrowDamage|DealDamage)\s*\(/;
export function isDamageClause(field, value) {
  return functorFields.test(field) && hit.test(value);
}

const grant =
  /\b(?:ApplyStatus|ApplyEquipmentStatus|UnlockSpell|UnlockInterrupt|AddPassive|UseSpell)\s*\(\s*(?:(?:SELF|TARGET|Source|MeleeMainHand|MeleeOffHand|RangedMainHand|RangedOffHand|MainHand|OffHand)\s*,\s*)?['"]?([\w-]+)/g;
const condition = /\b(?:HasStatus|HasPassive|SpellId)\s*\(\s*['"]?([\w-]+)/g;

// Build against all loaded stats, never infer uniqueness from the web subset.
export function referenceIndex(store, honour) {
  const get = (id) => store.get(id, { honour });
  const incoming = new Map(),
    outgoing = new Map(),
    damage = new Map();
  const link = (from, to, field, kind, template) => {
    if (!to || from === to || !get(to)) return;
    const edge = { from, to, field, kind, template };
    for (const [map, id] of [
      [incoming, to],
      [outgoing, from],
    ]) {
      if (!map.has(id)) map.set(id, []);
      map.get(id).push(edge);
    }
  };
  for (const id of store.ids) {
    const entry = get(id);
    if (!entry) continue;
    const hits = [];
    for (const field of entry.fieldNames()) {
      const value = entry.raw(field);
      if (listFields.test(field)) {
        for (const to of value.split(";")) link(id, to.trim(), field, "grant");
      }
      if (functorFields.test(field)) {
        if (isDamageClause(field, value)) hits.push(field);
        for (const clause of value.split(";"))
          if (!clause.includes("AI_ONLY:"))
            for (const [, to] of clause.matchAll(grant))
              link(id, to, field, "grant");
      }
      if (functorFields.test(field) || field === "Conditions") {
        for (const clause of value.split(";")) {
          if (clause.includes("AI_ONLY:")) continue;
          for (const match of clause.matchAll(condition))
            if (!/not\s+$/.test(clause.slice(0, match.index)))
              link(id, match[1], field, "check");
        }
      }
    }
    if (hits.length) damage.set(id, hits);
    if (isItem(entry))
      for (const template of store.record(entry.inheritanceChain()[0])
        .templateStatuses ?? []) {
        if (template.uuid === entry.RootTemplate)
          link(id, template.status, "RootTemplate", "grant", template);
      }
  }
  // Only follow edges that actually grant an effect. A check alone cannot grant it.
  function owners(start) {
    let independent = false;
    const queue = [[start, []]],
      visited = new Set([start]),
      items = new Map();
    for (const [id, route] of queue) {
      const grants = (incoming.get(id) ?? []).filter(
        (edge) => edge.kind === "grant",
      );
      if (!grants.length) independent = true;
      for (const edge of grants) {
        if (edge.kind !== "grant" || visited.has(edge.from)) continue;
        visited.add(edge.from);
        const path = [...route, edge];
        if (isItem(get(edge.from))) items.set(edge.from, path);
        else queue.push([edge.from, path]);
      }
    }
    return { items, independent };
  }
  return { get, owners, damage, incoming, outgoing };
}
