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

// Apply the caller's writeback after FC6490. At 302AD62–302AD81 a
// zero clears only the layer being placed. The opposite layer survives.
export function place(old, added, categories) {
  const pair = merge(old, added, categories);
  const opposite = added <= 38 ? 1 : 0;
  if (!pair.result[opposite]) pair.result[opposite] = layers(old)[opposite];
  return pair;
}

// One common predicate for surface pages and the inverse action index.
export function changed(action, source) {
  if (source === 25) return null; // CanTransformSurface skips Chasm
  const result = data.changes[action][source].filter(Boolean);
  return result.length === 1 && result[0] === source ? null : result;
}

// Index only newly produced layers. Preserving either input is not creation.
export function contactSources(categories) {
  /** @type {{inputs: number[], result: number[], ordered: boolean}[][]} */
  const sources = ids.map(() => []);
  for (let a = 1; a < ids.length; a++) {
    for (let b = a + 1; b < ids.length; b++) {
      const forward = place(a, b, categories).result;
      const reverse = place(b, a, categories).result;
      const ordered = String(forward) !== String(reverse);
      const record = (inputs, output) => {
        const result = output.filter(Boolean);
        for (const id of result) {
          if (!inputs.includes(id))
            sources[id].push({ inputs, result, ordered });
        }
      };
      record([a, b], forward);
      if (ordered) record([b, a], reverse);
    }
  }
  return sources;
}

export function operationRows(action, categories) {
  const changes = [],
    contacts = [];
  for (let source = 1; source < ids.length; source++) {
    const result = changed(action, source);
    if (result)
      changes.push({ inputs: [source], result, order: "", action: 0 });
    for (let next = 1; next < ids.length; next++) {
      const pair = place(source, next, categories);
      // Compare both layers so a secondary cloud or ground result survives.
      const placed = layers(next);
      if (pair.operations.includes(action) && pair.result.some((id, i) => id !== placed[i]))
        contacts.push({
          inputs: [source, next],
          result: pair.result.filter(Boolean),
          order: "",
          action: 0,
        });
    }
  }
  changes.sort((a, b) => Number(!a.result.length) - Number(!b.result.length));
  // DX11 0x2FB1A2B selects the coordinate-only iterator for operations 9–11.
  const spreads = ![9, 10, 11].includes(action);
  return { changes, contacts, spreads };
}

// Compare both orders before grouping. A second output layer is a real
// reaction even when one of the original inputs survives.
export function contactGroups(current, contact) {
  const groups = new Map();
  const add = (kind, other, order = "", result = []) => {
    const key = [kind, order, ...result].join(":");
    if (!groups.has(key)) groups.set(key, { kind, inputs: [], order, result });
    groups.get(key).inputs.push(other);
  };
  for (const { other, forward, reverse } of contact) {
    const a = forward.result.filter(Boolean),
      b = reverse.result.filter(Boolean);
    if (a.length === 1 && b.length === 1) {
      if (a[0] === current && b[0] === current) {
        add("covers", other);
        continue;
      }
      if (a[0] === other && b[0] === other) {
        add("covered", other);
        continue;
      }
      if (a[0] === other && b[0] === current) {
        add("latest", other);
        continue;
      }
    }
    if (String(a) === String(b)) {
      if (a.length === 2 && a.includes(current) && a.includes(other))
        add("both", other);
      else add("reaction", other, "", a);
    } else {
      add("reaction", other, "first", a);
      add("reaction", other, "last", b);
    }
  }
  const order = ["reaction", "covers", "covered", "both", "latest"];
  return [...groups.values()].sort(
    (a, b) => order.indexOf(a.kind) - order.indexOf(b.kind),
  );
}

export function reactions(id, categories) {
  const current = ids.indexOf(id);
  if (current < 1) return null;
  const incoming = [],
    changes = [],
    contact = [];
  for (let action = 1; action < actions.length; action++) {
    for (let source = 1; source < ids.length; source++) {
      const result = changed(action, source);
      if (!result) continue;
      const row = { action, source, result };
      if (source === current) changes.push(row);
      if (result.includes(current)) incoming.push(row);
    }
  }
  for (let other = 1; other < ids.length; other++) {
    const forward = place(current, other, categories);
    const reverse = place(other, current, categories);
    if (other === current) continue;
    contact.push({ other, forward, reverse });
  }
  return { contact, changes, incoming };
}
