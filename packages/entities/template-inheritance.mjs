import { effectiveTemplates } from "../stats/store.js";
import { inheritedScripts } from "./item-scripts.mjs";

// Lists are properties of GameObjects. Keep repeated children together.
export function withInheritance(root, index, templateNames) {
  const tree =
    index[root.uuid]?.find((t) => t.path === root.path)?.tree ?? root.tree;
  // A parent can still identify a category even if all its fields are shadowed.
  templateNames?.add(tree.fields.Name);
  const seen = new Set([root.uuid]);
  const keys = new Set([
    ...Object.keys(tree.fields),
    "MapKey",
    "Name",
    "ParentTemplateId",
    "TemplateName",
  ]);
  const groups = new Set(tree.children.map((c) => c.name));
  const parents = [];
  let mergeScripts = tree.fields.TemplateName && groups.has("Scripts");
  let id = tree.fields.TemplateName || tree.fields.ParentTemplateId;
  let count = 0;
  let warning = "";
  while (id && id !== "00000000-0000-0000-0000-000000000000") {
    if (seen.has(id)) {
      warning = "父模板循环引用 " + id;
      break;
    }
    seen.add(id);
    const matches = effectiveTemplates(index[id] ?? [], id);
    if (matches.length !== 1) {
      warning = (matches.length ? "父模板来源不唯一 " : "缺少父模板 ") + id;
      break;
    }
    const parent = matches[0];
    templateNames?.add(parent.tree.fields.Name);
    const fields = Object.fromEntries(
      Object.entries(parent.tree.fields).filter(([key]) => !keys.has(key)),
    );
    const children = parent.tree.children.filter((c) => !groups.has(c.name));
    if (mergeScripts) {
      const partial = inheritedScripts(tree, parent.tree);
      if (partial) {
        mergeScripts = false;
        if (partial.children.length) children.push(partial);
      }
    }
    Object.keys(fields).forEach((key) => keys.add(key));
    children.forEach((c) => groups.add(c.name));
    count += Object.keys(fields).length + children.length;
    if (children.length || Object.keys(fields).length)
      parents.push({
        uuid: id,
        path: parent.path,
        name: parent.tree.fields.Name,
        tree: { name: "GameObjects", fields, children },
      });
    id = parent.tree.fields.ParentTemplateId;
  }
  return { ...root, tree, parents, count, warning };
}
