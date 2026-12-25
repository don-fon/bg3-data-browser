// bg3_dx11 0x3c79cf0. A present, empty Parameters still enters the merge.
const scripts = (tree) => tree.children.find((n) => n.name === "Scripts");
const params = (s) => s?.children.find((n) => n.name === "Parameters");
const match = (group, uuid) =>
  uuid && group.children.find((s) => s.fields.UUID === uuid);

export function inheritedScripts(instance, parent) {
  const own = scripts(instance),
    base = scripts(parent);
  if (!instance.fields.TemplateName || !own || !base) return;
  const children = [];
  for (const script of own.children) {
    const source = match(base, script.fields.UUID);
    const local = params(script),
      defaults = params(source);
    if (!local || !defaults) continue;
    const keys = new Set(local.children.map((p) => p.fields.MapKey));
    const missing = defaults.children.filter((p) => !keys.has(p.fields.MapKey));
    if (missing.length)
      children.push({
        ...source,
        children: [{ ...defaults, children: missing }],
      });
  }
  return { ...base, children };
}

export function scriptBindings(chain, library) {
  const layers = chain.filter((x) => scripts(x.tree));
  if (!layers.length) return [];
  const [first, inherited] = layers;
  return scripts(first.tree).children.map((script) => {
    const uuid = script.fields.UUID;
    const resource = library.resources[uuid];
    const values = new Map();
    function add(record, layer) {
      for (const { fields } of params(record)?.children ?? []) {
        const { MapKey: key, Value: value } = fields;
        if (!values.has(key))
          values.set(key, {
            key,
            value,
            source: layer.tree.fields.Name || layer.name || layer.uuid,
          });
      }
    }
    add(script, first);
    if (inherited && params(script))
      add(match(scripts(inherited.tree), uuid), inherited);
    const seen = new Set();
    function visit(path) {
      const file = library.sources[path];
      if (!file || seen.has(path)) return;
      seen.add(path);
      for (const [key, { value, line }] of Object.entries(file.externs)) {
        if (!values.has(key))
          values.set(key, {
            key,
            value,
            source: file.origin + " L" + line,
            fallback: true,
          });
      }
      file.includes.forEach(visit);
    }
    visit(resource?.path);
    return {
      uuid,
      origin: library.sources[resource?.path]?.origin ?? resource?.path,
      parameters: [...values.values()],
    };
  });
}
