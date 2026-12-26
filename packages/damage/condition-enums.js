// Only single-valued fields belong here. Missing native lookup results
// make negation different from an enum complement for partial predicates.
const domains = {
  Size: {
    label: "体型",
    values: {
      None: "无",
      Tiny: "微型",
      Small: "小型",
      Medium: "中型",
      Large: "大型",
      Huge: "巨型",
      Gargantuan: "超巨型",
    },
  },
  AttackType: {
    label: "攻击类型",
    values: {
      None: "无",
      DirectHit: "直接命中",
      MeleeWeaponAttack: "近战主手武器攻击",
      RangedWeaponAttack: "远程主手武器攻击",
      MeleeOffHandWeaponAttack: "近战副手武器攻击",
      RangedOffHandWeaponAttack: "远程副手武器攻击",
      MeleeSpellAttack: "近战法术攻击",
      RangedSpellAttack: "远程法术攻击",
      MeleeUnarmedAttack: "近战徒手攻击",
      RangedUnarmedAttack: "远程徒手攻击",
    },
  },
  SpellSchool: {
    label: "法术学派",
    values: {
      None: "无",
      Abjuration: "防护",
      Conjuration: "咒法",
      Divination: "预言",
      Enchantment: "惑控",
      Evocation: "塑能",
      Illusion: "幻术",
      Necromancy: "死灵",
      Transmutation: "变化",
    },
  },
  DamageType: {
    label: "法术伤害类型",
    partial: true,
    values: {
      None: "无",
      Slashing: "挥砍",
      Piercing: "穿刺",
      Bludgeoning: "钝击",
      Acid: "强酸",
      Thunder: "雷鸣",
      Necrotic: "黯蚀",
      Fire: "火焰",
      Lightning: "闪电",
      Cold: "寒冷",
      Psychic: "心灵",
      Poison: "毒素",
      Radiant: "光耀",
      Force: "力场",
    },
  },
  ObscuredState: {
    label: "遮蔽状态",
    partial: true,
    values: {
      NoOverride: "无覆盖",
      Clear: "无遮挡",
      LightlyObscured: "轻度遮蔽",
      HeavilyObscured: "重度遮蔽",
    },
  },
};

// IDs in SpellAttackType order. Each helper reads HitDescription.AttackType.
const attacks = [
  ["IsAttack", "是攻击", [2, 3, 4, 5, 6, 7, 8, 9]],
  ["IsWeaponAttack", "是武器攻击", [2, 3, 4, 5]],
  ["IsMeleeAttack", "是近战攻击", [2, 4, 6, 8]],
  ["IsRangedAttack", "是远程攻击", [3, 5, 7, 9]],
  ["IsUnarmedAttack", "是徒手攻击", [8, 9]],
  ["IsSpellAttack", "是法术攻击", [6, 7]],
  ["IsMainHandAttack", "是主手武器或徒手攻击", [2, 3, 8, 9]],
  ["IsMainHandWeaponAttack", "是主手武器攻击", [2, 3]],
  ["IsOffHandAttack", "是副手武器攻击", [4, 5]],
  ["IsMeleeWeaponAttack", "是近战武器攻击", [2, 4]],
  ["IsRangedWeaponAttack", "是远程武器攻击", [3, 5]],
  ["IsMeleeSpellAttack", "是近战法术攻击", [6]],
  ["IsRangedSpellAttack", "是远程法术攻击", [7]],
  ["IsMeleeUnarmedAttack", "是近战徒手攻击", [8]],
  ["IsRangedUnarmedAttack", "是远程徒手攻击", [9]],
  [null, "是武器或徒手攻击", [2, 3, 4, 5, 8, 9]],
];

const subjects = new Map([
  ["context.Source", "来源"],
  ["context.Target", "目标"],
  ["context.Observer", "观察者"],
]);
const equalities = new Map([
  ["IsAttackType", "AttackType"],
  ["IsSpellSchool", "SpellSchool"],
  ["SpellDamageTypeIs", "DamageType"],
  ["HasObscuredState", "ObscuredState"],
]);

