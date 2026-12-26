// DX11 1147230 groups CastN first. Keep original semicolon indexes for
// references while carrying the cast through every sibling in the group.
export function scopedParts(value) {
  let cast = "";
  return value.split(";").map((text) => {
    const start = text.match(/^\s*(Cast\d+\[)/);
    const scoped = cast && !start ? cast + text : text;
    if (start) cast = start[1];
    if (text.includes("]")) cast = "";
    return scoped;
  });
}

export function closingParen(part, start) {
  let depth = 1,
    quote = "";
  for (let i = start; i < part.length; i++) {
    const c = part[i];
    if (quote) {
      if (c === "\\") i++;
      else if (quote === c) quote = "";
    } else if (c === "'" || c === '"') quote = c;
    else if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return i;
  }
  return -1;
}

// 1039840 parses the IF and exactly one following functor. Never edit the
// displayed PAK field. Only normalize the forms verified in functor-syntax.
export function damageSyntax(part) {
  if (!part.includes("DealDamage")) return part;
  const prefix = part.match(
    /^\s*(?:Cast\d+\[\s*)?(?:(?:TARGET|AOE|GROUND|AI_IGNORE):\s*)*IF\s*\(/,
  );
  if (!prefix) return part;
  const end = closingParen(part, prefix[0].length);
  if (end < 0) return part;
  const head = part.slice(0, end + 1);
  const rest = part.slice(end + 1);
  const call = rest.match(/^\s*:{1,2}\s*DealDamage\s*\(/);
  if (!call) return part;
  const paren = closingParen(rest, call[0].length);
  if (paren < 0) return part;
  const tail = rest.slice(paren + 1);
  if (
    tail.trim() &&
    !/^\s*\]?\s*$/.test(tail) &&
    !/^\s*,\s*IF\s*\(.*\)\s*:\s*ApplyStatus\s*\(.*\)\s*\]?\s*$/s.test(tail) &&
    !/^\s*,\s*Bludgeoning\)\s*\]?\s*$/.test(tail)
  )
    return part;
  return (
    head +
    rest.slice(0, paren + 1).replace("::", ":") +
    (tail.trim() === "]" ? "]" : "")
  );
}
