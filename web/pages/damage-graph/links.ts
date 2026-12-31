import { spriteStyle, type Sprite } from "../../shared/display";

type Example = { icon?: Sprite };

export function entryIcon(row?: Example, fallback?: ReturnType<typeof spriteStyle>) {
  const icon = document.createElement("span");
  icon.className = "game-icon";
  icon.setAttribute("aria-hidden", "true");
  const style = row
    ? spriteStyle(row.icon)
    : fallback;
  if (style?.backgroundImage) Object.assign(icon.style, style);
  else icon.classList.add("missing");
  return icon;
}
