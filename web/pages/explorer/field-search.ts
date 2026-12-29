import { load } from "./catalog";
import { evaluateQuery, parseQuery } from "../../../packages/entities/query.js";

declare global {
  interface Window { bg3Query: Record<string, unknown> }
}

async function fetchIndex<T>(mode: string, suffix: string | number): Promise<T> {
  window.bg3Query ??= {};
  const key = mode + "-" + suffix;
  await load("query/" + key);
  return window.bg3Query[key] as T;
}

export async function fieldNames(mode: string) {
  const names = await fetchIndex<Record<string, number>>(mode, "fields");
  return Object.keys(names).filter(name => !name.endsWith("()")).sort();
}

export async function fieldSearch(mode: string, text: string, signal: AbortSignal) {
  const branches = parseQuery(text);
  const fields = new Set<string>();
  for (const { field, part, via } of branches.flat()) {
    if (via) fields.add(via + "()");
    fields.add(part ? field + "()" : field);
  }
  const columns: Record<string, unknown> = Object.create(null);
  const calls: Record<string, unknown> = Object.create(null);
  const names = await fetchIndex<Record<string, number>>(mode, "fields");
  await Promise.all([...fields].map(async field => {
    if (!Object.hasOwn(names, field)) throw Error("未找到 Stats 字段或函数 " + field);
    const shard = await fetchIndex<Record<string, unknown>>(mode, names[field]);
    if (field.endsWith("()")) calls[field.slice(0,-2)] = shard[field];
    else columns[field] = shard[field];
  }));
  signal.throwIfAborted();
  const ids = window.bg3Catalog[mode].map(row => row[0]);
  // Isolate expensive patterns without delaying typing or requiring a server for file://.
  const source = "onmessage = e => postMessage((" + evaluateQuery.toString() + ")(...e.data))";
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  let worker: Worker | undefined;
  let timer: number | undefined;
  try {
    const task = worker = new Worker(url);
    return await new Promise<{ result: Set<string>, related: Map<string, Set<string>> }>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      timer = window.setTimeout(() => reject(Error("匹配超时，请简化正则表达式")), 2000);
      task.onmessage = e => resolve(e.data);
      task.onerror = () => reject(Error("无法执行查询，请检查匹配式"));
      task.postMessage([branches, columns, calls, ids]);
    });
  } finally {
    window.clearTimeout(timer);
    worker?.terminate();
    URL.revokeObjectURL(url);
  }
}
