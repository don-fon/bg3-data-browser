import data from "../../evidence-roll/surface-transforms.json" with { type: "json" };

export const { ids, actions } = data;
const layers = (id) => (id <= 38 ? [id, 0] : [0, id]);

export function category(surface) {
  if (!surface) throw new Error("Missing surface template");
  for (const layer of surface.layers) {
    const n = layer.tree.fields.SurfaceCategory;
    if (n != null) return Number(n);
  }
  return 0;
}

// DX11 FC6490 and FC63A0 with one input layer per operand and no lock flags.
export function merge(old, added, categories, recursive = true) {
  const a = layers(old),
    b = layers(added),
    result = [0, 0],
    operations = [];
  for (let layer = 0; layer < 2; layer++) {
    const x = a[layer],
      y = b[layer];
    if (x === y) continue;
    const rule = data.pairs[categories[y]][categories[x]];
    for (const i of [0, 1]) {
      const [source, fixed, action] = rule.slice(i * 3, i * 3 + 3);
      const value = source === 2 ? fixed : (source ? a : b)[i];
      if (!value) continue;
      if (action) operations.push(action);
      const output = action ? data.changes[action][value] : layers(value);
      for (const k of [0, 1]) {
        if (!output[k]) continue;
        result[k] =
          recursive && result[k]
            ? merge(output[k], result[k], categories, false).result[k]
            : output[k];
      }
    }
  }
  if (old === added) return { result: a, operations };
  return { result, operations };
}

export function reactions(id, categories) {
  const current = ids.indexOf(id);
  if (current < 1) return null;
  const incoming = [],
    changes = [],
    contact = [];
  for (let action = 1; action < actions.length; action++) {
    for (let source = 1; source < ids.length; source++) {
      if (source === 25) continue; // Chasm is skipped in CanTransformSurface
      const result = data.changes[action][source].filter(Boolean);
      if (result.includes(source) && result.length === 1) continue;
      const row = { action, source, result };
      if (source === current) changes.push(row);
      if (result.includes(current)) incoming.push(row);
    }
  }
  for (let other = 1; other < ids.length; other++) {
    const forward = merge(current, other, categories);
    const reverse = merge(other, current, categories);
    if (other === current) continue;
    contact.push({ other, forward, reverse });
  }
  return { contact, changes, incoming };
}
