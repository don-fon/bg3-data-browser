export const entryId = (path) => path.split(" › ").at(-1);
export const isHonour = (path) => path.includes("/Honour");
const layers = [
  "Shared",
  "SharedDev",
  "Gustav",
  "GustavDev",
  "GustavX",
  "Honour",
  "HonourX",
];
const layer = (path) => layers.indexOf(path.split(" › ")[1].split("/")[1]);

/** @template {{ uuid: string, path: string }} T
 * @param {T[]} templates
 * @param {string} uuid
 * @returns {T[]}
 */
export function effectiveTemplates(templates, uuid) {
  const matches = templates.filter((t) => t.uuid === uuid);
  if (matches.length < 2) return matches;
  const priority = Math.max(...matches.map((t) => layer(t.path)));
  return matches.filter((t) => layer(t.path) === priority);
}

export function* recordLines(record, path) {
  const lines = record.code.split(/\r?\n/);
  for (let offset = 0; offset < lines.length; offset++) {
    const line = lines[offset];

    const match = line.match(/^\s*data "([^"]+)" "(.*)$/);
    if (!match) {
      yield { line: record.line + offset, source: line };
      continue;
    }
    const start = record.line + offset;
    let value = match[2];
    while (
      !value.includes('"') &&
      offset + 1 < lines.length &&
      !/^\s*(?:data|using|type) "/.test(lines[offset + 1])
    )
      value += "\n" + lines[++offset];
    const end = value.lastIndexOf('"');
    if (end < 0) throw Error("Unterminated field " + path + " line " + start);
    yield {
      field: match[1],
      value: value.slice(0, end),
      line: start,
      source: lines.slice(start - record.line, offset + 1).join("\n"),
    };
  }
}

export function createStats(records) {
  const index = new Map(),
    parsed = new Map(),
    cache = new Map();
  for (const [path, record] of Object.entries(records)) {
    if (record.superseded) continue;
    const id = entryId(path);
    if (!index.has(id)) index.set(id, []);
    index.get(id).push(path);
  }
  for (const paths of index.values()) paths.sort((a, b) => layer(a) - layer(b));
  function parse(path) {
    if (parsed.has(path)) return parsed.get(path);
    const record = records[path],
      fields = new Map();
    let parent;
    for (const { field, value, line, source } of recordLines(record, path)) {
      if (field) fields.set(field, { value, line, path });
      else {
        const using = source.match(/^\s*using "([^"]+)"/);
        if (using) parent = using[1];
      }
    }
    for (const { field, text, handle, template } of record.texts ?? []) {
      const raw = fields.get(field);
      if (
        raw?.text !== undefined ||
        (raw && raw.value.split(";")[0] !== handle)
      )
        continue;
      fields.set(field, {
        ...raw,
        value: raw?.value ?? handle,
        text,
        handle,
        path: template ?? path,
        definition: path,
      });
    }
    const result = { parent, fields };
    parsed.set(path, result);
    return result;
  }
  function get(id, { honour = false } = {}) {
    const key = Number(honour) + ":" + id;
    if (cache.has(key)) return cache.get(key);
    const select = (name) =>
      index.get(name)?.findLast((path) => honour || !isHonour(path));
    let path = select(id);
    if (!path) return undefined;
    const chain = [],
      fields = new Map();
    let missingParent;
    while (path) {
      if (chain.includes(path))
        throw new Error(
          "Stats inheritance cycle: " + [...chain, path].join(" -> "),
        );
      chain.push(path);
      const { parent, fields: own } = parse(path);
      for (const [name, field] of own)
        if (!fields.has(name)) fields.set(name, field);
      if (!parent) break;
      if (parent === entryId(path)) {
        const versions = index.get(parent);
        path = versions[versions.indexOf(path) - 1];
      } else path = select(parent);
      if (!path) missingParent = parent;
    }
    const values = Object.fromEntries(
      [...fields].map(([name, f]) => [name, f.text ?? f.value]),
    );
    const result = Object.freeze({
      ...values,
      id,
      missingParent,
      raw: (name) => fields.get(name)?.value,
      origin: (name) =>
        fields.has(name) ? { ...fields.get(name) } : undefined,
      inheritanceChain: () => chain.slice(),
      fieldNames: () => [...fields.keys()],
    });
    cache.set(key, result);
    return result;
  }
  return {
    get,
    ids: [...index.keys()],
    versions: (id) => index.get(id)?.slice() ?? [],
    record: (path) => records[path],
  };
}
