import { classOrigin } from "./class-origin.js";
import catalog from "./source-categories.json";
import { isDamageClause, isItem } from "./stat-references.js";
import {
  damageTypes,
  localizedGroups,
  localizedVariantGroups,
} from "./localized-groups.js";
import { levelMaps, stats } from "./stats.js";
import { visibleGraphEntries as graphEntries } from "./rules.js";
import { entryId, isHonour, recordLines } from "./stats-store.js";
import { splitVariantTabs } from "./variants.js";

const dialog = document.querySelector("#entry-details");
const title = document.querySelector("#entry-title");
const chinese = document.querySelector("#entry-chinese");
const code = document.querySelector("#entry-code");
const codeSection = document.querySelector("#entry-code-section");
const membersHost = document.querySelector("#entry-members");
const tabsHost = document.querySelector("#entry-tabs");
const mechanismsHost = document.querySelector("#entry-mechanisms");
const notesHost = document.querySelector("#entry-notes");
const wiki = document.querySelector("#entry-wiki");

const originHost = document.querySelector("#entry-origin");
const categories = new Map();
for (const group of catalog.groups) {
  for (const leaf of group.children ?? [group])
    categories.set(leaf.id, { group, leaf });
}

function weaponSummary(steps, honour) {
  const weapons = new Set();
  let baseName;
  const direct = steps.some(
    (s) => s.stage === "damage" && s.path.includes("/Weapon.txt › "),
  );
  for (const step of steps) {
    // Weapons sharing a tooltip passive may not share the weapon's own damage.
    if (step.stage !== (direct ? "damage" : "item")) continue;
    if (!step.path.includes("/Weapon.txt › ")) continue;
    const weapon = stats.get(entryId(step.path), { honour });
    const name = weapon?.DisplayName?.trim();
    if (!name || /^h[0-9a-fg]+(;\d+)?$/i.test(name)) continue;
    const parent = weapon.inheritanceChain().map(entryId).find(id => id !== weapon.id);
    if (parent === "_BaseWeapon" && !weapon.Rarity) baseName ??= name;
    weapons.add(name);
  }
  if (weapons.size < 2) return;
  const example = baseName ?? weapons.values().next().value;
  return `来自${example}等 ${weapons.size} 种武器`;
}

// These grants are in Osiris goals, outside the Stats reference graph.
// See evidence-roll/story-origins.txt for the granting calls and their guards.
const storyOrigins = new Map([
  ["COL_MYRKULITE_BLESSING", "剧情 · 夺心魔殖民地兵营的祝福"],
  ["CRE_MAG_LATHANDER_PUZZLE_BOON", "谜题奖励 · 玫瑰晨曦修道院的仪式武器谜题"],
  ["COL_NECROMANCERCAGE_DRAIN", "环境 · 死灵实验室的牢笼"],
]);

function statusOrigin(steps, honour, weaponSource) {
  const gear = new Set(), objects = new Set(), actions = new Set();
  for (const { path, stage } of steps) {
    const id = entryId(path);
    if (storyOrigins.has(id)) return storyOrigins.get(id);
    if (stage !== "item" && stage !== "provider") continue;
    const entry = stats.get(id, { honour });
    const name = entry?.DisplayName?.trim();
    if (!name || /^h[0-9a-fg]+(;\d+)?$/i.test(name)) continue;
    if (stage === "item") {
      if (path.includes("/Weapon.txt › ") && weaponSource) continue;
      (path.includes("/Object.txt › ") ? objects : gear).add(name);
    } else if (path.includes("/Spell_") && !/_NPC\b/.test(id)) {
      actions.add(name);
    }
  }
  const parts = [];
  const examples = (set, limit) =>
    [...set].slice(0, limit).join("、") + (set.size > limit ? "等" : "");
  // With many providers, show example actions as well as equipment.
  if (actions.size && (!gear.size && !objects.size || actions.size > 2))
    parts.push("动作 · " + examples(actions, 2));
  if (weaponSource) parts.push(weaponSource);
  if (gear.size) parts.push("装备 · " + examples(gear, 6));
  if (objects.size) parts.push("物品 · " + examples(objects, 3));
  return parts.join("；") || "尚未查明";
}

