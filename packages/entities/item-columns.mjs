// Group like fields together so HTTP compression can reuse repeated values.
// Only template UUIDs are unique. Group and spawn targets often reuse them.
export function packItems(items) {
  const columns = {};
  const ids = new Map(items.map((x, i) => [x.id, i]));
  const uuids = new Map(items.map((x, i) => [x.uuid, i]));
  for (const x of items) {
    if (x.id !== "template:" + x.uuid) throw Error("Unexpected item id " + x.id);
  }
  for (const key of new Set(items.flatMap(Object.keys))) {
    if (key === "id") continue;
    columns[key] = items.map((x, i) => {
      const value = x[key];
      const ref = key === "group" ? ids.get(value) : key === "spawnUuid" ? uuids.get(value) : undefined;
      if (ref === undefined) return value;
      return ref === i ? -1 : ref;
    });
  }
  return columns;
}

// Decode once per rule set. Already decoded rows can be reused on mode switches.
export function unpackCatalog(data) {
  if (!data.itemColumns) return data;
  const columns = data.itemColumns;
  const rows = columns.uuid.map(uuid => ({ id: "template:" + uuid }));
  for (const [key, values] of Object.entries(columns)) {
    values.forEach((value, i) => {
      if (value == null) return;
      if ((key === "group" || key === "spawnUuid") && typeof value === "number") {
        const target = value === -1 ? i : value;
        value = key === "group" ? rows[target].id : columns.uuid[target];
      }
      rows[i][key] = value;
    });
  }
  data.items = rows;
  delete data.itemColumns;
  return data;
}
