import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("mobile explorer preserves the directory and supports history", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
    page.setDefaultTimeout(4500);
    await page.goto(new URL("../dist/index.html", import.meta.url).href);
    const search = page.getByRole("searchbox");
    const list = page.locator(".results");
    const directory = page.getByRole("button", { name: "目录", exact: true });
    const back = page.getByRole("button", { name: "返回", exact: true });
    const article = page.locator("article");
    await search.waitFor();
    await page.locator(".group-heading").first().waitFor();
    assert.equal(await article.isVisible(), false);
    assert.equal(await page.locator("aside").evaluate(el => el.getBoundingClientRect().bottom),740);
    await page.getByRole("button", { name: "非荣誉", exact: true }).tap();
    await page.waitForURL(/mode=standard/);
    await search.fill("剑");
    const row = list.locator("button[title]").nth(15);
    await row.scrollIntoViewIfNeeded();
    const top = await list.evaluate(el => el.scrollTop);
    assert.ok(top > 0);
    await row.tap();
    await directory.waitFor();
    await page.locator(".hero").waitFor();
    assert.equal(await search.isVisible(),false);
    await page.goBack();
    await search.waitFor();
    assert.equal(await search.inputValue(),"剑");
    assert.equal(await list.evaluate(el => el.scrollTop),top);
    await page.goForward();
    await directory.tap();
    await back.waitFor();
    assert.equal(await list.evaluate(el => el.scrollTop),top);
    await back.tap();
    await directory.waitFor();
    await directory.tap();
    await row.tap();
    await directory.waitFor();
    await page.setViewportSize({width:320,height:640});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),320);
    await page.setViewportSize({width:1200,height:800});
    await search.waitFor();
    assert.equal(await article.isVisible(),true);
    assert.equal(await directory.isVisible(),false);
  } finally {
    await browser.close();
  }
});

test("mobile search, graph navigation and detail scroll restoration", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });
    page.setDefaultTimeout(10000);
    const url = new URL("../dist/index.html", import.meta.url).href;
    await page.goto(url);
    const search = page.getByRole("searchbox");
    await search.fill("投掷");
    await search.press("Enter");
    await page.locator(".row-id").filter({ hasText: "Throw_CRE_BreweryKobolds" }).first().waitFor();
    assert.ok(await page.locator(".row-id").evaluateAll(rows => rows.every(el => el.scrollWidth <= el.clientWidth + 1)));
    await page.locator('button[title="Throw_Throw"]').first().tap();
    await page.locator("a[data-damage-link]").last().tap();
    await page.locator('.damage-graph[data-status="ready"]').waitFor();
    const target = page.locator(".target-entry").first();
    await target.waitFor();
    const visible = el => {
      const frame = el.closest("#stage").getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      return rect.left >= frame.left && rect.right <= frame.right && rect.top >= frame.top && rect.bottom <= frame.bottom;
    };
    assert.ok(await target.evaluate(visible));
    const controls = page.locator(".overview button");
    const fits = () => controls.evaluateAll(buttons => buttons.length === 7 && buttons.every(el => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth &&
        rect.top >= 0 && rect.bottom <= innerHeight && el.scrollWidth <= el.clientWidth + 1;
    }));
    await page.locator("#nodes .detail .node-name").tap();
    assert.equal(await page.locator("#stage").isVisible(), false);
    assert.ok(await fits());
    assert.equal(await page.locator(".overview svg g").count(), 7);
    assert.equal(await page.locator(".overview .example:visible").count(), 14);
    // The entry breadcrumb and focus bar leave less room than a direct visit.
    const map = page.locator(".overview");
    for (const close of [
      () => page.locator('[data-pick="bonus"]').tap(),
      () => map.tap({ position: { x: 4, y: 4 } }),
      async () => {
        const point = await map.locator("svg path").first().evaluate(el => {
          const { x, y } = el.getPointAtLength(el.getTotalLength() / 2);
          return { x, y };
        });
        await map.tap({ position: point });
      },
    ]) {
      await page.locator('[data-pick="attack"]').tap();
      await close();
      assert.equal(await page.locator("#stage").isVisible(), false);
      assert.equal(await map.locator(".dim, [aria-expanded=true]").count(), 0);
    }
    for (const [width, height, examples] of [[844, 390, 0], [844, 480, 7], [320, 640, 14]]) {
      await page.setViewportSize({ width, height });
      assert.equal(await page.locator(".overview .example:visible").count(), examples);
      if (width === 320) {
        assert.ok(await page.locator("[data-pick=restricted] .example").evaluateAll(rows =>
          rows.length === 2 && rows.every(row => row.clientHeight <= 20)));
      }
      assert.ok(await fits());
      for (const control of await controls.all()) {
        await control.tap();
        assert.ok(await fits());
        const id = await control.getAttribute("data-pick");
        assert.ok(await page.locator('[data-node="' + id + '"]').isVisible());
        if (id === "attack") {
          const detail = page.locator("#nodes .detail");
          const activePaths = () => map.locator("g").evaluateAll(nodes => nodes.map(node => node.classList.contains("dim")));
          const before = await activePaths();
          for (const filter of [detail.locator(".toggle").first(), detail.locator(".markers button").first()]) {
            assert.ok(await filter.isDisabled());
            const rect = await filter.boundingBox();
            await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
          }
          assert.deepEqual(await activePaths(), before);
          assert.equal(await detail.locator(".fade").count(), 0);
        }
        assert.ok(await page.locator("#stage").evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        await control.tap();
        assert.equal(await page.locator("#stage").isVisible(), false);
      }
    }
    await page.locator(".focus-bar button").tap();
    assert.ok(await target.evaluate(visible));
    await page.goBack();
    await page.waitForFunction(() => document.querySelector(".reader > article")?.scrollTop > 0);
    await page.goto(url + "#mode=standard&id=Shout_Rage_Giant");
    await page.locator('.hero .copy-id[title="Shout_Rage_Giant"]').waitFor();
    const related = page.locator(".derived-damage .definition").last();
    await related.scrollIntoViewIfNeeded();
    const top = await page.locator(".reader > article").evaluate(el => el.scrollTop);
    assert.ok(top > 0);
    await related.tap();
    await page.waitForURL(/id=Rage_Rage_Boosts/);
    await page.goBack();
    await page.waitForFunction(y => document.querySelector(".reader > article")?.scrollTop === y, top);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  } finally {
    await browser.close();
  }
});

