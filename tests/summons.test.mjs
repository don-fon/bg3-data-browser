import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("summons resolve to exact templates with navigable skills, sets and equipment", async (t) => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(4000);
  const earth = "template:2ad47124-e41a-460e-b97a-f8e9efd32ed8";
  const cast = "Target_ConjureElemental_Elemental_Earth";
  const attack = "Target_Multiattack_Elemental_Earth";
  const relation = (code) =>
    page.locator('.relations button[title="' + code + '"]');
  for (const mode of ["honour", "standard"]) {
    const open = (id) =>
      page.goto(
        new URL(
          "../../bg3-explorer.html#mode=" + mode + "&id=" + id,
          import.meta.url,
        ).href,
      );
    await open("Target_Goodberry");
    await relation("UNI_CONS_Goodberry").waitFor();
    await page.locator('.derived [aria-label="速览 UNI_CONS_Goodberry"]').click();
    assert.match(await page.locator(".derived .citation-preview").innerText(),/SummonInInventory/);
    await open(cast);
    await page.locator('.code-id[title="' + earth + '"]').waitFor();
    const data = await page.evaluate((mode) => {
      const {
        summons: { pages, calls },
        items,
      } = window.bg3Catalog[mode + "Items"];
      const stats = new Set(window.bg3Catalog[mode].map((r) => r[0]));
      const targets = new Set([
        ...Object.keys(pages),
        ...items.map((i) => i.id),
      ]);
      const all = Object.values(calls).flatMap((c) => c.targets);
      return {
        portraitsMissing: Object.keys(pages).filter(id => !window.bg3Icons[pages[id].icon]),
        count: new Set(all).size,
        missing: all.filter((key) => !targets.has(key)),
        broken: Object.values(pages)
          .flatMap((a) => [a.statsId, ...a.grants])
          .filter((id) => !stats.has(id)),
        duplicate: Object.values(calls).some(
          (c) => new Set(c.targets).size !== c.targets.length,
        ),
      };
    }, mode);
    assert.deepEqual(data, {
      count: mode === "honour" ? 220 : 216,
      portraitsMissing: [],
      missing: [],
      broken: [],
      duplicate: false,
    });
    assert.equal(await relation(attack).count(), 0);
    await relation("Elemental_Earth_ConjureElemental").click();
    await relation(attack).waitFor();
    await relation(cast).waitFor();
    await page.locator(".hero .icon").evaluate(async el => {
      const image = new Image();
      image.src = getComputedStyle(el).backgroundImage.slice(5,-2);
      await image.decode();
    });
    await page
      .locator(".code-card")
      .getByText("Earth_Elemental", { exact: true })
      .first()
      .waitFor();
    await page
      .locator(".script-info summary")
      .filter({ hasText: "CommonBeastActions" })
      .click();
    await page
      .locator(".script-info button")
      .filter({ hasText: "Shout_Dash_NPC" })
      .waitFor();
    await relation(attack).click();
    await relation("Elemental_Earth_ConjureElemental").waitFor();
    assert.equal(await relation(cast).count(), 0);
    await open("template:3fa146c8-7fe0-44fd-9028-0ac2ccac2d44");
    await page
      .locator(".script-info summary")
      .filter({ hasText: "EQP_Azer" })
      .click();
    await page
      .locator(".script-info button")
      .filter({ hasText: "WPN_Warhammer_Azer" })
      .click();
    await relation("Shout_Overheat_Azer").waitFor();
    await relation("Bipedal_Elemental_Azer").waitFor();
    for (const [id, count] of [
      ["AttackOfOpportunity", 70],
      ["DarknessRules", 71],
    ]) {
      await open(id);
      const toggle = page.locator(".sources .source-toggle");
      await toggle.waitFor();
      assert.equal(await toggle.locator("small").innerText(), "等 " + count + " 个");
      if (await toggle.getAttribute("aria-expanded") !== "true") await toggle.click();
      await relation("Elemental_Earth_ConjureElemental").waitFor();
      assert.equal(await relation("Earth_Elemental").count(), 0);
      assert.equal(await relation("ANIM_Test_Sorcerer").count(), 0);
      if (id === "AttackOfOpportunity") assert.equal(await relation("ENABLE_AOO").count(), 0);
    }
    await open("Target_DancingLights");
    await relation("LTS_DancingLights_01").click();
    const toggle = page.locator(".source-toggle").first();
    if ((await toggle.getAttribute("aria-expanded")) !== "true")
      await toggle.click();
    await relation("Target_DancingLights").waitFor();
  }
});
