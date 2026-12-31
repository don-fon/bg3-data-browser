import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
test("each definition exposes only its own variants and direct grants", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3500);
    for (const mode of ["honour", "standard"]) {
      const open = async (id) =>
        page.goto(new URL("../dist/index.html#mode=" + mode + "&id=" + id, import.meta.url).href);
      const selected = async (id) =>
        page
          .locator(".hero code")
          .filter({ hasText: new RegExp("^" + id + "$") })
          .waitFor();
      for (const [id, base] of [
        ["Target_HeatMetal_Reapply", 2],
        ["Target_CallLightning_LightningBolt", 3],
        ["Target_Moonbeam_Move", 2],
      ]) {
        await open(id);
        await selected(id);
        const tabs = page.locator('.variants [aria-label="环位"] button');
        await tabs.first().waitFor();
        assert.deepEqual(await tabs.allTextContents(), Array.from({length: 7-base}, (_, i) => (base+i)+"环"));
        assert.equal(await page.locator('.variants [aria-label="施放方式"]').count(), 0);
        await tabs.last().click();
        await selected(id + "_6");
        await tabs.first().click();
        await selected(id);
      }
      for (const [id, expected] of [
        ["Target_Multiattack_Elemental_Earth", ["BG3-003"]],
        ["Target_DirtyTrick_Vicious", ["BG3-005"]],
        ["Target_Slam_Slayer", []],
        ["Target_HeatMetal_3", []],
        ["Target_HeatMetal_4", ["BG3-006"]],
        ["Target_HeatMetal_Reapply_4", []],
        ["Target_HeatMetal_Reapply_5", ["BG3-007"]],
        ["Target_HeatMetal_Reapply_6", ["BG3-007"]],
      ]) {
        await open(id);
        await selected(id);
        assert.deepEqual(
          await page.locator(".entry-note").evaluateAll(rows => rows.map(row => row.dataset.bug)),
          expected,
        );
        assert.deepEqual(await page.locator(".entry-note-label").allTextContents(), expected.map(() => "Bug"));
        if (expected.includes("BG3-007"))
          assert.match(await page.locator(".entry-note").innerText(), /均显示 3d8，实测分别掷 5d8、6d8/);
        if (expected.length)
          await page.locator(".description + .entry-notes + .code-card").waitFor();
        for (const proof of await page.locator(".bug-proof").all()) {
          await proof.locator("summary").click();
          assert.ok(await proof.locator("pre").first().isVisible());
          assert.match(await proof.innerText(), /\.pak › Public\//);
        }
      }
      for (const [id, label] of [
        ["Target_TollTheDead", "对照"],
        ["SAVED_AGAINST_HOSTILE_SPELL", "脚本"],
        ["MAG_WYR_Orin_Bhaalist_Dagger_Passive", "关联"],
      ]) {
        await open(id);
        await selected(id);
        assert.equal(await page.locator(".entry-note-label").innerText(), label);
        await page.locator(".bug-proof summary").click();
        assert.match(await page.locator(".bug-proof").innerText(),
          label === "关联" ? /DefaultBoosts/ : /PROC_CRIME_TryRegisterAssaultLikeCrime/);
      }
      const choose = async (label) =>
        page
          .getByRole("button", { name: label, exact: true })
          .and(page.locator(".variants button"))
          .click();
      if (mode === "standard")
        await page.setViewportSize({ width: 375, height: 780 });
      const search = page.getByRole("searchbox");
      const directory = async () => {
        if (mode === "standard") await page.locator(".directory-toggle").click();
      };
      for (const id of [
        "Target_TrueStrike",
        "Projectile_Fireball",
        "Target_ElementalWeapon",
      ]) {
        await open(id);
        await selected(id);
        assert.equal(await page.locator(".hero small").textContent(), "技能");
      }
      await open("Target_ConjureElemental_Elemental_Earth");
      await selected("Target_ConjureElemental_Elemental_Earth");
      assert.equal(await page.getByText("技能组定义", {exact:false}).count(), 0);
      await page.locator('.relations [title="Target_ConjureElemental_Container"]').click();
      await selected("Target_ConjureElemental_Container");
      await open("Shout_TAD_PsionicOverload");
      await selected("Shout_TAD_PsionicOverload");
      const origin = page.locator(".sources .origin-toggle");
      assert.equal(await origin.locator("small").innerText(), "威能树");
      assert.match(await origin.innerText(), /夺心魔威能/);
      assert.equal(await page.locator(".sources").count(), 1);
      assert.doesNotMatch(await page.locator(".sources").innerText(), /没有匹配/);
      await origin.click();
      const evidence = page.locator(".origin-evidence");
      assert.match(await evidence.innerText(), /TadpolePowersTree\.lsx/);
      assert.match(await evidence.innerText(), /Shout_TAD_PsionicOverload/);
      assert.ok(await evidence.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await origin.click();
      await evidence.waitFor({ state: "hidden" });
      const mechanisms = page.locator(".description h3 a[data-damage-link]:not(.derived-damage *)");
      const allLinks = page.locator(".description .damage-list:not(.derived-damage *) .damage-amount");
      const conditions = page.locator(".description .damage-list:not(.derived-damage *) .damage-condition");
      const links = page.locator('.description .damage-amount:not(.derived-damage *):not([data-key^="node:"])');
      const currentCard = page.locator(".content > .code-card:not(.status-script)");
      for (const id of [
        "UND_SwordInStone",
        "Projectile_Fireball",
        "ACID_ARROW",
        "Zone_MAG_BloodOfLathander_Sunbeam",
      ]) {
        await open(id);
        await selected(id);
        await currentCard.waitFor();
        const hit = (await currentCard.locator(".hit").count()) > 0;
        assert.equal(
          hit,
          ["Projectile_Fireball", "ACID_ARROW"].includes(id),
          id,
        );
        assert.equal((await allLinks.count()) > 0, id !== "UND_SwordInStone", id);
        if (id === "ACID_ARROW")
          assert.equal(
            new URLSearchParams(new URL(
              await mechanisms.first().getAttribute("href"),
              page.url(),
            ).hash.slice(1)).get("key"),
            "batch:ACID_ARROW",
          );
      }
      const snapshot = () => allLinks.evaluateAll(nodes =>
        nodes.map(a => [a.closest("section").querySelector("h3 a").href, a.textContent, a.title]));
      for (const id of ["Zone_MAG_BloodOfLathander_Sunbeam", "MAG_INFERNAL_BURNING", "Projectile_IceKnife_2"]) {
        await open(id);
        await selected(id);
        await currentCard.waitFor();
        const before = await snapshot();
        assert.ok(before.length, id);
        if (id === "MAG_INFERNAL_BURNING") {
          assert.deepEqual(await allLinks.locator(".damage-value").allTextContents(), ["1d4 火焰", "1d4 火焰", "1d4 火焰"]);
          assert.equal(await currentCard.locator(".hit").count(), 0);
        }
        if (id === "Projectile_IceKnife_2")
          assert.deepEqual(await allLinks.locator(".damage-value").allTextContents(), ["1d10 穿刺", "3d6 寒冷"]);
        const toggle = currentCard.locator(".using-row [aria-expanded]");
        await toggle.click();
        await currentCard.locator(".inherited").first().waitFor();
        if (id === "MAG_INFERNAL_BURNING") {
          const fields = await currentCard.locator(".inherited th").allTextContents();
          const tick = fields.indexOf("TickType");
          assert.deepEqual(fields.slice(tick, tick + 2), ["TickType", "TickFunctors"]);
          assert.ok(fields.includes("Boosts") && fields.includes("TooltipDamage"));
          assert.ok(fields.indexOf("OnApplyFunctors") < fields.indexOf("Boosts"));
          assert.ok(fields.indexOf("Boosts") < tick);
          assert.ok(fields.indexOf("OnApplyFunctors") < fields.indexOf("DisplayName"));
          assert.ok(fields.indexOf("TooltipDamage") < fields.indexOf("HitAnimationType"));
        }
        assert.deepEqual(await snapshot(), before, id);
        await toggle.click();
        assert.deepEqual(await snapshot(), before, id);
      }
      for (const [id, ...expected] of [
        ["Projectile_IceKnife", "UseCosts", "TargetConditions", "SpellProperties", "SpellRoll", "SpellSuccess", "SpellFail"],
        ["Throw_Throw", "TargetConditions", "SpellSuccess", "ThrowableTargetConditions", "ThrowableSpellRoll", "ThrowableSpellSuccess"],
        ["UncannyDodge", "Properties", "EnabledContext", "EnabledConditions", "Boosts", "StatsFunctorContext", "Conditions", "StatsFunctors"],
        ["Interrupt_ShieldMaster", "EnableContext", "EnableCondition", "InterruptContext", "Conditions", "Cost", "Properties"],
        ["MAG_TheChromatic_Staff", "Boosts", "PassivesOnEquip", "StatusOnEquip", "Rarity", "ValueUUID"],
        ["MAG_Projectile_Shoes", "DefaultBoosts", "Boosts", "PassivesOnEquip", "Rarity", "ValueUUID"],
        ["OBJ_Potion_Healing", "ObjectCategory", "UseConditions", "ValueLevel", "MinAmount", "MaxAmount"],
      ]) {
        await open(id);
        await currentCard.locator(".code th").first().waitFor();
        const names = await currentCard.locator(".code th").allTextContents();
        assert.deepEqual(names.filter(name => expected.includes(name)), expected, id);
      }
      for (const [id, burn] of [["BURNING_HELLFIRE", "6d6 火焰"], ["HAV_MAG_INFERNAL_FIRE", "1d4 火焰"]]) {
        await open(id);
        await selected(id);
        await currentCard.waitFor();
        assert.deepEqual(await page.locator(".description .damage-group:not(.derived-damage *) h3").allTextContents(),
          ["二等伤害段", "限定伤害加值"], id);
        assert.deepEqual(await allLinks.locator(".damage-value").allTextContents(), [burn, burn, "1d4 火焰"], id);
        assert.deepEqual(await allLinks.locator(".damage-timing").allTextContents(), ["施加时", "回合开始"]);
      }
      await open("ACID_ARROW");
      await selected("ACID_ARROW");
      await currentCard.waitFor();
      assert.equal(await allLinks.locator(".damage-timing").innerText(), "回合结束");
      const acidFields = await currentCard.locator("th").allTextContents();
      const tick = acidFields.indexOf("TickType");
      assert.deepEqual(acidFields.slice(tick - 1, tick + 2), ["StatusPropertyFlags", "TickType", "TickFunctors"]);
      assert.deepEqual(acidFields.slice(acidFields.indexOf("DisplayName")), [
        "DisplayName", "Icon", "Description", "DescriptionParams", "TooltipDamage", "StatusEffectOnTurn",
      ]);
      for (const id of ["BURNING", "RAGE"]) {
        await open(id);
        await selected(id);
        await currentCard.waitFor();
        if (id === "BURNING") {
          const detail = page.locator(".description");
          assert.deepEqual(await detail.locator(".damage-heading").allTextContents(),
            ["自身效果", "以此状态为条件的效果"]);
          assert.equal(await detail.locator(".damage-list.compact").count(), 0);
          const external = detail.locator(".forwarded-damage");
          assert.deepEqual(await external.locator(".damage-group h3").allTextContents(),
            ["二等伤害段", mode === "honour" ? "限定伤害加值" : "触发伤害段"]);
          assert.deepEqual(await external.locator(".damage-row").evaluateAll(rows => rows.map(row =>
            [row.querySelector(".damage-value").textContent, row.querySelector(".damage-scope").textContent])),
            [["2d8 火焰", "适用于 焚寂凝视"],
              ...["4d4 + 徒手属性调整值 钝击", "4d4 火焰", "4d4 + 徒手属性调整值 钝击", "4d4 火焰"]
                .map(value => [value, "适用于 多重攻击"]),
              ["1d4 穿刺", mode === "honour" ? "适用于 引火者" : "适用于 烈火焚身"],
              ["1d4 挥砍", mode === "honour" ? "适用于 巨龙之握" : "适用于 烈火焚身"]]);
        }
        const phases = ["OnApplyFunctors", "Boosts", "TickType"];
        if (id === "RAGE") phases.push("OnRemoveFunctors");
        const names = await currentCard.locator("th").allTextContents();
        assert.deepEqual(names.filter(name => phases.includes(name)), phases, id);
        if (id === "BURNING") {
          const gaze = page.locator(".damage-scope button").filter({ hasText: "焚寂凝视" });
          assert.equal(await gaze.locator(".icon").count(), 1);
          const code = await gaze.getAttribute("title");
          await gaze.click();
          await selected(code);
        }
      }
      await open("CHILLED");
      await selected("CHILLED");
      await currentCard.waitFor();
      assert.deepEqual(await page.locator(".forwarded-damage .damage-value").allTextContents(),
        ["4d4 + 徒手属性调整值 钝击", "4d4 寒冷", "4d4 + 徒手属性调整值 钝击", "4d4 寒冷"]);
      await open("Target_MainHandAttack");
      await selected("Target_MainHandAttack");
      await allLinks.first().waitFor();
      assert.doesNotMatch((await allLinks.allTextContents()).join(" "), /至少/);
      const cleave = "Zone_MAG_Automaton_Human_Steelwatcher_HellfireCleave";
      await open(cleave);
      await selected(cleave);
      await allLinks.first().waitFor();
      const damageText = (await allLinks.allTextContents()).join(" ");
      assert.doesNotMatch(damageText, /SpellSuccess|SpellFail|SpellProperties/);
      assert.match(damageText, /2d6 火焰/);
      assert.doesNotMatch(damageText, /÷ 2 火焰/);
      await open("Target_Dip");
      await selected("Target_Dip");
      await currentCard.waitFor();
      assert.match(await currentCard.innerText(), /GROUND:DealDamage/);
      assert.equal(await allLinks.count(), 0);
      await open("Target_HeatMetal");
      await selected("Target_HeatMetal");
      const heat = mechanisms.first();
      await heat.waitFor();
      assert.equal(await conditions.count(), 0);
      assert.doesNotMatch(await heat.innerText(), /是角色/);
      const target = await browser.newPage();
      await target.goto(new URL(await heat.getAttribute("href"), page.url()).href);
      await target.locator('article[data-node="full"].pinned').waitFor({timeout:5000});
      await target.close();
      for (const [id, expected] of [
        ["Projectile_ArrowOfDragonSlaying", "远程主手"],
        ["Target_FlurryOfBlows", "徒手伤害 钝击"],
      ]) {
        await open(id);
        await selected(id);
        await currentCard.waitFor();
        if (id === "Projectile_ArrowOfDragonSlaying") {
          assert.deepEqual(await links.locator(".damage-value").allTextContents(), [expected, expected], id);
          await currentCard.locator(".using-row [aria-expanded]").click();
        }
        assert.deepEqual(await links.locator(".damage-value").allTextContents(), [expected, expected], id);
      }
      await open("Zone_WintersBreath_Elemental_Water");
      await selected("Zone_WintersBreath_Elemental_Water");
      await currentCard.waitFor();
      assert.deepEqual(await allLinks.locator(".damage-value").allTextContents(), ["4d6 寒冷"]);
      assert.match(await currentCard.innerText(), /SpellFail/);
      await open("Projectile_HailOfThorns");
      await selected("Projectile_HailOfThorns");
      await currentCard.waitFor();
      const thorns = allLinks.filter({ hasText: "穿刺" });
      assert.deepEqual(await thorns.locator(".damage-value").allTextContents(), ["1d10 穿刺"]);
      assert.equal(await page.locator(".damage-row").filter({ has: thorns }).locator(".damage-condition").count(), 0);
      assert.match(await currentCard.innerText(), /SHIELD_MASTER/);
      await open("Target_PommelStrike");
      await selected("Target_PommelStrike");
      await currentCard.waitFor();
      assert.deepEqual(await links.locator(".damage-value").allTextContents(), ["临时武器 钝击", "临时武器 钝击"]);
      assert.equal(await conditions.count(), 0);
      await open("Projectile_IceKnife");
      await selected("Projectile_IceKnife");
      await currentCard.waitFor();
      assert.deepEqual(await links.locator(".damage-value").allTextContents(), ["1d10 穿刺", "2d6 寒冷"]);
      assert.equal(await conditions.innerText(), "<敏捷>豁免失败（DC = 来源法术 DC）");
      await open("Target_Smite_Divine");
      await selected("Target_Smite_Divine");
      await currentCard.waitFor();
      assert.deepEqual(await conditions.allTextContents(),
        ["不具有<邪魔>标签 且 不具有<不死生物>标签", "具有<邪魔>标签", "具有<不死生物>标签"]);
      await open("DIPPED_FIRE");
      await selected("DIPPED_FIRE");
      await currentCard.waitFor();
      assert.match(
        await currentCard.locator(".hit").first().innerText(),
        /^WeaponDamage\(/,
      );
      assert.match(await mechanisms.first().getAttribute("href"), /key=Dip$/);
      assert.equal(await mechanisms.first().innerText(), "限定伤害加值");
      assert.equal(await links.first().locator(".damage-value").innerText(), "1d4 火焰");
      const hammer = "template:596202a9-7d6b-4bcf-8748-dbf6aa55b002";
      const weaponCode = "MAG_PHB_DwarvenThrower_Warhammer";
      const marker = "MAG_DWARVEN_THROWER_TECHNICAL";
      const cites = page.locator('.citation[aria-label="引用"]');
      const citedBy = page.locator('.citation[aria-label="被引用"]');
      const crimson = "MAG_THE_CRIMSON_VICIOUS";
      await open(crimson);
      await selected(crimson);
      await page.locator(".sources .peek").click();
      const mount = await page.locator(".sources .citation-preview").innerText();
      assert.match(mount, /StatusList/);
      assert.doesNotMatch(mount, /WeaponDamage/);
      assert.equal(await citedBy.count(), 0);
      if (mode === "honour")
        assert.match(await page.locator(".forwarded-damage").innerText(), /7 穿刺/);
      await page.locator('.sources [title="MAG_TheCrimson_Shortsword"]').click();
      await selected("MAG_TheCrimson_Shortsword");
      await page.locator('.derived [title="' + crimson + '"]').waitFor();
      assert.equal(await cites.count(), 0);
      await open("template:5dc55fa5-40df-4e67-ab78-d9320176e614");
      await selected("MAG_Kuotoa_Lightning_Spear");
      const thrown = page.locator(".derived-damage .damage-row.scoped");
      await thrown.waitFor();
      const conditionBox = await thrown.locator(".damage-condition").boundingBox();
      const scopeBox = await thrown.locator(".damage-scope").boundingBox();
      assert.ok(conditionBox.width > 130);
      assert.ok(scopeBox.y >= conditionBox.y + conditionBox.height);
      const shoes = "MAG_PROJECTILE_SHOES_TECHNICAL";
      await open(shoes);
      await selected(shoes);
      const sources = page.locator(".sources");
      await sources.locator('[title="MAG_Projectile_Shoes"]').waitFor();
      assert.doesNotMatch(await citedBy.innerText(), /飞索鞋/);
      assert.equal(await citedBy.locator(".actions").count(), 0);
      assert.deepEqual(await allLinks.locator(".damage-value").allTextContents(), ["2d4 心灵"]);
      assert.equal(await conditions.count(), 0);
      const scope = page.locator(".damage-scope");
      assert.deepEqual(await scope.locator(":scope > button > span:last-child, .scope-options > button > span:last-child").allTextContents(),
        ["临时近战武器", "心灵遥控", "伟力推动", "投掷"]);
      const variants = scope.locator(".scope-options").filter({ hasText: "心灵遥控" });
      const trigger = variants.locator(":scope > button");
      await trigger.scrollIntoViewIfNeeded();
      const initial = await scope.boundingBox();
      await trigger.click();
      await variants.getByRole("button", { name: "Throw_Telekinesis_6", exact: true }).waitFor();
      assert.deepEqual(await scope.boundingBox(), initial);
      const popup = variants.locator(".scope-panel:popover-open");
      await popup.waitFor();
      await page.keyboard.press("Escape");
      await popup.waitFor({ state: "hidden" });
      await trigger.click();
      await trigger.click();
      await popup.waitFor({ state: "hidden" });
      const toggle = citedBy.locator(".source-toggle");
      const caption = await toggle.innerText();
      const box = await toggle.boundingBox();
      await toggle.click();
      assert.equal(await toggle.innerText(), caption);
      assert.deepEqual(await toggle.boundingBox(), box);
      assert.equal(await citedBy.locator(".citation-pair").count(), 11);
      assert.equal(await citedBy.locator(".citation-pair em").count(), 11);
      await toggle.click();
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
      assert.deepEqual(await toggle.boundingBox(), box);
      await toggle.click();
      const firstEye = citedBy.locator(".peek").first();
      await firstEye.click();
      const panel = citedBy.locator(".citation-preview");
      const bounds = await panel.boundingBox();
      assert.doesNotMatch(await panel.innerText(), /Throw_ImprovisedWeapon/);
      const pairs = citedBy.locator(".citation-pair");
      assert.ok(bounds.y > (await pairs.first().boundingBox()).y);
      assert.ok(bounds.y < (await pairs.nth(2).boundingBox()).y);
      await firstEye.press("Escape");
      assert.equal(await panel.count(), 0);
      await firstEye.click();
      await citedBy.getByRole("button", { name: "关闭速览" }).click();
      assert.ok(await firstEye.evaluate(el => document.activeElement === el));
      await citedBy.locator('[title="Throw_Telekinesis"]').click();
      await selected("Throw_Telekinesis");
      const derived = page.locator(".derived");
      await open(hammer);
      await selected(weaponCode);
      await page.locator(".root-template .code-id").filter({ hasText: marker }).waitFor();
      assert.equal(await cites.locator('[title="Throw_Throw"]').count(), 0);
      await derived.getByRole("button", { name: "速览 " + marker, exact: true }).click();
      assert.equal(await derived.locator("code strong").innerText(), marker);
      await derived.locator('[title="' + marker + '"]').click();
      await selected(marker);
      await sources.locator('[title="' + weaponCode + '"]').waitFor();
      assert.equal(await citedBy.locator('[title="Throw_Throw_Bugbear"]').count(), 0);
      await citedBy.getByRole("button", { name: "速览 Throw_Throw", exact: true }).click();
      const snippet = citedBy.locator(".citation-preview");
      const clauses = await snippet.innerText();
      assert.ok(await snippet.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      assert.match(clauses, /SpellSuccess/);
      assert.equal(await snippet.locator(".preview-field").count(), 1);
      assert.match(clauses, /1d8/i);
      assert.match(clauses, /2d8/i);
      assert.doesNotMatch(clauses, /HUNTERS_MARK|ELEMENTAL_CLEAVER/);
      assert.deepEqual(await snippet.locator("code strong").allTextContents(), [marker, marker]);
      const forwarded = page.locator(".forwarded-damage .damage-amount");
      assert.deepEqual(await page.locator(".forwarded-damage .damage-condition").allTextContents(),
        ["目标体型为<无>、<微型>、<小型>或<中型>", "目标体型为<大型>、<巨型>或<超巨型>"]
          .map(size => "来源具有<矮人>标签 且 投掷物具有矮人投手状态 且 " + size));
      assert.deepEqual(await forwarded.locator(".damage-value").allTextContents(), ["1d8 钝击", "2d8 钝击"]);
      const jump = page.locator(".forwarded-damage h3 a[data-damage-link]");
      assert.equal(await jump.innerText(), "三等伤害段");
      const q = new URLSearchParams(new URL(await jump.getAttribute("href"), page.url()).hash.slice(1));
      assert.deepEqual(["source", "ref", "node", "formula", "channel"].map(k => q.get(k)),
        ["Throw_Throw", "SpellSuccess#7", "restricted", "DealDamage(ExcludeDamageBonus)", "throw"]);
      assert.deepEqual(q.getAll("hit").map(x => JSON.parse(x)[1]), ["SpellSuccess#8"]);
      const peekWeapon = sources.getByRole("button", { name: "速览 " + weaponCode, exact: true });
      await peekWeapon.click();
      assert.match(await sources.locator(".citation-preview").innerText(), /StatusList.*MAG_DWARVEN_THROWER_TECHNICAL/s);
      await peekWeapon.click();
      await citedBy.getByRole("button", { name: "速览 Throw_Throw", exact: true }).click();
      assert.equal(await snippet.count(), 0);
      await selected(marker);
      await citedBy.locator('[title="Throw_Throw"]').click();
      await selected("Throw_Throw");
      await currentCard.waitFor();
      assert.deepEqual(await page.locator(".crumb").evaluateAll(nodes =>
        nodes.map(node => node.dataset.id).slice(-3)), [hammer, marker, "Throw_Throw"]);
      await cites.locator(".source-toggle").click();
      const funnel = cites.locator(".filter-toggle");
      assert.equal(await cites.locator("input").count(), 0);
      await funnel.click();
      await cites.locator("input").fill(marker);
      assert.equal(await cites.locator(".citation-pair").count(), 1);
      await funnel.click();
      assert.equal(await cites.locator("input").count(), 0);
      for (const id of ["HUNTERS_MARK", "ELEMENTAL_CLEAVER_ACID", marker])
        await cites.locator('[title="' + id + '"]').waitFor();
      assert.equal(await links.count(), 10);
      assert.deepEqual(await page.locator(".description .damage-group:not(.derived-damage *)").evaluateAll(groups =>
        groups.map(group => [group.querySelector("h3").textContent, group.querySelectorAll(".damage-row").length])),
        [["一等伤害段", 1], ["二等伤害段", 3], ["三等伤害段", 18]]);
      assert.equal(await page.locator(".description .damage-row:not(.derived-damage *):visible").count(), 22);
      const mark = conditions.filter({hasText:"猎人印记猎物"});
      assert.ok((await mark.getAttribute("title")).includes("HasStatus"));
      assert.equal(await mark.textContent(), "投掷物具有<投掷>属性 且 目标具有来自来源的猎人印记猎物状态");
      assert.equal(await conditions.locator('[title^="ELEMENTAL_CLEAVER_"]').count(), 5);
      for (const [id, name] of [[marker, "矮人投手"], ["MAG_PROJECTILE_SHOES_TECHNICAL", "飞索鞋"],
        ["HUNTERS_MARK", "猎人印记猎物"], ["MAG_LIGHTNING_THROW", "投掷：闪电伤害"]]) {
        const chip = conditions.locator('[title="' + id + '"]').first();
        assert.equal(await chip.textContent(), name);
        assert.equal(await chip.locator(".icon").count(), 1);
      }
      assert.ok(await links.evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1)));
      assert.deepEqual(
        await page.locator('.description .damage-amount[title="矮人投手·投掷"] .damage-value').allTextContents(),
        ["1d8 钝击", "2d8 钝击"],
      );
      const hits = (await currentCard.locator(".hit").allTextContents()).join(";");
      assert.doesNotMatch(hits, /GROUND:/);
      assert.match(hits, /MAG_PROJECTILE_SHOES_TECHNICAL/);
      assert.ok(await allLinks.count() > await links.count());
      await conditions.locator('[title="' + marker + '"]').first().click();
      await selected(marker);
      await sources.locator('[title="' + weaponCode + '"]').click();
      await selected(weaponCode);
      await open("TotemSpirit_Bear");
      await selected("TotemSpirit_Bear");
      assert.match(await page.locator(".hero small").textContent(), /野蛮人/);
      await open("Throw_Throw");
      await selected("Throw_Throw");
      await directory();
      assert.deepEqual(await page.locator(".group-heading span").allTextContents(),
        ["物品", "武器", "防具", "动作", "被动", "反应", "状态", "地表", "角色"]);
      for (const label of ["动作", "非法术", "投掷 Throw"])
        await page.locator(".group-heading span").filter({hasText:new RegExp("^" + label + "$")}).click();
      const throwEntry = page.locator('.results [title="Throw_Throw"]');
      await throwEntry.waitFor();
      assert.equal(await throwEntry.locator(".variant-count").count(), 0);
      await search.fill("轰鸣剑");
      const classSpell = page.locator('.results [title="Target_BoomingBlade_ClassSpell"]');
      await classSpell.waitFor();
      await page.locator('.results [title="Target_BoomingBlade"] .unusual').waitFor();
      assert.equal(await classSpell.locator(".unusual").count(), 0);
      await search.fill("Target_BoomingBlade");
      await page.locator('.results [title="Target_BoomingBlade"]').waitFor();
      await search.fill("灵能过载");
      for (const id of ["Shout_MF_PsionicOverload", "Shout_TAD_PsionicOverload"]) {
        const row = page.locator('.results [title="' + id + '"]');
        await row.waitFor();
        assert.deepEqual(await row.locator("small").allTextContents(), [id]);
      }
      for (const [id, path] of [
        ["DEC_HAG_Tea_Pot_A", ["物品", "其他"]],
        ["ARM_ChainShirt_Shar", ["防具", "身体", "中甲"]],
        ["ARM_Helmet_Leather_1", ["防具", "头部", "轻甲"]],
        ["UNI_Gloves_Daisy", ["防具", "手套", "中甲"]],
        ["UNI_CRE_HatcheryBoots", ["防具", "靴子", "无甲"]],
        ["CONS_GEN_Food_Plate_Roast_Beef_Joint_A", ["物品", "营地补给", "食物"]],
        ["CONS_Drink_Valuable_Marsember_Ice_Wine", ["物品", "营地补给", "饮品"]],
        ["CONS_FOOD_Vegetable_Horseradish_A", ["物品", "营地补给", "其他"]],
        ["UNI_WYR_SharessCaress_RoomsKey", ["物品", "钥匙"]],
        ["LOOT_Dye_BlackBlue_01", ["物品", "染料"]],
        ["MAG_BasicEnchanted_Quarterstaff", ["武器", "近战", "长棍"]],
      ]) {
        await search.fill(id==="MAG_BasicEnchanted_Quarterstaff"?"马友夫初始法杖":id);
        await page.locator('.results [title="' + id + '"]').waitFor();
        assert.deepEqual(await page.locator(".group-heading span").allTextContents(), path);
        if (path.at(-1) === "其他") {
          await page.locator(".group-heading").last().hover();
          assert.equal(await page.locator("#category-basis").count(), 0);
          await page.mouse.move(0, 0);
        }
      }
      const club = page.locator(".group-heading").last();
      await club.hover();
      const basis = page.locator("#category-basis");
      await basis.waitFor();
      assert.equal(await basis.innerText(), "Stats 继承链中直接继承 _BaseWeapon 的是 WPN_Quarterstaff");
      await club.press("Escape");
      await basis.waitFor({ state: "hidden" });
      await search.fill("GRN_StrangeLoot_B");
      await page.locator('.results [title="GRN_StrangeLoot_B"]').waitFor();
      const explosives = page.locator(".group-heading").filter({ hasText: "爆炸物" });
      await explosives.hover();
      await basis.waitFor();
      assert.match(await basis.innerText(), /ProjectileSpell.*ExplosionProjectile.*ItemProjectileSpell.*ConstellationConfigName = Grenade/);
      await explosives.press("Escape");
      await search.fill("Shout_Dash_BonusAction");
      await page.locator('.results [title="Shout_Dash_BonusAction"]').click();
      await selected("Shout_Dash_BonusAction");
      assert.equal(await page.locator('.results [title="TotemSpirit_Eagle"]').count(), 0);
      await directory();
      await search.fill("法术反制");
      for (const id of ["Target_Counterspell", "Interrupt_Counterspell"])
        await page.locator('.results [title="' + id + '"]').waitFor();
      await search.fill("Interrupt_MAG_Shield_HarpersAmulet");
      assert.equal(await page.locator('.results [title="Interrupt_MAG_Shield_HarpersAmulet"]').count(), 2);
      assert.equal(await page.locator(".group-heading em").first().textContent(), "1");
      await search.fill("Interrupt_Counterspell");
      await page.locator('.results [title="Interrupt_Counterspell"]').click();
      await selected("Interrupt_Counterspell");
      await directory();
      await page.locator('.results [title="Interrupt_CounterSpell_MindFlayer"] .unusual').waitFor();
      assert.equal(await page.locator(".hero .unusual").count(), 0);
      await search.fill("");
      await search.fill("WPN_MagicStaff");
      await page.locator('.results [title="WPN_MagicStaff"]').click();
      await selected("WPN_MagicStaff");
      const refs = page.locator('[aria-label="引用模板"]');
      assert.equal(await refs.locator("button[title]").count(), 4);
      assert.match(await refs.innerText(), /指定模板/);
      for (const [code, label] of [
        ["WPN_HUM_Magicstaff_Lorroakan_A", "洛若坎的法杖"],
        ["WPN_HUM_Cazador_Staff_A", "卡扎多尔的法杖"],
      ]) {
        await refs.locator('button[title="'+code+'"]').click();
        await selected(code);
        assert.equal(await page.locator(".hero h1").innerText(),label);
        await page.locator(".hero .unusual").waitFor();
        await page.locator(".code > header .code-id").filter({hasText:"WPN_MagicStaff"}).first().click();
        await selected("WPN_MagicStaff");
      }
      await open("template:9ed52ea6-0f17-4c94-b3b2-157ff1551dfc");
      await selected("WoodWoad_Dryad_ConjureWoodlandBeings");
      for (const [id, label, file] of [
        ["WPN_Club_WoodWoad_Conjure", "武器属性", "Weapon"],
        ["ARM_WoodWoad_Shield", "防具属性", "Armor"],
      ]) {
        const link = derived.locator('button[title="' + id + '"]');
        assert.equal(await link.locator("small").innerText(), label);
        assert.equal(await link.locator("small").getAttribute("title"), file + ".txt · Stats");
        assert.equal(await link.locator(".icon").innerText(), "");
      }
      for (const stats of ["WPN_Club_WoodWoad_Conjure", "WPN_WoodWoad_Club"]) {
        await open(stats);
        await selected(stats);
        assert.match(await refs.innerText(), /指定模板/);
        const branch = refs.locator('button[title="WPN_Wood_Woad_Club"]');
        assert.match(await branch.innerText(), /扭曲的树枝/);
        await branch.click();
        await selected("WPN_Wood_Woad_Club");
        await page.locator(".code > header .code-id").filter({ hasText: /^WPN_Club$/ }).first().waitFor();
        await citedBy.getByRole("button", { name: "速览 " + stats, exact: true }).click();
        const rootPreview = citedBy.locator(".citation-preview");
        assert.match(await rootPreview.innerText(), /RootTemplate/);
        assert.equal(await rootPreview.locator("code strong").innerText(), "c71e2798-31ae-4f57-8073-c6195c2e9d02");
        assert.equal((await rootPreview.innerText()).includes("继承自 WPN_WoodWoad_Club"), stats.endsWith("_Conjure"));
        await citedBy.locator('[title="' + stats + '"]').click();
        await selected(stats);
      }
      await open("OBJ_Wall_Of_Stone");
      await selected("OBJ_Wall_Of_Stone");
      assert.doesNotMatch(await refs.innerText(), /石墙术卷轴/);
      await page.locator(".code td .code-id").filter({hasText:"d13587f4"}).click();
      await selected("LOOT_SCROLL_WallOfStone");
      await page.locator(".hero h1").filter({hasText:"石墙术卷轴"}).waitFor();
      await open("template:b7543ff4-5010-4c01-9bcd-4da1047aebfc");
      await selected("CONT_GEN_AlchemyPouch");
      await page.locator(".root-template").getByText("Tagged('ALCH_INGREDIENT') or Tagged('ALCH_EXTRACT')", { exact: true }).waitFor();
      await directory();
      await search.fill("ALCH_Ingredient_Part_BehirScales");
      await page.locator('.results [title="ALCH_Ingredient_Part_BehirScales"]').click();
      await selected("ALCH_Ingredient_Part_BehirScales");
      assert.ok(await page.locator(".group-heading").filter({ hasText: "原材料" }).count());
      await page.locator(".root-template button.parent-row").click();
      await page.locator('.parent-template [data-node="Tag"] .value-annotation').filter({ hasText: "ALCH_INGREDIENT" }).waitFor();
      await directory();
      await search.fill("毛绒熊");
      await page.locator('.results [title="S_HAG_TeddyBear"]').click();
      await selected("S_HAG_TeddyBear");
      assert.equal(await page.locator('[aria-label="来源与派生"]').count(), 0);
      await page.locator("section.root-template > table").waitFor();
      assert.equal(await page.locator(".root-template > summary").count(), 0);
      await page.locator(".root-template .value-annotation").filter({hasText: "OpenClose"}).waitFor();
      await page.locator(".root-template button.parent-row").click();
      await page.locator(".code > header .code-id").filter({hasText: "Toy_TeddyBear_Clean"}).click();
      await selected("Toy_TeddyBear_Clean");
      await open("template:f528a334-bdb3-4cf1-b74c-0e08942daeb1");
      await selected("CONS_Poison_Drow");
      await page.locator('.derived [title="SurfaceDrowPoisonCloud"]').waitFor();
      assert.match(await page.locator(".derived").first().innerText(), /派生/);
      await page.locator(".root-template button.code-id").filter({hasText: "SurfaceDrowPoisonCloud"}).click();
      await selected("SurfaceDrowPoisonCloud");
      assert.equal(await page.locator(".hero h1").innerText(), "卓尔毒药云");
      await page.locator('.reactions header').getByRole('button', {name:'来源',exact:true}).click();
      await page.locator('.reactions .sources [title="CONS_Poison_Drow"]').waitFor();
      assert.equal(await page.locator('.reactions .sources .axis').innerText(), '打碎物品');
      await page.locator(".content > .code-card .root-template").first().waitFor();
      const gaps = await page.locator(".content > :visible").evaluateAll(nodes =>
        nodes.slice(1).map((node, i) => node.getBoundingClientRect().top - nodes[i].getBoundingClientRect().bottom));
      assert.ok(gaps.length >= 4 && gaps.every(gap => gap === 16), gaps.join(", "));
      await page.locator('.derived [title="POISON_DROW_CONDITION"]').waitFor();
      assert.match(await page.locator(".derived").first().innerText(), /派生/);
      assert.match(await page.locator(".root-template > table").innerText(), /SavingThrow\(Ability.Constitution, 13,/);
      await page.locator(".root-template > .parent-row").click();
      assert.match(await page.locator(".parent-template").innerText(), /SourceSpellDC\(11\)/);
      await page.locator(".root-template > table").getByRole("button", { name: "POISON_DROW_CONDITION", exact: true }).click();
      await selected("POISON_DROW_CONDITION");
      await open("Projectile_ArrowOfFire");
      await selected("Projectile_ArrowOfFire");
      await page.locator('.code td [title="SurfaceFire"]').first().click();
      await selected("SurfaceFire");
      await page.locator('.status-preview .damage-scope').filter({hasText: "焚寂凝视"}).waitFor();
      await page.locator('.citation [title="Target_Dip"]').click();
      await selected("Target_Dip");
      await directory();
      await search.fill("");
      await open("template:56e531e9-78e4-430b-bc98-611c1b1ccd08");
      await selected("CONS_Poison_Purple_Worm");
      const toggleFields = page.locator(
        "article .content > .code-card .using-row [aria-expanded]",
      );
      await toggleFields.waitFor();
      const baseHeader = page.locator(".code > header").last();
      assert.equal(await baseHeader.locator(":scope > :first-child").textContent(), "OBJ_PurpleWormPoison");
      assert.match(await baseHeader.locator("span").textContent(), /Object\.txt$/);
      const statsToggle = page.locator(".code-card > .reference-row");
      assert.match(await statsToggle.innerText(), /Stats\s*OBJ_PurpleWormPoison/);
      assert.equal(await page.locator(".code pre").filter({hasText:/using "/}).count(), 0);
      await statsToggle.click();
      assert.equal(await page.locator(".code-card .code").count(), 0);
      await statsToggle.press("Enter");
      const rootHeader = page.locator(".root-template > header");
      assert.equal(await rootHeader.locator("strong:first-child").textContent(), "CONS_Poison_Purple_Worm");
      assert.match(await rootHeader.locator("span").textContent(), /RootTemplates\/_merged\.lsf$/);
      const rootToggle = page.locator(".root-template > button.parent-row");
      assert.match(await rootToggle.innerText(), /ParentTemplateId\s*[a-f0-9-]{36}/);
      assert.equal(await page.locator(".root-template th").filter({hasText: /^ParentTemplateId$/}).count(), 0);
      assert.equal(await rootToggle.getAttribute("aria-expanded"), "false");
      await rootToggle.click();
      await page.locator(".parent-template").first().waitFor();
      assert.equal(
        await page.locator('[data-node="GameObjects"] > thead').count(),
        0,
      );
      assert.equal(await toggleFields.getAttribute("aria-expanded"), "false");
      assert.equal(await rootToggle.getAttribute("aria-expanded"), "true");
      await rootToggle.press("Enter");
      assert.equal(await page.locator(".parent-template").count(), 0);
      const template = page.locator(".root-template > table");
      await template.waitFor();
      assert.equal(
        await template
          .locator("thead > tr")
          .evaluateAll(
            (rows) =>
              rows.length > 0 &&
              rows.every(
                (row) =>
                  row.cells.length === 1 &&
                  row.cells[0].colSpan === 2 &&
                  row.cells[0].textContent.startsWith(
                    row.closest("table").dataset.node,
                  ),
              ),
          ),
        true,
      );
      assert.equal(
        await template.locator("tbody > tr").evaluateAll((rows) =>
          rows.every((row) => {
            const [key, value] = Array.from(row.cells);
            if (key.classList.contains("nested"))
              return key.colSpan === 2 && !!key.querySelector(":scope > table");
            if (key.matches("th.branch") && value.matches("td.nested:has(> table)") &&
                getComputedStyle(row).display === "grid") {
              const a = key.getBoundingClientRect(), b = value.getBoundingClientRect();
              return a.bottom <= b.top + 1 && Math.abs(a.width - b.width) < 1;
            }
            return (
              key?.tagName === "TH" &&
              value?.tagName === "TD" &&
              key.getBoundingClientRect().right <=
                value.getBoundingClientRect().left + 1
            );
          }),
        ),
        true,
      );
      assert.deepEqual(
        await template
          .locator(":scope > tbody > tr > th.branch")
          .allTextContents(),
        ["OnDestroyActions", "OnUsePeaceActions", "Scripts"],
      );
      assert.equal(
        await template
          .locator('[data-node="Script"] > tbody > tr > th.branch')
          .textContent(),
        "Parameters",
      );
      assert.equal(
        await template
          .locator('[data-node="Action"] > tbody > tr > th.branch')
          .first()
          .textContent(),
        "Attributes",
      );
      assert.equal(
        await template
          .locator('[data-node="Action"] > thead th[colspan="2"]')
          .count(),
        4,
      );
      assert.equal(
        await template
          .locator('[data-node="Parameter"] > thead th[colspan="2"]')
          .count(),
        3,
      );
      assert.match(await template.innerText(), /ProjectileSpell/);
      const actions = template.locator(
        '[data-node="OnDestroyActions"] [data-node="Action"]',
      );
      assert.equal(await actions.count(), 3);
      assert.equal(await actions.first().locator(".value-annotation").textContent(), "PlaySound");
      assert.match(await actions.first().innerText(), /26\s*PlaySound/);
      assert.ok(await actions.first().locator(".annotated-value").evaluate((row) => {
        const [number, name] = Array.from(row.children, (el) => el.getBoundingClientRect());
        const middle = (rect) => rect.top + rect.height / 2;
        return Math.abs(middle(number) - middle(name)) < 1 && number.right < name.left;
      }));
      assert.deepEqual(
        await actions
          .locator('[data-node="Attributes"]')
          .evaluateAll((nodes) =>
            nodes.map(
              (n) => n.querySelector(":scope > tbody > tr > th")?.textContent,
            ),
          ),
        ["ActivateSoundEvent", "Animation", "Animation"],
      );
      assert.match(await actions.nth(2).innerText(), /SurfacePurpleWormPoison/);
      const params = template.locator(
        '[data-node="Script"] [data-node="Parameters"] [data-node="Parameter"]',
      );
      assert.equal(await params.count(), 3);
      assert.match(
        await params.nth(2).innerText(),
        /Projectile_Toxin_Destroy_PurpleWorm/,
      );
      assert.deepEqual(await template.locator(".code-id").allTextContents(), [
        "SurfacePurpleWormPoison",
        "TOXIN_PURPLEWORM",
        "Projectile_Toxin_Destroy_PurpleWorm",
      ]);
      assert.equal(await page.locator(".code.inherited").count(), 0);
      await toggleFields.click();
      const inherited = page.locator(".code.inherited");
      await inherited.first().waitFor();
      const card = page.locator("article .content > .code-card");
      assert.equal(await card.count(), 1);
      assert.deepEqual(
        await card
          .locator(":scope > .code")
          .evaluateAll((layers) =>
            layers
              .slice(1)
              .map(
                (layer, i) =>
                  layer.getBoundingClientRect().top -
                  layers[i].getBoundingClientRect().bottom,
              ),
          ),
        [0, 0],
      );
      assert.deepEqual(
        await inherited.locator("header .code-id").allTextContents(),
        ["_Poison", "_BaseItem"],
      );
      assert.doesNotMatch(
        (await inherited.locator("header").allTextContents()).join(""),
        /继承字段/,
      );
      const keys = await inherited.locator("th").allTextContents();
      assert.equal(new Set(keys).size, keys.length);
      assert.ok(!keys.includes("ValueLevel"));
      assert.equal(
        await inherited
          .locator("tr")
          .filter({ hasText: /Weight/ })
          .locator("td")
          .textContent(),
        "0.2",
      );
      await toggleFields.click();
      assert.equal(await inherited.count(), 0);
      assert.equal(await page.locator(".using-row .code-id").count(), 0);
      await toggleFields.click();
      await inherited.locator("header .code-id").filter({ hasText: /^_Poison$/ }).click();
      await selected("_Poison");
      await toggleFields.click();
      await inherited.locator("header .code-id").filter({ hasText: /^_BaseItem$/ }).click();
      await selected("_BaseItem");
      await page
        .locator('.trail button[data-id="template:56e531e9-78e4-430b-bc98-611c1b1ccd08"]')
        .click();
      await selected("CONS_Poison_Purple_Worm");
      await toggleFields.waitFor();
      assert.equal(await inherited.count(), 0);
      await open("MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE");
      await selected("MAG_CHARGED_LIGHTNING_DISCHARGE_DAMAGE");
      await toggleFields.click();
      await inherited.first().waitFor();
      const names = await inherited.locator("th").allTextContents();
      assert.ok(names.includes("DisplayName"));
      for (const name of ["Boosts", "Passives", "TickFunctors"])
        assert.ok(!names.includes(name));
      await open("Interrupt_Smite_Divine");
      await selected("Interrupt_Smite_Divine");
      await page.locator(".code header strong").first().waitFor();
      assert.deepEqual(
        await page.locator(".code header b").allTextContents(),
        mode === "honour" ? ["荣誉覆盖"] : [],
      );
      if (mode === "honour") {
        await page.locator(".code .using-row .code-id").first().click();
        assert.match(
          await page.locator(".code:focus header span").textContent(),
          /Shared\.pak .*\/Interrupt\.txt$/,
        );
      }
      await open("ELEMENTAL_WEAPON_ACID");
      await selected("ELEMENTAL_WEAPON_ACID");
      const summary = page.locator(".sources .source-toggle");
      if (await page.locator(".sources .source-toggle[aria-expanded=false]").count())
        await summary.click();
      await page
        .locator('.sources button[title="Target_ElementalWeapon_Acid"]')
        .click();
      const labels = page.locator(".trail .crumb-label");
      const types = page.locator(".trail .crumb-type");
      await selected("Target_ElementalWeapon_Acid");
      assert.deepEqual(await labels.allTextContents(), [
        "元素武器",
        "元素武器：强酸",
      ]);
      assert.deepEqual(await types.allTextContents(), ["状态", "技能"]);
      assert.ok(
        await page
          .locator(".crumb-text")
          .evaluateAll((items) =>
            items.every(
              (item) =>
                item.lastElementChild.getBoundingClientRect().top >=
                item.firstElementChild.getBoundingClientRect().bottom,
            ),
          ),
      );
      await page
        .locator('.trail button[data-id="ELEMENTAL_WEAPON_ACID"]')
        .click();
      await selected("ELEMENTAL_WEAPON_ACID");
      if (await summary.count()) await summary.click();
      await choose("2");
      for (const [label, element] of [
        ["寒冷", "COLD"],
        ["火焰", "FIRE"],
        ["雷鸣", "THUNDER"],
        ["闪电", "LIGHTNING"],
        ["强酸", "ACID"],
      ]) {
        await choose(label);
        await selected("ELEMENTAL_WEAPON_" + element + "_2");
        assert.deepEqual(
          await page
            .locator('.variants [aria-label="变体"] button')
            .allTextContents(),
          ["基础", "2"],
        );
      }
      await open("Target_EnsnaringStrike");
      await selected("Target_EnsnaringStrike");
      assert.deepEqual(
        await page.locator(".variants .axis").allTextContents(),
        ["施放方式", "环位"],
      );
      assert.equal(
        await page.locator(".variants .tabs:not(:has(button))").count(),
        0,
      );
      await page.locator('.derived .peek[aria-label="速览 ENSNARING_STRIKE"]').click();
      assert.match(await page.locator('.derived .citation-preview').innerText(), /ApplyStatus\(ENSNARING_STRIKE/);
      await page.locator('.tabs [title="ENSNARING_STRIKE"]').click();
      await selected("ENSNARING_STRIKE");
      assert.equal(await page.locator(".hero h1").textContent(), "捕获");
      assert.doesNotMatch(await page.locator(".hero").innerText(), /Ensnared/);
      assert.equal(await page.locator(".hero small").textContent(), "状态");
      assert.equal(await page.locator(".description h2").count(), 0);
      const source = page.locator(
        '.sources button[title="Target_EnsnaringStrike"]',
      );
      if (await page.locator(".sources .source-toggle[aria-expanded=false]").count())
        await page.locator(".sources .source-toggle").click();
      await source.waitFor();
      assert.equal(await page.locator('.sources button[title="Projectile_EnsnaringStrike"]').count(), 0);
      assert.equal(await page.locator('.sources .variant-count').count(), 0);
      await open("Throw_Throw");
      await selected("Throw_Throw");
      await open("ENSNARING_STRIKE");
      await selected("ENSNARING_STRIKE");
      await source.click();
      await selected("Target_EnsnaringStrike");
      await page.locator('.derived .peek[aria-label="速览 ENSNARING_STRIKE"]').click();
      assert.match(await page.locator('.derived .citation-preview').innerText(), /ApplyStatus\(ENSNARING_STRIKE/);
      await page.locator('.tabs [title="ENSNARING_STRIKE"]').click();
      await selected("ENSNARING_STRIKE");
      assert.equal(await page.locator(".choices").count(), 0);
      assert.equal(await page.locator(".variants button").count(), 6);
      await choose("3环");
      await selected("ENSNARING_STRIKE_3");
      assert.equal(await page.locator('.sources .variant-count').count(), 0);
      await page.locator('.sources button[title="Projectile_EnsnaringStrike_3"]').waitFor();
      await choose("2环");
      await selected("ENSNARING_STRIKE_2");
      await page.locator('.sources button[title="Target_EnsnaringStrike_2"]').waitFor();
      await choose("3环");
      await selected("ENSNARING_STRIKE_3");
      assert.equal(
        await page.locator(".variants [aria-label=施放方式]").count(),
        0,
      );
      await page.reload();
      await page
        .locator('.trail button[data-id="Target_EnsnaringStrike"]')
        .click();
      await selected("Target_EnsnaringStrike");
      await choose("3环");
      await selected("Target_EnsnaringStrike_3");
      assert.equal(
        await page.locator('.choices [title="ENSNARING_STRIKE_2"]').count(),
        1,
      );
      await choose("远程");
      await selected("Projectile_EnsnaringStrike_3");
      assert.equal(
        await page.locator('.choices [title="ENSNARING_STRIKE_3"]').count(),
        1,
      );
      for (const [id, effect] of [
        ["Target_EnsnaringStrike_2", "ENSNARING_STRIKE_2"],
        ["Projectile_EnsnaringStrike_3", "ENSNARING_STRIKE_3"],
      ]) {
        await open(effect);
        await selected(effect);
        assert.equal(await page.locator(".hero small").textContent(), "状态");
        assert.doesNotMatch(await page.locator(".hero").innerText(), /来自/);
        if (await page.locator(".sources .source-toggle[aria-expanded=false]").count())
          await page.locator(".sources .source-toggle").click();

        await page.locator('.sources button[title="' + id + '"]').first().waitFor();
      }
      for (const [owner, effect, ...steps] of [
        ["MAG_TheChromatic_Staff", "Projectile_MAG_Legendary_Chromatic_MelfAcidArrow",
          "MAG_LEGENDARY_CHROMATIC_ATTUNEMENT_ACID", "Shout_MAG_TheChromatic_AcidAttunement",
          "Shout_MAG_TheChromatic_ChromaticAttunement"],
        ["MAG_EndGameCaster_Cape_A", "ABSORB_ELEMENTS_ACTIVE",
          "Interrupt_AbsorbElements", "Absorb_Elements_Passive"],
      ]) {
        await open(effect);
        await selected(effect);
        assert.deepEqual(await page.locator(".relations .axis").filter({hasText: /^(来源|派生)$/}).allTextContents(),
          effect === "ABSORB_ELEMENTS_ACTIVE" ? ["来源"] : ["来源", "派生"]);
        const rootLink = page.locator('.sources button[title="' + owner + '"]');
        for (const step of [...steps, owner]) {
          if (await page.locator(".sources .source-toggle[aria-expanded=false]").count())
            await page.locator(".sources .source-toggle").click();
          if (step !== owner) assert.equal(await rootLink.count(), 0);
          await page.locator('.sources button[title="' + step + '"]').click();
          await selected(step);
        }
        assert.equal(await rootLink.count(), 0);
      }
      await open("ACID_ARROW_4");
      await selected("ACID_ARROW_4");
      await choose("5环");
      await selected("ACID_ARROW_5");
      await open("MOONBEAM_AURA_4");
      await selected("MOONBEAM_AURA_4");
      await choose("6环");
      await selected("MOONBEAM_AURA_6");
      await open("Target_Command_Container");
      await selected("Target_Command_Container");
      await page
        .locator(".variants button")
        .filter({ hasText: "立定" })
        .waitFor();
      assert.equal(
        await page.locator(".variants .tabs:not(:has(button))").count(),
        0,
      );
      await open("Target_Command_Halt");
      await selected("Target_Command_Halt");
      await choose("丢弃");
      await selected("Target_Command_Drop");
      assert.equal(await page.locator(".trail").count(), 0);
      const directIds = () =>
        page
          .locator(".choices button:not(.peek)")
          .evaluateAll((nodes) => nodes.map((n) => n.title).sort());
      const preview = page.getByRole("region", { name: "物品技能" });
      await open("template:0177208c-b7f1-4bac-8238-4a67686b9f9e");
      await selected("CONT_Barrel_Alcohol_A_002");
      assert.equal(await page.locator("summary").filter({ hasText: "脚本参数" }).count(), 0);
      const checkConfigOrder = async () => {
        const keys = page.locator('[data-node="GameObjects"] > tbody > tr > th');
        await keys.filter({ hasText: "ConstellationConfigGlobalParameters" }).first().waitFor();
        const names = (await keys.allTextContents()).map(x => x.trim());
        const i = names.indexOf("ConstellationConfigName");
        assert.ok(i >= 0);
        assert.equal(names[i+1], "ConstellationConfigGlobalParameters");
        const styles = await keys.evaluateAll(nodes => nodes.map(node => {
          const { backgroundColor, color, fontWeight } = getComputedStyle(node);
          return [backgroundColor, color, fontWeight];
        }));
        if (await keys.nth(i + 1).evaluate(key => key.nextElementSibling.querySelector(".empty-list") !== null))
          assert.deepEqual(styles[i + 1], styles[i]);
        else
          assert.notDeepEqual(styles[i + 1], styles[i]);
        assert.ok(names.indexOf("DisplayName") > i+1);
      };
      await open("template:278271f9-3fbc-4cf7-a5dc-b36527f521b2");
      await selected("GRN_Bomb_A");
      const controlsViewport = page.viewportSize();
      await page.setViewportSize({ width: 1440, height: 850 });
      const controls = page.locator(".modes button, .search-mode button[aria-pressed]");
      const heights = await controls.evaluateAll(nodes => nodes.map(n => n.offsetHeight));
      assert.equal(heights.length, 4);
      assert.ok(heights[0] > 0 && heights.every(h => h === heights[0]), heights.join(", "));
      const selectedMode = page.locator('.search-mode button[aria-pressed="true"]');
      const fill = () => selectedMode.evaluate(n => getComputedStyle(n).backgroundColor);
      const selectedFill = await fill();
      await selectedMode.hover();
      assert.equal(await fill(), selectedFill);
      await page.setViewportSize(controlsViewport);
      const bombEffect = page.locator('.item-skills .effect-heading').filter({ has: page.locator('[title="Projectile_Grenade_Bomb"]') }).first();
      await bombEffect.waitFor();
      assert.doesNotMatch(await bombEffect.innerText(), /Grenade\.clc/);
      const originalSize = page.viewportSize();
      for (const width of [390, 580, 800, 1000, 1440]) {
        await page.setViewportSize({ width, height: 850 });
        const sound = page.locator('[data-node="OnDestroyActions"] [data-node="Attributes"] tr')
          .filter({ hasText: "ActivateSoundEvent" }).first().locator("td");
        await sound.waitFor({ state: "attached" });
        assert.ok(await sound.evaluate(cell => {
          const root = cell.closest(".root-template");
          const action = cell.closest('[data-node="Action"]');
          const heading = action.querySelector(":scope > thead th");
          return Math.abs(heading.offsetWidth - action.offsetWidth) <= 1 &&
            cell.clientWidth >= 160 && cell.clientHeight < 100 &&
            root.scrollWidth <= root.clientWidth + 1;
        }), mode + " bomb at " + width);
      }
      await page.setViewportSize(originalSize);
      await checkConfigOrder();
      const clc = page.locator("dialog[open]");
      const showConfig = async (filename) => {
        const button = page.getByRole("button", { name: "查看 " + filename, exact: true }).first();
        assert.ok(await button.evaluate(el => {
          const style = getComputedStyle(el);
          return style.borderTopStyle === "solid" && style.backgroundColor !== "rgba(0, 0, 0, 0)";
        }));
        await button.click();
        await clc.locator("pre").waitFor();
        assert.equal(await clc.getAttribute("aria-label"), filename);
        assert.ok(await clc.locator("pre").evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      };
      await showConfig("Grenade.clc");
      assert.match(await clc.locator("pre").textContent(), /default = \[\[ExplodeOnDamage\]\]/);
      await clc.getByRole("button", { name: "Projectile_Grenade_Bomb", exact: true }).click();
      await selected("Projectile_Grenade_Bomb");
      await open("template:f06095aa-ee06-4519-af29-9582d23c194f");
      await selected("PUZ_GEN_CONST_Lever_Wall_Wood_B");
      await showConfig("Lever.clc");
      assert.match(await clc.innerText(), /game\.configs\.Lever2St/);
      await page.keyboard.press("Escape");
      await clc.waitFor({ state: "hidden" });
      await open("template:cb76d5b0-3eae-4fa5-af75-9bedd1215368");
      await selected("PUZ_SHA_Shadowquake_Item");
      await showConfig("PUZ_SHA_Shadowquake.clc");
      assert.equal(await clc.locator("pre button").count(), 6);
      await clc.getByRole("button", { name: "关闭" }).click();
      await open("template:10b6acda-aa4e-46b1-aa9a-e45ab914a28d");
      await selected("GRN_StrangeLoot_B");
      await checkConfigOrder();
      await showConfig("Grenade.clc");
      assert.equal(await clc.locator("pre button").textContent(), "Projectile_Grenade_Bomb");
      await page.keyboard.press("Escape");
      await preview.locator('[title="Projectile_VacuumBulb"]').waitFor();
      await page.locator('.root-template tr').filter({hasText:/ConstellationConfigName\s*Grenade/}).first().waitFor();
      const projectile = page.locator('[data-node="ConstellationConfigParameter"] [data-node="Value"] [data-node="Scalar"] [data-node="Scalar"] [data-node="String"] button');
      assert.equal(await projectile.innerText(),"Projectile_VacuumBulb");
      await projectile.click();
      await selected("Projectile_VacuumBulb");
      await currentCard.locator(".hit").filter({hasText:"DealDamage(1,Force)"}).waitFor();
      assert.ok(await allLinks.count());
      await page.locator('.sources button[title="GRN_StrangeLoot_B"]').waitFor();
      await open("template:0e54d347-dffa-4d13-92c0-74c82decefba");
      await selected("CONS_Hag_Heart_Of_Stone");
      assert.match(await preview.innerText(), /使用效果[\s\S]*获得毒素伤害抗性/);
      assert.doesNotMatch(await preview.innerText(), /投掷效果/);
      assert.deepEqual(await directIds(), []);
      await open("template:0138e3a4-4576-45a8-8592-85fa9adaee59");
      await selected("CONS_Potion_Gaseous_Form_A");
      const paragraphs = preview.locator(".effect-text p");
      assert.equal(await paragraphs.count(), 3);
      const headingBox = await preview.locator(".effect-heading button").boundingBox();
      const firstBox = await paragraphs.first().boundingBox();
      const nextBox = await paragraphs.nth(1).boundingBox();
      assert.equal(firstBox.x, headingBox.x);
      assert.ok(firstBox.y >= headingBox.y + headingBox.height);
      assert.ok(nextBox.y - firstBox.y - firstBox.height <= 6);
      await open("template:0e54d347-dffa-4d13-92c0-74c82decefba");
      await selected("CONS_Hag_Heart_Of_Stone");
      await preview.locator('[title="HAG_HEART_OF_STONE"]').click();
      await selected("HAG_HEART_OF_STONE");
      await open("template:56e531e9-78e4-430b-bc98-611c1b1ccd08");
      await selected("CONS_Poison_Purple_Worm");
      await page.locator(".description > .item-skills + p").waitFor();
      assert.equal(await preview.locator("code, .code-card").count(), 0);
      assert.match(await preview.innerText(), /使用效果[\s\S]*1d10[\s\S]*投掷效果/);
      assert.deepEqual(await directIds(), ["SurfacePurpleWormPoison"]);
      assert.doesNotMatch(await preview.innerText(), /涂抹/);
      assert.equal(await preview.locator(".tabs").count(), 0);
      await preview.locator(".open-skill").click();
      await selected("Projectile_Toxin_Destroy_PurpleWorm");
      assert.equal(await preview.count(), 0);
      await page.locator('.trail [data-id="template:56e531e9-78e4-430b-bc98-611c1b1ccd08"]').click();
      await selected("CONS_Poison_Purple_Worm");
      await open("template:e26f0c19-6185-43a7-b7f7-7155b936c59c");
      await selected("S_CRE_BloodOfLathander");
      assert.equal(await preview.locator(".open-skill").count(), 2);
      assert.deepEqual(await preview.locator(".passive button").evaluateAll(
        (nodes) => nodes.map((n) => n.title).sort()
      ), ["CRE_LathandersBlessing_Passive", "CRE_LathandersLight_Passive"]);
      assert.deepEqual(await directIds(), ["CRE_LathandersBlessing_Cooldown_Passive", "GROUNDED", "LEVITATE", "MAG_LATHANDERS_LIGHT_TECHNICAL"]);
      await preview.locator('[title="Target_ConcussiveSmash"]').click();
      await selected("Target_ConcussiveSmash");
      await page
        .locator(".code pre")
        .filter({ hasText: "Target_ConcussiveSmash" })
        .first()
        .waitFor();
      await open("template:0fa4bdab-9ef1-4575-b063-b3e9d359d593");
      await selected("LOOT_SCROLL_AcidArrow");
      await preview.waitFor();
      assert.equal(await page.locator(".relations").count(), 0);
      await open("BOOMING_BLADE");
      await selected("BOOMING_BLADE");
      assert.deepEqual(await directIds(), [
        "BoomingBlade_MovementSpell_Passive",
        "BoomingBlade_Movement_Passive",
      ]);
      assert.deepEqual(
        await page
          .locator(".choices button > span:not(.icon)")
          .allTextContents(),
        ["轰鸣剑", "轰鸣剑"],
      );
      await open("template:f0c7d8bb-85e9-4937-96bb-49ba69d28631");
      await selected("CONS_Potion_Antitoxin");
      assert.deepEqual(await directIds(), []);
      await preview.locator('[title="ANTITOXIN"]').waitFor();
      await preview.locator(".open-skill").click();
      await selected("Projectile_Potion_Destroy_Antitoxin");
      assert.deepEqual(await directIds(), ["ANTITOXIN"]);
      await open("template:eca393b0-3f8e-4862-814b-9e236a0d4129");
      await selected("CONS_Poison_Wyvern");
      await template.first().waitFor();
      assert.equal(await template.count(), 1);
      assert.doesNotMatch(await template.innerText(), /POISON_WYVERN/);
      await template.getByRole("button", { name: "TOXIN_WYVERN", exact: true }).click();
      await selected("TOXIN_WYVERN");
      await open("template:56e531e9-78e4-430b-bc98-611c1b1ccd08");
      await selected("CONS_Poison_Purple_Worm");
      await template
        .getByRole("button", { name: "TOXIN_PURPLEWORM", exact: true })
        .click();
      await selected("TOXIN_PURPLEWORM");
      for (const id of [
        "TOXIN_PURPLEWORM_DIPPED",
        "Toxin_PurpleWorm_Passive",
      ]) {
        await page.locator('.choices [title="' + id + '"]').click();
        await selected(id);
      }
      assert.deepEqual(await labels.allTextContents(), [
        "紫虫毒素",
        "紫虫毒素",
        "浸染紫虫毒素",
        "紫虫毒素",
      ]);
      assert.deepEqual(await types.allTextContents(), [
        "物品",
        "状态",
        "状态",
        "被动",
      ]);
      await open("template:68f342f3-8690-494f-8bd8-7086a262ed58");
      await selected("BOOK_LOW_SorcerousSundries_MagicHistory1");
      assert.doesNotMatch(await page.locator(".hero").innerText(), /Magical Histories/);
      assert.ok(await page.locator(".identity h1 + .code-actions > .copy-id").evaluate(button =>
        button.getBoundingClientRect().top >= button.parentElement.previousElementSibling.getBoundingClientRect().bottom &&
        button.scrollWidth <= button.clientWidth));
      await open("template:1e8e2d4d-904d-4367-ad28-30012915f458");
      await selected("MAG_BasicEnchanted_Quarterstaff");
      const staffId = "MAG_BasicEnchanted_Quarterstaff";
      assert.doesNotMatch(await page.locator(".hero").innerText(), /Melf's First Staff/);
      assert.equal(await page.locator(".description > code").count(), 0);
      assert.equal(await page.locator(".copy-id").getAttribute("title"), staffId);
      await directory();
      await search.fill("Melf's First Staff");
      assert.equal(await page.locator('.results [title="' + staffId + '"] .row-id').innerText(), staffId);
      await search.fill("");
      await directory();
      await selected(staffId);
      assert.match(await preview.locator(".passive").innerText(), /奥术增强.*法术豁免难度等级/s);
      assert.equal(await preview.locator(".passive .icon").count(), 0);
      assert.equal(await preview.locator(".passive + .actions button .icon").count(), 2);
      assert.doesNotMatch(await preview.locator(".actions").innerText(), /→/);
      assert.doesNotMatch(await preview.innerText(), /绿色箭矢/);
      assert.match(await page.locator(".item-skills + p").innerText(), /月光骑士/);
      await open("template:4893bf4e-97e1-48e0-ada8-6bbf115ad68b");
      await selected("DEN_TunnelStaff");
      assert.deepEqual(await directIds(), []);
      await page.locator('.passive [title="DEN_TunnelStaff_Passive"]').click();
      await selected("DEN_TunnelStaff_Passive");
      assert.deepEqual(await directIds(), ["ENSNARING_STRIKE"]);
      await page.locator('.choices [title="ENSNARING_STRIKE"]').click();
      await selected("ENSNARING_STRIKE");
      assert.deepEqual(await directIds(), []);
      await page
        .locator('.trail button[data-id="DEN_TunnelStaff_Passive"]')
        .click();
      await page.reload();
      await selected("DEN_TunnelStaff_Passive");
      assert.deepEqual(await directIds(), ["ENSNARING_STRIKE"]);
    }
  } finally {
    await browser.close();
  }
});

test("offline explorer, hidden definitions, skill selection and graph links", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1360, height: 900 },
    });
    const errors = [];
    page.on("pageerror", (e) => {
      console.error(e);
      errors.push(String(e));
    });
    page.setDefaultTimeout(5500);
    await page.goto(new URL("../dist/index.html", import.meta.url).href);
    await page.locator(".hero").waitFor();
    assert.equal(await page.locator('select[aria-label="类型"]').count(), 0);
    for (const mode of ["standard", "honour"]) {
      const root = "MAG_CHARGED_LIGHTNING";
      const effect = root + "_DISCHARGE_DAMAGE";
      await page.goto(
        new URL(
          "../dist/index.html#mode=" + mode + "&id=" + root,
          import.meta.url,
        ).href,
      );
      const bonus = page.locator(
        '.relations [title="MAG_ChargedLightning_LightningDamage_Passive"]',
      );
      const discharge = page.locator('.relations [title="' + effect + '"]');
      const passive = "MAG_ChargedLightning_LightningDischarge_Passive";
      await bonus.waitFor();
      assert.equal(
        await bonus.locator("span:not(.icon)").textContent(),
        "闪电充能伤害",
      );
      assert.equal(await discharge.count(), 0);
      await bonus.click();
      await page.locator('.trail button[data-id="' + root + '"]').click();
      await page.locator('.choices [title="' + passive + '"]').click();
      await discharge.waitFor();
      assert.equal(
        await discharge.locator("span:not(.icon)").textContent(),
        "闪电充能",
      );
      await discharge.click();
      await page.reload();
      const crumbs = page.getByRole("navigation", { name: "词条访问记录" });
      await crumbs
        .locator('[aria-current=page][data-id="' + effect + '"]')
        .waitFor();
      assert.deepEqual(
        await crumbs
          .locator("[data-id]")
          .evaluateAll((nodes) => nodes.map((n) => n.dataset.id)),
        [root, passive, effect],
      );
      assert.deepEqual(await crumbs.locator(".crumb-label").allTextContents(), [
        "闪电充能",
        "闪电爆发",
        "闪电充能",
      ]);
      for (const id of [root, passive, effect]) {
        const crumb = crumbs.locator('[data-id="' + id + '"]');
        await crumb.hover();
        const tip = crumbs.locator("[role=tooltip]:visible");
        await tip.waitFor();
        assert.equal(await tip.textContent(), id);
      }
      await page.locator(".hero h1").hover();
      await crumbs
        .locator("[role=tooltip]:visible")
        .waitFor({ state: "detached" });
      await crumbs.locator('[data-id="' + root + '"]').focus();
      await crumbs.locator("[role=tooltip]:visible").waitFor();
      await page.keyboard.press("Escape");
      await crumbs
        .locator("[role=tooltip]:visible")
        .waitFor({ state: "detached" });
      assert.equal(
        await page.locator("article .trail, .base-tab, .choices").count(),
        0,
      );
      await crumbs.locator('button[data-id="' + passive + '"]').click();
      await discharge.click();
      assert.equal(await crumbs.locator("li").count(), 3);
      await crumbs.locator('button[data-id="' + root + '"]').click();
      await page.getByRole("searchbox").fill(root);
      await page.locator('.results [title="' + root + '"]').click();
      await crumbs.waitFor({ state: "detached" });
      await page.getByRole("searchbox").fill("");
      await page.goto(
        new URL(
          "../dist/index.html#mode=" + mode + "&id=Projectile_AcidArrow_4",
          import.meta.url,
        ).href,
      );
      await page
        .locator(".hero code")
        .filter({ hasText: "Projectile_AcidArrow_4" })
        .waitFor();
      assert.equal(await crumbs.count(), 0);
    }
    await page.setViewportSize({ width: 375, height: 780 });
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=MAG_LATHANDERS_LIGHT_BLIND_AURA_TARGET_FIRST_APPLY",
        import.meta.url,
      ).href,
    );
    const mobileTrail = page.locator(".trail");
    await page
      .locator(".hero code")
      .filter({ hasText: "MAG_LATHANDERS_LIGHT_BLIND_AURA_TARGET_FIRST_APPLY" })
      .waitFor();
    assert.equal(await mobileTrail.count(), 0);
    assert.equal(await page.locator(".hero button:not(.copy-id)").count(), 0);
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=template:e26f0c19-6185-43a7-b7f7-7155b936c59c",
        import.meta.url,
      ).href,
    );
    for (const id of [
      "CRE_LathandersLight_Passive",
      "MAG_LATHANDERS_LIGHT",
      "MAG_LATHANDERS_LIGHT_BLIND_AURA_TARGET",
    ]) {
      await page.locator(':is(.passive, .relations) button[title="' + id + '"]').click();
      await mobileTrail
        .locator('[aria-current="page"][data-id="' + id + '"]')
        .waitFor();
    }
    assert.ok(
      await mobileTrail.locator("ol").evaluate((el) => {
        const visible = el.getBoundingClientRect();
        const current = el
          .querySelector("[aria-current]")
          .getBoundingClientRect();
        return (
          el.scrollWidth > el.clientWidth &&
          current.left >= visible.left - 1 &&
          current.right <= visible.right + 1
        );
      }),
    );
    await page.setViewportSize({ width: 1360, height: 900 });
    const search = page.getByRole("searchbox");
    assert.equal(await page.getByRole("switch").count(), 0);
    await search.fill("内衣");
    assert.equal(await page.locator('.results [title="TWN_TollCollector_ArmorPart_Arm_L"]').count(), 0);
    await search.fill("投掷");
    await page.locator('.results [title="Throw_Throw"]').first().waitFor();
    assert.equal(await page.locator(".results button[title]").first().getAttribute("title"), "Throw_Throw");
    await search.fill("月光骑士  纸");
    assert.equal(await page.locator('.results [title="MAG_BasicEnchanted_Quarterstaff"]').count(), 0);
    await search.fill("组织　月光骑士");
    await page.locator('.results [title="MAG_BasicEnchanted_Quarterstaff"]').waitFor();
    await search.fill("月光骑士的组织");
    await page.locator('.results [title="MAG_BasicEnchanted_Quarterstaff"]').waitFor();
    await search.fill("1e8e2d4d-904d-4367-ad28-30012915f458");
    await page.locator('.results [title="MAG_BasicEnchanted_Quarterstaff"]').waitFor();
    await search.fill("");
    const heading = (name) =>
      page.locator(".group-heading").filter({ hasText: name }).first();
    for (const [type, id] of [["被动", "TAD_Displace"], ["动作", "Zone_BreathWeapon_Fire_Cone"]]) {
      await search.fill(id);
      await page.locator('.results [title="' + id + '"]').waitFor();
      await heading(type).waitFor();
      await search.fill("");
    }
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=Interrupt_TAD_Charm",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.hero code:text-is("Interrupt_TAD_Charm")')
      .waitFor();
    assert.match(page.url(), /id=Interrupt_TAD_Charm$/);
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=Target_PiercingThrust",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.hero code:text-is("Target_PiercingThrust")')
      .waitFor();
    assert.match(page.url(), /id=Target_PiercingThrust$/);
    assert.equal(
      await page
        .locator(".variants button")
        .filter({ hasText: "灵体武器：三叉戟" })
        .count(),
      0,
    );
    const expand = page.locator(".sources .source-toggle");
    assert.match(await expand.innerText(), /等 \d+ 个/);
    assert.equal(await page.locator(".sources button[title]").count(), 0);
    await expand.click();
    assert.equal(await expand.getAttribute("aria-expanded"), "true");
    await page.locator(".sources .filter-toggle").click();
    await page.getByLabel("筛选来源", { exact: true }).fill("MAG_TheThorns_Trident");
    await page
      .locator('.sources button[title="MAG_TheThorns_Trident"]')
      .waitFor();
    assert.equal(await page.locator(".sources button[title]").count(), 1);
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=Target_PiercingThrust_SpiritualWeapon_Trident",
        import.meta.url,
      ).href,
    );
    await page
      .locator(".hero code")
      .filter({ hasText: "Target_PiercingThrust_SpiritualWeapon_Trident" })
      .waitFor();
    assert.match(page.url(), /id=Target_PiercingThrust_SpiritualWeapon_Trident$/);
    await search.fill("致命拳脚");
    await page.locator('.results [title="ARM_MartialArtsLethality_1_Passive"]').click();
    await page.locator('.hero code:text-is("ARM_MartialArtsLethality_1_Passive")').waitFor();
    await search.fill("ARM_MartialArtsLethality_1_Passive");
    assert.equal(await page.locator(".results button[title]").count(), 1);
    await search.fill("");
    for (const name of ["武器", "近战", "长剑"]) await heading(name).click();
    assert.equal(await heading("军用近战武器").count(), 0);
    const swords = await heading("长剑").locator("xpath=ancestor::div[contains(@class,'category')][1]").locator(".result-name").allTextContents();
    assert.ok(swords.length > 10);
    const pinyin = new Intl.Collator("zh-CN-u-co-pinyin", { numeric: true });
    assert.deepEqual(swords, [...swords].sort(pinyin.compare));
    await page.locator('.results [title="UNI_UND_SwordInStone_SwordReward"]').waitFor();
    await search.fill("火球术");
    await heading("3环").waitFor();
    await page.locator('.results [title="Projectile_Fireball"]').waitFor();
    await search.fill("");
    await page.locator('.results [title="UNI_UND_SwordInStone_SwordReward"]').waitFor();
    assert.equal(await heading("动作").getAttribute("aria-expanded"), "false");
    const result = (id) => page.locator('.results [title="' + id + '"]');
    await search.fill("强酸箭");
    await result("Projectile_ArrowOfAcid").click();
    await page
      .locator(".hero code")
      .filter({ hasText: "Projectile_ArrowOfAcid" })
      .waitFor();
    assert.equal(await result("Projectile_ArrowOfAcid").count(), 1);
    assert.equal(await page.locator(".hero h1").textContent(), "强酸箭");
    await result("Projectile_AcidArrow").waitFor();
    await page.waitForURL(/id=Projectile_ArrowOfAcid$/);
    assert.equal(await page.locator(".hero .copy-id + .copy-se").count(), 1);
    assert.equal(await page.locator(".hero button:not(.copy-id, .copy-se)").count(), 0);
    assert.equal(await page.locator(".hero h1").textContent(), "强酸箭");
    await search.fill("Target_MAG_WeaponAction_SilencingBlade");
    await result("Target_MAG_WeaponAction_SilencingBlade").click();
    await page
      .locator(".hero code")
      .filter({ hasText: "Target_MAG_WeaponAction_SilencingBlade" })
      .waitFor();
    await search.fill("Phalar Aluve: Shriek");
    await result("Shout_MAG_Harpers_SingingSword_Shriek").click();
    await page
      .locator(
        '.hero code:text-is("Shout_MAG_Harpers_SingingSword_Shriek")',
      )
      .waitFor();
    await search.fill("马友夫强酸箭");
    await result("Projectile_MAG_MelfsMagicArrow").waitFor();
    await result("Projectile_MAG_Legendary_Chromatic_MelfAcidArrow").waitFor();
    await result("Projectile_AcidArrow").click();
    await page.locator(".variants button").filter({ hasText: "3环" }).click();
    await page
      .locator(".description p")
      .filter({ hasText: /5d4.*3d4/ })
      .waitFor();
    assert.equal(await page.locator(".variants button").count(), 5);
    await search.fill("Projectile_AcidArrow_5");
    await result("Projectile_AcidArrow_5").click();
    await page
      .locator(".variants [aria-pressed=true]")
      .filter({ hasText: "5环" })
      .waitFor();
    await search.fill("Target_Smite_Branding_4");
    await result("Target_Smite_Branding_4").click();
    await page.locator(".variants button").filter({ hasText: "远程" }).click();
    await page
      .locator(".hero code")
      .filter({ hasText: "Projectile_Smite_Branding_4" })
      .waitFor();
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=AURA_OF_HATE_BUFF",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.hero code:text-is("AURA_OF_HATE_BUFF")')
      .waitFor();
    assert.match(page.url(), /id=AURA_OF_HATE_BUFF$/);
    await search.fill("AURA_OF_HATE_BUFF");
    await result("AURA_OF_HATE_BUFF").click();
    await page
      .locator(".hero code")
      .filter({ hasText: "AURA_OF_HATE_BUFF" })
      .waitFor();
    assert.equal(await result("AURA_OF_HATE_BUFF").count(), 1);
    await search.fill("Shout_AuraOf_Hate");
    await result("Shout_AuraOf_Hate").click();
    await page.locator('.choices [title="AURA_OF_HATE"]').click();
    await page.locator('.hero code:text-is("AURA_OF_HATE")').waitFor();
    await search.fill("AURA_OF_HATE_BUFF");
    await result("AURA_OF_HATE_BUFF").click();
    await page.locator('.hero code:text-is("AURA_OF_HATE_BUFF")').waitFor();
    await search.fill("ACID_ARROW_5");
    await result("ACID_ARROW_5").click();
    await page.locator('.hero code:text-is("ACID_ARROW_5")').waitFor();
    assert.equal(await page.locator(".variants button").count(), 5);
    await search.fill("ACID_ARROW_4");
    await result("ACID_ARROW_4").click();
    await page.locator('.hero code:text-is("ACID_ARROW_4")').waitFor();
    await page.locator(".variants button").filter({ hasText: "6环" }).click();
    await page.locator('.hero code:text-is("ACID_ARROW_6")').waitFor();
    assert.match(page.url(), /id=ACID_ARROW_6/);
    for (const [id, root] of [
      ["Shout_Rage_Totem_Bear", "TotemSpirit_Bear"],
      ["COLOR_SPRAY", "Zone_ColorSpray"],
      ["BLINK_VANISH", "Shout_Blink"],
      ["Interrupt_AbsorbElements", "MAG_EndGameCaster_Cape_A"],
    ]) {
      await page.goto(
        new URL("../dist/index.html#mode=honour&id=" + id, import.meta.url)
          .href,
      );
      await page
        .locator(".hero code")
        .filter({ hasText: new RegExp("^" + id + "$") })
        .waitFor();
      assert.ok(page.url().endsWith("id=" + id));
      await search.fill(id);
      await result(id).waitFor();
      // Zone_ColorSpray also matches COLOR_SPRAY by its own ID.
      assert.equal(await result(root).count(), id === "COLOR_SPRAY" ? 1 : 0);
    }
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=COSMICOMEN_WOE",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.hero code:text-is("COSMICOMEN_WOE")')
      .waitFor();
    if (await page.locator(".sources .source-toggle[aria-expanded=false]").count())
      await page.locator(".sources .source-toggle").click();
    assert.equal(await page.locator('.sources button[title="CosmicOmen"]').count(), 0);
    await page.locator('.sources button[title="COSMICOMEN_APPLIER"]').click();
    await page.locator('.hero code:text-is("COSMICOMEN_APPLIER")').waitFor();
    await page
      .locator('.sources button[title="CosmicOmen_Rest"]')
      .waitFor();
    const omen = page.locator('.sources button[title="CosmicOmen"]');
    await omen.click();
    await page.locator('.hero code:text-is("CosmicOmen")').waitFor();
    assert.equal(await omen.count(), 0);
    for (const rule of ["standard", "honour"]) {
      await page.goto(
        new URL(
          "../dist/index.html#mode=" + rule + "&id=DISARM",
          import.meta.url,
        ).href,
      );
      await page
        .locator(".hero code")
        .filter({ hasText: /^DISARM$/ })
        .waitFor();
      if (await page.locator(".sources .source-toggle[aria-expanded=false]").count())
        await page.locator(".sources .source-toggle").click();
      const sources = page.locator(".sources button[title]");
      assert.equal(await sources.filter({ hasText: "Target_Command_Drop_2" }).count(), 0);
      assert.equal(await page.locator('.sources [aria-label^="查看来源变体"]').count(), 0);
      assert.equal(await page.locator('.sources [title="Target_Command_Container"]').count(), 0);
      await page.locator('.sources button[title="Target_Command_Drop"]').click();
      await page.locator('.hero code:text-is("Target_Command_Drop")').waitFor();
      await page.locator('.sources button[title="Target_Command_Container"]').waitFor();
      const historyBar = page.locator(".reader > .trail");
      await historyBar.locator('button[data-id="DISARM"]').click();
      await page
        .locator(".hero code")
        .filter({ hasText: /^DISARM$/ })
        .waitFor();
      await historyBar
        .locator('button[data-id="Target_Command_Drop"]')
        .click();
      assert.equal(await historyBar.locator("li").count(), 2);
      await page.goBack();
      await historyBar
        .locator('[aria-current="page"][data-id="DISARM"]')
        .waitFor();
      await page.goForward();
      await historyBar
        .locator('[aria-current="page"][data-id="Target_Command_Drop"]')
        .waitFor();
    }
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=EXTRA_ATTACK_THIRSTING_BLADE",
        import.meta.url,
      ).href,
    );
    await page
      .locator(".hero code")
      .filter({ hasText: "EXTRA_ATTACK_THIRSTING_BLADE" })
      .waitFor();
    if (await page.locator(".sources .source-toggle[aria-expanded=false]").count())
      await page.locator(".sources .source-toggle").click();
    await page
      .locator('.sources button[title="ThirstingBlade_Blade"]')
      .filter({ hasText: "邪术师 5 级" })
      .waitFor();
    await page
      .locator('.sources button[title="Target_MAG_FindFamiliar_Raven"]')
      .filter({ hasText: "施加给召唤物" })
      .waitFor();
    await search.fill("战斗职责");
    await result("COMMANDERS_STRIKE_D8").click();
    assert.equal(await result("COMMANDERS_STRIKE_D8").count(), 1);
    await page.locator(".variants button").filter({ hasText: "d10" }).click();
    await page
      .locator('.hero code:text-is("COMMANDERS_STRIKE_D10")')
      .waitFor();
    await search.fill("简易毒素");
    await result("Solution_Toxin_Basic").click();
    await page.locator(".item-skills .open-skill").click();
    await page.locator('.choices [title="ALCH_TOXIN_BASIC_CONDITION"]').click();
    await page
      .locator(".hero code")
      .filter({ hasText: "ALCH_TOXIN_BASIC_CONDITION" })
      .waitFor();
    assert.equal(await result("ALCH_TOXIN_BASIC_CONDITION").count(), 1);
    await page.goto(
      new URL(
        "../dist/index.html#mode=honour&id=BOOMING_BLADE_DAMAGE",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.hero code:text-is("BOOMING_BLADE_DAMAGE")')
      .waitFor();
    assert.equal(
      await page
        .locator('.variants [title="Target_BoomingBlade_ClassSpell"]')
        .count(),
      0,
    );
    await page
      .locator(".variants button")
      .filter({ hasText: "11 级起" })
      .click();
    await page
      .locator(".hero code")
      .filter({ hasText: "BOOMING_BLADE_11_DAMAGE" })
      .waitFor();
    await search.fill("轰鸣剑伤害");
    await result("BOOMING_BLADE_DAMAGE").waitFor();
    await search.fill("Necrotic Strike");
    const unusual = result("SHA_Skeleton_NecroticStrike");
    assert.equal(await unusual.locator(".unusual").innerText(), "非常规");
    assert.ok(await unusual.evaluate((row) => {
      const name = row.querySelector(".result-name");
      name.style.maxWidth = "2em";
      const badge = row.querySelector(".unusual").getBoundingClientRect();
      return name.getBoundingClientRect().right < badge.left &&
        badge.right <= row.getBoundingClientRect().right;
    }));
    await unusual.click();
    await page.locator('.hero code:text-is("SHA_Skeleton_NecroticStrike")').waitFor();
    assert.equal(await page.locator(".hero .unusual").innerText(), "非常规");
    await search.fill("   ");
    assert.equal(await unusual.count(), 0);
    assert.equal(await page.locator(".hero .unusual").innerText(), "非常规");
    await search.fill("博德安的巨人杀手");
    await page.locator('.results [title="MAG_Giantslayer_Greatsword"]').click();
    await page.getByRole("button", { name: "巨人形态" }).first().waitFor();
    await search.fill("Phalar Aluve");
    await page.locator('.results [title="UNI_UND_SwordInStone_SwordReward"]').click();
    await page
      .locator(
        '.item-skills [title="Shout_MAG_Harpers_SingingSword_Container"]',
      )
      .click();
    await page
      .locator(".variants button").filter({hasText:"尖啸"})
      .click();
    await page
      .locator(".code pre")
      .filter({ hasText: "Shout_MAG_Harpers_SingingSword_Shriek" })
      .first()
      .waitFor();
    await page.getByRole("button", { name: "非荣誉" }).click();
    await page
      .locator('.choices [title="MAG_HARPERS_SINGING_SWORD_SHRIEKING_AURA"]')
      .click();
    await page
      .locator('.choices [title="MAG_HARPERS_SINGING_SWORD_BANE"]')
      .click();
    await page
      .locator('.choices [title="MAG_SingingSword_Bane_ThunderDamage_Passive"]')
      .click();
    await page
      .locator(".code pre")
      .filter({ hasText: "MAG_SingingSword_Bane_ThunderDamage_Passive" })
      .first()
      .waitFor({ state: "attached" });
    if (process.env.SCREENSHOT)
      await page.screenshot({ path: ".stats-cache/explorer.png" });
    await page.locator(".actions a").first().click();
    await page.locator(".target-entry").waitFor();
    assert.equal(
      await page.locator("button[value=standard]").getAttribute("aria-pressed"),
      "true",
    );
    await page.locator(".target-entry").click();
    await page.locator(".code").first().waitFor();
    assert.match(page.url(), /mode=standard/);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.locator(".directory-toggle").click();
    await search.fill("Interrupt_Smite_Divine");
    await page.locator('.results [title="Interrupt_Smite_Divine"]').click();
    await page.getByRole("button", { name: "荣誉", exact: true }).click();
    await page
      .locator(".code header")
      .filter({ hasText: "荣誉覆盖" })
      .first()
      .waitFor();
    assert.equal(
      await page.locator(".code header b").first().textContent(),
      "荣誉覆盖",
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
