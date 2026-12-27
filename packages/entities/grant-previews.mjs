// Keep acquisition evidence independent of condition references and damage links.
// Each tuple contains the direct target, field and the clause that grants it.
export function grantPreviews(idx, rows, items, summons, terrain) {
  const previews = Object.create(null);
  function add(id, to, field, code) {
    const list = (previews[id] ??= []);
    if (!list.some(([t, f, c]) => t === to && f === field && c === code))
      list.push([to, field, code]);
  }
  for (const id of Object.keys(rows)) {
    const entry = idx.get(id);
    for (const [to, field, code] of idx.grantClauses.get(id) ?? [])
      add(id, to, field, code.trim());
    for (const edge of idx.outgoing.get(id) ?? []) {
      if (edge.kind !== "grant" || !edge.template) continue;
      if (edge.field === "TemplateID")
        add(
          id,
          edge.to,
          "TemplateID",
          entry.TemplateID + " → SkillList → " + edge.to,
        );
    }
    for (const [target, field, code] of summons.calls[id]?.clauses ?? [])
      add(id, target, field, code.trim());
    for (const [target, field, code] of terrain.refs[id]?.generated ?? [])
      add(id, target, field, code.trim());
  }
  for (const item of items) {
    for (const [target, field, code] of item.proofs)
      add(item.id, target, field, code);
    delete item.proofs;
  }
  for (const [id, actor] of Object.entries(summons.pages)) {
    const list = actor.layers
      .flatMap((l) => l.tree.children)
      .find((g) => g.name === "SkillList");
    for (const {
      fields: { Skill },
    } of list?.children ?? [])
      add(id, Skill, "SkillList", "Skill = " + Skill);
    for (const group of actor.groups)
      for (const [code, to] of group.code.matchAll(
        /^add (?:spell|equipment entry) "([^"]+)"/gm,
      ))
        add(id, to, group.name, code);
  }
  for (const [id, surface] of Object.entries(terrain.surfaces)) {
    const groups =
      surface.layers.find((l) => l.tree.children.length)?.tree.children ?? [];
    for (const group of groups)
      for (const { fields } of group.children)
        if (fields.Remove !== "true" && fields.StatusId)
          add(
            id,
            fields.StatusId,
            "StatusData",
            Object.entries(fields)
              .map(([k, v]) => k + " = " + v)
              .join("\n"),
          );
  }
  return previews;
}
