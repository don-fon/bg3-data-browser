// Read expressions as data. Unsupported syntax must never produce a partial predicate.
export function parseCondition(source) {
  const lex =
    /\s*(?:([A-Za-z_]\w*(?:\.\w+)*)|(\d+(?:\.\d+)?)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|([(){},+]))/y;
  const tokens = [];
  let pos = 0;
  const length = source.trimEnd().length;
  while (pos < length) {
    lex.lastIndex = pos;
    const match = lex.exec(source);
    if (!match) throw new SyntaxError("Invalid condition at " + pos);
    const raw = match[0].trimStart();
    pos = lex.lastIndex;
    tokens.push({
      raw,
      start: pos - raw.length,
      end: pos,
      word: !!match[1],
      literal: !!(match[2] || match[3]),
    });
  }
  let i = 0;
  const peek = () => tokens[i]?.raw;
  function take(expected) {
    if (peek() !== expected) throw new SyntaxError("Expected " + expected);
    i++;
  }
  const node = (start, kind, args, name) => ({
    kind,
    args,
    name,
    raw: source.slice(start, tokens[i - 1].end),
  });
  function list(end) {
    const args = [];
    if (peek() !== end) {
      args.push(expression());
      while (peek() === ",") {
        i++;
        args.push(expression());
      }
    }
    take(end);
    return args;
  }
  function atom() {
    const token = tokens[i++];
    if (!token) throw new SyntaxError("Missing operand");
    const { start, raw } = token;
    if (raw === "(") {
      const value = expression();
      take(")");
      return node(start, "group", [value]);
    }
    if (raw === "{") return node(start, "list", list("}"));
    if (raw === "not") return node(start, "not", [atom()]);
    if (token.literal) return node(start, "literal", []);
    if (!token.word || raw === "and" || raw === "or")
      throw new SyntaxError("Invalid operand");
    if (peek() !== "(") return node(start, "field", []);
    i++;
    return node(start, "call", list(")"), raw);
  }
  function expression(level = 0) {
    const op = ["or", "and", "+"][level];
    if (!op) return atom();
    const start = tokens[i]?.start;
    const args = [expression(level + 1)];
    while (peek() === op) {
      i++;
      args.push(expression(level + 1));
    }
    return args.length === 1 ? args[0] : node(start, op, args);
  }
  const root = expression();
  if (i !== tokens.length) throw new SyntaxError("Unconsumed condition");
  return root;
}

const noArgs = new Map(
  Object.entries({
    HadTurnInCombat: "目标在本场战斗中已有过回合",
    IsAttack: "是攻击",
    IsWeaponAttack: "是武器攻击",
    IsUnarmedAttack: "是徒手攻击",
    IsRangedAttack: "是远程攻击",
    IsMeleeAttack: "是近战攻击",
    IsMeleeWeaponAttack: "是近战武器攻击",
    IsRangedWeaponAttack: "是远程武器攻击",
    IsMeleeUnarmedAttack: "是近战徒手攻击",
    IsRangedUnarmedAttack: "是远程徒手攻击",
    IsSpell: "是法术",
    IsCantrip: "是戏法",
    IsCritical: "重击命中",
    IsMiss: "具有（Miss 或 Dodge）标记",
    IsCriticalMiss: "满足 IsCriticalMiss 判定",
    IsCharismaModifierPositive: "来源的魅力调整值 > 0",
    HasAdvantage: "具有优势",
    HasDisadvantage: "具有劣势",
    SpellAttackCheck: "SpellRoll 含 Attack 且有 Spell 标记",
    Self: "来源有效且与目标相同",
    Combat: "战斗中（Combat）",
    Enemy: "敌对（Enemy）",
    Summon: "召唤物判定（Summon）",
    HasHexStatus: "满足 Hex 状态判定",
    IsClericCantrip: "满足 IsClericCantrip 判定",
  }),
);
const known = new Map(
  Object.entries({
    "context.Source": "来源",
    "context.Target": "目标",
    "context.Observer": "观察者",
    "context.HitDescription.ThrownObject": "投掷物",
    "GetAttackWeapon()": "攻击武器",
    "GetItemInEquipmentSlot(EquipmentSlot.MeleeMainHand,context.Source)":
      "来源的近战主手物品",
  }),
);
const tags = new Map(
  Object.entries({
    DWARF: "矮人",
    UNDEAD: "不死生物",
    FIEND: "邪魔",
    CONSTRUCT: "构装生物",
    PLANT: "植物",
    MONSTROSITY: "怪兽",
    TORCH: "火把",
    MYCONID: "蕈人",
  }),
);
const types = new Map(
  Object.entries({
    Acid: "强酸",
    Fire: "火焰",
    Cold: "寒冷",
    Thunder: "雷鸣",
    Lightning: "闪电",
    Necrotic: "黯蚀",
    Poison: "毒素",
  }),
);

