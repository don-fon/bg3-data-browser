// Preserve the original text, including unmatched parentheses in malformed calls.
export function bracketParts(text) {
  const parts = [], stack = [];
  let pos = 0, pair = 0;
  for (const match of text.matchAll(/'[^']*'|"[^"]*"|[()]/g)) {
    const ch = match[0];
    if (ch.length !== 1) continue;
    if (match.index > pos) parts.push({text:text.slice(pos, match.index), style:""});
    const token = {text:ch, style:"paren unmatched"};
    if (ch === "(") stack.push({token, color:pair++ % 4});
    else if (stack.length) {
      const open = stack.pop();
      token.style = open.token.style = "paren pair-" + open.color;
    }
    parts.push(token);
    pos = match.index + 1;
  }
  if (pos < text.length) parts.push({text:text.slice(pos), style:""});
  return parts;
}
