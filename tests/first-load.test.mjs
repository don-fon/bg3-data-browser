import { fileURLToPath } from "node:url";
import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("early directory, queued selection, delayed search and missing preview", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const url = new URL("../dist/index.html", import.meta.url).href;
    for (const mode of ["honour", "standard"]) {
      const page = await browser.newPage();
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      await page.route("**/" + mode + "-items.js", async route => {
        await gate;
        await route.continue();
      });
      await page.goto(url + "#mode=" + mode, { waitUntil: "domcontentloaded" });
      await page.locator(".group-heading").first().waitFor();
      const counts = await page.locator(".group-heading").allTextContents();
      assert.equal(await page.locator(".hero").count(), 0);
      const input = page.getByRole("searchbox");
      if (mode === "standard") {
        await input.fill("Throw_Throw");
        const spinner = page.getByRole("status", { name: "正在加载索引", exact: true });
        await spinner.waitFor();
        assert.equal(await spinner.textContent(), "");
        assert.match(await spinner.evaluate(el => getComputedStyle(el, "::before").animationName), /spinner-rotate/);
      } else {
        await page.locator(".group-heading").filter({ hasText: "状态" }).click();
        await page.locator(".group-heading").filter({ hasText: "BOOST" }).click();
        await page.locator(".category button[title]").first().click();
      }
      const id = new URL(page.url()).hash;
      release();
      await page.locator(".hero").waitFor();
      assert.equal(await page.locator(".filters .loading-spinner").count(), 0);
      if (mode === "standard") {
        await page.locator('.category [title="Throw_Throw"]').first().waitFor();
        await input.fill("");
      } else {
        assert.ok(id.includes("id="));
        assert.equal(new URL(page.url()).hash, id);
        await page.locator(".group-heading").filter({ hasText: "状态" }).click();
      }
      assert.deepEqual(await page.locator(".group-heading").allTextContents(), counts);
      await page.close();
    }
    const fallback = await browser.newPage();
    await fallback.route("**/*-directory.js", route => route.abort());
    await fallback.goto(url);
    await fallback.locator(".hero").waitFor();
    assert.ok(await fallback.locator(".group-heading").count());
  } finally {
    await browser.close();
  }
});

test("shared URLs render before search data, with fallback in either direction", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const [mode, id, failure] of [
      ["honour", "Throw_Throw"],
      ["standard", "Target_HuntersMark"],
      ["honour", "template:9ed52ea6-0f17-4c94-b3b2-157ff1551dfc"],
      ["honour", "SurfaceWaterCloud"],
      ["honour", "SurfaceChange_Electrify"],
      ["honour", "Throw_Throw", "index"],
      ["standard", "Throw_Throw", "page"],
    ]) {
      const page = await browser.newPage();
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      await page.route("**/*", async route => {
        const path = new URL(route.request().url()).pathname;
        if (path.includes("/pages/") && failure === "page") return route.abort();
        if (path.endsWith("/" + mode + "-items.js")) {
          if (failure === "index") return route.abort();
          if (!failure) await gate;
        }
        const file = new URL("../dist" + path, import.meta.url);
        await route.fulfill({ path: fileURLToPath(file) });
      });
      await page.goto("http://localhost/index.html#mode=" + mode + "&id=" + encodeURIComponent(id),
        { waitUntil: "domcontentloaded" });
      await page.locator(".hero").waitFor();
      if (!id.startsWith("SurfaceChange_")) await page.locator(".code-card").first().waitFor();
      if (!failure) assert.equal(await page.locator(".group-heading").count(), 0);
      const snapshot = () => page.locator(".hero, .relations, .code-card").allTextContents();
      const before = await snapshot();
      release();
      if (failure === "index") {
        await page.getByRole("alert").first().waitFor();
        assert.equal(await page.locator(".hero").count(), 1);
      } else {
        await page.locator(".group-heading").first().waitFor();
        assert.deepEqual(await snapshot(), before, id);
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});