function selection(domain, values, subject = "") {
  return { kind: "enum", domain, subject, values: new Set(values) };
}

function matchCall({ name, args }) {
  if (!args.length) {
    const helper = attacks.find(([fn]) => fn === name);
    return helper && selection("AttackType", helper[2]);
  }
  const size = [
    "SizeEqualOrGreater",
    "SizeGreater",
    "TargetSizeEqualOrSmaller",
  ].includes(name);
  const domain = size ? "Size" : equalities.get(name);
  if (!domain || args[0].kind !== "field") return;
  const hasSubject = size || domain === "ObscuredState";
  if (args.length > (hasSubject && name !== "TargetSizeEqualOrSmaller" ? 2 : 1))
    return;
  const subject = hasSubject ? (args[1]?.raw ?? "context.Target") : "";
  if (hasSubject && !subjects.has(subject)) return;
  const keys = Object.keys(domains[domain].values);
  const index = keys.findIndex((k) => args[0].raw === domain + "." + k);
  if (index < 0) return;
  if (!size) return selection(domain, [index], subject);
  // All three comparisons exclude None before applying the numeric test.
  const ids = keys
    .map((_, i) => i)
    .filter(
      (i) =>
        i !== 0 &&
        (name === "TargetSizeEqualOrSmaller"
          ? i <= index
          : name === "SizeGreater"
            ? i > index
            : i >= index),
    );
  return selection(domain, ids, subject);
}

// Make a separate display tree. Never rewrite the raw guard used as the link key.
export function foldEnums(node) {
  if (node.kind === "call") return matchCall(node) || node;
  if (node.kind === "group") return foldEnums(node.args[0]);
  if (node.kind === "not") {
    const child = foldEnums(node.args[0]);
    if (child.kind !== "enum" || domains[child.domain].partial)
      return { ...node, args: [child] };
    const all = Object.keys(domains[child.domain].values).map((_, i) => i);
    return selection(
      child.domain,
      all.filter((i) => !child.values.has(i)),
      child.subject,
    );
  }
  if (node.kind !== "and" && node.kind !== "or") return node;
  const args = [];
  const seen = new Map();
  // Flatten only identical operators. Keep independent predicates in order.
  const parts = node.args
    .map(foldEnums)
    .flatMap((part) => (part.kind === node.kind ? part.args : [part]));
  for (const part of parts) {
    if (part.kind !== "enum") {
      args.push(part);
      continue;
    }
    const key = part.domain + ":" + part.subject;
    const index = seen.get(key);
    if (index === undefined) {
      seen.set(key, args.length);
      args.push(part);
      continue;
    }
    const previous = args[index].values;
    const values =
      node.kind === "and"
        ? [...previous].filter((i) => part.values.has(i))
        : [...previous, ...part.values];
    args[index] = selection(part.domain, values, part.subject);
  }
  return args.length === 1 ? args[0] : { ...node, args };
}

// Mark values while they are still typed, never inside raw fallback expressions.
export function conditionValue(value) {
  return "<" + value + ">";
}

export function enumText({ domain, subject, values }) {
  const { label, values: table, partial } = domains[domain];
  const field = (subjects.get(subject) || "") + label;
  if (!values.size) return field + "无满足条件的值";
  if (!partial && values.size === Object.keys(table).length)
    return field + "不限";
  if (domain === "AttackType") {
    const match = attacks.find(
      ([, , ids]) =>
        ids.length === values.size && ids.every((i) => values.has(i)),
    );
    if (match) return match[1];
  }
  const labels = [...values].map((i) => conditionValue(Object.values(table)[i]));
  return (
    field +
    "为" +
    (labels.length === 1
      ? labels[0]
      : labels.slice(0, -1).join("、") + "或" + labels.at(-1))
  );
}
