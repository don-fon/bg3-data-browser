import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { evaluateQuery, parseQuery, parseTree, printTree } from "../packages/entities/query.js";

import { indexCalls } from "../packages/entities/search-index.mjs";

test("functions match a single occurrence, nested arguments, raw fields and incoming references", () => {
  const columns = {
    SpellSuccess: [["ApplyStatus(A, max(2,3), 0);ApplyStatus(B,100,2)", [0]]],
    Level: [["1", [0]], ["2", [1]]]
  };
  const calls = indexCalls(columns);
  const find = text => [...evaluateQuery(parseQuery(text), columns, calls, ["spell","A","B"]).result];
  assert.deepEqual(find("ApplyStatus[1] == A && ApplyStatus[3] == 2"), []);
  assert.deepEqual(find("ApplyStatus[2] == max(2,3) && max[2] == 3"), ["spell"]);
  assert.deepEqual(find("引用方.ApplyStatus[1,3=0].Level == 1"), ["A"]);
  assert.deepEqual(find("Level == 2 || ApplyStatus[1] == A && Level == 2"), ["A"]);
  assert.deepEqual(find("( Level == 2 || Level == 1 ) && ApplyStatus[字段] == SpellSuccess"), ["spell"]);
  for (const bad of ["Level = (", "Level ==", "Level == 1 &&", "( Level == 2"]) assert.throws(() => parseQuery(bad));
});

test("localized predicates keep template labels separate from shared Stats", () => {
  const columns = {
    DisplayName: [["h1;2", [0,1], null, "甲"], ["h2;3", [2], null, "乙"], ["h3;4", [3], null, null]],
    Level: [["1", [0]]],
  };
  const find = text => [...evaluateQuery(parseQuery(text), columns, {}, ["stats","a","b","c"],
    false, [[1,0],[2,0]]).result];
  assert.deepEqual(find("Level == 1 && DisplayName != 甲"), ["b"]);
  assert.deepEqual(find("DisplayName == h2;3 && Level == 1"), ["b"]);
  assert.deepEqual(find("DisplayName = ^h"), []);
  assert.deepEqual(find("DisplayName == h3;4"), ["c"]);
  assert.deepEqual(find("DisplayName == h3"), []);
});

test("editable groups retain precedence, explicit nesting and regex syntax", () => {
  for (const text of [
    "A = a && ( B = b || C = c )", "( A = a && B = b ) || C = c",
    "A = a || B = b && C = c", "A = a && ( B = b && ( C = c || D = d ) )",
    "引用方.ApplyStatus[1,3=0].StatsFunctorContext != ^OnDamaged?$ && Level == 1",
    "SpellSuccess = DealDamage\\((Main|Offhand)Weapon && DealDamage[1,11] != X",
  ]) {
    const tree = parseTree(text);
    assert.deepEqual(parseTree(printTree(tree)), tree);
  }
  assert.equal(parseTree("A = a || B = b && C = c").children[1].logic, "&&");
});

