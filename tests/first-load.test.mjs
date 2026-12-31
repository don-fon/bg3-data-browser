import { fileURLToPath } from "node:url";
import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("early directory, queued selection and delayed search", async () => {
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
  } finally {
    await browser.close();
  }
});

test("mobile directory works before app.js and fetches icons only for visible rows", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const action of ["category", "search", "mode"]) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      page.setDefaultTimeout(8000);
      const files = [];
      let releaseRows;
      const rowsGate = new Promise(resolve => { releaseRows = resolve; });
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      await page.route("**/*", async route => {
        const path = new URL(route.request().url()).pathname;
        files.push(path);
        if (path.endsWith("/app.js")) await gate;
        if (path.includes("-directory-")) await rowsGate;
        await route.fulfill({ path: fileURLToPath(new URL("../dist" + path, import.meta.url)) });
      });
      try {
        await page.goto("http://localhost/index.html#mode=standard", { waitUntil: "commit" });
        const headings = page.locator(".group-heading");
        await headings.first().waitFor();
        const counts = await headings.allTextContents();
        const top = (await headings.first().boundingBox()).y;
        assert.equal(counts.length, 9);
        assert.equal(await page.locator("#app[data-v-app]").count(), 0);
        const icons = () => files.filter(f => f.endsWith("/icons.js"));
        assert.deepEqual(icons(), []);
        if (action === "category") {
          const request = page.waitForRequest(/standard-directory-\d+\.js$/);
          const actions = headings.filter({ hasText: /^动作/ });
          await actions.click();
          await request;
          await headings.filter({ hasText: /^法术/ }).click();
          assert.equal(await page.locator(".group-heading .loading-spinner").count(), 0);
          await headings.filter({ hasText: /^戏法/ }).click();
          await page.getByRole("status", { name: "正在加载分类" }).waitFor();
          await actions.click();
          await actions.click();
          assert.equal(await headings.filter({ hasText: /^戏法/ }).getAttribute("aria-expanded"), "true");
          assert.equal(files.filter(f => f.includes("-directory-")).length, 1);
        } else if (action === "search") {
          await page.getByRole("searchbox").fill("Throw_Throw");
        } else {
          await page.getByRole("button", { name: "荣誉", exact: true }).click();
        }
        release();
        await page.locator("#app[data-v-app]").waitFor();
        if (action === "category") {
          const cantrips = headings.filter({ hasText: /^戏法/ });
          assert.equal(await cantrips.getAttribute("aria-expanded"), "true");
          const before = await headings.allTextContents();
          await page.getByRole("status", { name: "正在加载分类" }).waitFor();
          assert.deepEqual(await page.locator(".results > .category > .heading-slot button").allTextContents(), counts);
          assert.equal((await headings.first().boundingBox()).y, top);
          assert.deepEqual(icons(), []);
          releaseRows();
          await page.locator('.category .icon[style*="background-image"]').first().waitFor();
          assert.equal(icons().length, 1);
          assert.deepEqual(await headings.allTextContents(), before);
        } else if (action === "search") {
          await page.locator('.category [title="Throw_Throw"]').first().waitFor();
          assert.equal(await page.getByRole("searchbox").inputValue(), "Throw_Throw");
        } else {
          await page.locator('.modes button[value="honour"][aria-pressed="true"]').waitFor();
          assert.equal(new URLSearchParams(new URL(page.url()).hash.slice(1)).get("mode"), "honour");
        }
      } finally {
        release();
        releaseRows();
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});

test("category downloads are shared by idle loads and clicks, with retry and search handoff", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const mode of ["honour", "standard"]) {
      const page = await browser.newPage();
      page.setDefaultTimeout(8000);
      await page.addInitScript(() => {
        window.idle = [];
        window.requestIdleCallback = fn => window.idle.push(fn);
      });
      const requests = [];
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      await page.route("**/*", async route => {
        const path = new URL(route.request().url()).pathname;
        if (path.includes("-directory-")) {
          requests.push(path);
          if (requests.length === 1) return route.abort();
          if (requests.length === 3) await gate;
        }
        await route.fulfill({ path: fileURLToPath(new URL("../dist" + path, import.meta.url)) });
      });
      await page.goto("http://localhost/index.html#mode=" + mode);
      await page.locator(".code-card").first().waitFor();
      const headings = page.locator(".group-heading");
      const counts = await headings.allTextContents();
      assert.equal(counts.length, 9);
      assert.deepEqual(requests, []);
      const status = headings.filter({ hasText: "状态" }).first();
      await status.click();
      await headings.filter({ hasText: "BOOST" }).first().click();
      await page.getByText("加载失败，点击重试").click();
      await page.locator(".category button[title]").first().waitFor();
      assert.equal(requests.length, 2);
      assert.equal(requests[0], requests[1]);
      await status.click();
      const label = await page.evaluate(() => {
        void window.idle.shift()();
        const script = [...document.scripts].find(s => s.fetchPriority === "low" && s.src.includes("-directory-"));
        return window.initialDirectory.groups.find(g => script.src.endsWith(g.file + ".js")).label;
      });
      const group = headings.filter({ hasText: label }).first();
      await group.click();
      assert.equal(await page.locator(".group-heading .loading-spinner").count(), 0);
      await page.locator(".category.nested .group-heading").first().click();
      const spinner = page.getByRole("status", { name: "正在加载分类" });
      await spinner.waitFor();
      release();
      await spinner.waitFor({ state: "hidden" });
      await group.click();
      assert.equal(requests.length, 3);
      assert.deepEqual(await headings.allTextContents(), counts);
      const input = page.getByRole("searchbox");
      await input.fill("Throw_Throw");
      await page.locator('.category [title="Throw_Throw"]').first().waitFor();
      await input.fill("");
      await page.waitForFunction(() => document.querySelectorAll(".group-heading").length === 9);
      assert.deepEqual(await headings.allTextContents(), counts);
      await page.evaluate(async () => { for (const fn of window.idle.splice(0)) await fn(); });
      assert.equal(requests.length, 3);
      await page.close();
    }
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
            assert.ok(!files.some(path => path.endsWith("/icons.js")));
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