test("desktop home requests the template and inherited blocks together before the full index", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const mode of ["honour", "standard"]) {
      const page = await browser.newPage();
      page.setDefaultTimeout(8000);
      const blocks = [];
      let releaseBlocks, releaseIndex;
      const waitBlocks = new Promise(resolve => { releaseBlocks = resolve; });
      const waitIndex = new Promise(resolve => { releaseIndex = resolve; });
      await page.route("**/*", async route => {
        const path = new URL(route.request().url()).pathname;
        if (path.includes("/data/")) {
          blocks.push(path);
          await waitBlocks;
        }
        if (path.endsWith("/" + mode + "-items.js")) await waitIndex;
        await route.fulfill({ path: fileURLToPath(new URL("../dist" + path, import.meta.url)) });
      });
      try {
        await page.goto("http://localhost/index.html#mode=" + mode, { waitUntil: "domcontentloaded" });
        await page.locator(".hero h1").waitFor();
        assert.equal(await page.locator(".hero h1").innerText(), "生离死别");
        // All four requests must start even though none has returned.
        await page.waitForFunction(() => [...window.bg3Pending.keys()].filter(k => k.startsWith("data/")).length >= 4);
        releaseBlocks();
        await page.locator(".code-card").first().waitFor();
        const preview = await page.locator(".hero").innerText();
        releaseIndex();
        await page.waitForURL(/id=template/);
        assert.equal(await page.locator(".hero").innerText(), preview);
        assert.ok(blocks.length >= 4);
        assert.equal(new Set(blocks).size, blocks.length);
      } finally {
        releaseBlocks();
        releaseIndex();
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});

test("online landing views defer both catalogs until search or detailed navigation", async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const mode of ["honour", "standard"]) {
      for (const view of ["home", "directory", "graph"]) {
        const page = await browser.newPage({ viewport: { width: view === "directory" ? 390 : 1360, height: 840 } });
        page.setDefaultTimeout(10000);
        const files = [], errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.route("**/*", async route => {
          const path = new URL(route.request().url()).pathname;
          files.push(path);
          await route.fulfill({ path: fileURLToPath(new URL("../dist" + path, import.meta.url)) });
        });
        const catalogs = () => files.filter(path => /\/(honour|standard)(-items)?\.js$/.test(path));
        await page.goto("http://localhost/index.html#mode=" + mode + (view === "graph" ? "&id=damage-graph" : ""));
        await page.locator(".group-heading").first().waitFor();
        if (view === "home") {
          await page.locator(".code-card").first().waitFor();
          assert.equal(await page.locator(".hero h1").innerText(), "生离死别");
          const before = await page.locator(".hero, .description, .code-card").allTextContents();
          assert.deepEqual(catalogs(), []);
          await page.getByRole("searchbox").fill("Throw_Throw");
          await page.locator('.category [title="Throw_Throw"]').first().waitFor();
          assert.deepEqual(await page.locator(".hero, .description, .code-card").allTextContents(), before);
        } else {
          if (view === "directory") {
            assert.ok(!files.some(path => /\/(pages|data)\//.test(path)));
            await page.locator(".graph-link").click();
          }
          await page.locator('.damage-graph[data-status="ready"]').waitFor();
          assert.deepEqual(catalogs(), []);
          if (view === "graph") {
            await page.waitForFunction(() => performance.getEntriesByType("resource").some(r => r.name.endsWith("/graph.webp")));
            assert.deepEqual(files.filter(path => path.endsWith(".webp")), ["/bg3-assets/icons/graph.webp"]);
            await page.locator(".damage-graph a[data-entry]").first().click();
            await page.locator(".hero").waitFor();
          } else {
            await page.locator(".directory-toggle").click();
            await page.getByRole("searchbox").fill("Throw_Throw");
            await page.locator('.category [title="Throw_Throw"]').first().waitFor();
          }
        }
        assert.equal(catalogs().length, 2);
        assert.deepEqual(errors, []);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});