test("all graph ellipses open editable searches in both modes", async t => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  t.after(() => browser.close());
  const url = new URL("../dist/index.html", import.meta.url).href;
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const box = page.getByRole("searchbox");
  const count = page.locator(".filters small");
  const raw = "SpellSuccess = DealDamage\\(.*ImprovisedWeapon";
  for (const mode of ["honour", "standard"]) {
    await page.goto("about:blank");
    await page.goto(url + "#mode=" + mode + "&id=damage-graph");
    const more = page.locator(".example-ellipsis");
    await more.first().waitFor();
    assert.equal(await page.evaluate(() => !!window.bg3Query), false);
    const queries = await more.evaluateAll(items => items.map(e => e.dataset.query));
    assert.ok(queries.some(q => q.includes("ImprovisedWeapon")));
    assert.ok(queries.includes(raw));
    const main = queries.find(q => q.includes("Main(Melee|Ranged)"));
    const mainPattern = String.raw`(?<!GROUND:)DealDamage\([^;]*\bMain(Melee|Ranged)?Weapon\b`;
    for (const field of ["SpellSuccess", "SpellProperties"])
      assert.ok(main?.includes(field + " = " + mainPattern));
    const re = new RegExp(mainPattern);
    assert.equal(re.test("GROUND:DealDamage(MainMeleeWeapon,Bludgeoning)"), false);
    assert.equal(re.test("TARGET:DealDamage(MainRangedWeapon,Piercing)"), true);
    for (const query of queries) {
      const predicates = parseQuery(query).flat();
      const patterns = predicates.filter(p => p.op === "=" && p.value.includes("DealDamage\\("));
      assert.ok(new Set(patterns.map(p => p.value)).size <= 1, query);
    }
    assert.ok(queries.every(q => !/\w+\[(字段|语句|1,11|7|8)\]/.test(q)));
    assert.ok(queries.every(q => !q.includes("引用方.")));
    assert.ok(queries.every(q => !/节点|公式|渠道/.test(q)));
    await box.fill("摔绊");
    t.diagnostic(mode + " " + queries.length);
    for (const [i, query] of queries.entries()) {
      await more.nth(i).click();
      assert.ok(await page.locator(".q-rule").count());
      assert.deepEqual(parseQuery(printTree(parseTree(query))), parseQuery(query));
      await page.getByRole("button", {name:"纯文本", exact:true}).click();
      assert.equal(await box.inputValue(), query);
      await count.waitFor();
      assert.ok(parseInt(await count.innerText()) > 0, query);
      if (query.includes("Main(Melee|Ranged)")) {
        assert.equal(parseInt(await count.innerText()), 320);
        for (const id of ["Target_Smite_Wrathful", "Projectile_HailOfThorns"]) {
          const rows = page.locator('.results button[title^="' + id + '"]');
          assert.equal(await rows.count(), 1);
          assert.equal(await rows.locator(".variant-count").innerText(), "6 变体");
        }
        assert.equal(await page.locator(".results").getByText("关联", {exact:true}).count(), 0);
      }
      if (query === raw) {
        assert.equal(parseInt(await count.innerText()), 9);
        for (const id of ["Target_Topple", "Target_PommelStrike", "Rush_SpringAttack"])
          assert.equal(await page.locator('.results button[title="' + id + '"]').count(), 1);
      }
    }
    const check = async (text, id) => {
      await box.fill(text);
      await count.waitFor();
      if (id) await page.locator('.results button[title="' + id + '"]').waitFor({timeout: 4000});
      else assert.equal(parseInt(await count.innerText()), 0, text);
    };
    await check("DisplayName == 魔法飞弹 && Description = 发射\\[2\\]支", "Projectile_MagicMissile");
    await check("DisplayName == 魔法飞弹 && Description = 发射3支");
    for (const [pattern, matched] of [["[234]", 3], ["4", 1]]) {
      await check("DisplayName == 荆雹术 && SpellSuccess = " + pattern + "d10",
        matched === 1 ? "Projectile_HailOfThorns_4" : "Projectile_HailOfThorns_2");
      assert.equal(parseInt(await count.innerText()), 1);
      assert.equal(await page.locator(".results .variant-count").innerText(), "命中 " + matched + "/6");
    }
    await check("DisplayName == 轰鸣剑 && Description = 移动时受到\\[1\\]", "Target_BoomingBlade_ClassSpell");
    await check("DisplayName == 白薄荷 && Description = 卡林沙漠", "CONS_GEN_Food_PaleMint_A");
    await check("DisplayName == 水", "SurfaceWater");
    await check("DisplayName == 菘蓝树人", "WoodWoad_Dryad_ConjureWoodlandBeings");
    const handle = "hdce0f954gce7dg453cgb13bg84aad910f1ea;2";
    await check("DisplayName == " + handle, "ORI_GALE_AVATAR_CONSUMEITEM");
    await check("DisplayName = " + handle);
    await check("DisplayName == %%% EMPTY && DisplayName == " + handle, "ORI_GALE_AVATAR_CONSUMEITEM");
    await box.fill(raw + " && SpellType == Target");
    await count.waitFor();
    assert.equal(parseInt(await count.innerText()), 8);
    await page.getByRole("button", {name:"条件组", exact:true}).click();
    assert.equal(await page.locator(".q-rule").count(), 2);
    await page.locator(".q-rule .pattern").last().fill("Rush");
    await count.waitFor();
    assert.equal(parseInt(await count.innerText()), 1);
    await page.getByRole("button", {name:"展开编辑"}).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", {name:"＋ 条件组"}).click();
    const nested = dialog.locator(".nested");
    assert.equal(await nested.getByRole("button", {name:"或",exact:true}).getAttribute("aria-pressed"), "true");
    const field = nested.locator("input");
    const suggestions = () => field.evaluate(input => Array.from(input.list.options, o => o.value));
    const frequent = await suggestions();
    assert.deepEqual(frequent.slice(0, 2), ["DisplayName", "Description"]);
    assert.equal(frequent.length, 11);
    assert.ok(frequent.includes("SpellSuccess") && frequent.includes("Boosts"));
    await field.fill("Lev");
    assert.ok((await suggestions()).includes("Level"));
    await field.clear();
    assert.deepEqual(await suggestions(), frequent);
    await field.fill("Level");
    await nested.locator(".pattern").fill("1");
    await nested.getByRole("button", {name:"＋ 条件", exact:true}).click();
    await nested.locator("input").last().fill("Level");
    await nested.locator(".pattern").last().fill("2");
    await dialog.getByRole("button", {name:"纯文本",exact:true}).click();
    assert.match(await box.inputValue(), /SpellType == Rush &&\s+\( Level = 1 \|\|\s+Level = 2 \)/);
    await dialog.getByRole("button", {name:"完成"}).click();
    await box.fill("SpellSuccess = (");
    await page.getByRole("button", {name:"条件组",exact:true}).click();
    assert.equal(await box.inputValue(), "SpellSuccess = (");
    await page.getByRole("alert").waitFor();
    await page.getByRole("button", { name: "关键词", exact: true }).click();
    assert.equal(await box.inputValue(), "摔绊");
    await page.locator('.results button[title="Target_Topple"]').waitFor();
  }
  await page.setViewportSize({width:360,height:740});
  await page.locator("[data-pick=attack]").first().click();
  await page.locator("button[data-query*=ImprovisedWeapon]").click();
  await page.locator(".q-rule").first().waitFor();
  await count.waitFor();
  assert.equal(parseInt(await count.innerText()), 9);

  const editor = page.locator("#expression-editor");
  const toggle = page.getByRole("button", {name:"表达式", exact:true});
  const list = page.locator(".results");
  const height = await list.evaluate(el => el.clientHeight);
  const session = await page.context().newCDPSession(page);
  const swipe = async locator => {
    const { x, y, width, height } = await locator.boundingBox();
    const move = (type, offset) => session.send("Input.dispatchTouchEvent", {
      type, touchPoints: type === "touchEnd" ? [] : [{ x:x + width/2, y:y + height - offset }],
    });
    await move("touchStart", 35);
    await move("touchMove", 75);
    await page.waitForTimeout(120); // End without a fling.
    await move("touchEnd");
  };
  await swipe(editor);
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  assert.equal(await list.evaluate(el => el.scrollTop), 0);
  await swipe(list);
  await editor.waitFor({state:"hidden"});
  assert.equal(await list.evaluate(el => el.scrollTop), 0, "first swipe only folds the editor");
  assert.ok(await list.evaluate(el => el.clientHeight) > height);
  assert.equal(await page.locator(".search-mode small").innerText(), "9 条结果");
  await toggle.click();
  await page.getByRole("button", {name:"纯文本",exact:true}).click();
  assert.equal(await box.inputValue(), raw);
  await list.dispatchEvent("wheel", {deltaY:60});
  await editor.waitFor({state:"hidden"});
  await toggle.click();
  assert.equal(await box.inputValue(), raw);
  await toggle.click();
  await editor.waitFor({state:"hidden"});
  await page.setViewportSize({width:1440,height:900});
  await page.locator(".search-mode button[aria-expanded]").waitFor({state:"detached"});
  await editor.waitFor();
  assert.equal(await toggle.getAttribute("aria-expanded"), null);
});
