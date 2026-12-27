import { damageSyntax } from "../damage/functor.js";
import generalOrigins from "../../evidence-roll/general-origins.json" with {type:"json"};
import extraSources from "../../evidence-roll/status-origins.json" with {type:"json"};
import { effectiveTemplates, entryId, recordLines } from "../stats/store.js";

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

export const functorFields =
  /^(?:SpellSuccess|SpellProperties|SpellFail|Properties|Success|Failure|Boosts|DefaultBoosts|BoostsOnEquip(?:Main|Off)Hand|WeaponFunctors|StatsFunctors|OnApplyFunctors|OnRemoveFunctors|OnApplySuccess|OnApplyFail|OnTickSuccess|OnTickFail|TickFunctors|ToggleOnFunctors|ToggleOffFunctors|OriginSpellSuccess|OriginSpellFail|OriginSpellProperties|ThrowableSpellSuccess|ThrowableSpellProperties|AuraStatuses)$/;
const listFields =
  /^(?:Passives(?:OnEquip|MainHand|OffHand)?|StatusOnEquip|StatusInInventory|ItemWallStatus|InterruptPrototype|ConcentrationSpellID|ContainerSpells)$/;
const hit =
  /\b(?:DamageBonus|DamageTakenBonus|WeaponDamage|CharacterWeaponDamage|CharacterUnarmedDamage|EntityThrowDamage|DealDamage)\s*\(/;
export function isDamageClause(field, value) {
  return (
    functorFields.test(field) &&
    value
      .split(";")
      .some((clause) => !clause.includes("AI_ONLY:") && hit.test(clause))
  );
}

const grant =
  /\b(?:ApplyStatus|ApplyEquipmentStatus|DownedStatus|UnlockSpell|UnlockInterrupt|AddPassive|UseSpell|CreateExplosion|SpawnExtraProjectiles)\s*\(\s*(?:(?:SELF|TARGET|Source|SWAP|OWNER|OBSERVER_SOURCE|OBSERVER_TARGET|OBSERVER_OBSERVER)\s*,\s*)?(?:(?:MeleeMainHand|MeleeOffHand|RangedMainHand|RangedOffHand|MainHand|OffHand|Breast|Amulet|Gloves)\s*,\s*)?['"]?([\w-]+)/g;
const condition = /\b(?:HasStatus|HasPassive|SpellId)\s*\(\s*['"]?([\w-]+)/g;

// Build against all loaded stats, never infer uniqueness from the web subset.
export function referenceIndex(store, honour) {
  const get = (id) => store.get(id, { honour });
  const unresolved=[];
  const incoming = new Map(),
    outgoing = new Map(),
    damage = new Map();
  // 解析 -> PAK 代码：按源字段所在文件和行号反查引用边；按条目定义行反查条目。
  // PAK 代码 -> 解析：same maps queried by codeAt / locate。
  const bySource = new Map(),
    byTemplate = new Map(),
    byDefinition = new Map(),
    seenEdges = new Set();
  const codeKey = (path, line) => path + "\u0000" + line;
  const templateKey = (path, offset) => path + "\u0000" + offset;
  const addTo = (map, key, value) => {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(value);
  };
  function locate(id) {
    const entry = get(id);
    if (!entry) return undefined;
    const chain = entry.inheritanceChain().map((path) => ({
      id: entryId(path),
      path,
      line: store.record?.(path)?.line,
    }));
    return { id, path: chain[0]?.path, line: chain[0]?.line, chain };
  }
  function addEdge(from, to, field, kind, template, source) {
    if (!to || from === to) return;
    const target = get(to);
    if(!target){
      if(kind==='grant'||kind==='upcast')unresolved.push({from,to,field,kind,source})
      return
    }
    const targetPath = target.inheritanceChain()[0];
    const signature = [
      from,
      to,
      field,
      kind,
      template?.path,
      template?.offset,
      template?.status,
      template?.skill,
    ].join("\u0000");
    if (seenEdges.has(signature)) return;
    seenEdges.add(signature);
    const edge = {
      from,
      to,
      field,
      kind,
      template,
      // 引用写在哪个 PAK Stats 文件/行；根模板引用同时带二进制位置。
      source,
      // 被引用条目的有效定义首层（荣誉覆盖或基础定义）及其 PAK 位置。
      target: {
        id: to,
        path: targetPath,
        line: store.record?.(targetPath)?.line,
      },
    };
    for (const [map, id] of [
      [incoming, to],
      [outgoing, from],
    ]) {
      if (!map.has(id)) map.set(id, []);
      map.get(id).push(edge);
    }
    if (edge.source)
      addTo(bySource, codeKey(edge.source.path, edge.source.line), edge);
    if (template)
      addTo(byTemplate, templateKey(template.path, template.offset), edge);
    return edge;
  }
  function link(from, to, field, kind, template, summoned=false) {
    if (!to) return;
    const source = get(from)?.origin(field);
    const edge = addEdge(
      from,
      to,
      field,
      kind,
      template,
      source
        ? { path: source.definition ?? source.path, line: source.line }
        : undefined,
    );
    if (edge && summoned) edge.summoned=true;
  }
  function inherit(from, to) {
    if (!to || from === to) return;
    const chain = get(from)?.inheritanceChain() ?? [];
    for (const sourcePath of chain) {
      const record = store.record?.(sourcePath);
      if (!record) continue;
      for (const line of recordLines(record, sourcePath)) {
        const match = !line.field
          ? line.source.match(/^\s*using\s+"([^"]+)"/)
          : null;
        if (match?.[1] === to) {
          addEdge(from, to, "using", "inherit", undefined, {
            path: sourcePath,
            line: line.line,
          });
          return;
        }
      }
    }
  }
  // Edges are deduplicated per field, but previews and damage proofs need each occurrence.
  const statements = new Map();
  const grantClauses = new Map();
  for (const id of store.ids) {
    function recordGrant(to, field, clause, summoned = false) {
      link(id, to, field, "grant", undefined, summoned);
      if (!to || !get(to) || to === id) return;
      if (!grantClauses.has(id)) grantClauses.set(id, []);
      grantClauses.get(id).push([to, field, clause]);
    }
    function cite(to, field, kind, index, clause) {
      link(id, to, field, kind);
      if (id === to || !get(to)) return;
      if (!statements.has(id)) statements.set(id, new Map());
      const ref = field + "#" + index;
      const byRef = statements.get(id);
      if (!byRef.has(ref)) byRef.set(ref, { ref, text: clause.trim(), targets: [], checks: [] });
      const row = byRef.get(ref);
      if (!row.targets.includes(to)) row.targets.push(to);
      if (kind === "check" && !row.checks.includes(to)) row.checks.push(to);
    }
    for (const path of store.versions?.(id) ?? []) {
      const record = store.record?.(path);
      if (record)
        addTo(byDefinition, codeKey(path, record.line), {
          id,
          path,
          line: record.line,
        });
    }
    const entry = get(id);
    if (!entry) continue;
    const hits = [];
    function actorSkills(uuid, field) {
      for(const template of generalOrigins.templates[uuid] || []) {
        if (["Target_MainHandAttack","Projectile_MainHandAttack","Throw_Throw"].includes(template.skill)) continue;
        if(get(template.skill)) link(id, template.skill,field,"grant",template,true);
      }
    }
    if(entry.StatusType==="POLYMORPHED" && entry.TemplateID) actorSkills(entry.TemplateID,"TemplateID");
    for (const field of entry.fieldNames()) {
      const value = entry.raw(field);
      if (field === "RootSpellID") link(id,value.trim(),field,"upcast");
      if (listFields.test(field)) {
        for (const to of value.split(";")) recordGrant(to.trim(), field, to);
      }
      if (functorFields.test(field)) {
        if (isDamageClause(field, value)) hits.push(field);
        for (const [index, clause] of value.split(";").entries())
          if (!clause.includes("AI_ONLY:")) {
            for (const match of damageSyntax(clause).matchAll(grant)) {
              const to = match[1];
              // A caller requiring the passive that already unlocks this spell
              // references it without providing another way to acquire it.
              const required = match[0].startsWith("UseSpell") &&
                clause.slice(0, match.index).match(
                  /^\s*IF\s*\(\s*HasPassive\s*\(\s*['"](\w+)['"]\s*,\s*context\.Source\s*\)\s*\)\s*:\s*$/
                )?.[1];
              const alreadyUnlocked = required && get(required)?.Boosts?.split(";").some(
                boost => boost.match(/^\s*UnlockSpell\s*\(\s*['"]?([\w-]+)['"]?\s*\)\s*$/)?.[1] === to
              );
              if (alreadyUnlocked) cite(to, field, "call", index, clause);
              else recordGrant(to, field, clause);
            }
            // Summon(template, duration, helper, ..., group, status, ...).
            for (const [, args] of clause.matchAll(/\bSummon\(([^()]*)\)/g)) {
              actorSkills(args.split(",")[0].trim(), field);
              for (const arg of args.split(",").slice(5)) {
                const to = arg.trim();
                if (to && get(to)?.StatusType) recordGrant(to,field,clause,true);
              }
            }
            for (const [, surface] of clause.matchAll(/\bCreateSurface\([^,()]*,[^,()]*,\s*(\w+)\s*[,)]/g))
              for (const template of extraSources.surfaces[surface] || [])
                if (get(template.status)) link(id,template.status,field,"grant",template);
          }
      }
      const checked = functorFields.test(field) || field === "Conditions";
      if (checked || field.endsWith("Conditions")) {
        for (const [index, clause] of value.split(";").entries()) {
          if (clause.includes("AI_ONLY:")) continue;
          for (const match of damageSyntax(clause).matchAll(condition))
            // Negative checks are navigable but never imply a granting path.
            cite(match[1], field, checked && !/\bnot\s*\(*\s*$/i.test(clause.slice(0, match.index))
              ? "check" : "mention", index, clause);
        }
      }
    }
    if (hits.length) damage.set(id, hits);
    const chain = entry.inheritanceChain();
    for (let i = 0; i < chain.length - 1; i++) {
      const child = entryId(chain[i]),
        parent = entryId(chain[i + 1]);
      if (child === parent) continue;
      inherit(id, parent);
      break;
    }
    if (isItem(entry)) {
      const record = store.record(entry.inheritanceChain()[0]);
      const active = effectiveTemplates(record.templates ?? [], entry.RootTemplate);
      const granted = (t) => t.uuid === entry.RootTemplate &&
        (!active.length || active.some((source) => source.path === t.path));
      for (const template of record.templateSkills ?? [])
        if (granted(template))
          link(id, template.skill, "RootTemplate", "grant", template);
      for (const template of record.templateStatuses ?? [])
        if (granted(template))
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
  // 上游来源不限于单个物品：收集全部物品归属，并识别最近的法术/技能入口。
  const isVisible = (entry) =>
    !!(entry.origin("DisplayName")?.text || entry.origin("Description")?.text);
  const isSourceLike = (entry) => {
    if (!isVisible(entry)) return false;
    if (entry.raw("SpellType") !== undefined) return true;
    return (
      /\/Passive\.txt › /.test(entry.inheritanceChain()[0]) &&
      /UnlockSpell\s*\(/.test(entry.raw("Boosts") ?? "")
    );
  };
  function sourceRoutes(start) {
    let independent = false;
    const queue = [[start, []]],
      visited = new Set([start]),
      items = new Map(),
      candidates = new Map();
    for (const [id, route] of queue) {
      const grants = (incoming.get(id) ?? []).filter(
        (edge) => edge.kind === "grant",
      );
      if (!grants.length) independent = true;
      for (const edge of grants) {
        if (visited.has(edge.from)) continue;
        visited.add(edge.from);
        const granter = get(edge.from);
        if (!granter) continue;
        const path = [...route, edge];
        if (isItem(granter)) {
          items.set(edge.from, path);
          continue;
        }
        if (isSourceLike(granter)) {
          const depth = path.length;
          const known = candidates.get(edge.from);
          if (!known || depth < known.depth)
            candidates.set(edge.from, { depth, path });
        }
        queue.push([edge.from, path]);
      }
    }
    const nearest = Math.min(
      Infinity,
      ...[...candidates.values()].map((candidate) => candidate.depth),
    );
    const sources = new Map(
      [...candidates]
        .filter(([, candidate]) => candidate.depth === nearest)
        .map(([id, candidate]) => [id, candidate.path]),
    );
    return { items, sources, independent };
  }
  // 从 PAK 代码位置反查解析结果：stats 行号可定位条目定义和引用字段；
  // 根模板二进制偏移可定位模板状态引用。
  function codeAt({ path, line, offset } = {}) {
    const entries = [],
      edges = [];
    if (path != null && line != null) {
      const key = codeKey(path, line);
      for (const definition of byDefinition.get(key) ?? [])
        entries.push({ ...definition });
      for (const edge of bySource.get(key) ?? []) edges.push(edge);
    }
    if (path != null && offset != null)
      for (const edge of byTemplate.get(templateKey(path, offset)) ?? [])
        if (!edges.includes(edge)) edges.push(edge);
    const owner =
      path &&
      store.record?.(path) &&
      get(entryId(path))
        ? entryId(path)
        : undefined;
    return { owner, entries, edges };
  }
  function referencesOf(id) {
    return {
      incoming: (incoming.get(id) ?? []).slice(),
      outgoing: (outgoing.get(id) ?? []).slice(),
    };
  }
  // 双向遍历引用图：沿出边（授予/条件/继承）前进，沿授予、升环或继承入边反查来源/变体；
  // 返回的每一步记录遍历方向和实际边，便于继续用 locate/codeAt 回查源码。
  function path(from, to, { allowIncomingChecks = false, maxDepth = 64 } = {}) {
    if (!get(from) || !get(to)) return undefined;
    if (from === to) return [];
    const queue = [[from, []]],
      seen = new Set([from]);
    for (const [id, route] of queue) {
      if (route.length >= maxDepth) continue;
      const candidates = [];
      for (const edge of outgoing.get(id) ?? [])
        if (edge.kind !== "mention")
          candidates.push({ edge, direction: "out", next: edge.to });
      for (const edge of incoming.get(id) ?? [])
        if (
          edge.kind === "grant" ||
          edge.kind === "inherit" ||
          edge.kind === "upcast" ||
          (allowIncomingChecks && edge.kind === "check")
        )
          candidates.push({ edge, direction: "in", next: edge.from });
      for (const { edge, direction, next } of candidates) {
        if (seen.has(next)) continue;
        const step = { edge, direction, from: id, to: next };
        if (next === to) return [...route, step];
        seen.add(next);
        queue.push([next, [...route, step]]);
      }
    }
    return undefined;
  }
  return {
    get,
    owners,
    unresolved,
    sourceRoutes,
    damage,
    incoming,
    outgoing,
    grantClauses, statements,
    locate,
    codeAt,
    referencesOf,
    path,
  };
}
