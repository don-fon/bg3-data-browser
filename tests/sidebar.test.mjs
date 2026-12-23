import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const pageUrl = new URL("../../bg3-damage-riders.html", import.meta.url).href;
const rootCategories = [
  "item",
  "equipment",
  "spell",
  "class",
  "feat",
  "status",
  "general",
];
const spellSubcategories = ["spell0", "spell1", "spell2", "spell3", "spell4", "spell5"];

test("sidebar groups damage sources by final game source in collapsible levels", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 900 },
    });
    page.setDefaultTimeout(3000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(pageUrl);
    await page.waitForFunction(
      () => document.documentElement.dataset.layoutReady === "true",
    );

    const panel = page.locator("#search-panel");
    assert.equal(await panel.isVisible(), true);
    assert.match(
      await panel.locator("#search-status").innerText(),
      /^共 \d+ 个伤害来源$/,
    );
    const visibleCategories = () =>
      page
        .locator("#search-results > .source-group")
        .evaluateAll((groups) => groups.map((group) => group.dataset.category));
    const visibleSubcategories = (root) =>
      page
        .locator('.source-group[data-category="' + root + '"] .source-subgroup')
        .evaluateAll((groups) => groups.map((group) => group.dataset.category));
    assert.deepEqual(await visibleCategories(), rootCategories);
    assert.deepEqual(await visibleSubcategories("item"), [
      "arrow",
      "toxin",
      "coating",
      "elixir",
    ]);
    assert.deepEqual(await visibleSubcategories("equipment"), [
      "melee",
      "ranged",
      "shield",
      "head",
      "cloak",
      "body",
      "gloves",
      "boots",
      "amulet",
      "ring",
    ]);
    assert.deepEqual(await visibleSubcategories("spell"), spellSubcategories);
    assert.equal(
      await page.locator(".source-group > details").first().evaluate((el) => el.open),
      false,
    );

    const names = (category) =>
      page
        .locator('[data-category="' + category + '"] .source-name')
        .allTextContents();
    const rootLabel = (category) =>
      page
        .locator(
          '.source-group[data-category="' + category + '"] > details > summary .group-title',
        )
        .textContent();
    const leafLabel = (category) =>
      page.locator('[data-category="' + category + '"] .subgroup-title').textContent();
    const rootSummary = (category) =>
      page
        .locator(
          '.source-group[data-category="' + category + '"] > details > summary',
        );

    assert.equal(await rootLabel("item"), "物品");
    assert.equal(await leafLabel("arrow"), "箭矢");
    assert.equal(await leafLabel("toxin"), "毒素");
    assert.equal(await leafLabel("coating"), "涂层");
    assert.equal(await leafLabel("elixir"), "灵药");
    assert.equal(await rootLabel("equipment"), "装备");
    assert.equal(await leafLabel("melee"), "近战武器");
    assert.equal(await leafLabel("ranged"), "远程武器");
    assert.equal(await leafLabel("shield"), "盾牌");
    assert.equal(await leafLabel("head"), "头部");
    assert.equal(await leafLabel("cloak"), "披风");
    assert.equal(await leafLabel("body"), "护甲");
    assert.equal(await leafLabel("gloves"), "手套");
    assert.equal(await leafLabel("boots"), "靴子");
    assert.equal(await leafLabel("amulet"), "护符");
    assert.equal(await leafLabel("ring"), "戒指");
    assert.equal(await rootLabel("spell"), "法术");
    assert.deepEqual(
      await page
        .locator('.source-group[data-category="spell"] .subgroup-title')
        .allTextContents(),
      ["戏法", "1环", "2环", "3环", "4环", "5环"],
    );
    assert.equal(await rootLabel("class"), "职业");
    assert.equal(await rootLabel("feat"), "专长");
    assert.equal(await rootLabel("status"), "状态");
    assert.equal(await rootLabel("general"), "通用");

    // Expanding 法术 reveals ring groups, and rings start collapsed.
    await rootSummary("spell").click();
    assert.equal(
      await rootSummary("spell").evaluate((el) => el.parentElement.open),
      true,
    );
    const ringDetails = page.locator(
      '[data-category="spell3"] > details',
    );
    assert.equal(await ringDetails.evaluate((el) => el.open), false);
    await page
      .locator('[data-category="spell3"] > details > summary')
      .click();
    assert.equal(await ringDetails.evaluate((el) => el.open), true);
    assert.equal(await page.locator('[data-category="spell3"] .source-name').first().isVisible(), true);

    for (const arrow of ["火焰箭", "寒冰箭", "强酸箭", "闪电箭", "龙族必杀箭"])
      assert.ok((await names("arrow")).includes(arrow));
    assert.ok((await names("toxin")).includes("翼龙毒素"));
    assert.ok((await names("coating")).includes("锐利之油"));
    assert.ok((await names("coating")).includes("涂抹稀释锐利之油"));
    assert.ok((await names("elixir")).includes("巨像灵药"));
    assert.ok((await names("melee")).includes("猩红残暴"));
    assert.ok((await names("melee")).includes("博德安的巨人杀手"));
    assert.ok((await names("ranged")).includes("女妖之弓"));
    assert.ok((await names("ranged")).includes("泰坦弦弓"));
    assert.ok((await names("shield")).includes("铁藤盾牌"));
    assert.ok((await names("head")).includes("狂战士的号角"));
    assert.ok((await names("cloak")).includes("吸收元素"));
    assert.ok((await names("body")).includes("孢子守护者护甲"));
    assert.ok((await names("gloves")).includes("暗夜法官手套"));
    assert.ok((await names("boots")).includes("不羁库席戈之靴"));
    assert.ok((await names("amulet")).includes("巢穴之母的复仇"));
    assert.ok((await names("ring")).includes("腐蚀指环"));
    assert.ok((await names("spell0")).includes("火焰箭"));
    assert.ok((await names("spell1")).includes("魔法飞弹"));
    assert.ok((await names("spell1")).includes("猎人印记"));
    assert.ok((await names("spell2")).includes("变巨术"));
    assert.ok((await names("spell3")).includes("火球术"));
    assert.ok((await names("spell4")).includes("火焰护盾"));
    assert.ok((await names("spell5")).includes("放逐斩(近战)"));
    assert.ok((await names("class")).includes("偷袭（近战）"));
    assert.ok((await names("class")).includes("偷袭（远程）"));
    assert.ok((await names("feat")).includes("巨武器大师：全力一击"));
    assert.ok((await names("feat")).includes("酒馆殴斗者"));
    assert.ok((await names("status")).includes("开放伤口"));
    assert.ok((await names("status")).includes("闪电充能"));
    assert.equal(
      (await names("status")).filter((name) => name === "闪电充能").length,
      1,
    );
    assert.ok((await names("status")).includes("强力魔法"));
    assert.ok((await names("status")).includes("奥术蓄能"));
    assert.ok((await names("general")).includes("主手攻击"));
    const allNames = await page.locator(".source-name").allTextContents();
    assert.equal(allNames.some((name) => name.includes(" / ")), false);

    const input = panel.locator("#search-input");
    await input.fill("翼龙");
    assert.match(await panel.locator("#search-status").innerText(), /^匹配 1 \//);
    assert.deepEqual(await visibleCategories(), ["item"]);
    assert.deepEqual(await visibleSubcategories("item"), ["toxin"]);
    assert.equal(
      await page.locator('.source-group[data-category="item"] > details').evaluate((el) => el.open),
      true,
    );
    assert.equal(
      await page.locator('[data-category="toxin"] > details').evaluate((el) => el.open),
      true,
    );
    const wyvernNames = await page
      .locator(".source-row .source-name")
      .allTextContents();
    const wyvernIndex = wyvernNames.indexOf("翼龙毒素");
    assert.ok(wyvernIndex >= 0);
    const wyvernRow = page.locator(".source-row").nth(wyvernIndex);
    await wyvernRow.locator(".source-main").click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      true,
    );
    assert.equal(await page.locator("#entry-title").innerText(), "翼龙毒素");
    assert.equal(
      await page.locator("#entry-code-section").evaluate((el) => el.hidden),
      true,
    );
    assert.equal(
      await page.locator("#entry-mechanisms .mechanism-highlight").count(),
      1,
    );
    await page.locator("#entry-mechanisms .mechanism-highlight").click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      false,
    );
    assert.equal(await page.locator("article.pinned").count(), 1);
    assert.equal(await page.locator(".source-row.active").count(), 1);
    await page.keyboard.press("Escape");
    assert.equal(await wyvernRow.locator(".source-detail").count(), 0);
    await wyvernRow.locator(".source-main").click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      true,
    );
    assert.equal(await page.locator("#entry-title").innerText(), "翼龙毒素");
    await page.keyboard.press("Escape");
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      false,
    );

    await input.fill("闪电充能");
    assert.match(await panel.locator("#search-status").innerText(), /^匹配 1 \//);
    assert.deepEqual(
      await page.locator(".source-row .source-name").allTextContents(),
      ["闪电充能"],
    );
    await input.fill("强力魔法");
    assert.deepEqual(
      await page.locator(".source-row .source-name").allTextContents(),
      ["强力魔法"],
    );
    await input.fill("奥术蓄能");
    assert.deepEqual(
      await page.locator(".source-row .source-name").allTextContents(),
      ["奥术蓄能"],
    );

    await input.fill("火球");
    assert.match(await panel.locator("#search-status").innerText(), /^匹配 1 \//);
    assert.deepEqual(await visibleCategories(), ["spell"]);
    assert.deepEqual(await visibleSubcategories("spell"), ["spell3"]);
    assert.equal(await page.locator(".source-row .source-name").innerText(), "火球术");
    assert.equal(await page.locator(".scope-tag").count(), 0);
    await page.locator(".source-row .source-main").click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      true,
    );
    await page.locator("#entry-mechanisms .mechanism-highlight").click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      false,
    );
    assert.equal(
      await page.locator('article[data-node="full"].pinned').count(),
      1,
    );
    assert.equal(await page.locator(".source-row.active").count(), 1);
    assert.ok(await page.locator("path.edge:not(.fade)").count() > 0);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("article.pinned").count(), 0);
    assert.equal(await page.locator(".source-row.active").count(), 0);

    await page.locator(".source-row .source-main").click();
    const dialog = page.getByRole("dialog", { name: "火球术" });
    assert.equal(await dialog.isVisible(), true);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#entry-details").evaluate((el) => el.open), false);

    await input.fill("巨人杀手");
    const giantNames = await page
      .locator(".source-row .source-name")
      .allTextContents();
    const giantIndex = giantNames.indexOf("博德安的巨人杀手");
    assert.ok(giantIndex >= 0);
    const giantRow = page.locator(".source-row").nth(giantIndex);
    await giantRow.locator(".source-main").click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      true,
    );
    assert.equal(await page.locator("#entry-title").innerText(), "博德安的巨人杀手");
    assert.deepEqual(
      await page.locator("#entry-mechanisms .mechanism-name").allTextContents(),
      ["巨人杀手", "巨人形态"],
    );
    assert.equal(
      await page.locator("#entry-mechanisms .mechanism-highlight").count(),
      2,
    );
    await page
      .locator("#entry-mechanisms .mechanism-highlight")
      .nth(1)
      .click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      false,
    );
    assert.equal(
      await page.locator('article[data-node="attackBonus"].pinned').count(),
      1,
    );
    assert.equal(await page.locator(".source-row.active").count(), 1);
    await page.keyboard.press("Escape");

    await input.fill("轰鸣剑");
    assert.deepEqual(
      await page.locator(".source-row .source-name").allTextContents(),
      ["轰鸣剑"],
    );
    await page.locator(".source-row .source-main").click();
    assert.equal(await page.locator("#entry-title").innerText(), "轰鸣剑");
    assert.deepEqual(
      await page.locator("#entry-mechanisms .mechanism-name").allTextContents(),
      ["移动时雷鸣伤害", "命中时雷鸣伤害（戏法升级）"],
    );
    assert.deepEqual(
      await page.locator("#entry-mechanisms .mechanism-meta").allTextContents(),
      ["1 / 5 / 11 级：1d8 / 2d8 / 3d8", "5 / 11 级：1d8 / 2d8"],
    );
    assert.equal(
      await page.locator("#entry-mechanisms .mechanism-highlight").count(),
      2,
    );
    await page.locator("#entry-mechanisms .mechanism-highlight").first().click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      false,
    );
    assert.equal(await page.locator("article.pinned").count(), 1);
    await page.keyboard.press("Escape");
    await input.fill("");

    await input.fill("DivineSmiteHigh");
    assert.deepEqual(
      await page.locator(".source-row .source-name").allTextContents(),
      ["至圣斩"],
    );
    await input.fill("");
    assert.match(await panel.locator("#search-status").innerText(), /^共 \d+ 个伤害来源$/);
    assert.equal(
      await page.locator(".source-group > details").first().evaluate((el) => el.open),
      false,
    );

    await page.locator('button[value="standard"]').click();
    await page.waitForFunction(
      () => document.documentElement.dataset.layoutReady === "true",
    );
    assert.deepEqual(await visibleCategories(), rootCategories);
    assert.ok((await names("melee")).includes("弱肉强食"));
    assert.ok((await names("spell0")).includes("轰鸣剑"));
    assert.ok((await names("spell0")).includes("轰鸣剑伤害") === false);
    assert.ok((await names("spell2")).includes("变巨术"));
    assert.ok((await names("spell1")).includes("至圣斩") === false);
    assert.ok((await names("class")).includes("至圣斩"));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
