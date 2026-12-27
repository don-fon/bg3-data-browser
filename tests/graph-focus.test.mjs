import { test } from "node:test";
import assert from "node:assert/strict";
import { createGraphFocus } from "../packages/damage/graph-focus.js";
import { getGraph, statusRiders } from "../src/rules.js";

for (const honour of [true, false]) {
  test("throw paths survive a reduced display, honour=" + honour, () => {
    const graph = getGraph(honour);
    const focus = createGraphFocus(graph, statusRiders(honour));
    const shoes = "node:restricted:Throw_ImprovisedWeapon";
    function trace(key) {
      const { node, channel } = focus.resolve(key);
      return focus.trace(node, channel);
    }
    const all = trace(shoes);
    assert.deepEqual([...all.edges.keys()], ["restricted:passive", "passive:bonus"]);
    assert.deepEqual([...all.nodes.keys()], ["restricted", "passive", "bonus"]);
    for (const channels of all.edges.values()) assert.deepEqual([...channels], ["throw"]);
    const [, items] = graph.nodes.get("restricted").groups[0];
    assert.ok(items.length > 1);
    items.splice(0, items.length, items.find(([key]) => key === "Dwarven_Thrower"));
    for (const key of Object.keys(graph.channels)) assert.deepEqual(trace(key), all);
    assert.deepEqual(trace("node:restricted:Throw_Throw"), all);
    assert.deepEqual(trace(shoes), all);
    assert.deepEqual(trace("Dwarven_Thrower"), all);
    assert.deepEqual(trace("HuntersMarkThrow"), all);
    assert.ok(focus.trace("bonus", "throw").nodes.has("restricted"));
    assert.equal(focus.trace("bonus", "weaponSpell").nodes.has("restricted"), honour);
    assert.deepEqual([...focus.trace("restricted", "unarmed").edges.keys()],
      ["restricted:passive", "passive:bonus"]);
    assert.deepEqual(new Set(focus.trace("full", "throw").edges.keys()),
      new Set(["full:passive", "full:bonus", "passive:bonus"]));
    assert.equal(focus.resolve("missing"), undefined);
    assert.equal(focus.resolve(statusRiders(honour)[0].key).node, "full");
  });

  test("all placements preserve their own channels, honour=" + honour, () => {
    const graph = getGraph(honour);
    const focus = createGraphFocus(graph);
    for (const [id, node] of graph.nodes) {
      for (const channel of node.contexts) {
        const result = focus.trace(id, channel);
        for (const [formula, items] of node.groups) {
          const eligible = result.groups.get(id).get(formula);
          assert.deepEqual([...(eligible ?? [])], items.filter(item => item[2].has(channel)));
        }
        for (const [edge, channels] of result.edges) {
          assert.ok(graph.edgeScopes.get(edge).has(channel));
          assert.deepEqual([...channels], [channel]);
        }
      }
    }
    const ice = focus.resolve("Ice_Knife");
    const group = focus.trace(ice.node, ice.channel).groups.get(ice.node).get(ice.formula);
    assert.deepEqual([...group].filter(([key]) => key === "Ice_Knife"), [ice.item]);
  });
}

test("paths cannot switch channels or reverse direction at intermediate nodes", () => {
  const nodes = new Map(["a", "b", "c", "d"].map(id =>
    [id, { contexts: new Set(["weapon", "throw"]), groups: [] }]));
  const links = [["a", "b"], ["b", "c"], ["d", "b"]];
  const edgeScopes = new Map(links.map(([a,b]) =>
    [a + ":" + b, new Set([b === "c" ? "throw" : "weapon"])]));
  const { trace } = createGraphFocus({ nodes, links, edgeScopes });
  assert.deepEqual([...trace("a").nodes.keys()], ["a", "b"]);
  assert.deepEqual([...trace("c").nodes.keys()], ["c", "b"]);
  assert.deepEqual([...trace("a", "throw").edges], []);
});
