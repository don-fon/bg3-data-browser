import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import events from "../packages/entities/status-events.json" with { type: "json" };

test("status application handlers retain order, scope and return values", () => {
  assert.equal(events.length, 27);
  for (const e of events) {
    assert.ok(e.code.startsWith("EVENT " + e.event));
    assert.ok(
      e.code.includes(
        "Fetch" +
          e.target +
          "ApplyStatusData(_" +
          e.target +
          ", " +
          e.incoming +
          ")",
      ),
    );
    assert.equal(e.cases.at(-1).expr, "");
  }
  const wet = events.filter(
    (e) => e.target === "Character" && e.incoming === "WET",
  );
  assert.equal(wet.length, 2);
  for (const e of wet) {
    assert.deepEqual(
      e.cases.map((c) => c.tests[0]?.[1]),
      ["BURNING", "CHILLED", "FROZEN", undefined],
    );
    assert.equal(e.cases[1].result, "FROZEN");
    assert.equal(e.cases[1].turns, 1);
    assert.ok(
      e.cases.every(
        (c) => c.remove.includes("GLO_PIXIECURSE") === e.event.endsWith("Dev"),
      ),
    );
    assert.ok(e.cases[1].remove.includes("CHILLED"));
  }
  const chilled = events.find((e) => e.event === "CharacterSetChilled");
  assert.ok(!chilled.cases.some((c) => c.tests.some((t) => t[1] === "WET")));
  assert.equal(
    events.find((e) => e.event === "ItemSetChilled").cases[1].expr,
    "c1|c2",
  );
  assert.equal(events.filter((e) => e.incoming === "DRUNK").length, 2);
});

test("only incoming status handlers appear after Stats code", async (t) => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  t.after(() => browser.close());
  const p = await browser.newPage();
  p.setDefaultTimeout(6000);
  const card = p.locator(".content > .code-card + .status-script");
  for (const mode of ["honour", "standard"]) {
    for (const id of [
      "CHILLED",
      "WET",
      "DRUNK",
      "GNOLL_AURABLOODTHIRST_AURA",
      "DRINK_ALCOHOL",
      "FROZEN",
      "PRONE",
    ]) {
      await p.goto(
        new URL(
          "../../bg3-explorer.html#mode=" + mode + "&id=" + id,
          import.meta.url,
        ).href,
      );
      await p.locator('.hero code:text-is("' + id + '")').waitFor();
      await p
        .locator(".code pre")
        .filter({ hasText: 'new entry "' + id + '"' })
        .first()
        .waitFor();
      const pairs = p.locator(".status-events");
      assert.equal(await pairs.locator("details, pre, .event-row").count(), 0);
      if (id === "CHILLED" || id === "WET") {
        const equations = pairs.locator(".equation:not(.legend)");
        const formula = async (i) =>
          (await equations.nth(i).textContent()).replace(/\s+/g, "");
        assert.equal(await formula(0), "冻僵+濡湿→冰冻1回合");
        assert.equal(await formula(1), "濡湿+冻僵→无直接转化");
        await pairs.getByText("物品", { exact: true }).click();
        assert.ok(
          (await equations.allTextContents()).some(
            (text) => text.replace(/\s+/g, "") === "濡湿+冻僵→冰冻1回合",
          ),
        );
      }
      if (id === "GNOLL_AURABLOODTHIRST_AURA")
        assert.ok(await pairs.locator(".equation:not(.legend)").count());
      const expected = events.filter((e) => e.incoming === id);
      assert.equal(
        await p.locator(".status-script").count(),
        Number(!!expected.length),
        id,
      );
      for (const e of expected) {
        if (expected.length > 1)
          await card.locator('button[title="' + e.event + '"]').click();
        assert.equal(await card.locator("pre").textContent(), e.code);
        assert.equal(await card.locator("header span").textContent(), e.source);
      }
    }
    await p.goto(
      new URL(
        "../../bg3-explorer.html#mode=" + mode + "&id=WET",
        import.meta.url,
      ).href,
    );
    await p.locator('.hero code:text-is("WET")').waitFor();
    await card
      .locator("pre button")
      .filter({ hasText: "CHILLED" })
      .first()
      .click();
    await p.locator('.hero code:text-is("CHILLED")').waitFor();
    assert.equal(
      await card.locator("pre").textContent(),
      events.find((e) => e.event === "CharacterSetChilled").code,
    );
  }
});