function renderOrigin(key, steps, honour, variant) {
  detailLink(key,honour,variant);
  const category = categories.get(catalog.categories[key]);
  originHost.hidden = true;
  if (!category || category.group.id === "other") return;
  const { group, leaf } = category;
  const parts = [group.id === "class" ? classOrigin(key, steps, honour) : group.label];
  if (leaf !== group) parts.push(leaf.label);

  // Learnable spells can also be granted by weapons or scrolls.
  const summary = ["general", "status", "melee", "ranged"].includes(leaf.id)
    ? weaponSummary(steps, honour)
    : null;
  if (group.id === "status") {
    parts.splice(0, parts.length, statusOrigin(steps, honour, summary));
  } else if (summary) {
    parts.splice(0, parts.length, summary);
  } else if (group.id === "equipment" || group.id === "item") {
    const owners = new Set();
    for (const step of steps) {
      const entry = stats.get(entryId(step.path), { honour });
      if (!entry || !isItem(entry)) continue;
      const name = entry.DisplayName?.trim();
      if (name && !/^h[0-9a-fg]+(;\d+)?$/i.test(name)) owners.add(name);
    }
    // Shared passives can trace back to other items using the same effect.
    const matches = [...owners].filter((n) => catalog.names[key]?.includes(n));
    const names = matches.length ? matches : [...owners];
    if (names.length) parts.push(names.join("、"));
  } else if (group.id === "spell" && catalog.names[key]?.length === 1) {
    const spell = catalog.names[key][0];
    if (!title.textContent.includes(spell)) parts.push(spell);
  }
  originHost.querySelector("strong").textContent = parts.join(" · ");
  originHost.hidden = false;
}

const crimsonBug = {
  label: "Bug",
  text: "荣誉模式下“弱肉强食”的 1d4 穿刺伤害不生效。",
};
const entryNotes = {
  TWN_RatCatcher: [
    {
      label: "Bug",
      text: "武器数据中包含未写入物品描述的 WeaponFunctors：每次主手武器攻击额外造成 1d6 穿刺伤害。",
    },
  ],
  Crimson_Mischief: [crimsonBug],
  Crimson_Mischief_Vicious: [crimsonBug],
};
function renderNotes(key) {
  const notes = entryNotes[key] ?? [];
  notesHost.replaceChildren();
  notesHost.hidden = !notes.length;
  for (const { label, text } of notes) {
    const row = document.createElement("div");
    row.className = "entry-note";
    const tag = document.createElement("strong");
    tag.className = "entry-note-label";
    tag.textContent = label;
    const copy = document.createElement("span");
    copy.textContent = text;
    row.append(tag, copy);
    notesHost.append(row);
  }
}

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

function renderEntryContent(key, name, source, honour, options) {
  wiki.href = source.wiki;
  chinese.replaceChildren();
  code.replaceChildren();
  tabsHost.replaceChildren();
  tabsHost.hidden = true;
  mechanismsHost.replaceChildren();
  mechanismsHost.hidden = true;
  renderNotes(key);
  codeSection.hidden = !!options.hideCode;

  const view = graphEntries(key, source, honour);

  const groups = localizedGroups(key, source, honour, view);
  const variants = options.variantTabs
    ? null
    : splitVariantTabs(view.steps, honour);
  if (!variants) renderOrigin(key, view.steps, honour);
  if (options.variantTabs?.length) {
    tabsHost.hidden = false;
    const current = options.variantIndex ?? 0;
    for (const [index, variant] of options.variantTabs.entries()) {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(index === current));
      button.textContent = variant.label;
      button.addEventListener("click", () =>
        renderEntryContent(variant.key, name, variant.source, honour, {
          ...options,
          variantIndex: index,
        }),
      );
      tabsHost.append(button);
    }
    renderDescription(groups);
    appendStages(code, view.steps);
  } else if (variants) {
    tabsHost.hidden = false;
    renderVariants(key, variants, groups, honour);
  } else {
    renderDescription(groups);
    appendStages(code, view.steps);
  }
  renderMechanisms(view.steps, variants, honour, options);
  dialog.querySelector(".entry-body").scrollTop = 0;
}

