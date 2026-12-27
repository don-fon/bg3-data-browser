import type { Entry } from "./catalog";
import type { Surface } from "./surfaces";

export type Actor = {
  v?: number;
  layers: Surface["layers"];
  groups: { name: string; path: string; code: string }[];
  grants: string[];
  statsId: string;
  label?: string;
  icon?: string;
};
export type Summons = {
  pages: Record<string, Actor>;
  calls: Record<string, { targets: string[]; shortcuts: string[] }>;
};

export function addSummons(
  entries: Map<string, Entry>,
  summons: Summons,
  normalize: (s: string) => string,
) {
  for (const [id, actor] of Object.entries(summons.pages)) {
    const stats = entries.get(actor.statsId)!;
    const { Name: code, MapKey: uuid } = actor.layers[0].tree.fields;
    const n = actor.label || code;
    entries.set(id, {
      ...stats,
      id,
      code,
      uuid,
      actor,
      statsId: stats.id,
      n,
      en: "",
      icon: actor.icon || "",
      t: "角色",
      paths: [["角色", "召唤物"]],
      family: id,
      directoryKey: id,
      v: actor.v ?? 0,
      from: [],
      g: [...actor.grants],
      templateGrants: actor.grants,
      citedBy: [],
      references: [],
      members: [],
      variant: null,
      origin: null,
      owners: [],
      search: normalize([n, "", code, uuid, stats.id].join("|")),
    });
    for (const child of actor.grants) {
      const page = entries.get(child)!;
      page.from.push(id);
      if (actor.v && page.summonEquipment) page.v = 1;
    }
  }
  for (const [id, { targets, shortcuts }] of Object.entries(summons.calls)) {
    const source = entries.get(id)!;
    const callers = source.users?.length ? source.users : [id];
    for (const key of callers) {
      const caller = entries.get(key)!;
      caller.g = caller.g.filter((x) => !shortcuts.includes(x));
      for (const child of shortcuts) {
        const page = entries.get(child)!;
        page.from = page.from.filter((x) => x !== key);
      }
      caller.g = [...new Set([...targets, ...caller.g])];
      caller.templateGrants = [
        ...new Set([...caller.templateGrants, ...targets]),
      ];
      for (const target of targets) {
        const page = entries.get(target)!;
        page.from.push(key);

      }
    }
  }
}

export function summonTokens(text: string, index: Map<string, Entry>) {
  const tokens: { id?: string; text: string }[] = [];
  let pos = 0;
  for (const m of text.matchAll(/\bSummon(?:InInventory)?\s*\(\s*([\da-f-]{36})(?=\s*,)/gi)) {
    const id = "template:" + m[1];
    if (!index.has(id)) continue;
    const end = m.index + m[0].length;
    tokens.push(
      { text: text.slice(pos, end - m[1].length) },
      { id, text: m[1] },
    );
    pos = end;
  }
  tokens.push({ text: text.slice(pos) });
  return tokens;
}
