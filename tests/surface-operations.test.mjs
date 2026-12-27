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
      async function checkTabAlignment() {
        const gaps = await panel.locator('header').evaluate(header => {
          const box = header.getBoundingClientRect();
          return [header.querySelector('button[aria-pressed]').getBoundingClientRect().left - box.left,
            box.right - header.querySelector('.evidence-toggle').getBoundingClientRect().right];
        });
        assert.ok(gaps.every(gap => gap <= 16));
      }
      await checkTabAlignment();
      const bug = p.locator('[data-bug="BG3-008"]');
      assert.equal(await bug.count(), 0);
      const hint = panel.locator(".operation-hint");
      assert.equal(await hint.innerText(), "沿相连地表扩散（含斜角）");
      assert.doesNotMatch(await panel.textContent(), /空层/);
      assert.equal(await panel.getByText("清除地表", { exact: true }).count(), 3);
      const expand = panel.locator(".sources .source-toggle");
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
      await panel.getByRole('button', { name: '地表重叠', exact: true }).click();
      assert.equal(await evidence.getAttribute("aria-expanded"), "false");
      assert.equal(await p.locator(".sources:visible").count(), 0);
      assert.equal(await hint.innerText(), "两种地表铺在同一格时发生的交互。");
      assert.deepEqual(await panel.locator(".line").evaluateAll(lines =>
        lines.map(line => [...line.querySelectorAll("button")].map(button => button.title))), [
        ["SurfaceWaterElectrified", "SurfaceWater", "SurfaceWaterElectrified"],
        ["SurfaceBloodElectrified", "SurfaceWater", "SurfaceWaterElectrified"],
        ["SurfaceWaterCloudElectrified", "SurfaceWaterCloud", "SurfaceWaterCloudElectrified"],
      ]);
      await panel.getByText("地表邻接").click();
      assert.equal(await p.locator(".sources:visible").count(), 0);
      await panel.getByRole("button", { name: "直接转化" }).click();
      await panel.locator(".sources .citation-preview").waitFor();
      await panel.getByText("地表邻接").click();
      assert.match(await hint.innerText(), /铺设新地表时.*周围八格.*同层.*未合并，就会触发扩散转化：\s*以相邻的已有格为起点.*周围八格.*沿可转化的同层地表继续扩散。$/);
      const term = hint.getByRole("button", { name: "合并" });
      const help = hint.locator(".merge-help");
      await term.click();
      const conditions = await help.locator("li").allTextContents();
      assert.equal(conditions.length, 3);
      assert.match(conditions[0], /类型相同/);
      assert.match(conditions[1], /永久.*限时/);
      assert.match(conditions[2], /都未绑定专注.*同一条专注记录/);
      assert.match(await help.innerText(), /原交界处不会触发邻接转化.*6 秒和 12 秒.*还剩 12 秒/);
      await p.keyboard.press("Escape");
      assert.equal(await help.isVisible(), false);
      await term.click();
      await panel.locator(".legend").click();
      assert.equal(await help.isVisible(), false);
      assert.doesNotMatch(await panel.innerText(), /未实测|待验证|模拟|· 实测/);
      const desktop = p.viewportSize();
      for (const width of [desktop.width, 390]) {
        await p.setViewportSize({ ...desktop, width });
        const gaps = await panel.locator(".equation button:has(.icon)").evaluateAll(buttons =>
          [...new Set(buttons.map(button => {
            const icon = button.querySelector(".icon");
            return Math.round(icon.nextElementSibling.getBoundingClientRect().left - icon.getBoundingClientRect().right);
          }))]);
        assert.deepEqual(gaps, [width <= 600 ? 4 : 7]);
      }
      await p.setViewportSize(desktop);
      const steam = "SurfaceWaterCloud", electric = steam + "Electrified";
      assert.deepEqual(await panel.locator(".legend span:not(:empty)").allTextContents(), ["已有地表", "新铺地表", "结果"]);
      const pair = (old, placed) => panel.locator(".equation")
        .filter({ has: p.locator('.side [data-order="0"][title="' + old + '"]') })
        .filter({ has: p.locator('.side [data-order="1"][title="' + placed + '"]') });
      assert.match(await pair(steam, steam).innerText(), /\+[\s\S]*→[\s\S]*电蒸汽[\s\S]*扩散[\s\S]*电蒸汽\s*无法合并时$/);
      const unchanged = panel.getByText("不变", { exact: true });
      assert.equal(await unchanged.count(), 8);
      const checkPairOrder = async () => {
        const rows = await panel.locator(".equation").evaluateAll(nodes => nodes.map(node => ({
          inputs: [...node.querySelectorAll("[data-order]")].map(b => b.title),
          unchanged: node.querySelector(".result-note")?.textContent === "不变",
        })));
        const firstUnchanged = rows.findIndex(row => row.unchanged);
        assert.ok(firstUnchanged > 0 && rows.slice(firstUnchanged).every(row => row.unchanged));
        for (const [i, { inputs: [a, b] }] of rows.entries()) {
          if (a === b) continue;
          const reverse = rows.findIndex(r => r.inputs[0] === b && r.inputs[1] === a);
          assert.ok(reverse >= 0 && Math.abs(reverse - i) === 1, a + " + " + b);
        }
      };
      await checkPairOrder();
      const outputs = row => row.locator(".term:last-child button, .term:last-child .spread")
        .evaluateAll(nodes => nodes.map(x => x.tagName === "BUTTON" ? x.title : "扩散"));
      assert.deepEqual(await outputs(pair("SurfaceBloodElectrified", "SurfaceWater")),
        ["SurfaceBloodElectrified", "扩散", "SurfaceWaterElectrified"]);
      assert.deepEqual(await outputs(pair("SurfaceWater", "SurfaceWaterElectrified")),
        ["SurfaceWaterElectrified", "扩散", "SurfaceWaterElectrified"]);
      assert.deepEqual(await outputs(pair(steam, steam)), [electric, "扩散", electric]);
      assert.equal(await panel.locator(".spread").count(), 14);
      assert.equal(await pair(steam, electric).locator('.term:last-child [title="SurfaceWaterCloudElectrified"]').count(), 2);
      const blood = pair("SurfaceBlood", "SurfaceWaterElectrified");
      assert.deepEqual(await outputs(blood), ["SurfaceBlood", "扩散", "SurfaceWaterElectrified"]);
      const checkSpreadHints = async () => {
        const titles = await panel.locator(".spread").evaluateAll(nodes => [...new Set(nodes.map(node => node.title))]);
        assert.deepEqual(titles, [await hint.innerText()]);
      };
      await checkSpreadHints();
      assert.equal(await pair(electric, steam).locator(".spread").count(), 0);
      assert.match(await pair(electric, steam).innerText(), /不触发/);
      assert.equal(await bug.count(), 1);
      assert.ok(await bug.evaluate(el => el.parentElement.previousElementSibling.matches(".reactions")));
      const explanation = await bug.locator(".entry-note-body > span").innerText();
      assert.match(explanation, /不触发邻接带电.*重叠格/);
      assert.doesNotMatch(explanation, /未实测|待验证|模拟/);
      await bug.locator("summary").click();
      assert.ok(await bug.locator("pre").first().isVisible());
      await panel.getByText("地表重叠").click();
      assert.equal(await bug.count(), 0);
      await panel.getByText("地表邻接").click();
      await pair(electric, steam).locator('[title="' + electric + '"]').click();
      await panel.getByText("转化操作", { exact: true }).waitFor();
      assert.equal(await bug.count(), 0);
      await open("SurfaceChange_Ignite");
      await panel.getByText("地表邻接").click();
      await panel.locator(".equation").first().waitFor();
      await checkSpreadHints();
      assert.equal(await bug.count(), 0);
      assert.equal(await unchanged.count(), 10);
      await checkPairOrder();
      assert.equal(await panel.locator(".spread").count(), 100);
      assert.deepEqual(await outputs(pair("SurfaceFire", "SurfaceOil")),
        ["SurfaceFire", "扩散", "SurfaceFire", "SurfaceExplosionCloud"]);
      assert.deepEqual(await outputs(pair("SurfaceOil", "SurfaceFire")),
        ["SurfaceFire", "SurfaceExplosionCloud", "扩散", "SurfaceFire"]);
      assert.equal(await panel.locator(".equation [title=SurfaceWaterCloud]").count(), 0);
      await open("SurfaceChange_Electrify");
      await panel.locator('[title="SurfaceWaterElectrified"]').waitFor();
      await panel.getByRole('button', { name: '直接转化', exact: true }).click();
      await panel.locator('[title="SurfaceWater"]').first().click();
      await panel.locator("h3").first().waitFor();
      await checkTabAlignment();
      assert.deepEqual(await panel.locator("header button[aria-pressed]").allInnerTexts(),
        ["地表重叠", "转化操作", "来源"]);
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
          .locator(".equation:has([data-order])")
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
      const equations = panel.locator(".equation");
      assert.equal(await equations.count(), 15);
      for (const line of await equations.allInnerTexts()) assert.match(line, /\+[\s\S]*→/);
      assert.deepEqual(await equations.filter({ has: p.locator('[title="SurfaceFire"]') })
        .locator("button").evaluateAll(nodes => nodes.map(x => x.title)),
        ["SurfaceWater", "SurfaceFire", "SurfaceWaterCloud"]);
      assert.match(await panel.innerText(), /可与所有云雾共存/);
      assert.equal(await panel.locator('.equation .side:first-child [title="SurfaceWaterCloud"]').count(), 0);
      await panel.getByRole("button", { name: "来源", exact: true }).click();
      await panel.locator('.sources [title="DEC_GEN_WaterPump_A"]').waitFor();
      assert.equal(await panel.locator(".equation:not(:has(.operation))").count(), 3);
      assert.ok(
        (await panel.locator(".sources .axis").allTextContents()).includes(
          "使用技能",
        ),
      );
      await panel.getByRole("button", { name: "转化操作", exact: true }).click();
      assert.equal(
        await panel.locator(".operation[title=Electrify]").innerText(),
        "Electrify",
      );
      await panel.locator(".operation[title=Electrify]").click();
      await panel.locator('[title="SurfaceWaterElectrified"]').waitFor();
      await open("SurfaceWaterCloud");
      await panel.getByText(/可与所有地面共存/).waitFor();
      assert.equal(await bug.count(), 0);
      assert.match(await panel.locator(".layer-rules").innerText(), /未列出的同层云雾/);
      assert.equal(await panel.locator('.equation .side:first-child [title="SurfaceWater"]').count(), 0);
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
        assert.equal(await hint.innerText(), ["DestroyWater", "Clear", "Daylight"].includes(action)
          ? "仅作用于指定范围" : "沿相连地表扩散（含斜角）", action);
        assert.ok(await panel.locator(".line").count(), action);
      }
    }
  } finally {
    await browser.close();
  }
});