export function openEntryDetails(key, name, source, honour, options = {}) {
  title.textContent = name;
  membersHost.replaceChildren();
  membersHost.hidden = true;
  const baseOptions = { ...options, members: undefined };
  function showMember(member) {
    const variants = member.variants?.length
      ? member.variants
      : [{ key: member.key, label: member.name, source: member.source }];
    const first = variants[0];
    const memberOptions = {
      ...baseOptions,
      locate: undefined,
      target: undefined,
    };
    renderEntryContent(
      first.key,
      name,
      first.source,
      honour,
      variants.length > 1
        ? { ...memberOptions, variantTabs: variants, variantIndex: 0 }
        : memberOptions,
    );
  }
  if (options.members?.length) {
    if (options.members.length > 1) {
      membersHost.hidden = false;
      const buttons = options.members.map((member, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", "false");
        button.textContent = member.name;
        button.addEventListener("click", () => select(index));
        membersHost.append(button);
        return button;
      });
      function select(index) {
        const member = options.members[index];
        for (const [i, button] of buttons.entries())
          button.setAttribute("aria-selected", String(i === index));
        title.textContent = name;
        showMember(member);
      }
      select(0);
    } else {
      showMember(options.members[0]);
    }
  } else {
    renderEntryContent(key, name, source, honour, baseOptions);
  }
  dialog.showModal();
  dialog.querySelector(".entry-body").scrollTop = 0;
}

function damageIdsFrom(steps) {
  const ids = [];
  for (const step of steps)
    if (step.stage === "damage" && !ids.includes(entryId(step.path)))
      ids.push(entryId(step.path));
  return ids;
}

