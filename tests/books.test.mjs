import { unpackCatalog } from "../packages/entities/item-columns.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const books = JSON.parse(read("../data/books.json"));
const asset = name => {
  const file = read("../dist/bg3-assets/" + name + ".js");
  return JSON.parse(file.slice(file.indexOf("=") + 1, file.lastIndexOf(";")));
};

test("all reading actions resolve in effective item templates in both modes", () => {
  const chunks = new Map();
  for (const mode of ["honour", "standard"]) {
    const ids = new Set();
    for (const item of unpackCatalog(asset(mode + "-items")).items) {
      if (!chunks.has(item.b)) chunks.set(item.b, asset("data/" + item.b));
      const [root] = chunks.get(item.b)[item.uuid].templates;
      const group = [root, ...root.parents].flatMap(t => t.tree.children)
        .find(g => g.name === "OnUsePeaceActions");
      const keys = (group?.children ?? []).filter(a => a.fields.ActionType === "11")
        .flatMap(a => a.children.map(n => n.fields.BookId)).filter(Boolean);
      for (const key of keys) {
        assert.ok(books[key], item.code + " " + key);
        ids.add(key);
      }
      assert.deepEqual(root.books ?? [], [...new Set(keys.map(k => books[k]))], item.code);
      if (item.paths.some(path => path.includes("读物"))) assert.ok(root.books?.length, item.code);
    }
    assert.equal(ids.size, Object.keys(books).length);
  }
});

test("book details preserve paragraphs, collapse, and reset on navigation", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(5000);
    const body = p.locator(".book-text > div");
    for (const mode of ["honour", "standard"]) {
      for (const [uuid, key] of [
        ["68f342f3-8690-494f-8bd8-7086a262ed58", "LOW_SorcerousSundries_MagicHistory1"],
        ["d56310f5-be71-4e64-8ec9-2ba97beb98d8", "PLA_Tavern_DeadFF5Letter"],
        ["07156205-8825-43ec-8e4e-4f175676398c", "SHA_SharTemple_MirrorsOfLoss"],
        ["5279460a-2021-408f-b82d-593478ce3cde", "SCL_GeneralSCL_GreyScoutsJournal"],
        ["02f7446a-8150-4401-aab3-384b7c95a0e0", "GEN_Unreadable"],
      ]) {
        await p.goto(new URL("../dist/index.html#mode=" + mode + "&id=template%3A" + uuid, import.meta.url).href);
        await body.waitFor();
        assert.equal(await body.textContent(), books[key].replace(/<br>/gi, "\n").replace(/<\/?[bi]>/gi, ""));
        assert.equal(await body.evaluate(el => getComputedStyle(el).whiteSpace), "pre-wrap");
        await p.locator(".book-text summary").click();
        assert.equal(await body.isVisible(), false);
      }
    }
  } finally {
    await browser.close();
  }
});