// See evidence-roll/condition-evidence. Do not broaden a verified overload
// to similarly named calls or discard extra arguments.
function statusLists(args, subject) {
  if (!subject || args.length !== 4) return null;
  const parts = [];
  const labels = ["至少具有一项", "全部具有", "均不具有"];
  for (let i = 0; i < 3; i++) {
    if (args[i].kind !== "list") return null;
    const ids = args[i].args.map(
      (item) => item.raw.match(/^['"]([\w-]+)['"]$/)?.[1],
    );
    if (ids.some((id) => !id)) return null;
    if (ids.length) parts.push(labels[i] + "（" + ids.join("、") + "）");
  }
  return parts.length ? subject + "状态：" + parts.join(" 且 ") : null;
}

function predicate(n) {
  const { name, args } = n;
  const [a, b, c] = args.map((x) => x.raw);
  const count = args.length;
  const entity = (raw) => known.get(raw?.replace(/\s/g, ""));
  const id = a?.match(/^['"]([\w-]+)['"]$/)?.[1];
  const number = /^\d+(\.\d+)?$/.test(a);
  if (!count && noArgs.has(name)) return noArgs.get(name);
  if (!count) {
    const type = types.get(name.match(/^IsDamageType(\w+)$/)?.[1]);
    if (type) return type + "伤害量 > 0";
  }
  if (count === 1 && a === "context.Source") {
    // WieldingWeapon(flag, offHand, false, entity) checks the active set.
    if (name === "FightingStyle_Dueling")
      return "来源当前武器组满足以下任一项：（主手为近战武器，非两用且非双手，副手无近战武器且无 Ammunition 武器）或（主手为两用近战武器且装备盾牌）";
    if (name === "GreatWeaponMaster")
      return "来源熟练使用攻击武器，且（该武器为双手近战武器，或该武器为两用武器且来源当前副手无近战武器、无 Ammunition 武器并且未装备盾牌）";
    if (name === "Sharpshooter")
      return "来源当前主手武器有 Ammunition 属性，且为远程武器攻击，且来源熟练使用攻击武器";
  }
  if (name === "HasAnyStatus") return statusLists(args, entity(args[3]?.raw));
  if (
    name === "HasActionResource" &&
    count === 4 &&
    id === "ReactionActionPoint" &&
    /^\d+(?:\.\d+)?$/.test(b) &&
    /^\d+$/.test(c) &&
    args[3].raw === "false"
  )
    return (
      "目标能支付 " +
      b +
      " 点反应资源（等级 " +
      c +
      "，按点数计，计入资源消耗修正）"
    );
  if (
    name === "HasEnemyWithinRange" &&
    count === 6 &&
    id &&
    /^\d+(?:\.\d+)?$/.test(b) &&
    c === "nil" &&
    /^[1-9]\d*$/.test(args[3].raw) &&
    args[4].raw === "context.Target" &&
    args[5].raw === "context.Source"
  )
    return (
      "目标周围 " +
      b +
      " 米内来源的敌人至少有 " +
      args[3].raw +
      " 名，且其中至少一名没有 " +
      id +
      " 状态"
    );
  if (
    name === "SavingThrow" &&
    count === 5 &&
    a === "Ability.Dexterity" &&
    /^\d+$/.test(b) &&
    c === "false" &&
    args[3].raw === "false" &&
    entity(args[4].raw)
  )
    return (
      entity(args[4].raw) +
      "的敏捷豁免成功（DC = " +
      b +
      "，本次调用未指定优势或劣势）"
    );
  if (count === 1) {
    if (name === "ReverberationBlastRequirement" && entity(a))
      return entity(a) + "的 MAG_THUNDER_REVERBERATION 持续值 ≥ 5";
    if (name === "SizeEqualOrGreater" && a === "Size.Large")
      return "目标体型为大型及以上（不含 None）";
    if (name === "TargetSizeEqualOrSmaller" && a === "Size.Small")
      return "目标体型为小型及以下（不含 None）";
    if (name === "UndeadOrFiend" && entity(a))
      return entity(a) + "是（不死生物 或 邪魔）";
    if (name === "SpellId" && id) return "技能 ID 为 " + id;
    if (name === "TotalDamageDoneGreaterThan" && number)
      return "已造成总伤害 > " + a;
    if (name === "CharacterLevelGreaterThan" && number)
      return "来源角色等级 > " + a;
    if (name === "HasMaxHPWithoutTemporaryHP" && entity(a))
      return entity(a) + "生命值百分比（不含临时生命值）= 100%";
    if (name === "IsConcentrating" && entity(a)) return entity(a) + "正在专注";
    if (name === "Combat" && entity(a)) return entity(a) + "处于战斗中";
    if (name === "IsImmuneToStatus" && id) return "免疫状态 " + id;
    if (name === "HasDamageEffectFlag" && a === "DamageFlags.Hit")
      return "具有 DamageFlags.Hit 标记";
    if (name === "IsAttackType" && /^AttackType\.\w+$/.test(a))
      return "攻击类型为 " + a;
    if (name === "IsSpellSchool" && a === "SpellSchool.Evocation")
      return "法术学派为塑能";
    if (name === "HasObscuredState" && a === "ObscuredState.Clear")
      return "遮蔽状态为 Clear";
    const type = types.get(a.match(/^DamageType\.(\w+)$/)?.[1]);
    if (type && name === "HasDamageDoneForType") return type + "伤害量 > 0";
    if (type && name === "SpellDamageTypeIs") return "法术伤害类型为" + type;
  }
  if (count === 2 && entity(b)) {
    if (name === "HasWeaponProperty" && a === "WeaponProperties.Thrown")
      return entity(b) + "具有投掷属性";
    if (name === "HasObscuredState" && a === "ObscuredState.Clear")
      return entity(b) + "的遮蔽状态为 Clear";
    if (name === "HasPassive" && id) return entity(b) + "具有被动 " + id;
    if (number && name === "HasHPPercentageEqualOrLessThan")
      return entity(b) + "生命值百分比 ≤ " + a + "%";
    if (number && name === "HasHPPercentageWithoutTemporaryHPEqualOrLessThan")
      return entity(b) + "生命值百分比（不含临时生命值）≤ " + a + "%";
    if (number && name === "HasHPPercentageWithoutTemporaryHPLessThan")
      return entity(b) + "生命值百分比（不含临时生命值）< " + a + "%";
  }
  if (
    name === "SavingThrow" &&
    count === 2 &&
    a === "Ability.Dexterity" &&
    (/^\d+$/.test(b) || b === "SourceSpellDC()")
  )
    return (
      "敏捷豁免成功（DC = " +
      (b === "SourceSpellDC()" ? "来源法术 DC" : b) +
      "）"
    );
  if (id && (count === 1 || (count === 2 && entity(b)))) {
    const subject = entity(b) ?? "";
    if (name === "Tagged") return subject + "具有标签 " + (tags.get(id) || id);
    if (name === "HasStatus") return subject + "具有状态 " + id;
  }
  if (
    name === "HasStatus" &&
    count === 3 &&
    id &&
    entity(b) &&
    c === "context.Source"
  )
    return entity(b) + "具有来自 context.Source 的状态 " + id;
  return null;
}

export function translateCondition(root, fallback = () => {}) {
  function render(n, nested = false) {
    if (n.kind === "group") return render(n.args[0], nested);
    if (n.kind === "and" || n.kind === "or") {
      const value = n.args
        .map((child) => render(child, true))
        .join(n.kind === "and" ? " 且 " : " 或 ");
      return nested ? "（" + value + "）" : value;
    }
    if (n.kind === "not") return "非（" + render(n.args[0]) + "）";
    const label = n.kind === "call" ? predicate(n) : null;
    if (label) return label;
    fallback(n);
    return n.raw;
  }
  return render(root);
}

// Scan balanced delimiters before parsing. A second guard or an unfamiliar
// wrapper must not silently drop a predicate.
export function damageCondition(part) {
  const invalid = { raw: part, text: part, root: null, scope: "" };
  const prefix = part.match(/^\s*((?:(?:TARGET|AOE|GROUND):\s*)*)IF\s*\(/);
  if (!prefix) {
    if (/\bIF\s*\(/.test(part)) return invalid;
    const scope = /^\s*GROUND:/.test(part) ? "GROUND" : "";
    return { raw: scope, text: scope, root: null, scope: "" };
  }
  let depth = 1,
    quote = "";
  const start = prefix[0].length;
  for (let i = start; i < part.length; i++) {
    const c = part[i];
    if (quote) {
      if (c === "\\") i++;
      else if (quote === c) quote = "";
    } else if (c === "'" || c === '"') quote = c;
    else if (c === "(") depth++;
    else if (c === ")" && --depth === 0) {
      const tail = part.slice(i + 1);
      if (!/^\s*:\s*\w+\s*\(/.test(tail) || /\bIF\s*\(/.test(tail))
        return invalid;
      try {
        const raw = part.slice(start, i);
        const root = parseCondition(raw);
        const scope = prefix[1].replace(/\s/g, "");
        return {
          raw,
          root,
          scope,
          text:
            (scope.includes("GROUND:") ? "GROUND · " : "") +
            translateCondition(root),
        };
      } catch {
        return invalid;
      }
    }
  }
  return invalid;
}