function describeMechanism(ids, honour) {
  const entries = ids.map((id) => stats.get(id, { honour }));
  for (const [index, id] of ids.entries()) {
    const entry = entries[index];
    if (!/移动时/.test(entry?.Description ?? "")) continue;
    const tiers = [];
    for (const [tierIndex, tierId] of ids.entries()) {
      const match = entries[tierIndex]?.OnApplyFunctors?.match(
        /DealDamage\((\d+d\d+|\d+),\s*(\w+)/,
      );
      if (!match) continue;
      const level = Number(tierId.match(/_(\d+)(?:_|$)/)?.[1]) || 1;
      tiers.push({
        level,
        amount: match[1],
        type: damageTypes[match[2]] ?? match[2],
      });
    }
    if (!tiers.length) continue;
    tiers.sort((a, b) => a.level - b.level);
    const type = tiers[0].type;
    return {
      label: "移动时" + type + "伤害",
      meta:
        tiers.map((tier) => tier.level).join(" / ") +
        " 级：" +
        tiers.map((tier) => tier.amount).join(" / "),
      sortLevel: tiers[0].level,
    };
  }
  for (const [index, id] of ids.entries()) {
    const raw = [
      entries[index]?.SpellSuccess,
      entries[index]?.SpellProperties,
      entries[index]?.TooltipDamageList,
    ]
      .filter(Boolean)
      .join(";");
    const match = raw.match(
      /CharacterLevelGreaterThan\((\d+)\)[^;]*DealDamage\(LevelMapValue\((\w+)\),\s*(\w+)/,
    );
    if (!match) continue;
    const minLevel = Number(match[1]) + 1;
    const type = damageTypes[match[3]] ?? match[3];
    const tiers = [];
    for (const [level, amount] of Object.entries(
      levelMaps[match[2]]?.levels ?? {},
    )
      .map(([key, value]) => [Number(key), value])
      .sort((a, b) => a[0] - b[0])) {
      if (level < minLevel) continue;
      const previous = tiers.at(-1);
      if (!previous || previous.amount !== amount) tiers.push({ level, amount });
    }
    const suffix = minLevel > 1 ? "（戏法升级）" : "";
    return {
      label: "命中时" + type + "伤害" + suffix,
      meta: tiers.length
        ? tiers.map((tier) => tier.level).join(" / ") +
          " 级：" +
          tiers.map((tier) => tier.amount).join(" / ")
        : "",
      sortLevel: minLevel,
    };
  }
  const entry = entries[0];
  return {
    label: entry?.DisplayName?.trim() || ids[0],
    meta: "",
  };
}

function mechanismGroups(steps, related, honour) {
  const groups = new Map();
  const add = (damageSteps) => {
    for (const id of damageIdsFrom(damageSteps)) {
      const entry = stats.get(id, { honour });
      const key = entry?.DisplayName?.trim() || id;
      if (!groups.has(key)) groups.set(key, []);
      const ids = groups.get(key);
      if (!ids.includes(id)) ids.push(id);
    }
  };
  add(steps);
  for (const item of related ?? []) {
    if (!item?.source) continue;
    add(graphEntries(item.key, item.source, honour).steps);
  }
  return [...groups.values()].map((ids) => ({
    ids,
    ...describeMechanism(ids, honour),
  }));
}

function renderMechanisms(steps, variants, honour, { locate, target, related }) {
  if (!locate || !target) return;
  const primaryIds = damageIdsFrom(steps);
  if (!primaryIds.length) return;
  mechanismsHost.hidden = false;
  const title = document.createElement("span");
  title.className = "mechanism-title";
  title.textContent = "附伤机制";
  mechanismsHost.append(title);
  const variantLabels = new Map(
    (variants ?? []).map((variant) => [variant.id, variant.label]),
  );
  let mechanisms;
  if (related?.length) {
    mechanisms = mechanismGroups(steps, related, honour);
    if (mechanisms.every((mechanism) => mechanism.sortLevel !== undefined))
      mechanisms.sort((a, b) => a.sortLevel - b.sortLevel);
  } else {
    mechanisms = primaryIds.map((id) => ({
      label:
        variantLabels.get(id) ||
        stats.get(id, { honour })?.DisplayName?.trim() ||
        id,
      meta: "",
    }));
  }
  for (const mechanism of mechanisms) {
    const item = document.createElement("span");
    item.className = "mechanism-item";
    const copy = document.createElement("span");
    copy.className = "mechanism-copy";
    const label = document.createElement("span");
    label.className = "mechanism-name";
    label.textContent = mechanism.label;
    copy.append(label);
    if (mechanism.meta) {
      const meta = document.createElement("span");
      meta.className = "mechanism-meta";
      meta.textContent = mechanism.meta;
      copy.append(meta);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mechanism-highlight";
    button.textContent = "高亮";
    button.setAttribute("aria-label", "在主图高亮 " + mechanism.label);
    button.onclick = () => {
      dialog.close();
      locate(target);
    };
    item.append(copy, button);
    mechanismsHost.append(item);
  }
}

const stages = {
  damage: "伤害结算",
  link: "关联状态与触发",
  description: "文本描述",
  provider: "来源引用",
  item: "物品定义",
};

function renderDescription(groups) {
  chinese.replaceChildren();
  for (const { name, bonus, descriptions } of groups) {
    if (name || bonus.length) {
      const heading = document.createElement("strong");
      heading.textContent = name;
      for (const amount of bonus) {
        const span = document.createElement("span");
        span.className = "entry-damage";
        span.textContent = amount;
        heading.append(" ", span);
      }
      chinese.append(heading);
    }
    for (const text of descriptions) {
      const line = document.createElement("div");
      line.textContent = text;
      chinese.append(line);
    }
  }
  if (!groups.length) chinese.textContent = "本机语言包中未找到对应文本。";
}

function groupsForVariant(variant, variants, groups, honour) {
  const own = localizedVariantGroups(variant.id, honour);
  if (own) return own;
  if (!groups.length) return [];
  if (groups.length === 1) {
    const group = groups[0];
    if (group.descriptions.length <= 1 || variants.length <= 1) return [group];
    const prefix = group.name ? group.name + "（" : "";
    if (
      prefix &&
      variant.label.startsWith(prefix) &&
      variant.label.endsWith("）")
    ) {
      const keyword = variant.label.slice(prefix.length, -1);
      const matches = group.descriptions.filter((text) =>
        text.includes(keyword),
      );
      if (matches.length === 1) return [{ ...group, descriptions: matches }];
    }
    const index = variants.indexOf(variant);
    if (group.descriptions.length === variants.length && index >= 0)
      return [{ ...group, descriptions: [group.descriptions[index]] }];
    return [group];
  }
  const index = variants.indexOf(variant);
  const matched = groups.find(
    (group) =>
      group.name === variant.label ||
      (group.name && variant.label.startsWith(group.name + "（")),
  );
  if (matched) return [matched];
  return index >= 0 ? [groups[index] ?? groups[0]] : [groups[0]];
}

function renderVariants(key, variants, groups, honour) {
  const buttons = variants.map((variant, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "tab");
    button.id = "trace-variant-tab-" + index;
    button.textContent = variant.label;
    button.addEventListener("click", () => select(index));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
        return;
      event.preventDefault();
      let next = index;
      if (event.key === "ArrowLeft")
        next = (index - 1 + variants.length) % variants.length;
      if (event.key === "ArrowRight") next = (index + 1) % variants.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = variants.length - 1;
      select(next);
      buttons[next].focus();
    });
    tabsHost.append(button);
    return button;
  });
  function select(index) {
    for (const [i, button] of buttons.entries()) {
      const active = i === index;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    }
    renderOrigin(key, variants[index].steps, honour, variants[index].id);
    renderDescription(groupsForVariant(variants[index], variants, groups, honour));
    code.replaceChildren();
    appendStages(code, variants[index].steps);
  }
  select(0);
}

