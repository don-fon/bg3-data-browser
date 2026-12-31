import { groupRows, summarize, type CategorySummary } from "./category-order";
import type { Entry } from "./catalog";
export { damageDescendants } from "./derivation";
export { makeCatalog } from "./catalog";
import { searchEntries } from "./search";

export type DirectoryRow = Pick<Entry, "id" | "n" | "t" | "icon" | "code" | "paths" | "v" | "family">
  & Partial<Pick<Entry, "directoryKey" | "variant" | "users" | "excluded">>
  & { variantCount?: number; matchCount?: number };

type InitialPages = { roots: Entry[]; links: Entry[]; blocks: Record<string, number[]> };

type DirectoryColumns = ReturnType<typeof packRows>;
export type DirectorySummary = {
  total: number;
  groups: (CategorySummary & { file: string })[];
  expanded?: string[];
};
declare global {
  interface Window {
    landing?: "home" | "graph" | "directory";
    bg3Home: Record<string, string>;
    firstPage?: Promise<InitialPages | null>;
    initialPages?: InitialPages;
    initialDirectory?: DirectorySummary;
    directoryChunks: Record<string, DirectoryColumns>;
  }
}

// Run at build time. Use exactly the same filtering, variant selection and sort as a blank query.
export function directoryRows(index: Map<string, Entry>) {
  const rows = searchEntries(index, "").map(({ row }) => row);
  const groups = new Map<string, DirectoryRow[]>();
  for (const row of rows) {
    for (const label of new Set(row.paths.map(path => path[0]))) {
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label)!.push({ ...row, paths: row.paths.filter(path => path[0] === label) });
    }
  }
  const tree = groupRows(rows.map(row => ({ row, tier: 0 })));
  return {
    total: rows.length,
    groups: tree.map(group => ({
      ...summarize(group), columns: packRows(groups.get(group.label)!, index),
    })),
  };
}

function packRows(rows: DirectoryRow[], index: Map<string, Entry>) {
  return {
    id: rows.map(row => row.id),
    n: rows.map(row => row.variant?.[1] || row.n),
    t: rows.map(row => row.t),
    paths: rows.map(row => row.paths),
    icon: rows.map(row => row.icon),
    code: rows.map(row => row.code),
    family: rows.map(row => row.family === row.id ? null : row.family),
    variantCount: rows.map(row => index.get(row.family)?.members.length || null),
  };
}

export function unpackDirectory(data: DirectoryColumns): DirectoryRow[] {
  // The empty search only contains regular entries.
  return data.id.map((id, i) => ({
    id, n: data.n[i], t: data.t[i], paths: data.paths[i], v: 1,
    icon: data.icon[i], code: data.code[i] ?? undefined,
    family: data.family[i] ?? id, variantCount: data.variantCount[i] ?? undefined,
  }));
}
