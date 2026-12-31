import type { Entry } from "./catalog";
export { makeCatalog } from "./catalog";
import { searchEntries } from "./search";

export type DirectoryRow = Pick<Entry, "id" | "n" | "t" | "icon" | "code" | "paths" | "v" | "family">
  & Partial<Pick<Entry, "directoryKey" | "variant" | "users" | "excluded">>
  & { variantCount?: number; matchCount?: number };

type InitialPages = { roots: Entry[]; links: Entry[]; blocks: Record<string, number[]> };

declare global {
  interface Window {
    bg3Home: Record<string, string>;
    firstPage?: Promise<InitialPages | null>;
    initialPages?: InitialPages;
    initialDirectory?: Promise<DirectoryRow[]>;
    directoryRows?: DirectoryRow[];
  }
}

// Run at build time. Use exactly the same filtering, variant selection and sort as a blank query.
export function directoryRows(index: Map<string, Entry>): DirectoryRow[] {
  return searchEntries(index, "").map(({ row }) => ({
    id: row.id, n: row.variant?.[1] || row.n, t: row.t, icon: row.icon,
    code: row.code, paths: row.paths, v: row.v, family: row.family,
    variantCount: index.get(row.family)?.members.length || undefined,
  }));
}
