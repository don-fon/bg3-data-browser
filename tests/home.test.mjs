import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("offline home opens code lookup and shows the graph inside the reader in both modes", async () => {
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
    await p.locator('.damage-graph[data-status="ready"] #nodes article').first().waitFor();
    assert.equal(await p.locator("#directory").isVisible(), false);
    await p.setViewportSize({width: 1280, height: 800});
    const hash = "#mode=standard&id=SurfaceWaterCloud";
    for (const file of ["index.html", "bg3-explorer.html"]) {
      await p.goto(new URL(file + hash, home).href);
      await p.locator('.hero code:text-is("SurfaceWaterCloud")').waitFor();
    }
  } finally {
    await browser.close();
  }
});
