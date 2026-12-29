import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("offline home opens code lookup and shows the graph inside the reader in both modes", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(8000);
    const home = new URL("../dist/index.html", import.meta.url);
    await p.goto(home.href);
    await p.locator(".group-heading").first().waitFor();
    assert.equal(await p.title(), "博德之门 3 · 数据查询");
    assert.equal(await p.locator(".topbar strong").innerText(), await p.title());
    for (const mode of ["honour", "standard"]) {
      const name = mode === "honour" ? "荣誉" : "非荣誉";
      const toggle = p.getByRole("button", { name, exact: true });
      await toggle.click();
      await p.waitForURL(new RegExp("mode=" + mode));
      await p.getByRole("link", { name: "伤害联动图", exact: true }).click();
      await p.waitForURL(new RegExp("index.html#mode=" + mode + "&id=damage-graph"));
      const graph = p.locator(`.reader .damage-graph[data-status="ready"][data-mode="${mode}"]`);
      await graph.waitFor();
      assert.equal(await graph.locator("#nodes article").count(), mode === "honour" ? 7 : 6);
      assert.ok(await graph.locator("path.edge").count() > 0);
      assert.equal(await graph.locator(".fade,.pinned,.target-entry").count(), 0);
      assert.equal(await p.locator('input[type="search"]').count(), 1);
      await graph.locator(".node-name").first().click();
      assert.equal(await graph.locator(".pinned").count(), 1);
      await p.keyboard.press("Escape");
      assert.equal(await graph.locator(".pinned").count(), 0);
      await p.getByRole("searchbox").fill("Throw_Throw");
      await p.locator('.results button[title="Throw_Throw"]').first().click();
      await p.locator('.hero code:text-is("Throw_Throw")').waitFor();
      await p.goBack();
      await graph.waitFor();
      assert.equal(await p.getByRole("searchbox").inputValue(), "Throw_Throw");
      await p.getByRole("searchbox").fill("");
      assert.equal(await toggle.getAttribute("aria-pressed"), "true");
      await p.reload();
      await graph.waitFor();
      assert.equal(await graph.locator("#nodes article").count(), mode === "honour" ? 7 : 6);
    }
    await p.setViewportSize({width: 390, height: 844});
    await p.locator(".directory-toggle:visible").click();
    await p.locator("#directory .graph-link").click();
    await p.locator('.damage-graph[data-status="ready"] .overview').waitFor();
    assert.equal(await p.locator("#stage").isVisible(), false);
    assert.equal(await p.locator(".overview button").count(), 6);
    assert.equal(await p.locator(".overview .example:visible").count(), 12);
    assert.equal(await p.locator("#directory").isVisible(), false);
    await p.setViewportSize({width: 1280, height: 800});
    const hash = "#mode=standard&id=SurfaceWaterCloud";
    await p.goto(home.href + hash);
    await p.locator('.hero code:text-is("SurfaceWaterCloud")').waitFor();
  } finally {
    await browser.close();
  }
});

