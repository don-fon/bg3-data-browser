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
const spellSubcategories = [
  "spell0",
  "spell1",
  "spell2",
  "spell3",
  "spell4",
  "spell5",
  "spell6",
];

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
      ["戏法", "1环", "2环", "3环", "4环", "5环", "6环"],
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

    for (const arrow of ["火焰箭", "寒冰箭", "酸液箭", "闪电箭", "龙族必杀箭"])
      assert.ok((await names("arrow")).includes(arrow));
    assert.ok((await names("toxin")).includes("翼龙毒素"));
    assert.ok(!(await names("coating")).includes("锐利之油"));
    assert.ok((await names("coating")).includes("稀释的锐利之油"));
    assert.ok((await names("elixir")).includes("巨像灵药"));
    assert.ok((await names("melee")).includes("猩红诡计"));
    assert.ok((await names("melee")).includes("卑劣短棒"));
    assert.equal((await names("melee")).includes("韧性"), false);
    assert.ok((await names("general")).includes("韧性"));
    assert.ok((await names("general")).includes("摔绊"));
    assert.ok((await names("general")).includes("华舞"));
    assert.equal((await names("general")).includes("裂颅碎击"), false);
    assert.equal((await names("general")).filter((name) => name === "副手攻击").length, 1);
    assert.equal((await names("general")).includes("副手攻击（近战）"), false);
    assert.equal((await names("general")).includes("副手攻击（远程）"), false);
    assert.equal((await names("class")).includes("灭族者（近战）"), false);
    assert.equal((await names("class")).includes("防御华舞（近战）"), false);
    assert.equal((await names("class")).filter((name) => name === "策动攻击").length, 1);
    assert.equal((await names("class")).includes("策动攻击（近战）"), false);
    assert.equal((await names("class")).includes("策动攻击（远程）"), false);
    assert.ok((await names("class")).includes("惧怖伏兵（近战）"));
    assert.ok((await names("class")).includes("惧怖伏兵（远程）"));
    assert.ok((await names("class")).includes("奥术射击：穿刺箭"));
    assert.ok((await names("class")).includes("召唤箭雨"));
    assert.ok((await names("class")).includes("神圣打击：武器"));
    assert.equal((await names("class")).includes("召唤箭雨：近战武器"), false);
    assert.ok((await names("feat")).includes("长柄重击"));
    assert.equal((await names("melee")).includes("艰巨火焰刀"), false);
    assert.ok((await names("melee")).includes("血肉裁决者"));
    assert.ok((await names("ranged")).includes("锻神旋涡"));
    assert.ok((await names("melee")).includes("博德安的巨人杀手"));
    assert.ok((await names("ranged")).includes("女妖之弓"));
    assert.ok((await names("ranged")).includes("泰坦弦弓"));
    assert.ok((await names("shield")).includes("铁藤盾牌"));
    assert.ok((await names("head")).includes("狂战士的号角"));
    assert.ok((await names("cloak")).includes("元素吸收披风"));
    assert.ok((await names("body")).includes("孢子守护者护甲"));
    assert.ok((await names("gloves")).includes("暗夜法官手套"));
    assert.ok((await names("boots")).includes("不羁库席戈之靴"));
    assert.ok((await names("amulet")).includes("巢穴之母的复仇"));
    assert.ok((await names("ring")).includes("腐蚀指环"));
    assert.ok((await names("spell0")).includes("轰鸣剑"));
    assert.ok((await names("spell1")).includes("魔法飞弹"));
    assert.ok((await names("spell1")).includes("猎人印记"));
    assert.ok((await names("spell1")).includes("冰刃术·主目标2段"));
    assert.ok((await names("spell1")).includes("冰刃术·次目标"));
    assert.ok((await names("spell2")).includes("变巨术"));
    assert.ok((await names("spell3")).includes("十字军披风"));
    assert.ok((await names("spell4")).includes("冰风暴"));
    assert.ok((await names("spell5")).includes("放逐斩"));
    assert.equal((await names("spell5")).includes("放逐斩·近战"), false);
    assert.ok((await names("spell2")).includes("印记斩"));
    assert.ok((await names("class")).includes("偷袭"));
    assert.equal((await names("class")).includes("偷袭（近战）"), false);
    assert.equal((await names("class")).includes("偷袭（远程）"), false);
    assert.ok((await names("feat")).includes("巨武器大师：全力一击"));
    assert.ok((await names("feat")).includes("酒馆殴斗者"));
    assert.ok((await names("status")).includes("开放伤口"));
    assert.ok((await names("status")).includes("闪电充能"));
    assert.equal(
      (await names("status")).filter((name) => name === "闪电充能").length,
      1,
    );
    assert.ok(!(await names("status")).includes("强力魔法"));
    assert.ok((await names("status")).includes("奥术蓄能"));
    assert.ok((await names("general")).includes("主手攻击"));
    const allNames = await page.locator(".source-name").allTextContents();
    assert.equal(allNames.some((name) => name.includes(" / ")), false);

    const input = panel.locator("#search-input");
    await input.fill("翼龙");
    assert.match(await panel.locator("#search-status").innerText(), /^匹配 1 \//);
    assert.deepEqual(await visibleCategories(), ["item"]);
    assert.deepEqual(await visibleSubcategories("item"), []);
    assert.equal(
      await page.locator('.source-group[data-category="item"] > details').evaluate((el) => el.open),
      true,
    );
    assert.equal(
      await page.locator('[data-category="item"] .source-row').count(),
      1,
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
    // Turn-end status damage has no direct weapon node to highlight.
    assert.equal(await wyvernRow.getAttribute("data-key"), "batch:ALCH_TOXIN_WYVERN_CONDITION");
    assert.match(await page.locator("#entry-details").innerText(), /1d8/i);
    assert.equal(await page.locator("#entry-mechanisms .mechanism-highlight").count(), 0);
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
      [],
    );
    await input.fill("奥术蓄能");
    assert.deepEqual(
      await page.locator(".source-row .source-name").allTextContents(),
      ["奥术蓄能"],
    );

    await input.fill("冰风暴");
    assert.match(await panel.locator("#search-status").innerText(), /^匹配 1 \//);
    assert.deepEqual(await visibleCategories(), ["spell"]);
    assert.deepEqual(await visibleSubcategories("spell"), []);
    assert.equal(await page.locator(".source-row .source-name").innerText(), "冰风暴");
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
    const dialog = page.getByRole("dialog", { name: "冰风暴" });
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
      ["巨人杀手", "巨人形态", "推翻大个"],
    );
    assert.equal(
      await page.locator("#entry-mechanisms .mechanism-highlight").count(),
      3,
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

    await input.fill("华舞");
    const danceNames = await page
      .locator(".source-row .source-name")
      .allTextContents();
    assert.deepEqual(danceNames, ["华舞"]);

    for (const query of ["火炎剑", "黯蚀攻击", "枯萎之刃", "突刺攻击", "SHA_Skeleton_NecroticStrike"]) {
      await input.fill(query);
      assert.equal(await page.locator(".source-row").count(), 0, query);
    }
    await input.fill("");

    await input.fill("卑劣短棒");
    assert.deepEqual(
      await page.locator(".source-row .source-name").allTextContents(),
      ["卑劣短棒"],
    );
    await page.locator(".source-row .source-main").click();
    assert.equal(await page.locator("#entry-title").innerText(), "卑劣短棒");
    assert.deepEqual(
      await page.locator("#entry-notes .entry-note-label").allTextContents(),
      ["Bug"],
    );
    assert.match(
      await page.locator("#entry-notes").innerText(),
      /1d6 穿刺伤害/,
    );
    assert.equal(await page.locator('section[aria-label="技能描述"] + #entry-notes + #entry-code-section').count(), 1);
    await page.locator("#entry-notes .bug-proof summary").click();
    assert.match(await page.locator("#entry-notes").innerText(), /DealDamage\(1d6,Piercing\)/);
    await page.keyboard.press("Escape");

    await input.fill("猩红诡计");
    await page.locator(".source-row .source-main").click();
    assert.equal(await page.locator("#entry-title").innerText(), "猩红诡计");
    assert.deepEqual(
      await page.locator("#entry-notes .entry-note-label").allTextContents(),
      ["Bug"],
    );
    assert.match(
      await page.locator("#entry-notes").innerText(),
      /荣誉模式下“弱肉强食”的 1d4 穿刺伤害不生效/,
    );
    await page.keyboard.press("Escape");

    await input.fill("韧性");
    assert.deepEqual(
      await page.locator(".source-row .source-name").allTextContents(),
      ["韧性"],
    );
    await page.locator(".source-row .source-main").click();
    assert.equal(await page.locator("#entry-title").innerText(), "韧性");
    assert.match(
      await page.locator("#entry-chinese").innerText(),
      /未命中.*力量调整值.*钝击伤害/,
    );
    assert.equal(
      await page.locator("#entry-mechanisms .mechanism-name").innerText(),
      "韧性",
    );
    await page.keyboard.press("Escape");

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
    assert.ok((await names("melee")).includes("猩红诡计"));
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

test("battle master maneuvers merge in graph nodes and container skills collapse in sidebar", async () => {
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

    const attack = page.locator('article[data-node="attack"]');
    const attackNames = await attack.locator(".links a").allTextContents();
    assert.deepEqual(
      attackNames.filter((name) => name.startsWith("战斗大师")),
      ["战斗大师"],
    );
    for (const label of [
      "策动攻击",
      "反击",
      "分神攻击",
      "诡诈攻击",
      "缴械攻击",
      "恐吓攻击",
      "摔绊攻击",
      "挑衅攻击",
      "突刺攻击",
      "推撞攻击",
      "策动攻击（近战）",
      "策动攻击（远程）",
    ])
      assert.equal(attackNames.includes(label), false, label);
    assert.deepEqual(
      await attack
        .locator(".links a")
        .evaluateAll((links) =>
          links
            .map((link) => link.textContent)
            .filter((text) => text.startsWith("副手攻击")),
        ),
      ["副手攻击"],
    );

    const masters = attack.locator(".links a", {
      hasText: /^战斗大师$/,
    });
    await masters.click();
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      true,
    );
    assert.equal(await page.locator("#entry-title").innerText(), "战斗大师");
    const memberTabs = page.locator("#entry-members [role=tab]");
    assert.deepEqual(await memberTabs.allTextContents(), [
      "策动攻击",
      "反击",
      "分神攻击",
      "诡诈攻击",
      "缴械攻击",
      "恐吓攻击",
      "摔绊攻击",
      "挑衅攻击",
      "推撞攻击",
    ]);
    assert.equal(await memberTabs.first().getAttribute("aria-selected"), "true");
    const variantTabs = page.locator("#entry-tabs [role=tab]");
    assert.deepEqual(await variantTabs.allTextContents(), ["近战", "远程"]);
    await memberTabs.nth(1).click();
    assert.equal(await memberTabs.nth(1).getAttribute("aria-selected"), "true");
    assert.equal(await memberTabs.first().getAttribute("aria-selected"), "false");
    assert.equal(
      await page.locator("#entry-tabs").evaluate((el) => el.hidden),
      true,
    );
    assert.match(await page.locator("#entry-chinese").innerText(), /反击/);
    await page.keyboard.press("Escape");
    assert.equal(
      await page.locator("#entry-details").evaluate((el) => el.open),
      false,
    );

    const input = page.locator("#search-input");
    const rows = () => page.locator(".source-row .source-name").allTextContents();
    for (const [query, expected] of [
      ["印记斩", ["印记斩"]],
      ["放逐斩", ["放逐斩"]],
      ["神圣打击：武器", ["神圣打击：武器"]],
      ["召唤箭雨", ["召唤箭雨"]],
      ["副手攻击", ["副手攻击"]],
      ["分神攻击", ["分神攻击"]],
      ["分神攻击（远程）", ["分神攻击"]],
      ["召唤箭雨·远程武器", ["召唤箭雨"]],
      ["放逐斩·远程", ["放逐斩"]],
      ["策动攻击", ["策动攻击"]],
      ["策动攻击（远程）", ["策动攻击"]],
      ["惧怖伏兵", ["惧怖伏兵（近战）", "惧怖伏兵（远程）"]],
    ]) {
      await input.fill(query);
      assert.deepEqual(await rows(), expected, query);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
