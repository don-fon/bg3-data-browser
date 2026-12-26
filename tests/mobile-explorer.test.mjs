import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("mobile explorer preserves the directory and supports history", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
    page.setDefaultTimeout(4500);
    await page.goto(new URL("../../bg3-explorer.html", import.meta.url).href);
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