function mergeHonourSteps(steps) {
  const anchors = new Map();
  for (const step of steps) {
    if (!isHonour(step.path)) continue;
    const id = entryId(step.path);
    if (!anchors.has(id)) anchors.set(id, step);
  }
  if (!anchors.size) return steps;
  const merged = new Map();
  for (const step of steps) {
    const id = entryId(step.path);
    if (!anchors.has(id)) continue;
    if (!merged.has(id))
      merged.set(id, {
        ...anchors.get(id),
        fields: [],
        templates: [],
        sources: [],
        merged: true,
      });
    const item = merged.get(id);
    item.fields.push(...step.fields);
    for (const template of step.templates)
      if (
        !item.templates.some(
          (existing) =>
            existing.path === template.path &&
            existing.offset === template.offset,
        )
      )
        item.templates.push(template);
    item.sources.push({ path: step.path, fields: step.fields });
  }
  const result = [];
  for (const step of steps) {
    const id = entryId(step.path);
    const anchor = anchors.get(id);
    if (!anchor) {
      result.push(step);
      continue;
    }
    if (step === anchor) result.push(merged.get(id));
  }
  return result;
}

function appendStages(container, originalSteps) {
  const steps = mergeHonourSteps(originalSteps);
  const displayed = new Set(steps.map((step) => entryId(step.path)));
  let number = 0;
  for (const [stage, label] of Object.entries(stages)) {
    const rows = steps.filter((step) => step.stage === stage);
    if (!rows.length) continue;
    if (stage === "item" && rows.length > 10) continue;
    const group = document.createElement("div");
    group.className = "trace-stage";
    group.dataset.stage = stage;
    const heading = document.createElement("h4");
    const withText =
      stage === "damage" &&
      rows.some((row) => row.fields.some((f) => f.handle));
    heading.textContent =
      String(++number).padStart(2, "0") +
      "  " +
      label +
      (withText ? " · 含文本描述" : "");
    group.append(heading);
    for (const step of rows) appendCodeGroup(group, step, displayed);
    container.append(group);
  }
}

function appendCodeGroup(group, step, displayed) {
  const { path: location, fields, templates, stage, merged } = step;
  const record = stats.record(location);
  const disclosure = document.createElement("details");
  disclosure.dataset.entry = entryId(location);
  const summary = document.createElement("summary");
  summary.textContent = location;
  disclosure.append(summary);
  if (merged) appendMergedRecord(disclosure, location, step);
  else appendRecord(disclosure, record, location, fields, stage);
  for (const t of templates)
    appendTemplateEvidence(disclosure, location, t, displayed);
  group.append(disclosure);
}

