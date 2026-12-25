import {
  createStats,
  effectiveTemplates,
  entryId,
  recordLines,
  isHonour,
} from "../../../packages/stats/store.js";
import { isDamageClause } from "../../../packages/references/index.js";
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
  RootTemplate?,
];
export type TemplateNode = {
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
  from: string[];
  graph: [string, string, string[]][];
  classes: string[];
  uuid: string;
  desc: string[];
  container: boolean;
  paths: string[][];
  placed?: RootTemplate;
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
  await load(mode);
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
    placed,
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
      from: from || [],
      graph: graph || [],
      classes: classes || [],
      uuid,
      desc: desc || [],
      container,
      paths,
      placed,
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
  return entries;
}
export async function definitions(
  entry: Entry,
  index: Map<string, Entry>,
  honour: boolean,
) {
  if (entry.placed) {
    const { TemplateName: parentId, ...fields } = entry.placed.tree.fields;
    return {
      templates: [{ ...entry.placed, parentId, tree: { ...entry.placed.tree, fields } }],
      blocks: [], missing: undefined, inheritedCount: 0,
    };
  }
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
  await read(entry.id);
  const data = createStats(records).get(entry.id, { honour });
  if (!data) throw Error("未找到 " + entry.id + " 的定义");
  const paths: string[] = data.inheritanceChain();
  const templates = effectiveTemplates(
    paths.flatMap((path) => records[path].templates || []),
    data.RootTemplate,
  ).filter((t, i, all) => all.findIndex((x) => x.path === t.path) === i);
  const blocks = paths.map((path, position) => {
    const id = entryId(path) as string;
    const inherited = id !== entry.id;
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
            const hit = entry.graph.length
              ? keys.length > 0
              : isDamageClause(name, text);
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
    templates: templates.map((template) => {
      const { ParentTemplateId: parentId, ...fields } = template.tree.fields;
      return { ...template, parentId, tree: { ...template.tree, fields } };
    }),
    missing: data.missingParent,
    blocks: blocks.filter((b) => !b.inherited || b.count),
    inheritedCount: blocks.reduce((total, b) => total + b.count, 0),
  };
}
