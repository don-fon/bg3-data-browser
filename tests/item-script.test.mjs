import { unpackCatalog } from "../packages/entities/item-columns.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

test("SE copies item, summon, passive and spell commands for the controlled character", async () => {
  const {roots, overrides} = JSON.parse(readFileSync("data/item-roots.json"));
  const browser = await chromium.launch({channel: "chrome", headless: true});
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(5000);
    await p.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
      value: {writeText: async text => {window.copied = text;}},
    }));
    for (const mode of ["honour", "standard"]) {
      const raw = readFileSync("dist/bg3-assets/" + mode + "-items.js", "utf8");
      const {items} = unpackCatalog(JSON.parse(raw.slice(raw.indexOf("=")+1,-1)));
      for (const item of items) {
        assert.ok(Object.hasOwn(roots, item.spawnUuid), item.code);
        if (item.instance) assert.ok(Object.hasOwn(overrides,item.uuid));
        else assert.equal(item.spawnUuid, item.uuid);
      }
      const open = id => p.goto(new URL("../dist/index.html#mode="+mode+"&id="+id,import.meta.url).href);
      await open("template:f35fb09a-696a-41f6-ac04-f9447332d56e");
      const empty = p.locator("tr").filter({has:p.getByRole("rowheader",{name:"OnUsePeaceActions",exact:true})}).locator("td > .empty-list").first();
      await empty.waitFor();
      assert.equal(await empty.evaluate(el => getComputedStyle(el.parentElement).borderTopWidth), "1px");
      const se = p.locator(".hero .copy-id + .copy-se");
      assert.equal(await se.innerText(), "");
      assert.equal(await se.getAttribute("aria-label"), "复制 SE 脚本");
      for (const code of ["CONT_Barrel_Water_A","MAG_TheChromatic_Staff","MAG_Infernal_Plate_Armor","S_CRE_BloodOfLathander"]) {
        const item = items.find(x=>x.code===code);
        await open(item.id);
        await p.locator(".hero .copy-se").click();
        const uuid = item.instance ? "7b961f08-46c1-46b1-99bc-c59283831a0b" : item.uuid;
        assert.equal(await p.evaluate(()=>window.copied),
          `Osi.TemplateAddTo("${uuid}", Osi.GetCurrentCharacter(Osi.GetReservedUserID(Osi.GetHostCharacter())), 1, 1)`);
        assert.equal(await p.locator(".copy-se").innerText(),"已复制");
      }
      const c = "Osi.GetCurrentCharacter(Osi.GetReservedUserID(Osi.GetHostCharacter()))";
      const wood = "9ed52ea6-0f17-4c94-b3b2-157ff1551dfc";
      for (const [id, expected] of [
        ["Target_HeatMetal", `Osi.AddSpell(${c}, "Target_HeatMetal", 1, 1)`],
        ["Target_HeatMetal_4", `Osi.AddSpell(${c}, "Target_HeatMetal_4", 1, 1)`],
        ["Rage_Rage_Boosts", `Osi.AddPassive(${c}, "Rage_Rage_Boosts")`],
        ["template:" + wood, `do local c = assert(${c}); local f = assert(Osi.CreateAtObject("${wood}", c, 1, 1, "", 0)); Osi.AddPartyFollower(f, c) end`],
      ]) {
        await open(id);
        await se.click();
        await p.waitForFunction(value => window.copied === value, expected);
      }
      await open("SurfaceWater");
      await p.locator(".hero").waitFor();
      assert.equal(await p.locator(".copy-se").count(),0);
    }
  } finally { await browser.close(); }
});
