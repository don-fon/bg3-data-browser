import mapping from "../../../.stats-cache/graph-icons.json";
import { spriteStyle, explorer, type Sprite } from "../../shared/display";
function lookup(key: string, honour: boolean) {
  const mode = honour ? "honour" : "standard";
  const byKey = mapping[mode] as unknown as Record<
    string,
    {
      id: string;
      visibleIds: string[];
      icon?: Sprite;
      exampleId?: string;
      exampleIcon?: Sprite;
      variants: Record<string, Sprite>;
    }
  >;
  return { mode, row: byKey[key] };
}
export function entryIcon(key: string, honour: boolean, variant?: string) {
  const { row } = lookup(key, honour);
  const sprite = (variant && (variant === row?.exampleId ? row.exampleIcon : row?.variants[variant])) || row?.icon;
  const icon = document.createElement("span");
  icon.className = "game-icon";
  icon.setAttribute("aria-hidden", "true");
  if (sprite) Object.assign(icon.style, spriteStyle(sprite));
  else icon.classList.add("missing");
  return icon;
}
export function detailLink(key: string, honour: boolean, variant?: string) {
  const { mode, row } = lookup(key, honour);
  document
    .querySelector("#entry-icon")!
    .replaceChildren(entryIcon(key, honour, variant));
  document.querySelector<HTMLAnchorElement>("#entry-explorer")!.href = explorer(
    mode,
    variant && row?.visibleIds.includes(variant) ? variant : row?.id,
  );
}