function appendTemplateEvidence(disclosure, location, template, displayed) {
  const evidence = document.createElement("pre");
  evidence.className = "template-evidence";
  evidence.textContent = [
    template.path + " · 0x" + template.offset.toString(16).toUpperCase(),
    "GameObjects.MapKey = " + template.uuid,
    "GameObjects.Stats = " + entryId(location),
  ].join("\n") + "\n";
  const relations = [];
  if (template.status !== undefined)
    relations.push(["StatusList.Status.Object", template.status]);
  if (template.skill !== undefined)
    relations.push(["Attributes.SkillID", template.skill]);
  for (const relation of template.relations ?? [])
    relations.push([relation.field, relation.target]);
  for (const [index, [field, target]] of relations.entries()) {
    evidence.append(field + " = ");
    const reference = document.createElement("span");
    reference.className = "code-reference";
    reference.textContent = target;
    if (displayed.has(target)) {
      reference.dataset.target = target;
      reference.title = "定位到 " + target;
    }
    evidence.append(reference);
    if (index < relations.length - 1) evidence.append("\n");
  }
  disclosure.append(evidence);
}

// Type discriminators precede using in derived stats and stay in the
// declaration block even for entries without a parent.
const typeFields = new Set(["SpellType", "StatusType"]);
const tokensOf = (part) => part.split(/[^\w-]+/);
const targetOfPart = (part, targets) =>
  tokensOf(part).find((token) => targets.has(token));
const refersToTarget = (part, targets) =>
  targetOfPart(part, targets) !== undefined;
