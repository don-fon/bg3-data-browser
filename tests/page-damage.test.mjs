import test from "node:test";
import assert from "node:assert/strict";
import { reader } from "./reader-fixture.mjs";
import { getGraph, statusRiders } from "../src/rules.js";
import { createGraphFocus } from "../packages/damage/graph-focus.js";
import { exampleRows, defaultExampleKeys, withFocusedExample } from "../packages/damage/examples.js";
import { baseChannel, linkable } from "../packages/damage/graph-target.js";

const modes = ["honour", "standard"].map(mode => {
  const graph = getGraph(mode === "honour");
  return { mode, graph, focus: createGraphFocus(graph, statusRiders(mode === "honour")) };
});
const defaults = defaultExampleKeys(...modes.map(m => m.focus.entries));

// Independent reachability check. Expand upstream and downstream separately,
// never propagating through a shared neighbour in the opposite direction.
function checkPaths(graph, targets, active, id) {
  const nodes = new Set(), edges = new Set();
  for (const { node, channel, formula } of targets) {
    nodes.add(node);
    for (const c of channel.split(" ")) {
      for (const reverse of [false, true]) {
        const seen = new Set([node]);
        let size;
        do {
          size = seen.size;
          for (const [a,b] of graph.links) {
            const [start,end] = reverse ? [b,a] : [a,b];
            const edge = a + ":" + b;
            if (!seen.has(start)) continue;
            const scope = !reverse && edge === "attack:attackBonus" ? baseChannel(formula) : c;
            if (!graph.edgeScopes.get(edge).has(scope) || !graph.nodes.get(end).contexts.has(scope)) continue;
            edges.add(edge);
            nodes.add(end);
            seen.add(end);
          }
        } while (size !== seen.size);
      }
    }
  }
  assert.deepEqual(new Set(active.nodes.keys()), nodes, id);
  assert.deepEqual(new Set(active.edges.keys()), edges, id);
}

for (const { mode, focus, graph } of modes) {
  test(mode + " page links resolve exact hits, examples and channel paths", async () => {
    const index = await reader.catalog(mode);
    const other = mode === "honour" ? "standard" : "honour";
    const alternate = await reader.catalog(other);
    const counts = { absent: 0, partial: 0, direct: 0, forwarded: 0, hits: 0, automatic: 0, extra: 0 };
    const missing = [];
    for (const entry of index.values()) {
      const groups = [];
      if (entry.graph.some(link => link[2].some(linkable))) {
        const { blocks } = await reader.definitions(entry, index, mode === "honour");
        const rows = reader.directDamage(entry, blocks);
        for (const [key,,refs] of entry.graph)
          for (const ref of refs.filter(linkable))
            if (!rows.some(r => r.key === key && r.ref === ref)) missing.push([entry.id, key, ref]);
        groups.push(["direct",rows]);
      }
      if (entry.citedBy.length) groups.push(["forwarded", reader.forwardedDamage(entry, index)]);
      for (const [kind, rows] of groups) {
        for (const list of Map.groupBy(rows, r => r.destination).values()) {
          counts[kind]++;
          list.sort((a,b) => a.phase - b.phase);
          const url = reader.graphGroup(mode, entry.id, list);
          const selection = reader.graphSelection(index, mode, new URLSearchParams(url.slice(1)));
          const switched = reader.graphSelection(alternate, other, new URLSearchParams(url.slice(1)));
          if (!switched) counts.absent++;
          else {
            if (switched.missing) counts.partial++;
            for (const hit of switched.hits)
              assert.ok(modes.find(m => m.mode === other).focus.resolve(hit.key, hit.destination, hit.target), url);
          }
          assert.equal(selection?.query, url.slice(1), entry.id);
          const targets = selection.hits.map(({key,destination,target}, i) => {
            counts.hits++;
            assert.equal(target, list[i].target, entry.id);
            const t = focus.resolve(key, destination, target);
            assert.equal(t?.channel, target.channel, key);
            assert.equal(t?.formula, target.formula, key);
            if (!t.item) {
              counts.automatic++;
              assert.ok(key.startsWith("node:"));
              t.item = [key, entry.id, new Set(t.channel.split(" "))];
            } else if (!defaults.has(t.item[0])) counts.extra++;
            return t;
          });
          const active = focus.traceMany(targets);
          checkPaths(graph, targets, active, entry.id);
          for (const t of targets) {
            const {node, formula, item} = t;
            assert.ok(active.groups.get(node)?.get(formula)?.has(item), entry.id);
            const items = focus.entries.get(node).get(formula);
            const shown = exampleRows(node, formula, items.includes(item) ? items : [...items,item], withFocusedExample(defaults, item[0]));
            assert.ok(shown.some(r => r.examples.some(e => e.items.includes(item))), item[0]);
          }
        }
      }
    }
    for (const [id,,ref] of missing) {
      // The Shield Master full/half pair is represented by the full roll.
      assert.match(id, /^Projectile_(?:HailOfThorns(?:_[2-6])?|PLA_HailOfThorns_ZhentCave_Gloves)$/);
      assert.equal(ref, "SpellSuccess#2");
    }
    console.log(mode, counts, "collapsed", missing.length);
  });
}

