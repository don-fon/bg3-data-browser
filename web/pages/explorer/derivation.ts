import type { Entry } from "./catalog";

// Only explicit outgoing grant edges belong here. Flattened owner paths
// serve search and attribution, never the current entry's child list.
export function directRelations(
  index: Map<string, Entry>,
  row: Entry,
  hidden: boolean,
) {
  const result: Entry[] = [];
  for (const id of new Set(row.g)) {
    const child = index.get(id);
    if (child && child.family !== row.family && (hidden || child.v || child.surfacePath || row.templateGrants.includes(id) && id.startsWith("template:")))
      result.push(child);
  }
  if (result.length < 2) return result;

  // Only reduce shortcuts between visible choices. Keep mutually linked
  // choices together so a cycle cannot remove every way into the group.
  const children = new Set(result);
  const downstream = new Map<Entry, Set<Entry>>();
  for (const start of result) {
    const seen = new Set([start]);
    for (const parent of seen) {
      for (const id of parent.g) {
        const child = index.get(id);
        if (child && children.has(child) && child.family !== parent.family)
          seen.add(child);
      }
    }
    downstream.set(start, seen);
  }
  return result.filter(
    (child) =>
      // A template may apply the same status independently of a thrown spell.
      row.templateGrants.includes(child.id) ||
      // Another path cannot supersede an explicit grant in this definition.
      row.grants?.some(([id]) => id === child.id) ||
      !result.some(
        (other) =>
          downstream.get(other)!.has(child) &&
          !downstream.get(child)!.has(other),
      ),
  );
}

// Includes item skills linked in the description and surface links shown in tabs.
export function pageChildren(index: Map<string, Entry>, row: Entry) {
  const lookup = (ids: string[]) => ids.flatMap(id => index.get(id) ?? []);
  if (row.surface || row.actor || row.summonEquipment) return lookup(row.g);
  const grants = directRelations(index, row, !row.v);
  if (row.users) return grants; // Equipment effects belong to the template pages.
  return [...new Set([
    ...grants,
    ...lookup(row.objectStatuses ?? []),
    ...lookup(row.surfaceRefs?.creates ?? []),
    ...lookup(row.surfaceRefs?.operations?.map(op => op.target) ?? []),
  ])];
}

// A granted action has its own damage preview. Item use, thrown projectiles
// and scripted explosions also point to spells, but execute the item effect.
function separateAction(parent: Entry, child: Entry) {
  if (child.t === "反应") return true;
  if (child.t !== "技能") return false;
  if (parent.actor) return true;
  if (parent.useEffects?.includes(child.id) || parent.throwEffects?.includes(child.id)) return false;
  return parent.grants?.some(([id, , text]) => id === child.id && /\bUnlockSpell\s*\(/.test(text));
}

export function damageDescendants(index: Map<string, Entry>, root: Entry) {
  const owner = root.actor || root.summonEquipment || ["物品", "武器", "防具"].includes(root.t);
  const seen = new Set([root]);
  for (const page of seen) {
    for (const child of pageChildren(index, page)) {
      // Prune this path before visiting the child. Another allowed path can
      // still lead to the same status or passive.
      if (owner && separateAction(page, child)) continue;
      seen.add(child);
    }
  }
  seen.delete(root);
  return seen;
}