test("graph folds the directory before hiding details, without horizontal scrolling", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(7000);
    for (const mode of ["honour", "standard"]) {
      await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=damage-graph", import.meta.url).href);
      await page.locator('.damage-graph[data-status="ready"][data-mode="' + mode + '"]').waitFor();
      for (const width of [1152, 1151, 816, 815, 768, 1024]) {
        await page.setViewportSize({ width, height: 1200 });
        const folded = width < 1152;
        await page.locator(".directory-toggle").waitFor({ state: folded ? "visible" : "hidden" });
        assert.equal(await page.locator("#directory").isVisible(), !folded);
        assert.equal(await page.locator(".overview").isVisible(), width < 816);
        if (width === 815) {
          const examples = id => page.locator(".overview [data-pick=" + id + "] .example");
          const honour = mode === "honour";
          assert.deepEqual(await examples("full").allTextContents(), ["魔能爆·每段", "元素箭·爆炸段"]);
          assert.deepEqual(await examples("restricted").allTextContents(), honour
            ? ["至圣斩·反应", "闪电混语·投掷"] : ["闪电混语·投掷", "元素战刃·投掷"]);
          assert.deepEqual(await examples("terminal").allTextContents(), honour ? ["偷袭·反应", "轰鸣剑·命中"] : []);
          assert.deepEqual(await examples("bonus").allTextContents(), ["泰坦弦弓", "无情光芒之戒"]);
          assert.deepEqual(await examples("passive").allTextContents(), ["剜肉手套", honour ? "闪电护符" : "生离死别"]);
        }
        if (width >= 816) {
          await page.waitForFunction(() => {
            const root = document.querySelector(".canvas").shadowRoot;
            const stage = root.querySelector("#stage");
            return stage.clientWidth > 0 && stage.scrollWidth <= stage.clientWidth + 1 &&
              root.querySelector("path.edge") && root.querySelector('[data-node="bonus"]').getBoundingClientRect().right <= innerWidth;
          });
        }
      }
      await page.locator(".directory-toggle").click();
      await page.getByRole("searchbox").waitFor();
      await page.getByRole("button", { name: "返回", exact: true }).click();
      await page.locator('#nodes [data-node="bonus"]').waitFor();
    }
  } finally {
    await browser.close();
  }
});

test("directory pins the current path and keeps headings reachable when collapsing", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const [width, height, mode] of [[360, 740, "honour"], [1280, 800, "standard"], [844, 390, "standard"]]) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 1000 });
      page.setDefaultTimeout(7000);
      await page.goto(new URL("../dist/index.html#mode=" + mode, import.meta.url).href);
      const list = page.locator(".results");
      const heading = name => list.locator(".group-heading").filter({
        has: page.locator("span", { hasText: new RegExp("^" + name + "$") }),
      }).first();
      const click = el => width < 1000 ? el.tap() : el.click();
      async function check(names) {
        let top = (await list.boundingBox()).y;
        for (const name of names) {
          const el = heading(name);
          const box = await el.boundingBox();
          assert.ok(Math.abs(box.y - top) <= 5, name + " " + box.y + " " + top);
          assert.ok(await el.evaluate(button => {
            const r = button.getBoundingClientRect();
            return button.contains(document.elementFromPoint(r.x + 15, r.y + r.height / 2));
          }));
          top = box.y + box.height;
        }
      }
      for (const name of ["动作", "法术", "1环"]) await click(heading(name));
      await list.evaluate(el => el.scrollTop = 1150);
      await check(["动作", "法术", "1环"]);
      await click(heading("1环"));
      await check(["动作", "法术", "1环"]);
      assert.equal(await heading("1环").getAttribute("aria-expanded"), "false");
      await click(heading("2环"));
      await list.evaluate(el => el.scrollTop += 600);
      await check(["动作", "法术", "2环"]);
      await click(heading("法术"));
      assert.equal(await heading("2环").count(), 0);
      await page.getByRole("searchbox").fill("投掷");
      await list.locator('[title="Throw_Throw"]').first().waitFor();
      await list.evaluate(el => el.scrollTop = 300);
      await check(["动作", "非法术", "投掷 Throw"]);
      await click(heading("动作"));
      assert.equal(await heading("动作").getAttribute("aria-expanded"), "false");
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
