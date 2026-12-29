import test from "node:test";
import assert from "node:assert/strict";
import { reader } from "./reader-fixture.mjs";
import { getGraph, statusRiders } from "../packages/graph/rules.js";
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
    const counts = { direct: 0, forwarded: 0, hits: 0, automatic: 0, extra: 0 };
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

for (const mode of ["honour", "standard"]) {
  test(mode + " derived damage preserves definitions, conditions and independent hits", async () => {
    const index = await reader.catalog(mode);
    const honour = mode === "honour";
    let pages = 0, groups = 0, jumps = 0;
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
      if (entry.id === "Target_HuntersMark") {
        assert.deepEqual(effects.flatMap(g => g.links.map(l => l.target.source)).sort(),
          ["HuntersMark", "HuntersMark_RangerCompanion", "Throw_Throw"]);
      }
      if (entry.statsId === "MAG_Kuotoa_Lightning_Spear") {
        assert.deepEqual(effects.map(g => g.page.id), ["MAG_CHARGED_LIGHTNING_LIGHTNING_WEAPON", "MAG_LIGHTNING_THROW"]);
        const [direct, thrown] = effects.flatMap(g => g.links);
        assert.equal(direct.destination, "限定伤害加值");
        assert.equal(thrown.destination, "三等伤害段");
        assert.equal(thrown.damage, "1d4 闪电");
        assert.equal(thrown.scope.callers.flat().length, 12);
        assert.match(thrown.raw, /MAG_LIGHTNING_THROW/);
      }
      if (entry.id === "template:596202a9-7d6b-4bcf-8748-dbf6aa55b002") {
        const hits = effects.flatMap(g => g.links);
        assert.deepEqual(hits.map(l => l.damage), ["1d8 钝击", "2d8 钝击"]);
        assert.notEqual(hits[0].condition, hits[1].condition);
        assert.ok(hits.every(l => l.scope.callers.flat().some(c => c.id === "Throw_Throw")));
      }
    }
    console.log(mode, { pages, groups, jumps });
  });
}

for (const mode of ["honour", "standard"]) {
  test(mode + " owners exclude granted actions and reactions but keep item effects", async () => {
    const index = await reader.catalog(mode);
    const effects = async code => {
      const entry = [...index.values()].find(x => x.code === code) ?? index.get(code);
      assert.ok(entry, code);
      return (await reader.derivedDamage(entry, index, mode === "honour")).map(g => g.page.id);
    };
    const sword = await effects("MAG_TheCrimson_Shortsword");
    assert.ok(sword.includes("MAG_NECROTIC_NECROTIC_WEAPON"));
    assert.equal(sword.includes("MAG_TheCrimson_Vicious_Passive"), mode === "standard");
    for (const id of ["Target_OpeningAttack", "Target_PiercingThrust", "GAPING_WOUND", "GAPING_WOUND_DAMAGE"])
      assert.ok(!sword.includes(id), id);
    assert.deepEqual(await effects("Elemental_Earth_ConjureElemental"), []);
    assert.deepEqual(await effects("CONS_Potion_Of_Fire_Breath_DONOTUSE"), []);
    for (const [code, effect] of [
      ["Interrupt_AttackOfOpportunity", "Target_Sentinel_AttackOfOpportunity"],
      ["LOOT_SCROLL_Fireball", "Projectile_Fireball_FromScroll"],
      ["ARR_Arrow_Of_Slaying_Fiend", "Projectile_ArrowOfFiendSlaying"],
      ["GRN_Bomb_A", "Projectile_Grenade_Bomb"],
      ["GRN_FireFlask_A", "BURNING"],
      ["CONT_GEN_Box_Fireworks_B", "Projectile_Fireworks_Box_B"],
    ]) assert.ok((await effects(code)).includes(effect), code);
  });
}
