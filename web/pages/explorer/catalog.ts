import {
  createStats,
  effectiveTemplates,
  entryId,
  recordLines,
  isHonour,
} from "../../../packages/stats/store.js";

import type { Sprite } from "../../shared/display";
type Raw = [
  string,
  string,
  string,
  string,
  string,
  number,
  number,
  string[],
  string[],
  Entry["graph"],
  string[],
  string,
  string[],
  boolean,
  string[],
  string[][],
  Entry["variant"],
  string[],
  string[][],
  Entry["origin"],
  Entry["references"],
  string[],
  string[][],
  string[],
  Entry["statements"],
  Entry["graph"],
];
export type TemplateNode = {
  tagName?: string;
  name: string;
  fields: Record<string, string>;
  children: TemplateNode[];
};
type RootTemplate = {
  uuid: string;
  path: string;
  tree: TemplateNode;
  count: number;
  warning: string;
  parents: { uuid: string; path: string; name: string; tree: TemplateNode }[];
};
type Records = Record<
  string,
  { code: string; line: number; templates?: RootTemplate[] }
>;
declare global {
  interface Window {
    bg3Catalog: Record<string, Raw[]>;
    bg3Records: Record<number, Records>;
    bg3Icons: Record<string, Sprite>;
  }
}
export interface Entry {
  id: string;
  n: string;
  en: string;
  t: string;
  icon: string;
  v: number;
  b: number;
  g: string[];
  templateGrants: string[];
  objectStatuses?: string[];
  cites: string[];
  citedBy: string[];
  statements: { ref: string; text: string; targets: string[]; checks: string[] }[];
  useEffects?: string[];
  throwEffects?: string[];
  explosionEffects?: string[];
  projectileDefault?: { id: string; source: string };
  from: string[];
  graph: [string, string, string[], string, [string, string][]][];
  classes: string[];
  uuid: string;
  desc: string[];
  container: boolean;
  paths: string[][];
  code?: string;
  statsId?: string;
  instance?: boolean;
  users?: string[];
  directoryKey: string;
  owners: string[][];
  origin: [string, string, string] | null;
  references: [string[], boolean][];
  variant: [string, string, string, string] | null;
  members: string[];
  family: string;
  search: string;
}
const pending = new Map<string, Promise<void>>();
function load(name: string) {
  if (!pending.has(name))
    pending.set(
      name,
      new Promise<void>((ok, fail) => {
        const s = document.createElement("script");
        s.src = "./bg3-assets/" + name + ".js";
        s.onload = () => ok();
        s.onerror = () => {
          pending.delete(name);
          fail(
            Error(
              "无法加载 " + name + ".js，请检查同目录下的 bg3-assets 文件夹。",
            ),
          );
        };
        document.head.append(s);
      }),
    );
  return pending.get(name)!;
}
export const normalize = (s: string) =>
  s.toLowerCase().replace(/[\s_·：:'’!-]/gu, "");
export async function catalog(mode: string) {
  await Promise.all([load(mode), load(mode + "-items")]);
  const entries = new Map<string, Entry>();
  for (const [
    id,
    n,
    en,
    t,
    icon,
    v,
    b,
    g,
    from,
    graph,
    classes,
    uuid,
    desc,
    container, // Source classification used by the offline audit.
    ,
    owners,
    variant,
    members,
    statusPaths,
    origin,
    references,
    templateGrants,
    paths,
    cites,
    statements,
    nodeLinks,
  ] of window.bg3Catalog[mode])
    entries.set(id, {
      id,
      n,
      en,
      t,
      icon,
      v,
      b,
      g: g || [],
      templateGrants: templateGrants || [],
      cites: cites || [],
      statements: statements || [],
      citedBy: [],
      from: from || [],
      graph: [...(graph || []), ...(nodeLinks || [])],
      classes: classes || [],
      uuid,
      desc: desc || [],
      container,
      paths,
      // Upcasts share an entry. Other distinct classifications need their own
      // entry even when the detail view can switch between these variants.
      directoryKey: v
        ? (variant?.[0] || id) +
          "|" +
          (paths[0][1] === "法术" ? "法术" : JSON.stringify(paths))
        : "hidden:" + id,
      owners: statusPaths || owners || [],
      origin,
      references: references || [],
      variant,
      members: members || [],
      family: variant?.[0] || id,
      search: normalize([n, en, id, ...(desc || [])].join("|")),
    });
  const { items, unlocked } = window.bg3Catalog[mode + "Items"] as unknown as {
    items: (Entry & { group: string })[];
    unlocked: string[];
  };
  for (const id of unlocked) entries.get(id)!.v = 1;
  for (const x of entries.values()) {
    if (!["物品", "武器", "防具"].includes(x.t)) continue;
    x.users = [];
    x.paths = [["Stats", x.t]];
    x.t = "Stats";
    x.n = x.id;
    x.en = x.icon = "";
    x.desc = [];
    x.search = normalize(x.id);
    x.g = [];
    x.templateGrants = [];
    x.from = [];
  }
  for (const item of items) {
    const stats = entries.get(item.statsId || "");
    const x: Entry = {
      ...item,
      family: item.id,
      directoryKey: item.group,
      owners: [],
      classes: [],
      members: [],
      variant: null,
      origin: null,
      container: false,
      references: [],
      from: [],
      graph: stats?.graph || [],
      statements: [
        ...(item.objectStatuses || []).map((id, i) => ({
          ref: "StatusList#" + i, text: "Status → Object = " + id, targets: [id], checks: [],
        })),
        ...(stats?.statements || []),
      ],
      cites: stats?.cites || [],
      citedBy: [],
      search: normalize(
        [item.n, item.en, item.code, item.uuid, ...item.desc].join("|"),
      ),
    };
    entries.set(x.id, x);
    stats?.users?.push(x.id);
  }
  for (const x of entries.values()) {
    if (x.users) {
      x.users.sort(
        (a, b) => Number(entries.get(b)?.v) - Number(entries.get(a)?.v),
      );
      x.v = Number(x.users.some((id) => entries.get(id)?.v));
    }
    x.from = x.from.filter((id) => !entries.get(id)?.users);
  }
  for (const item of items) {
    for (const child of item.g) entries.get(child)?.from.push(item.id);
    // A template attaches these to itself, not to its wielder.
    if (item.v) for (const id of item.objectStatuses ?? [])
      entries.get(id)?.from.push(item.id);
  }
  // Invert exact IDs after replacing equipment Stats with their template pages.
  // Do not expose unconfirmed NPC callers through a regular technical helper.
  for (const page of entries.values()) {
    if (!page.v || page.users) continue;
    for (const id of page.cites) entries.get(id)?.citedBy.push(page.id);
  }
  return entries;
}
export async function definitions(
  entry: Entry,
  index: Map<string, Entry>,
  honour: boolean,
) {
  let roots: RootTemplate[] = [];
  if (entry.code) {
    await load("data/" + entry.b);
    roots = window.bg3Records[entry.b][entry.uuid].templates || [];
  }
  const prepare = (template: RootTemplate) => {
    const { ParentTemplateId, TemplateName, ...fields } = template.tree.fields;
    if (entry.statsId) delete fields.Stats;
    const parents = template.parents
      .map((p) => {
        const fields = { ...p.tree.fields };
        if (entry.statsId) delete fields.Stats;
        return { ...p, tree: { ...p.tree, fields } };
      })
      .filter(
        (p) => Object.keys(p.tree.fields).length || p.tree.children.length,
      );
    return {
      ...template,
      parents,
      parentId: TemplateName || ParentTemplateId,
      tree: { ...template.tree, fields },
    };
  };
  if (entry.code && !entry.statsId)
    return {
      templates: roots.map(prepare),
      blocks: [],
      missing: undefined,
      inheritedCount: 0,
    };
  const statsId = entry.statsId || entry.id;
  const records: Records = {};
  const seen = new Set<string>();
  async function read(id: string) {
    if (seen.has(id)) return;
    seen.add(id);
    const row = index.get(id);
    if (!row) return;
    await load("data/" + row.b);
    for (const [path, r] of Object.entries(window.bg3Records[row.b])) {
      if (!path.endsWith(" › " + id) || (!honour && isHonour(path))) continue;
      records[path] = r;
      const parent = r.code.match(/^\s*using "([^"]+)"/m)?.[1];
      if (parent) await read(parent);
    }
  }
  await read(statsId);
  const data = createStats(records).get(statsId, { honour });
  if (!data) throw Error("未找到 " + entry.id + " 的定义");
  const paths: string[] = data.inheritanceChain();
  const templates = entry.code
    ? roots
    : entry.users
      ? []
      : effectiveTemplates(
          paths.flatMap((path) => records[path].templates || []),
          data.RootTemplate,
        ).filter((t, i, all) => all.findIndex((x) => x.path === t.path) === i);
  const blocks = paths.map((path, position) => {
    const id = entryId(path) as string;
    const inherited = id !== statsId;
    const lines = Array.from(recordLines(records[path], path));
    const using = lines.findIndex((r) => /^\s*using\s+"/.test(r.source));
    const parent = paths[position + 1] && entryId(paths[position + 1]);
    const top: string[] = [];
    const fields: {
      name: string;
      parts: { text: string; hit: boolean; keys: string[] }[];
    }[] = [];
    const seen = new Set<string>();
    lines.forEach((r, i) => {
      if (i === using && parent) return;
      // The effective UUID is displayed on the template disclosure itself.
      if (
        !entry.code &&
        templates.length &&
        r.field === "RootTemplate" &&
        data.origin(r.field)?.path === path &&
        data.origin(r.field)?.line === r.line
      )
        return;
      if (inherited) {
        // Respect explicit empty overrides and the parser's winning layer.
        if (!r.field || seen.has(r.field)) return;
        const origin = data.origin(r.field);
        if (origin?.path !== path || origin.line !== r.line) return;
        seen.add(r.field);
      }
      if (
        !r.field ||
        i <= using ||
        ["SpellType", "StatusType"].includes(r.field)
      ) {
        top.push(r.source);
      } else {
        const name = r.field;
        const origin = data.origin(name);
        const effective = origin?.path === path && origin.line === r.line;
        fields.push({
          name,
          parts: r.value!.split(";").map((text: string, i: number) => {
            const keys = effective
              ? entry.graph
                  .filter(([, , proof]) => proof.includes(name + "#" + i))
                  .map(([key]) => key)
              : [];
            const hit = keys.length > 0;
            return { text, hit, keys };
          }),
        });
      }
    });
    return {
      path,
      id,
      position,
      inherited,
      parent: !inherited && using >= 0 ? parent : undefined,
      top,
      fields,
      title: !inherited && isHonour(path) ? "荣誉覆盖" : "",
      count: seen.size,
    };
  });
  return {
    templates: templates.map(prepare),
    missing: data.missingParent,
    blocks: blocks.filter((b) => !b.inherited || b.count),
    inheritedCount: blocks.reduce((total, b) => total + b.count, 0),
  };
}
