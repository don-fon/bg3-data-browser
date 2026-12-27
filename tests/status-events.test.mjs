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

test("order-sensitive status conversions link to the exact status and script", async (t) => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  t.after(() => browser.close());
  const p = await browser.newPage();
  p.setDefaultTimeout(10000);
  for (const mode of ["honour", "standard"]) {
    await p.goto(
      new URL(
        "../../bg3-explorer.html#mode=" + mode + "&id=CHILLED",
        import.meta.url,
      ).href,
    );
    await p.locator('.hero code:text-is("CHILLED")').waitFor();
    const card = p.locator(".status-events");
    await card.locator('[title="CharacterSetWet"]').click();
    const branch = card.locator(".event-row").filter({ hasText: "1 回合" });
    assert.match(await branch.innerText(), /冻僵[\s\S]*冰冻/);
    await card.locator("summary").click();
    assert.match(await card.locator("pre").innerText(), /Set\(_Turns,1\)/);
    await card.getByText("物品", { exact: true }).click();
    await card.locator('[title="ItemSetChilled"]').click();
    assert.match(await branch.innerText(), /或[\s\S]*濡湿/);
    await branch.locator('button[title="FROZEN"]').click();
    await p.locator('.hero code:text-is("FROZEN")').waitFor();
  }
});
