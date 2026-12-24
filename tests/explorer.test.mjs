import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
test("spell choices follow real status grants across branches and levels", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3500);
    for (const mode of ["honour", "standard"]) {
      const open = async (id, ability = "") =>
        page.goto(
          new URL(
            "../../bg3-explorer.html#mode=" +
              mode +
              "&id=" +
              id +
              "&ability=" +
              ability,
            import.meta.url,
          ).href,
        );
      const selected = async (id) =>
        page
          .locator(".description > code")
          .filter({ hasText: new RegExp("^" + id + "$") })
          .waitFor();
      const choose = async (label) =>
        page
          .getByRole("button", { name: label, exact: true })
          .and(page.locator(".variants button"))
          .click();
      if (mode === "standard")
        await page.setViewportSize({ width: 375, height: 780 });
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
      await page.locator('.tabs [title="ENSNARING_STRIKE"]').click();
      await selected("ENSNARING_STRIKE");
      const source = page.locator(
        '.sources button[title="Target_EnsnaringStrike"]',
      );
      await page.locator(".sources summary").click();
      await source.waitFor();
      assert.equal(
        await page
          .locator(".sources button")
          .filter({ hasText: "诱捕攻击" })
          .filter({ has: page.locator("small", { hasText: "技能" }) })
          .count(),
        1,
      );
      await source.click();
      await selected("Target_EnsnaringStrike");
      await page.locator('.tabs [title="ENSNARING_STRIKE"]').click();
      await selected("ENSNARING_STRIKE");
      assert.equal(await page.locator(".choices").count(), 0);
      assert.equal(await page.locator(".variants button").count(), 8);
      assert.equal(
        await page
          .locator(".variants button")
          .filter({ hasText: "技能组" })
          .count(),
        0,
      );
      for (const [label, root, status] of [
        ["3环", "Target_EnsnaringStrike_3", "ENSNARING_STRIKE_2"],
        ["远程", "Projectile_EnsnaringStrike_3", "ENSNARING_STRIKE_3"],
        ["4环", "Projectile_EnsnaringStrike_4", "ENSNARING_STRIKE_4"],
        ["近战", "Target_EnsnaringStrike_4", "ENSNARING_STRIKE_2"],
        ["1环", "Target_EnsnaringStrike", "ENSNARING_STRIKE"],
      ]) {
        await choose(label);
        await selected(status);
        await page.locator(".sources summary").click();
        await source.waitFor();
        await page.locator(".sources summary").click();
        await page
          .locator("details.linked summary")
          .filter({ hasText: "Projectile_EnsnaringStrike_Container" })
          .waitFor();
        assert.ok(
          await page
            .locator('[aria-label="技能版本"]')
            .evaluate((el) => el.scrollWidth <= el.clientWidth),
        );
        assert.ok(page.url().endsWith("id=" + root + "&ability=" + status));
        await page
          .locator('.variants [title="' + root + '"][aria-pressed=true]')
          .waitFor();
      }
      await page.reload();
      await page
        .locator('.trail button[title="Target_EnsnaringStrike"]')
        .click();
      await selected("Target_EnsnaringStrike");
      await open("Projectile_AcidArrow_4", "ACID_ARROW_4");
      await selected("ACID_ARROW_4");
      await choose("5环");
      await selected("ACID_ARROW_5");
      await open("Target_Moonbeam_4", "MOONBEAM_AURA_4");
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
      await open("Target_Command_Halt", "COMMAND_HALT");
      await selected("COMMAND_HALT");
      await choose("丢弃");
      await selected("Target_Command_Drop");
      assert.equal(await page.locator(".trail").count(), 0);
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
    await page.goto(new URL("../../bg3-explorer.html", import.meta.url).href);
    await page.locator(".hero").waitFor();
    assert.equal(await page.locator('select[aria-label="类型"]').count(), 0);
    for (const mode of ["standard", "honour"]) {
      const root = "MAG_CHARGED_LIGHTNING";
      const effect = root + "_DISCHARGE_DAMAGE";
      await page.goto(
        new URL(
          "../../bg3-explorer.html#mode=" + mode + "&id=" + root,
          import.meta.url,
        ).href,
      );
      const bonus = page.locator(
        '.relations [title="MAG_ChargedLightning_LightningDamage_Passive"]',
      );
      const discharge = page.locator('.relations [title="' + effect + '"]');
      await bonus.waitFor();
      assert.equal(
        await page.locator(".variants .tabs:not(:has(button))").count(),
        0,
      );
      assert.match(await bonus.innerText(), /附加伤害 \+1/);
      assert.match(await discharge.innerText(), /满层放电 1d8/);
      for (const button of [bonus, discharge]) {
        await button.click();
        const id = await button.getAttribute("title");
        await page
          .locator('.relations [title="' + id + '"][aria-pressed=true]')
          .waitFor();
        assert.ok(page.url().endsWith("id=" + root + "&ability=" + id));
        await page.reload();
        await page
          .locator('.relations [title="' + id + '"][aria-pressed=true]')
          .waitFor();
        assert.equal(await page.locator(".variants").count(), 0);
        if (button === discharge)
          await page
            .locator(".linked")
            .filter({
              hasText: "MAG_ChargedLightning_LightningDischarge_Passive",
            })
            .waitFor();
        assert.equal(await page.locator(".base-tab").count(), 0);
        await page.locator('.trail button[title="' + root + '"]').click();
        await page.locator(".trail").waitFor({ state: "detached" });
      }
      const crumbs = page.getByRole("navigation", { name: "衍生路径" });
      await discharge.click();
      await crumbs
        .locator('[aria-current="page"][title="' + effect + '"]')
        .waitFor();
      assert.deepEqual(
        await crumbs
          .locator("[title]")
          .evaluateAll((nodes) => nodes.map((n) => n.title)),
        [root, "MAG_ChargedLightning_LightningDischarge_Passive", effect],
      );
      await crumbs.locator("button").last().click();
      await crumbs
        .locator(
          '[aria-current="page"][title="MAG_ChargedLightning_LightningDischarge_Passive"]',
        )
        .waitFor();
      await crumbs.locator("button").first().click();
      await crumbs.waitFor({ state: "detached" });
      await page.goto(
        new URL(
          "../../bg3-explorer.html#mode=" + mode + "&id=Projectile_AcidArrow_4",
          import.meta.url,
        ).href,
      );
      await page
        .locator(".description > code")
        .filter({ hasText: "Projectile_AcidArrow_4" })
        .waitFor();
      assert.equal(await crumbs.count(), 0);
    }
    await page.setViewportSize({ width: 375, height: 780 });
    await page.goto(
      new URL(
        "../../bg3-explorer.html#mode=honour&id=CRE_BloodOfLathander&ability=MAG_LATHANDERS_LIGHT_BLIND_AURA_TARGET_FIRST_APPLY",
        import.meta.url,
      ).href,
    );
    const mobileTrail = page.locator(".trail");
    await mobileTrail.locator('[aria-current="page"]').waitFor();
    assert.equal(await mobileTrail.locator("button").count(), 4);
    assert.ok(
      await mobileTrail.evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await mobileTrail.locator('[title="MAG_LATHANDERS_LIGHT"]').click();
    await mobileTrail
      .locator('[title="MAG_LATHANDERS_LIGHT"][aria-current="page"]')
      .waitFor();
    await mobileTrail.locator("button").first().click();
    await mobileTrail.waitFor({ state: "detached" });
    await page.setViewportSize({ width: 1360, height: 900 });
    const search = page.getByRole("searchbox");
    const toggle = page.getByRole("switch", { name: "包含隐藏内容" });
    assert.equal(await toggle.isChecked(), false);
    const heading = (name) =>
      page.locator(".group-heading").filter({ hasText: name }).first();
    for (const [root, child, id] of [
      ["夺心魔威能", "威能树", "TAD_Displace"],
      ["种族", "龙裔", "Zone_BreathWeapon_Fire_Cone"],
    ]) {
      await heading(root).click();
      await page.locator('.results [title="' + id + '"]').waitFor();
      assert.equal(await heading(child).count(), 0);
      await heading(root).click();
      await search.fill(child);
      await page.locator('.results [title="' + id + '"]').waitFor();
      assert.equal(await heading(child).count(), 0);
      await search.fill("");
    }
    await page.goto(
      new URL(
        "../../bg3-explorer.html#mode=honour&id=Shout_MindFlayerForm&ability=Interrupt_TAD_Charm",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.tabs [title="Interrupt_TAD_Charm"][aria-pressed=true]')
      .waitFor();
    assert.match(page.url(), /id=TAD_Charm&ability=Interrupt_TAD_Charm/);
    await page.goto(
      new URL(
        "../../bg3-explorer.html#mode=honour&id=Target_PiercingThrust",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.choices [title="Target_PiercingThrust"][aria-pressed=true]')
      .waitFor();
    assert.match(page.url(), /id=WPN_Dagger&ability=Target_PiercingThrust/);
    assert.equal(
      await page
        .locator(".variants button")
        .filter({ hasText: "灵体武器：三叉戟" })
        .count(),
      0,
    );
    await page.locator(".sources summary").click();
    await page.getByLabel("筛选来源").fill("MAG_TheThorns_Trident");
    await page
      .locator('.sources button[title="MAG_TheThorns_Trident"]')
      .waitFor();
    assert.equal(await page.locator(".sources button").count(), 1);
    await page.goto(
      new URL(
        "../../bg3-explorer.html#mode=honour&id=Target_PiercingThrust_SpiritualWeapon_Trident",
        import.meta.url,
      ).href,
    );
    await page
      .locator(".description code")
      .filter({ hasText: "Target_PiercingThrust_SpiritualWeapon_Trident" })
      .waitFor();
    assert.match(page.url(), /id=Target_SpiritualWeapon_Trident&ability=/);
    await search.fill("致命拳脚");
    for (const id of [
      "ARM_Cloth_Body_1",
      "MAG_BarbMonk_Cloth_A_1",
      "MAG_BarbMonk_Cloth_A_1_Late",
    ]) {
      await page.locator('.results [title="' + id + '"]').click();
      await page
        .locator(
          '.choices [title="ARM_MartialArtsLethality_1_Passive"][aria-pressed=true]',
        )
        .waitFor();
      assert.ok(
        page
          .url()
          .includes("id=" + id + "&ability=ARM_MartialArtsLethality_1_Passive"),
      );
    }
    assert.equal(
      await page
        .locator('.results [title^="ARM_MartialArtsLethality_"]')
        .count(),
      0,
    );
    await search.fill("ARM_MartialArtsLethality_1_Passive");
    await page.locator('.results [title="ARM_Cloth_Body_1"]').waitFor();
    assert.equal(await page.locator(".results button[title]").count(), 3);
    await search.fill("");
    await heading("装备").click();
    await heading("近战武器").click();
    await page.locator('.results [title="UND_SwordInStone"]').waitFor();
    await search.fill("法术 火球术");
    await heading("3环").waitFor();
    await page.locator('.results [title="Projectile_Fireball"]').waitFor();
    await search.fill("");
    await page.locator('.results [title="UND_SwordInStone"]').waitFor();
    assert.equal(await heading("法术").getAttribute("aria-expanded"), "false");
    const result = (id) => page.locator('.results [title="' + id + '"]');
    await search.fill("强酸箭");
    await result("OBJ_ArrowOfAcid").click();
    await page
      .locator(".description code")
      .filter({ hasText: "Projectile_ArrowOfAcid" })
      .waitFor();
    assert.equal(await result("Projectile_ArrowOfAcid").count(), 0);
    assert.equal(await page.locator(".hero h1").textContent(), "酸液箭");
    await result("Projectile_AcidArrow").waitFor();
    await toggle.check();
    await result("Projectile_ArrowOfAcid").click();
    await page.locator(".hero h1").filter({ hasText: "强酸箭" }).waitFor();
    await toggle.uncheck();
    await page.locator(".hero h1").filter({ hasText: "酸液箭" }).waitFor();
    await search.fill("Target_MAG_WeaponAction_SilencingBlade");
    await result("MAG_Spellbreaker_Battleaxe").click();
    await page
      .locator(".description code")
      .filter({ hasText: "Target_MAG_WeaponAction_SilencingBlade" })
      .waitFor();
    await search.fill("Phalar Aluve: Shriek");
    await result("UND_SwordInStone").click();
    await page
      .locator(
        '.tabs [title="Shout_MAG_Harpers_SingingSword_Shriek"][aria-pressed=true]',
      )
      .waitFor();
    await search.fill("马友夫强酸箭");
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
      .locator(".description code")
      .filter({ hasText: "Projectile_Smite_Branding_4" })
      .waitFor();
    await page.goto(
      new URL(
        "../../bg3-explorer.html#mode=honour&id=AURA_OF_HATE&ability=AURA_OF_HATE_BUFF",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.status-tabs [title="AURA_OF_HATE_BUFF"][aria-pressed=true]')
      .waitFor();
    assert.match(page.url(), /id=Shout_AuraOf_Hate&ability=AURA_OF_HATE_BUFF/);
    await search.fill("AURA_OF_HATE_BUFF");
    await result("Shout_AuraOf_Hate").click();
    await page
      .locator(".description code")
      .filter({ hasText: "AURA_OF_HATE_BUFF" })
      .waitFor();
    assert.equal(await result("AURA_OF_HATE_BUFF").count(), 0);
    await page
      .locator(".status-tabs button")
      .filter({ hasText: "光环" })
      .click();
    await page
      .locator('.status-tabs [title="AURA_OF_HATE"][aria-pressed=true]')
      .waitFor();
    await toggle.check();
    await result("AURA_OF_HATE_BUFF").click();
    await page.locator(".hero small").filter({ hasText: "状态" }).waitFor();
    await toggle.uncheck();
    await page
      .locator('.status-tabs [title="AURA_OF_HATE_BUFF"][aria-pressed=true]')
      .waitFor();
    await search.fill("ACID_ARROW_5");
    await result("MAG_TheChromatic_Staff").click();
    await page
      .locator('.status-tabs [title="ACID_ARROW_5"][aria-pressed=true]')
      .waitFor();
    assert.equal(await page.locator(".variants button").count(), 0);
    await search.fill("ACID_ARROW_4");
    await result("Projectile_AcidArrow_4").click();
    await page
      .locator('.trail [title="ACID_ARROW_4"][aria-current=page]')
      .waitFor();
    await page.locator(".variants button").filter({ hasText: "6环" }).click();
    await page
      .locator('.trail [title="ACID_ARROW_6"][aria-current=page]')
      .waitFor();
    assert.match(page.url(), /id=Projectile_AcidArrow_6/);
    for (const [id, root] of [
      ["Shout_Rage_Totem_Bear", "TotemSpirit_Bear"],
      ["COLOR_SPRAY", "Zone_ColorSpray"],
      ["BLINK_VANISH", "Shout_Blink"],
      ["Interrupt_AbsorbElements", "MAG_EndGameCaster_Cloak"],
    ]) {
      await page.goto(
        new URL("../../bg3-explorer.html#mode=honour&id=" + id, import.meta.url)
          .href,
      );
      await page
        .locator(".description > code")
        .filter({ hasText: new RegExp("^" + id + "$") })
        .waitFor();
      assert.ok(page.url().includes("id=" + root + "&ability=" + id));
      await search.fill(id);
      await result(root).waitFor();
      assert.equal(await result(id).count(), 0);
    }
    await page.goto(
      new URL(
        "../../bg3-explorer.html#mode=honour&id=COSMICOMEN_WOE",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.status-tabs [title="COSMICOMEN_WOE"][aria-pressed=true]')
      .waitFor();
    await page.locator(".description details summary").click();
    await page
      .locator('.description details button[title="CosmicOmen_Rest"]')
      .waitFor();
    assert.equal(
      await page
        .locator('.description details button[title="CosmicOmen"]')
        .count(),
      0,
    );
    for (const rule of ["standard", "honour"]) {
      await page.goto(
        new URL(
          "../../bg3-explorer.html#mode=" + rule + "&id=DISARM",
          import.meta.url,
        ).href,
      );
      await page
        .locator(".description code")
        .filter({ hasText: /^DISARM$/ })
        .waitFor();
      await page.locator(".description details summary").click();
      const sources = page.locator(".description details button");
      assert.equal(await sources.filter({ hasText: "命令术" }).count(), 1);
      assert.equal(await sources.filter({ hasText: "灼热金属" }).count(), 1);
      assert.equal(await sources.filter({ hasText: "丢弃" }).count(), 0);
      await page
        .locator('.description button[title="Target_Command_Container"]')
        .click();
      await page
        .locator(".hero h1")
        .filter({ hasText: /^命令术$/ })
        .waitFor();
      assert.match(page.url(), /id=Target_Command_Container&ability=$/);
    }
    await page.goto(
      new URL(
        "../../bg3-explorer.html#mode=honour&id=EXTRA_ATTACK_THIRSTING_BLADE",
        import.meta.url,
      ).href,
    );
    await page
      .locator(".description code")
      .filter({ hasText: "EXTRA_ATTACK_THIRSTING_BLADE" })
      .waitFor();
    await page.locator(".description details summary").click();
    await page
      .locator('.description button[title="ThirstingBlade_Blade"]')
      .filter({ hasText: "邪术师 5 级" })
      .waitFor();
    await page
      .locator('.description button[title="MAG_Raven_Gloves"]')
      .filter({ hasText: "施加给召唤物" })
      .waitFor();
    await search.fill("战斗职责");
    await result("CommanderStrike_Maneuver").click();
    assert.equal(await result("COMMANDERS_STRIKE_D8").count(), 0);
    await page.locator(".variants button").filter({ hasText: "d10" }).click();
    await page
      .locator(
        '.status-tabs [title="COMMANDERS_STRIKE_D10"][aria-pressed=true]',
      )
      .waitFor();
    await search.fill("简易毒素");
    await result("Solution_Toxin_Basic").click();
    await page
      .locator('.status-tabs [title="ALCH_TOXIN_BASIC_CONDITION"]')
      .click();
    await page
      .locator(".description code")
      .filter({ hasText: "ALCH_TOXIN_BASIC_CONDITION" })
      .waitFor();
    assert.equal(await result("ALCH_TOXIN_BASIC_CONDITION").count(), 0);
    await page.goto(
      new URL(
        "../../bg3-explorer.html#mode=honour&id=BOOMING_BLADE_DAMAGE&ability=",
        import.meta.url,
      ).href,
    );
    await page
      .locator('.status-tabs [title="BOOMING_BLADE_DAMAGE"][aria-pressed=true]')
      .waitFor();
    await page
      .locator('.variants [title="Target_BoomingBlade_ClassSpell"]')
      .click();
    await page
      .locator(".variants button")
      .filter({ hasText: "11 级起" })
      .click();
    await page
      .locator(".description code")
      .filter({ hasText: "BOOMING_BLADE_11_DAMAGE" })
      .waitFor();
    await search.fill("轰鸣剑伤害");
    await result("Target_BoomingBlade").waitFor();
    assert.equal(await result("BOOMING_BLADE_DAMAGE").count(), 0);
    await search.fill("Necrotic Strike");
    await page.getByText("没有匹配的条目").waitFor();
    await toggle.check();
    await page.locator('[title="SHA_Skeleton_NecroticStrike"]').first().click();
    await page.locator(".code").first().waitFor();
    await toggle.uncheck();
    await search.fill("博德安的巨人杀手");
    await page.locator('.results [title="MAG_Giantslayer_Greatsword"]').click();
    await page.getByRole("button", { name: "巨人形态" }).first().waitFor();
    await search.fill("Phalar Aluve");
    await page.locator('.results [title="UND_SwordInStone"]').click();
    await page
      .locator('.tabs [title="Shout_MAG_Harpers_SingingSword_Shriek"]')
      .click();
    await page
      .locator(".code pre")
      .filter({ hasText: "Shout_MAG_Harpers_SingingSword_Shriek" })
      .first()
      .waitFor();
    await page.getByRole("button", { name: "非荣誉" }).click();
    await page
      .locator(".linked pre")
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
    await page.locator("#entry-explorer").click();
    await page.locator(".code").first().waitFor();
    assert.match(page.url(), /mode=standard/);
    await page.setViewportSize({ width: 390, height: 800 });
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
