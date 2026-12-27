import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { surfaceCalls } from "../packages/entities/surface-calls.js";
import { actions } from "../packages/entities/surface-reactions.js";

test("surface operations use the first argument, keeping source offsets", () => {
  const text =
    "GROUND:SurfaceChange(Daylight,100,0,100,15);SurfaceChange(Melt)";
  const calls = surfaceCalls(text);
  assert.deepEqual(
    calls.map((c) => c.id),
    ["SurfaceChange_Daylight", "SurfaceChange_Melt"],
  );
  for (const c of calls)
    assert.equal(text.slice(c.start, c.start + c.value.length), c.value);
});

test("surface operation pages show effective calls, previews and both directions", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(4500);
    for (const mode of ["honour", "standard"]) {
      const open = (id) =>
        p.goto(
          new URL(
            "../../bg3-explorer.html#mode=" + mode + "&id=" + id,
            import.meta.url,
          ).href,
        );
      await open("Target_ShockingGrasp");
      await p
        .locator('.code [title="SurfaceChange_Electrify"]')
        .first()
        .click();
      const panel = p.locator(".reactions");
      await panel.locator('[title="SurfaceWaterElectrified"]').waitFor();
      const expand = p.locator(".sources .source-toggle");
      if ((await expand.getAttribute("aria-expanded")) === "false")
        await expand.click();
      assert.equal(
        await p.locator(".sources .peek").count(),
        mode === "honour" ? 44 : 42,
      );
      await p
        .locator('.sources [aria-label="速览 Target_ShockingGrasp"]')
        .click();
      assert.equal(
        await p.locator(".citation-preview code strong").first().innerText(),
        "Electrify",
      );
      await panel.getByText(/地表相遇/).click();
      assert.equal(await panel.locator(".line").count(), 7);
      await panel.getByText(/受影响地表/).click();
      await panel.locator('[title="SurfaceWater"]').first().click();
      await panel.locator("h3").first().waitFor();
      assert.deepEqual(await panel.locator("h3").allTextContents(), [
        "不区分顺序",
        "区分顺序",
      ]);
      assert.equal(await panel.locator('input[type="checkbox"]').count(), 0);
      assert.equal(
        await panel.locator('.side [title="SurfaceOil"]').count(),
        0,
      );
      assert.match(await panel.innerText(), /未列出的组合保留后铺的地表/);
      assert.deepEqual(
        await panel
          .locator(".equation")
          .evaluateAll((lines) =>
            lines.map((line) =>
              [...line.querySelectorAll("button")].map((x) => x.title),
            ),
          ),
        [
          [
            "SurfaceWater",
            "SurfaceBloodElectrified",
            "SurfaceBloodElectrified",
          ],
          [
            "SurfaceBloodElectrified",
            "SurfaceWater",
            "SurfaceWaterElectrified",
          ],
        ],
      );
      await panel.getByText("转化操作").click();
      assert.equal(
        await panel.locator(".operation[title=Electrify]").innerText(),
        "Electrify",
      );
      await panel.locator(".operation[title=Electrify]").click();
      await panel.locator('[title="SurfaceWaterElectrified"]').waitFor();
      for (const action of actions.slice(1)) {
        await open("SurfaceChange_" + action);
        await p
          .locator(".hero code")
          .filter({ hasText: new RegExp("^" + action + "$") })
          .first()
          .waitFor();
        assert.equal(await p.locator(".hero h1").innerText(), action);
        assert.ok(await panel.locator(".line").count(), action);
      }
    }
  } finally {
    await browser.close();
  }
});