test("damage links preserve exact hits, graph focus, and the reading position", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 620 } });
    page.setDefaultTimeout(6000);
    const home = new URL("../dist/index.html", import.meta.url);
    const reader = page.locator(".reader > article");
    const graph = page.locator('.damage-graph[data-status="ready"]');
    const active = graph.locator(".target-category .target-entry");
    const id = "MAG_DWARVEN_THROWER_TECHNICAL";
    for (const mode of ["honour", "standard"]) {
      await page.goto(home.href + "#mode=" + mode + "&id=" + id);
      const links = reader.locator(".forwarded-damage a[data-damage-link]");
      {
        const link = links;
        await link.waitFor();
        assert.equal(await link.innerText(), "三等伤害段");
        assert.equal(await reader.locator("a .damage-value").count(), 0);
        await link.evaluate(el => el.scrollIntoView({ block: "center" }));
        const offset = await reader.evaluate(el => el.scrollTop);
        assert.ok(offset > 0);
        await link.click();
        await active.waitFor();
        assert.equal(await active.innerText(), "矮人投手");
        assert.equal(new URLSearchParams(new URL(page.url()).hash.slice(1)).get("ref"), "SpellSuccess#7");
        assert.match(await graph.locator(".focus-bar").innerText(), /三等伤害段/);
        assert.ok(await graph.locator("path.edge.fade").count());
        await graph.locator('[data-node="attack"] .node-name').click();
        assert.equal(await active.count(), 0);
        await graph.locator(".focus-bar").getByRole("button", { name: "三等伤害段", exact: true }).click();
        await active.waitFor();
        assert.equal(await graph.locator('[data-node="restricted"].pinned').count(), 1);
        await page.reload();
        await active.waitFor();
        await page.locator(`.crumb[data-id="${id}"]`).click();
        await link.waitFor();
        await page.waitForFunction(y => Math.abs(document.querySelector(".reader > article").scrollTop - y) < 1, offset);
      }
      await page.goto(home.href + "#mode=" + mode + "&id=Rage_Rage_Boosts");
      const rageLinks = reader.locator("h3 a[data-damage-link]");
      await rageLinks.filter({ hasText: "限定伤害加值" }).click();
      await active.first().waitFor();
      const channels = () => active.evaluateAll(items =>
        items.filter(el => !el.closest(".fade")).map(el => el.dataset.contexts).sort());
      assert.deepEqual(await channels(), ["unarmed", "weapon"]);
      await graph.locator('[data-node="attack"] .node-name').click();
      assert.equal(await active.count(), 0);
      const mechanism = graph.locator(".focus-bar").getByRole("button", { name: "限定伤害加值", exact: true });
      await mechanism.click();
      assert.deepEqual(await channels(), ["unarmed", "weapon"]);
      await page.keyboard.press("Escape");
      assert.equal(await active.count(), 0);
      await mechanism.press("Enter");
      assert.deepEqual(await channels(), ["unarmed", "weapon"]);
      await page.goto(home.href + "#mode=" + mode + "&id=Rage_Rage_Boosts");
      await rageLinks.filter({ hasText: "泛型伤害加值" }).click();
      await active.first().waitFor();
      assert.deepEqual(await channels(), ["throw"]);
      await page.goto(home.href + "#mode=" + mode + "&id=Projectile_Fireball");
      await reader.locator("a[data-damage-link]").first().click();
      await active.waitFor();
      assert.equal(await active.innerText(), "火球术");
      const url = page.url();
      const other = mode === "honour" ? "standard" : "honour";
      await page.locator(`.modes button[value="${other}"]`).click();
      await page.locator(`.damage-graph[data-mode="${other}"][data-status="ready"]`).waitFor();
      assert.equal(await graph.locator(".target-entry, .pinned, .fade, .focus-bar").count(), 0);
      assert.doesNotMatch(page.url(), /[&](key|ref|source|hit|from)=/);
      await page.goBack();
      await page.locator(`.damage-graph[data-mode="${mode}"][data-status="ready"] .target-entry`).waitFor();
      await page.goBack();
      await reader.locator(".hero code:text-is('Projectile_Fireball')").waitFor();
      const shared = await browser.newPage();
      await shared.goto(url);
      await shared.locator(".target-entry").waitFor({ timeout: 6000 });
      assert.equal(await shared.locator('.crumb[data-id="Projectile_Fireball"]').count(), 1);
      await shared.locator("#directory .graph-link").click();
      await shared.locator('.damage-graph[data-status="ready"]').waitFor();
      assert.equal(await shared.locator(".target-entry, .pinned, .trail").count(), 0);
      await shared.close();
    }
  } finally {
    await browser.close();
  }
});

test("level map tooltips follow each damage expression and its graph link", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const home = new URL("../dist/index.html", import.meta.url);
    const terms = page.locator(".damage-value .growth-term");
    const tip = page.locator(".growth-tip:popover-open");
    for (const mode of ["honour", "standard"]) {
      const url = home.href + "#mode=" + mode + "&id=";
      await page.goto(url + "Target_TollTheDead");
      await terms.first().waitFor();
      assert.equal(await terms.count(), 2);
      assert.equal(await page.locator(".damage-condition").count(), 2);
      for (const [i, die] of [8, 12].entries()) {
        await terms.nth(i).hover();
        assert.equal(await tip.locator("code").innerText(), "LevelMapValue(D" + die + "Cantrip)");
        assert.equal(await tip.locator("tbody tr").first().innerText(), "1\t1d" + die);
        assert.ok((await tip.boundingBox()).width < 400);
      }
      await page.goto(url + "Projectile_FireBolt");
      await page.locator(".hero code:text-is('Projectile_FireBolt')").waitFor();
      await page.locator(".damage-group h3 a").click();
      await page.locator(".damage-graph[data-status=ready] .target-entry").first().waitFor();
      const term = page.locator(".focus-bar .growth-term");
      await term.focus();
      assert.equal(await tip.locator("code").innerText(), "LevelMapValue(D10Cantrip)");
      await page.keyboard.press("Escape");
      assert.equal(await tip.count(), 0);
      assert.equal(await page.locator(".target-entry").count(), 1);
    }
  } finally {
    await browser.close();
  }
});