test("mode changes follow the same named effect and reject unrelated damage at its old offset", async () => {
  const standard = await reader.catalog("standard");
  const honour = await reader.catalog("honour");
  function switchEffect(index, mode, source, key, ref) {
    const params = new URLSearchParams({ source, key, ref });
    return reader.graphSelection(index, mode, params)?.hits;
  }
  const sword = "MAG_TheCrimson_Shortsword";
  const vicious = "Crimson_Mischief_Vicious";
  assert.equal(switchEffect(honour, "honour", sword, vicious, "DefaultBoosts#2")?.[0].key, vicious);
  const passive = "MAG_TheCrimson_Vicious_Passive";
  const migrated = switchEffect(standard, "standard", sword, vicious, "DefaultBoosts#2");
  assert.deepEqual(migrated.map(h => [h.id, h.damage]), [[passive, "7 穿刺"]]);
  assert.equal(switchEffect(honour, "honour", passive, vicious, "StatsFunctors#0")[0].target.source, sword);
  const brawler = switchEffect(honour, "honour", "TavernBrawler", "BrawlerThrow", "StatsFunctors#0");
  assert.equal(brawler?.length, 2);
  for (const hit of brawler) {
    const back = switchEffect(standard, "standard", "TavernBrawler", hit.key, hit.ref);
    assert.equal(back?.[0].key, "BrawlerThrow");
  }
  assert.equal(switchEffect(honour, "honour", sword, vicious, "SpellFail#0"), undefined);
});

for (const mode of ["honour", "standard"]) {
  test(mode + " derived damage preserves definitions, conditions and independent hits", async () => {
    const index = await reader.catalog(mode);
    const honour = mode === "honour";
    const other = honour ? "standard" : "honour";
    const alternate = await reader.catalog(other);
    let pages = 0, groups = 0, jumps = 0, absent = 0, partial = 0;
    for (const entry of index.values()) {
      if (entry.t === "角色" && !entry.actor) continue;
      const effects = await reader.derivedDamage(entry, index, honour);
      if (effects.length) pages++;
      groups += effects.length;
      const ids = new Set([entry.statsId || entry.id]);
      for (const { page, links } of effects) {
        const id = page.statsId || page.id;
        assert.ok(!ids.has(id), entry.id + " -> " + id);
        ids.add(id);
        for (const list of Map.groupBy(links, r => r.destination).values()) {
          const url = reader.graphGroup(mode, entry.id, list);
          const selection = reader.graphSelection(index, mode, new URLSearchParams(url.slice(1)));
          assert.deepEqual(selection?.hits.map(h => h.target), list.map(l => l.target), entry.id);
          jumps++;
          const switched = reader.graphSelection(alternate, other, new URLSearchParams(url.slice(1)));
          if (!switched) absent++;
          else if (switched.missing) partial++;
        }
      }
      if (entry.statsId === "MAG_TheCrimson_Shortsword") {
        const vicious = effects.filter(g => g.page.id === "MAG_TheCrimson_Vicious_Passive");
        assert.equal(vicious.length, honour ? 0 : 1);
        if (!honour) {
          assert.equal(vicious[0].links[0].damage, "7 穿刺");
          assert.match(vicious[0].links[0].raw, /HasAdvantage/);
        }
      }
      if (entry.id === "Target_HuntersMark")
        assert.deepEqual(effects.map(g => g.page.id), ["HuntersMark"]);
    }
    console.log(mode, { pages, groups, jumps, absent, partial });
  });
}
