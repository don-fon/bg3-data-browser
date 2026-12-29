// Presets use ordinary field regexes. A semicolon starts a new Stats clause.
export function rowQuery(node, formula, type) {
  return preset(node, formula, type).replaceAll(" && ", " &&\n").replaceAll(" || ", " ||\n");
}

function preset(node, formula, type) {
  const any = (fields, pattern) => "( " + fields.map(f => f + " = " + pattern).join(" || ") + " )";
  const spellFields = ["SpellSuccess", "SpellProperties"];
  const live = "(^|;)(?![^;]*(GROUND:|AI_ONLY:))[^;]*DealDamage\\(";
  if (node === "attack") {
    if (formula.includes("ImprovisedWeapon")) return "SpellSuccess = DealDamage\\(.*ImprovisedWeapon";
    return "( SpellSuccess = DealDamage\\([^;]*\\bMain(Melee|Ranged)?Weapon\\b || SpellProperties = (^|;)DealDamage\\([^;]*\\bMain(Melee|Ranged)?Weapon\\b )" +
      " && SpellRoll != SpellAttack && ( SpellFlags != IsSpell || SpellType != ^Zone$ )";
  }
  if (formula.endsWith("()")) {
    const fn = formula.slice(0,-2);
    const pattern = "\\b" + fn + "\\(";
    if (fn === "WeaponDamage") return any(["Boosts","DefaultBoosts"], pattern);
    if (fn !== "DamageBonus") return "Boosts = " + pattern;
    const weapons = "WeaponAttack|Projectile_ArcaneShot";
    const spells = "IsSpell|SpellAttack|Cantrip|SpellDamageType|EldritchBlast";
    if (type !== "any") return "Boosts = (" + (type === "weapon" ? weapons : spells) + ")[^;]*" + pattern;
    return "Boosts = (^|;)(?![^;]*(" + weapons + "|" + spells + "|Throw|UnarmedAttack))[^;]*" + pattern +
      " && Boosts != IsRangedUnarmedAttack[^;]*:DamageBonus";
  }
  if (formula === "DealDamage(SWAP)") return "StatsFunctors = DealDamage\\(SWAP && StatsFunctorContext == OnAttacked && Conditions = IsAttack|IsMeleeAttack";
  if (node === "passive") return "StatsFunctors = DealDamage\\( && StatsFunctorContext = \\b" + formula + "\\b" +
    (type === "weapon" ? " && ( Conditions = WeaponAttack|AttackedWithPassiveSourceWeapon || StatsFunctors = WeaponAttack )" : "");
  if (node === "restricted") {
    const pattern = "DealDamage\\((?![^;]*,true,true)[^;]*,true(,false)?\\)";
    return type === "throw" ? "SpellType == Throw && " + any(spellFields,pattern)
      : "SpellSuccess = " + pattern + " && SpellFlags = IsSpell && SpellRoll = WeaponAttack";
  }
  if (node === "terminal") {
    const pattern = "DealDamage\\([^;]*,true,true\\)";
    return type === "weapon" ? any(["Properties","StatsFunctors","SpellSuccess"],pattern) +
      " && ( Conditions = WeaponAttack|IsMeleeAttack|IsRangedAttack|AttackedWithPassiveSourceWeapon || SpellRoll = WeaponAttack ) && SpellFlags != IsSpell && Conditions != IsUnarmedAttack|IsThrow"
      : "( OnApplyFunctors = " + pattern + " || StatsFunctors = " + pattern + " || ( Properties = " + pattern + " && Conditions = IsUnarmedAttack ) ) && StatsFunctorContext != ^OnDamage$";
  }
  const scalar = live + "(?![^;]*(\\b(Main|Offhand|Source|Improvised|Thrown)\\w*Weapon\\b|UnarmedDamage|SWAP|OBSERVER_SOURCE|,,true\\b)|0[,)])";
  if (type === "spell" || type === "weaponSpell") return any(spellFields,scalar) +
    " && SpellType != Throw && SpellFlags = IsSpell && SpellRoll " + (type === "spell" ? "!=" : "=") + " WeaponAttack";
  if (type === "weapon") return any([...spellFields,"Properties","StatsFunctors","WeaponFunctors"],scalar) +
    " && SpellFlags != IsSpell && StatsFunctorContext != ^OnDamage && Conditions != IsThrowAttackRoll|IsUnarmedAttack && " +
    "( SpellRoll = WeaponAttack || SpellFlags = IsDefaultWeaponAction || WeaponFunctors = DealDamage || Conditions = WeaponAttack|AttackedWithPassiveSourceWeapon|IsProficientWithEquippedWeapon || Properties = DealDamage )";
  return any([...spellFields,"OriginSpellSuccess","OnApplyFunctors","OnApplySuccess","OnTickSuccess","TickFunctors","OnRemoveFunctors","StatsFunctors","Properties"],scalar) +
    " && SpellFlags != IsSpell|IsDefaultWeaponAction && SpellRoll != WeaponAttack|UnarmedAttack && StatsFunctorContext != ^OnDamage && SpellType != Throw && ( StatsFunctors != DealDamage || Conditions != WeaponAttack|UnarmedAttack|IsThrowAttackRoll|AttackedWithPassiveSourceWeapon|IsProficientWithEquippedWeapon ) && ( Properties != DealDamage || Conditions = IsUnarmedAttack )";
}
