import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("graph entries share the explorer directory, history and breadcrumb cycle handling", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const home = new URL("../dist/index.html", import.meta.url);
    const graph = page.locator('.damage-graph[data-status="ready"]');
    const trail = () => page.locator(".crumb").evaluateAll(els => els.map(el => el.dataset.id));
    for (const mode of ["honour", "standard"]) {
      await page.goto(home.href + "#mode=" + mode + "&id=Projectile_Fireball");
      await page.locator('.hero code:text-is("Projectile_Fireball")').waitFor();
      await page.locator("a[data-damage-link]").first().click();
      const origin = graph.locator(".target-entry").first();
      await origin.waitFor();
      const graphURL = page.url();
      assert.equal(await page.getByRole("searchbox").count(), 1);
      assert.equal(await page.locator("#search-panel,#entry-details").count(), 0);
      const entries = graph.locator("a[data-entry]");
      assert.ok(await entries.count() > 0);
      assert.ok(await entries.evaluateAll(links => links.every(a => {
        const url = new URL(a.href);
        return url.pathname === location.pathname &&
          new URLSearchParams(url.hash.slice(1)).get("id") === a.dataset.entry;
      })));
      await origin.click();
      await page.locator('.hero code:text-is("Projectile_Fireball")').waitFor();
      assert.deepEqual(await trail(), ["Projectile_Fireball", "damage-graph"]);
      await page.locator('.crumb[data-id="damage-graph"]').click();
      await origin.waitFor();
      assert.equal(page.url(), graphURL);
      const other = graph.locator('a[data-key="Agonising_Blast"]').first();
      const id = await other.getAttribute("data-entry");
      await other.press("Enter");
      await page.locator(".hero").waitFor();
      assert.deepEqual(await trail(), ["Projectile_Fireball", "damage-graph", id]);
      await page.goBack();
      await origin.waitFor();
      assert.equal(page.url(), graphURL);
      await page.goForward();
      await page.locator(".hero").waitFor();
      assert.deepEqual(await trail(), ["Projectile_Fireball", "damage-graph", id]);
    }
  } finally {
    await browser.close();
  }
});
