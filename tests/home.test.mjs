import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("offline home opens code lookup and links to the standalone graph in both modes", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(8000);
    const home = new URL("../../index.html", import.meta.url);
    await p.goto(home.href);
    await p.locator(".group-heading").first().waitFor();
    assert.equal(await p.title(), "博德之门 3 · 代码查询");
    assert.equal(await p.locator(".topbar strong").innerText(), await p.title());
    for (const mode of ["honour", "standard"]) {
      const name = mode === "honour" ? "荣誉" : "非荣誉";
      const toggle = p.getByRole("button", { name, exact: true });
      await toggle.click();
      await p.waitForURL(new RegExp("mode=" + mode));
      await p.getByRole("link", { name: "伤害联动图", exact: true }).click();
      await p.waitForURL(new RegExp("bg3-damage-riders.html\\?mode=" + mode));
      await p.locator("html[data-layout-ready=true]").waitFor();
      assert.equal(await p.title(), "博德之门 3 · 伤害联动图");
      assert.equal(await toggle.getAttribute("aria-pressed"), "true");
      await p.locator("#explorer-link").click();
      await p.waitForURL(new RegExp("index.html#mode=" + mode));
      await p.locator(".group-heading").first().waitFor();
      assert.equal(await toggle.getAttribute("aria-pressed"), "true");
    }
    const hash = "#mode=standard&id=SurfaceWaterCloud";
    for (const file of ["index.html", "bg3-explorer.html"]) {
      await p.goto(new URL(file + hash, home).href);
      await p.locator('.hero code:text-is("SurfaceWaterCloud")').waitFor();
    }
  } finally {
    await browser.close();
  }
});