test("mobile touch navigation restores a focused throw across entries and modes", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const mode of ["honour", "standard"]) {
      const other = mode === "honour" ? "standard" : "honour";
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      page.setDefaultTimeout(6000);
      const home = new URL("../dist/index.html", import.meta.url);
      await page.goto(home.href + "#mode=" + mode + "&id=Throw_Throw");
      const jump = page.locator(".damage-group h3 a").filter({ hasText: "三等伤害段" });
      await jump.tap();
      const graph = page.locator('.damage-graph[data-status="ready"]');
      const dwarf = graph.locator('.target-entry[data-key="Dwarven_Thrower"]').first();
      await dwarf.waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await dwarf.tap();
      await page.locator(".hero h1").filter({ hasText: "矮人投手" }).waitFor();
      await page.locator('.crumb[data-id="damage-graph"]').tap();
      await dwarf.waitFor();
      await graph.locator('[data-pick="attack"]').tap();
      assert.equal(await graph.locator(".target-entry").count(), 0);
      await graph.locator(".focus-bar button").first().tap();
      await dwarf.waitFor();
      await page.locator(`.modes button[value="${other}"]`).tap();
      await page.locator(`.damage-graph[data-mode="${other}"][data-status="ready"]`).waitFor();
      assert.equal(await graph.locator(".target-entry, .pinned, .fade, .focus-bar").count(), 0);
      await page.locator('.crumb[data-id="Throw_Throw"]').tap();
      await jump.waitFor();
      await page.close();
    }
  } finally {
    await browser.close();
  }
});

test("Changing rules recalculates item damage and clears a saved graph breadcrumb", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const home = new URL("../dist/index.html", import.meta.url);
    const sword = "template:5961d027-75fd-4ad7-964c-8b786b5839fb";
    await page.goto(home.href + "#mode=standard&id=" + sword);
    const passive = page.locator('.derived-damage button[title="MAG_TheCrimson_Vicious_Passive"]');
    const summary = page.locator(".damage-summary");
    await passive.waitFor();
    assert.deepEqual(await summary.locator(".damage-value").allTextContents(), ["1d4 穿刺", "7 穿刺", "1d4 黯蚀"]);
    assert.equal(await summary.locator(".origin").count(), 2);
    const offsets = await summary.locator(".damage-value").evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().left));
    assert.equal(new Set(offsets).size, 1);
    await passive.click();
    await page.locator('.hero code:text-is("MAG_TheCrimson_Vicious_Passive")').waitFor();
    const back = page.locator(`.crumb[data-id="${sword}"]`);
    await back.click();
    const effect = page.locator(".derived-damage .effect").filter({ hasText: "猩红残暴" });
    await effect.locator("h3 a").click();
    const graph = page.locator('.damage-graph[data-status="ready"]');
    await graph.locator('.target-entry[data-key="Crimson_Mischief_Vicious"]').first().waitFor();
    await back.click();
    await page.locator('.modes button[value="honour"]').click();
    await page.locator('.damage-summary > .effect .damage-value:text-is("7 穿刺")').waitFor();
    await page.locator(".derived-damage").waitFor();
    assert.equal(await passive.count(), 0);
    await page.locator('.crumb[data-id="damage-graph"]').click();
    await page.locator('.damage-graph[data-mode="honour"][data-status="ready"]').waitFor();
    assert.equal(await graph.locator(".target-entry, .focus-bar").count(), 0);
  } finally {
    await browser.close();
  }
});

test("description placeholders follow their own text after variant summaries and preserve growth tables", async t => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  const home = new URL("../dist/index.html", import.meta.url).href;
  for (const mode of ["honour", "standard"]) {
    await page.goto(home + "#mode=" + mode + "&id=Projectile_MagicMissile");
    const param = page.locator('.description-param[data-placeholder="[1]"]').first();
    await param.waitFor();
    const raw = page.locator("td .annotated-value > .value-annotation.field-translation");
    await raw.filter({ hasText: "魔法飞弹" }).first().waitFor();
    const cell = raw.filter({ hasText: "发射[2]支" }).first().locator("..");
    assert.match(await cell.innerText(), /h2c2809afg17f9g4dc1g9424g75bc6cf60c69[\s\S]*每一支造成\[1\]/);
    assert.equal(await page.locator('.description-param[data-placeholder="[2]"]').first().innerText(), "3");
    assert.match(await param.innerText(), /1d4/);
    assert.ok(await cell.evaluate(row => {
      const [value, note] = Array.from(row.children, el => el.getBoundingClientRect());
      return note.top >= value.bottom && Math.abs(note.left - value.left) < 1;
    }));
    await param.tap();
    assert.match(await page.getByRole("tooltip").first().innerText(), /动态参数 .*DealDamage/);
    await page.goto(home + "#mode=" + mode + "&id=Target_BoomingBlade_ClassSpell");
    const growth = page.locator(".description-param.growth-term").first();
    await growth.tap();
    assert.match(await growth.locator("table").innerText(), /1d8/);
    await page.goto(home + "#mode=" + mode + "&id=ORI_GALE_AVATAR_CONSUMEITEM");
    const empty = raw.filter({ hasText: "%%% EMPTY" }).first();
    await empty.waitFor();
    assert.equal(await empty.textContent(), "%%% EMPTY");
    assert.match(await empty.locator("..").innerText(), /hdce0f954gce7dg453cgb13bg84aad910f1ea;2/);
    assert.doesNotMatch(await page.locator(".hero").first().innerText(), /%%% EMPTY/);
  }
});
