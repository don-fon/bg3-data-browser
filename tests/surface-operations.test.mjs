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
      const search = p.getByRole("searchbox");
      for (const [id, layer] of [
        ["Electrify", "转化"],
        ["SurfaceWaterCloud", "云雾"],
        ["SurfaceDrowPoison", "地面"],
        ["SurfaceDaggersCloudElectrified", "云雾"],
        ["SurfaceRockSpikes", "地面"],
      ]) {
        await search.fill(id);
        await p.locator('.results [title="' + id + '"]').first().waitFor();
        assert.deepEqual((await p.locator(".group-heading span").allTextContents()).slice(0, 2), ["地表", layer]);
      }
      await search.fill("");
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
        await p.locator(".sources .citation-pair").evaluateAll(pairs =>
          pairs.reduce((n,pair) => n + Number(pair.querySelector("[data-source-count]")?.dataset.sourceCount || 1),0)) ,
        mode === "honour" ? 48 : 46,
      );
      await p
        .locator('.sources [aria-label="速览 Target_ShockingGrasp"]')
        .click();
      assert.equal(
        await p.locator(".citation-preview code strong").first().innerText(),
        "Electrify",
      );
      const evidence = panel.getByRole("button", { name: "判定依据" });
      assert.equal(await evidence.getAttribute("aria-expanded"), "false");
      await evidence.click();
      await panel.locator(".evidence").waitFor();
      await panel.getByText(/地表相遇/).click();
      assert.equal(await evidence.getAttribute("aria-expanded"), "false");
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
      assert.match(await panel.locator(".layer-rules > div").first().innerText(), /后铺的覆盖先铺的/);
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
      assert.match(await panel.innerText(), /可与所有云雾共存/);
      assert.equal(await panel.locator('.grouped [title="SurfaceWaterCloud"]').count(), 0);
      await panel.getByRole("button", { name: "来源", exact: true }).click();
      await panel.locator('.sources [title="DEC_GEN_WaterPump_A"]').waitFor();
      assert.equal(await panel.locator(".equation").count(), 3);
      assert.ok(
        (await panel.locator(".sources .axis").allTextContents()).includes(
          "使用技能",
        ),
      );
      await panel.getByText("转化操作").click();
      assert.equal(
        await panel.locator(".operation[title=Electrify]").innerText(),
        "Electrify",
      );
      await panel.locator(".operation[title=Electrify]").click();
      await panel.locator('[title="SurfaceWaterElectrified"]').waitFor();
      await open("SurfaceWaterCloud");
      await panel.getByText(/可与所有地面共存/).waitFor();
      assert.match(await panel.locator(".layer-rules").innerText(), /未列出的同层云雾/);
      assert.equal(await panel.locator('.grouped [title="SurfaceWater"]').count(), 0);
      await panel.getByRole("button", { name: "来源", exact: true }).click();
      const formula = panel
        .locator(".equation")
        .filter({ has: p.locator('[title="SurfaceFire"]') });
      await formula.waitFor();
      assert.equal(await p.locator(".hero .unusual").count(), 0);
      const reverse = panel.locator(".line").filter({ has: p.locator('[title="Deelectrify"]') });
      await reverse.waitFor();
      assert.doesNotMatch(await reverse.innerText(), /云雾/);
      assert.deepEqual(
        await formula
          .locator("button")
          .evaluateAll((buttons) => buttons.map((x) => x.title)),
        ["SurfaceWater", "SurfaceFire", "SurfaceWaterCloud"],
      );
      await formula.locator('[title="SurfaceWater"]').click();
      await p
        .locator(".hero code")
        .filter({ hasText: /^SurfaceWater$/ })
        .waitFor();
      await open("template:fc9104ab-b61c-4481-8402-cecb13baf30f");
      const derived = (id) => p.locator('.derived [title="'+id+'"]').first();
      await derived("MAG_CHARGED_LIGHTNING_ELECTRIC_SURFACE_BOOTS").waitFor();
      await derived("MAG_CHARGED_LIGHTNING_ELECTRIC_SURFACE_STARTER").click();
      await derived("MAG_CHARGED_LIGHTNING_ELECTRIFY_SURFACE_TECHNICAL").click();
      await p.locator('.code [title="SurfaceChange_Electrify"]').click();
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
