import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

test("all local documentation links resolve and the index reaches every guide and report", () => {
  const docs = resolve("docs");
  const pages = new Set([resolve("README.md"), ...readdirSync(docs, { recursive: true })
    .filter(name => name.endsWith(".md")).map(name => join(docs, name))]);
  const queue = new Set([join(docs, "README.md")]);
  const missing = [];
  for (const page of queue) {
    const text = readFileSync(page, "utf8").replace(/^(\x60{3}|~~~)[^\n]*\n[\s\S]*?^\1/gm, "");
    for (const [, href] of text.matchAll(/\]\(([^\s)#]+)/g)) {
      if (/^\w+:/.test(href)) continue;
      const target = resolve(dirname(page), decodeURIComponent(href));
      if (!existsSync(target)) missing.push(page + " → " + href);
      if (pages.has(target)) queue.add(target);
    }
  }
  assert.deepEqual(missing, []);
  assert.deepEqual([...pages].filter(page => !queue.has(page)), []);
});