const damageCall =
  /\b(?:DamageBonus|DamageTakenBonus|WeaponDamage|CharacterWeaponDamage|CharacterUnarmedDamage|EntityThrowDamage|DealDamage)\s*\(/;
const baseWeaponDamage =
  /\bDealDamage\(\s*(?:max\([^,]+,\s*)?(?:Main(?:Melee|Ranged)?Weapon|Offhand(?:Melee|Ranged)Weapon|ThrownWeapon|MartialArtsUnarmedDamage|UnarmedDamage)\b/;
const hasSpecificDamage = (parts) =>
  parts.some((part) => damageCall.test(part) && !baseWeaponDamage.test(part));

function appendMergedRecord(disclosure, path, step) {
  const id = entryId(path);
  const entry = stats.get(id, { honour: true });
  const record = stats.record(path);
  const lines = [...recordLines(record, path)];
  const boundary = lines.findLastIndex((row) => /^\s*using "/.test(row.source));
  const declarations = [];
  const overrideFields = new Set();
  for (const [i, row] of lines.entries()) {
    if (row.field) overrideFields.add(row.field);
    if (!row.field || i <= boundary || typeFields.has(row.field)) {
      if (row.source.trim()) declarations.push(row.source);
    }
  }
  for (const source of step.sources ?? []) {
    if (source.path === path) continue;
    const sourceRecord = stats.record(source.path);
    if (!sourceRecord) continue;
    for (const row of recordLines(sourceRecord, source.path)) {
      if (
        !row.field &&
        /^\s*using "/.test(row.source) &&
        !declarations.includes(row.source)
      )
        declarations.push(row.source);
    }
  }
  if (declarations.length) {
    const pre = document.createElement("pre");
    pre.textContent = declarations.join("\n");
    disclosure.append(pre);
  }
  const activeKeys = new Set();
  const targets = new Set();
  for (const source of step.sources ?? []) {
    for (const f of source.fields) {
      if (f.line) activeKeys.add(source.path + "\u0000" + f.line);
      if (f.target) targets.add(f.target);
    }
  }
  const rows = entry
    .fieldNames()
    .filter((name) => !typeFields.has(name))
    .map((name) => {
      const origin = entry.origin(name);
      const originPath = origin.definition ?? origin.path;
      return {
        field: name,
        value: origin.value ?? "",
        originPath,
        override: overrideFields.has(name),
        active:
          origin.line !== undefined &&
          activeKeys.has(originPath + "\u0000" + origin.line),
      };
    });
  if (!rows.length) return;
  const scoped =
    targets.size > 0 &&
    rows.some(
      (row) =>
        row.active &&
        row.value
          .split(";")
          .some(
            (part) =>
              isDamageClause(row.field, part) &&
              refersToTarget(part, targets),
          ),
    );
  const specificDamage = rows.some(
    (row) => row.active && hasSpecificDamage(row.value.split(";")),
  );
  const table = document.createElement("table");
  table.className = "stats-fields";
  table.setAttribute("aria-label", id + " 数据字段");
  disclosure.append(table);
  for (const row of rows) {
    const tr = table.insertRow();
    tr.classList.add(row.override ? "origin-override" : "origin-inherited");
    if (row.active) tr.classList.add("trace-field");
    const key = document.createElement("th");
    key.scope = "row";
    key.textContent = row.field;
    tr.append(key);
    const cell = tr.insertCell();
    const parts = row.value.split(/(?<=;)/);
    for (const [j, part] of parts.entries()) {
      if (j) cell.append("\n");
      const targetRef = targets.size > 0 && refersToTarget(part, targets);
      const highlight =
        row.active &&
        (targetRef ||
          (step.stage === "damage" &&
            isDamageClause(row.field, part) &&
            (!scoped || targetRef) &&
            (!specificDamage || !baseWeaponDamage.test(part))));
      appendPart(cell, part, highlight, targetOfPart(part, targets));
    }
  }
}

function appendRecord(disclosure, record, path, fields, stage) {
  const lines = [...recordLines(record, path)];
  const boundary = lines.findLastIndex((row) => /^\s*using "/.test(row.source));
  const active = new Set(fields.filter((f) => f.line).map((f) => f.line));
  const targets = new Set(fields.map((f) => f.target).filter(Boolean));
  // A shared action can have damage for unrelated items in other fields.
  const scoped =
    targets.size > 0 &&
    lines.some(
      (row) =>
        active.has(row.line) &&
        row.value
          ?.split(";")
          .some(
            (part) =>
              isDamageClause(row.field, part) &&
              refersToTarget(part, targets),
          ),
    );
  const specificDamage = lines.some(
    (row) =>
      active.has(row.line) &&
      row.value &&
      hasSpecificDamage(row.value.split(";")),
  );
  let pre, table;
  for (const [i, row] of lines.entries()) {
    if (!row.field || i <= boundary || typeFields.has(row.field)) {
      if (!row.source.trim()) continue;
      table = null;
      if (!pre) {
        pre = document.createElement("pre");
        disclosure.append(pre);
      } else pre.append("\n");
      pre.append(row.source);
      continue;
    }
    pre = null;
    if (!table) {
      table = document.createElement("table");
      table.className = "stats-fields";
      table.setAttribute("aria-label", entryId(path) + " 数据字段");
      disclosure.append(table);
    }
    const tr = table.insertRow();
    if (active.has(row.line)) tr.classList.add("trace-field");
    const key = document.createElement("th");
    key.scope = "row";
    key.textContent = row.field;
    tr.append(key);
    const cell = tr.insertCell();
    const parts = row.value.split(/(?<=;)/);
    for (const [j, part] of parts.entries()) {
      if (j) cell.append("\n");
      const targetRef = targets.size > 0 && refersToTarget(part, targets);
      const highlight =
        active.has(row.line) &&
        (targetRef ||
          (stage === "damage" &&
            isDamageClause(row.field, part) &&
            (!scoped || targetRef) &&
            (!specificDamage || !baseWeaponDamage.test(part))));
      appendPart(cell, part, highlight, targetOfPart(part, targets));
    }
  }
}

function appendPart(container, text, highlight, target) {
  if (!highlight) {
    container.append(text);
    return;
  }
  const reference = document.createElement("span");
  reference.className = "code-reference";
  reference.textContent = text;
  if (target) {
    reference.dataset.target = target;
    reference.title = "定位到 " + target;
  }
  container.append(reference);
}

code.addEventListener("click", (event) => {
  const reference = event.target.closest(".code-reference[data-target]");
  if (!reference) return;
  const target = reference.dataset.target;
  const destination = [...code.querySelectorAll("details[data-entry]")].find(
    (details) => details.dataset.entry === target,
  );
  if (!destination) return;
  destination.open = true;
  destination.classList.add("trace-jump-target");
  destination.scrollIntoView({ block: "nearest" });
  setTimeout(() => destination.classList.remove("trace-jump-target"), 1200);
});

import { detailLink } from "../web/pages/damage-graph/links.ts";
