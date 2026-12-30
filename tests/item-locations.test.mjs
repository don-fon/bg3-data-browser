import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { reader } from "./reader-fixture.mjs";

const places = JSON.parse(readFileSync("data/item-locations.json"));
const { overrides } = JSON.parse(readFileSync("data/item-roots.json"));
const ring = "4aba2198-98f9-4ec8-8a1b-bbd9ed864856";
const gloves = "db4d4560-dc72-4d64-b552-5caf442c0927";
const helmet = "36a4f0eb-1ac7-4fc5-87f5-f74ec49afec0";
const cards = "00e37274-e954-485c-9774-ecc71b4ae039";
const map = "3b50965f-0bb3-474c-a3c1-1139ff5d547d";
const spear = "5dc55fa5-40df-4e67-ab78-d9320176e614";

test("template exclusions do not hide obtainable siblings or their shared grants", async () => {
  for (const mode of ["standard", "honour"]) {
    const index = await reader.catalog(mode);
    for (const [regular, hidden] of [
      ["a1a4a1a7-5c8c-40bd-92f2-d2702a111496", "529fe100-de0b-4a34-a669-4861ee4538a2"],
      ["b2fb13a7-ce3e-4721-b2ea-1dee303707ed", "85f60e49-d868-4897-afc5-b22e965a0471"],
      ["6ea2650e-c12b-43d9-873e-f3d426d30d18", "f7d87a7a-e5aa-4bc9-ba51-4e2df3e0bae0"],
    ]) {
      const item = index.get("template:" + regular);
      const sibling = index.get("template:" + hidden);
      assert.equal(item.statsId, sibling.statsId);
      assert.equal(item.v, 1, item.n);
      assert.equal(sibling.v, 0, sibling.n);
      assert.equal(index.get(item.statsId).v, 1, item.statsId);
      for (const id of item.objectStatuses) assert.equal(index.get(id).v, 1, id);
      for (const [id] of item.grants) assert.equal(index.get(id).v, 1, id);
    }
  }
});

test("item acquisition makes the exact template and its grants regular in each mode", async () => {
  for (const mode of ["standard", "honour"]) {
    const index = await reader.catalog(mode);
    for (const id of [
      "template:c187103e-7f51-49f7-b3b7-72ec78e4a44f", // Spellmight Gloves, carried
      "template:0661eb9b-0924-450d-923b-1e371de444ae", // Eversight Ring, chest
      "template:f3e90ffd-1559-4915-8829-740f55741c92", // extended trader stock
      "template:cc426fc4-a82e-4375-8a77-31f2344b71b4", // story grant
      "template:6853e585-e9c7-4f26-918e-995342b19d1a", // Shapeshifter's Boon
      "MAG_ShapeshiftersBurgeon_Ring", "MAG_ShapeshiftersBurgeon_Passive", "MAG_SHAPESHIFTERS_BOON",
    ]) assert.equal(index.get(id)?.v, 1, mode + " " + id);
    assert.equal(index.get("template:3a84fbd5-766f-429c-af5c-b135c39be5ce")?.v, 0);
    assert.equal(index.get("template:ebdf1022-bb30-4a03-ac29-82f488bfce4f")?.v, 0);
  }
});

test("trade locations resolve direct and nested stock once per merchant and respect Honour tables", async () => {
  const quartermaster = Object.values(places).flat().filter(r => r.trade === "CRE_GithQuartermistress_Trade");
  assert.ok(quartermaster.length > 0);
  for (const row of quartermaster) {
    assert.equal(row.regionName, "伊雷珂养育间");
    assert.deepEqual(row.pos, [1380.29, -2.3, -798.39]);
  }
  assert.ok(Object.values(places).flat().some(r => r.level === "CRE_Main_A" && r.regionName === "医务室"));
  const seller = r => r.trade === "DEN_Entrance_Trade" && r.holders[0][1] === "艾隆";
  assert.equal(places[ring].filter(seller).length, 1);
  assert.equal(places[ring].find(seller).regionName, "翠绿林地 · 空谷");
  assert.ok(Object.values(places).flat().some(r => r.regionName === "翠绿林地 · 空谷 · 仓库"));
  assert.ok(places["02ae5d88-8044-43df-8363-02a2900776db"].some(seller));
  for (const rows of Object.values(places)) {
    for (const mode of ["honour", "standard"]) {
      const traders = rows.filter(r => r.trade && (!r.mode || r.mode === mode)).map(r => r.holders[0][3]);
      assert.equal(new Set(traders).size, traders.length);
    }
  }
  assert.ok(Object.values(places).flat().some(r => r.trade === "DEN_Weaponsmith_Trade" && !r.tradeUnlock));
  const fang = "247e7543-f8e6-477e-af66-550996e9131f";
  for (const mode of ["honour", "standard"]) {
    const index = await reader.catalog(mode);
    for (const id of ["5a2d9181-8179-46cc-a5f8-d5bae909d8e0", "13236988-83df-4bf2-8005-b4ac31f21ff4"]) {
      const item = await reader.definitions(index.get("template:" + id), index, mode === "honour");
      const sales = item.templates[0].locations.filter(r => r.holders?.[0][1] === "布雷姆");
      assert.equal(sales.length, 1);
      assert.equal(sales[0].tradeUnlock, "剧情解锁");
      assert.equal(sales[0].trade, "PLA_ZhentarimTrader");
      assert.equal(sales[0].regionName, "散塔林会地下室");
    }
    for (const [id, field, table, name] of [
      ["6b1c4d55-e0d1-4b58-a26d-57d807bca488", "treasure", "UND_KC_AdamantineGolem", "复仇侍卫"],
      ["62da3651-f2e4-4371-b5f2-fd06dd705030", "trade", "UND_SocietyOfBrilliance_Mindflayer", "奥米伦"],
    ]) {
      const item = await reader.definitions(index.get("template:" + id), index, mode === "honour");
      const row = item.templates[0].locations.find(r => r[field] === table);
      assert.equal(row.holders[0][1], name);
      assert.notEqual(row.mapName, "剧情暂存区");
    }
    for (const id of ["f3e90ffd-1559-4915-8829-740f55741c92", "7bbc2408-14de-4129-bab0-db29927b7f43", "6062db99-6719-44e2-9d01-9a99131d1ba7"]) {
      const item = await reader.definitions(index.get("template:" + id), index, mode === "honour");
      const sales = item.templates[0].locations.filter(r => r.trade === "WYR_SharranInformer_Extended");
      assert.equal(sales.length, 1);
      assert.equal(sales[0].tradeUnlock, "第三章 · 剧情解锁");
      assert.equal(sales[0].holders[0][1], "弗格·德罗戈");
      assert.equal(sales[0].regionName, "利文顿");
    }
    const promise = index.get("template:4aef9bb0-38a8-428e-8b87-6e462d612dd6");
    const stock = await reader.definitions(promise, index, mode === "honour");
    assert.ok(stock.templates[0].locations.some(r => r.trade === "DEN_Volo_Trade" && r.holders[0][1] === "瓦罗"));
    assert.ok(!places["1c3c9c74-34a1-4685-989e-410dc080be6f"]?.some(r => r.trade === "DEN_Prodigy"));
    const data = await reader.definitions(index.get("template:" + fang), index, mode === "honour");
    const helsik = data.templates[0].locations.filter(r => r.trade?.startsWith("LOW_DevilsFee_Diabolist_Trade"));
    assert.equal(helsik.length, 1);
    assert.equal(helsik[0].tradeUnlock, mode === "honour" ? "第三章解锁" : undefined);
    assert.deepEqual(data.templates[0].locations, places[fang].filter(r => !r.mode || r.mode === mode));
  }
});

test("dialog grants require a related character and prefer named instances", async () => {
  const rewards = JSON.parse(readFileSync("data/quest-rewards.json"));
  const story = id => (rewards[id] ?? []).filter(r => r.story);
  assert.equal(story("a5242a01-c4c6-4767-a996-eb4779484539").length, 0); // generic cookies
  assert.equal(story("73ea8888-ed82-4ca5-b9f9-0c9119873507").length, 0); // speaker is the book
  assert.equal(story("f91f8f13-44d0-4fd0-8cc1-1ec08356f98a").length, 1); // two flags
  assert.equal(story("e3b95c96-dc26-40fe-bfc0-baa05e1abd20")[0].npc, "埃赛尔婶婶");
  for (const mode of ["honour", "standard"]) {
    const index = await reader.catalog(mode);
    for (const id of Object.keys(rewards).filter(id => story(id).length)) {
      const data = await reader.definitions(index.get("template:" + id), index, mode === "honour");
      const rows = data.templates[0].questRewards.filter(r => r.story);
      assert.deepEqual(rows, story(id));
      assert.ok(rows.every(r => r.npc && r.table));
    }
  }
});

test("journal rewards resolve dialog NPCs and retain multiple participants", async () => {
  const rewards = JSON.parse(readFileSync("data/quest-rewards.json"));
  const ringId = "1352a999-76cc-46c5-a67a-26edc2011911";
  assert.equal(rewards["ad9f3f24-d755-48b6-aa7b-c34da068209f"], undefined);
  assert.ok(places["ad9f3f24-d755-48b6-aa7b-c34da068209f"].some(r => r.trade));
  const choices = Object.values(rewards).flat().filter(r => r.choice);
  for (const [table, size] of [["PLA_Tavern_SaveFlorrick_QuestReward", 3], ["UND_LoneDuergar_QuestReward", 2], ["HAG_Reward_Hair", 6]]) {
    const rows = choices.filter(r => r.table === table);
    assert.equal(rows.length, size);
    assert.ok(rows.every(r => r.choice === size + " 选 1"));
  }
  const [reward] = rewards[ringId];
  assert.equal(reward.choice, undefined);
  assert.equal(reward.title, "偷走神像");
  assert.equal(reward.npc, "摩尔");
  assert.equal(reward.location.regionName, "提夫林避难所");
  assert.deepEqual(reward.location.pos, [84.92, 9.21, 73.52]);
  for (const rows of Object.values(rewards)) assert.ok(rows.some(r => r.location || r.area));
  assert.ok(Object.values(rewards).flat().some(r => r.title === "寻找丢失的货物" && r.npc === "扎瑞斯"));
  assert.ok(Object.values(rewards).flat().some(r => r.title === "解救提夫林" && r.area === "幽影诅咒之地" && r.npc === "阿尔菲拉等"));
  for (const mode of ["honour", "standard"]) {
    const index = await reader.catalog(mode);
    const data = await reader.definitions(index.get("template:" + ringId), index, mode === "honour");
    assert.deepEqual(data.templates[0].questRewards, rewards[ringId]);
    for (const [id, rows] of Object.entries(rewards).filter(([, rows]) => rows.some(r => r.choice))) {
      const item = await reader.definitions(index.get("template:" + id), index, mode === "honour");
      assert.deepEqual(item.templates[0].questRewards, rows);
    }
  }
});

const chestItems = [
  ["5bf24229-7a46-46d7-94d7-766ea5591ec2", "月泪坠饰", "FOR_DeathOfATrueSoul_SeluneStash", "镀金箱子", -328.33, -135.63],
  ["a0bbe602-ffc1-45f1-9a09-de7d11575465", "火花之手", "HAG_WoodWoad_Chest", "木箱子", 92.4, 212.12],
  ["94cc605d-e407-408d-acb6-9e2e31dfb283", "迅捷头盔", "FOR_VillageFightReward", "满是苔藓的箱子", 29.98, 405.02],
  ["66be4e91-933b-44e8-a73c-3b8a9c6b14a8", "闪电飞靴", "FOR_UnfortunateGnome_MillCellarChest", "重箱子", -710.64, -413.07],
  ["58315437-f06a-4797-a26a-6bbcff80c4fe", "防御护腕", "FOR_ThayanCellar_JewelledChest_Treasure", "镀金箱子", -656.61, -369.73],
];

test("placed chests resolve fixed InventoryList treasure in both modes", async () => {
  for (const mode of ["honour", "standard"]) {
    const index = await reader.catalog(mode);
    for (const [id, name, table, chest, x, y] of chestItems) {
      const entry = index.get("template:" + id);
      assert.equal(entry.n, name);
      const data = await reader.definitions(entry, index, mode === "honour");
      const matches = data.templates[0].locations.filter(row => row.treasure === table);
      assert.equal(matches.length, 1);
      const [row] = matches;
      assert.equal(row.holders[0][1], chest);
      assert.deepEqual([row.pos[0], row.pos[2]], [x, y]);
    }
  }
  const rows = Object.values(places).flat();
  assert.equal(rows.filter(r => r.treasure === "HAG_WoodWoad_Chest").length, 1);
  assert.equal(places["ad9f3f24-d755-48b6-aa7b-c34da068209f"].filter(r => r.holders?.[0][2] === "S_CRA_HarperTreasureBox").length, 1);
});

test("WLD fallback uses world volumes and keeps local coordinates separate", () => {
  const rows = Object.values(places).flat();
  const speed = places["ad9f3f24-d755-48b6-aa7b-c34da068209f"].find(r => r.holders?.[0][2] === "S_CRA_HarperTreasureBox");
  assert.equal(speed.mapName, "荒野");
  assert.equal(speed.regionName, "坠毁地点");
  assert.equal(places["8b22d15a-85bb-4c8d-90cf-a773fc451eac"][0].mapName, "幽暗地域");
  assert.ok(rows.some(r => r.mapName === "剧情暂存区"));
  assert.ok(rows.every(r => r.level !== "WLD_Main_A" || r.regionName || r.mapName));
  assert.ok(rows.every(r => r.level !== "WLD_Chapel_H" || !r.mapName));
});

test("staged raiders use their distinct appearance triggers before moving into combat", async () => {
  const raiders = new Map();
  for (const rows of Object.values(places)) for (const row of rows) {
    const name = row.holders?.[0][2];
    if (!/^S_DEN_GoblinRaider_(Captain|Ranger_0[123]|Melee_0[12]|Bugbear_01|Worg_01)$/.test(name)) continue;
    assert.equal(row.mapName, "荒野");
    if (raiders.has(name)) assert.deepEqual(row.pos, raiders.get(name));
    raiders.set(name, row.pos);
  }
  assert.equal(new Set([...raiders.values()].map(pos => pos.join())).size, 8);
  for (const mode of ["honour", "standard"]) {
    const index = await reader.catalog(mode);
    const gloves = index.get("template:d22e2679-aff0-4244-9ed2-7aac981b82cf");
    const item = await reader.definitions(gloves, index, mode === "honour");
    const row = item.templates[0].locations.find(r => r.holders?.[0][2] === "S_DEN_GoblinRaider_Captain");
    assert.deepEqual(row.pos, [193.79, 23.89, 416.1]);
  }
});

test("initial locations prioritize early chapters before the three-row cutoff", () => {
  const chapters = { TUT: 0, WLD: 1, CRE: 1.5, SCL: 2, INT: 3, BGO: 3, CTY: 3, BGH: 3, IRN: 3, END: 4, CMP: 5 };
  for (const [id, rows] of Object.entries(places)) {
    const order = rows.map(row => chapters[row.level.split("_")[0]]);
    assert.deepEqual(order, [...order].sort((a, b) => a - b), id);
  }
  const mixed = places["0a6395dd-8703-497e-8221-d4ccb691cc11"];
  assert.ok(mixed.length > 3 && mixed.slice(0, 3).every(row => row.level.startsWith("WLD_")));
});

test("level inventory paths resolve to outer coordinates without treating ownership as possession", async () => {
  for (const id of Object.keys(overrides)) assert.ok(places[id]?.length, id);
  for (const rows of Object.values(places)) for (const {level, pos, holders = []} of rows) {
    assert.ok(level && pos.length === 3 && pos.every(Number.isFinite));
    assert.equal(new Set(holders.map(h => h[3])).size, holders.length);
  }
  assert.equal(places[gloves].length, 1);
  const [reward] = places[gloves];
  assert.deepEqual(reward.holders, [["character", "赛夫洛", "S_DEN_TieflingLeader", "475200ee-cc3c-4dbe-84b1-1820c02ea26a"]]);
  assert.deepEqual(reward.pos, [190.38, 36.33, 448.73]);
  assert.equal(reward.regionName, "翠绿林地");
  assert.equal(reward.equipment, undefined);
  assert.deepEqual(places[helmet][0].pos, [636.83, 20.67, -964.66]);
  assert.equal(places["1cb8450d-016f-43d4-bb44-79688170f073"][0].holders, undefined);
  assert.equal(places[cards][0].holders[0][1], "奎兰娜");
  assert.deepEqual(places[map][0].holders.map(h => h[1]), ["一堆烂鱼", "熏黑的小袋子"]);
  const battlefield = Object.values(places).flat().filter(r => r.level === "SCL_RuinsBattlefield_G");
  for (const region of ["MOO_MainFloorInterior_SUB", "HAV_Haven_SUB", "MOO_Kitchen_SUB"]) assert.ok(battlefield.some(r => r.region === region));
  assert.equal(places["26b81847-b0dd-4150-aef7-602fcbb72eca"].find(r => r.level === "SCL_RuinsBattlefield_G").regionName, "月出之塔，底层");
  assert.ok(battlefield.some(r => r.regionName === "终焉光芒旅店"));
  assert.ok(battlefield.some(r => r.regionName === "厨房"));
  assert.equal(places[spear][0].equipment, "TWN_KuoToa_Champ");
  for (const mode of ["honour", "standard"]) {
    const index = await reader.catalog(mode);
    for (const id of [helmet, cards, map, spear, gloves]) {
      const entry = index.get("template:" + id);
      const data = await reader.definitions(entry, index, mode === "honour");
      assert.deepEqual(data.templates[0].locations, places[id]);
    }
  }
});

test("locations display map axes, carriers and nested containers on desktop and mobile", async t => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const panel = page.getByRole("region", {name:"物品获取途径"});
  const checkCentered = async () => {
    const axis = await panel.locator(".axis").boundingBox();
    const label = await panel.locator(".axis .location-label").boundingBox();
    assert.ok(Math.abs(axis.y + axis.height / 2 - label.y - label.height / 2) < 1);
  };
  for (const [width, mode] of [[1280, "honour"], [360, "standard"]]) {
    await page.setViewportSize({width, height:740});
    await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:cfdc8fdc-9f59-415f-8098-70035585eadb", import.meta.url).href);
    await panel.getByText("营救高公爵", {exact:false}).waitFor({timeout:5000});
    assert.match(await panel.innerText(), /任务奖励 · 3 选 1\s*营救高公爵.*顾问弗洛瑞克/);
    assert.match(await panel.innerText(), /渥金的休眠地/);
    assert.ok(await panel.evaluate(e => e.scrollWidth <= e.clientWidth));
    await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:1352a999-76cc-46c5-a67a-26edc2011911", import.meta.url).href);
    await panel.getByText("偷走神像", {exact:false}).waitFor({timeout:5000});
    assert.match(await panel.innerText(), /任务奖励\s*偷走神像（德鲁伊林地） · 摩尔/);
    assert.equal(await panel.locator(".place > .coords").count(), 1);
    assert.deepEqual(await panel.locator(".position span").allTextContents(), ["X: 84.92", "Y: 73.52", "高度: 9.21"]);
    assert.equal(await panel.getByRole("button", {name:/复制坐标/}).count(), 0);
    await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:d49bf05e-4f94-4860-bd8c-ae63dae811be", import.meta.url).href);
    await panel.getByText("罗拉等", {exact:false}).waitFor({timeout:5000});
    assert.equal(await panel.getByRole("button", {name:"罗拉等"}).count(), 0);
    assert.match(await panel.innerText(), /下城区/);
    assert.ok(await panel.evaluate(e => e.scrollWidth <= e.clientWidth));
    await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:1e64badf-4898-4169-9b02-3910518dc73d", import.meta.url).href);
    await panel.getByText("解救提夫林", {exact:false}).waitFor({timeout:5000});
    await checkCentered();
    await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:ad9f3f24-d755-48b6-aa7b-c34da068209f", import.meta.url).href);
    await panel.getByRole("button", {name:/更多位置/}).click({timeout:3000});
    assert.equal(await panel.getByText("任务奖励", {exact:true}).count(), 0);
    assert.ok(await panel.locator(".place").count() > 4);
    await checkCentered();
    await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:c0b04c1c-afb5-4f02-b832-e12043a2d2c4", import.meta.url).href);
    const direct = panel.locator(".place").filter({hasText:"261.65"});
    await direct.waitFor({timeout:5000});
    await checkCentered();
    assert.equal(await direct.locator(".chain, button").count(), 0);
    assert.match(await direct.innerText(), /荒野 · 翠绿林地/);
    assert.ok(await direct.evaluate(e => e.scrollWidth <= e.clientWidth));
    for (const [id, , table, chest] of chestItems) {
      await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:" + id, import.meta.url).href);
      await panel.locator('[title="' + table + '"]').waitFor({timeout:5000});
      assert.ok((await panel.innerText()).includes(chest));
    }
    for (const [id, npc] of [
      ["cc426fc4-a82e-4375-8a77-31f2344b71b4", "阿拉吉·欧布罗扎等"],
      ["b7658c26-68c5-4715-8637-6812c3e178be", "贝克斯等"],
    ]) {
      await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:" + id, import.meta.url).href);
      const grant = panel.locator(".chain").filter({hasText:npc});
      await grant.waitFor({timeout:5000});
      assert.match(await grant.innerText(), /剧情获取/);
      assert.ok(await panel.evaluate(e => e.scrollWidth <= e.clientWidth));
    }
    await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:50940e05-ba59-4569-a71f-79af34b605a8", import.meta.url).href);
    await panel.getByText("第二章解锁").waitFor({timeout:5000});
    assert.match(await panel.innerText(), /终焉光芒旅店/);
    assert.doesNotMatch(await panel.innerText(), /翠绿林地/);
    assert.ok(await panel.evaluate(e => e.scrollWidth <= e.clientWidth));
    await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:7529f6ba-6fff-4224-bdd9-e10538a96528", import.meta.url).href);
    const location = panel.getByRole("button", {name:/月出之塔/});
    await location.waitFor({timeout:5000});
    assert.doesNotMatch(await panel.innerText(), /商人初始位置/);
    if (width === 360) await location.click();
    else await location.hover();
    const merchantTip = panel.getByRole("tooltip").filter({hasText:"商人初始位置"});
    await merchantTip.waitFor({timeout:2000});
    assert.match(await merchantTip.innerText(), /SCL_Main_A/);
    await page.keyboard.press("Escape");
    await page.mouse.move(0, 0);
    assert.ok(await merchantTip.isHidden());
    for (const [id, text] of [["f3e90ffd-1559-4915-8829-740f55741c92", "第三章 · 剧情解锁"], ["c6910189-d120-42cd-9277-1e6c7d7bb772", "瑰晨修道院小径 · 伊雷珂养育间"], ["d22e2679-aff0-4244-9ed2-7aac981b82cf", "X: 193.79"], ["6b1c4d55-e0d1-4b58-a26d-57d807bca488", "角色掉落"], ["62da3651-f2e4-4371-b5f2-fd06dd705030", "奥米伦"], ["5a2d9181-8179-46cc-a5f8-d5bae909d8e0", "布雷姆"], ["ad9f3f24-d755-48b6-aa7b-c34da068209f", "荒野 · 坠毁地点"], ["1e638e23-69e3-422f-b484-2f5481b22df3", "下城区 · 精灵之歌酒馆"], [ring, "商人出售"], [gloves, "荒野 · 翠绿林地"], [helmet, "巨龙圣地"], [cards, "荒野 · 礼拜堂入口"], [map, "熏黑的小袋子"], [spear, "幽影诅咒之地"], ["26b81847-b0dd-4150-aef7-602fcbb72eca", "幽影诅咒之地 · 月出之塔，底层"]]) {
      await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=template:" + id, import.meta.url).href);
      if (id === "ad9f3f24-d755-48b6-aa7b-c34da068209f") {
        await panel.getByRole("button", {name:/更多位置/}).click({timeout:5000});
      }
      await panel.filter({hasText:text}).waitFor({timeout:5000});
      assert.ok(await panel.evaluate(e => e.previousElementSibling.matches(".description")));
      const tip = panel.locator(".axis [role=tooltip]");
      assert.ok(await tip.isHidden());
      if (id === ring) {
        const label = panel.getByRole("button", {name:"获取途径"});
        if (width === 360) await label.click();
        else await label.hover();
        await tip.waitFor({state:"visible", timeout:2000});
        assert.match(await tip.innerText(), /游戏文件解包获得，仅供参考。实际位置可能随剧情进展而变化/);
        assert.ok(await tip.evaluate(e => e.getBoundingClientRect().right <= innerWidth));
        await page.keyboard.press("Escape");
        await page.mouse.move(0, 0);
        assert.ok(await tip.isHidden());
      }
      assert.ok(await panel.evaluate(e => e.scrollWidth <= e.clientWidth + 1));
      assert.doesNotMatch(await panel.innerText(), /TWN_KuoToa_Champ|SCL_Main_A|BGO_Main_A|下城区 · 下城区/);
      if (id === ring) {
        assert.match(await panel.innerText(), /艾隆/);
        assert.match(await panel.innerText(), /荒野 · 翠绿林地 · 空谷/);
        assert.equal(await panel.locator('[title="DEN_Entrance_Trade"]').count(), 1);
      }
      if (id === gloves) {
        assert.match(await panel.innerText(), /随身携带\s*赛夫洛/);
        assert.doesNotMatch(await panel.innerText(), /隐蔽房间/);
      }
      if (id === cards) assert.match(await panel.innerText(), /奎兰娜/);
      if (id === spear) {
        assert.equal(await panel.getByText("角色装备", {exact:true}).count(), 2);
        assert.match(await panel.innerText(), /被诅咒的寇涛鱼人首领/);
        assert.equal(await panel.locator('[title="TWN_KuoToa_Champ"]').count(), 2);
        assert.equal(await panel.locator('[title="SCL_Main_A"]').count(), 2);
      }
      if (id === helmet) {
        assert.deepEqual(await panel.locator(".position span").allTextContents(), ["X: 636.83", "Y: -964.66", "高度: 20.67"]);
      }
    }
  }
});

test("crafting links open the exact components and their carriers", async t => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const panel = page.getByRole("region", {name:"物品获取途径"});
  const spearId = "template:a2f4c951-7db4-4d60-9888-f2ad50af7110";
  const components = [
    ["坏掉的短矛头", "6774f642-6aa3-4756-a07d-a6be51ad6f06", "枭熊", "枭熊巢穴"],
    ["坏掉的短矛柄", "414956be-4aa5-447f-99c0-fb6382881ff5", "艾督因", "森林"],
  ];
  for (const [mode, width] of [["honour", 1280], ["standard", 360]]) {
    const index = await reader.catalog(mode);
    const data = await reader.definitions(index.get(spearId), index, mode === "honour");
    assert.deepEqual(data.templates[0].recipes[0].parts, components.map(([,id]) => ["template:" + id, 1]));
    const staff = index.get("MAG_Cold_IncreaseColdDamageOnCast_Staff");
    const frost = await reader.definitions(index.get("template:" + staff.uuid), index, mode === "honour");
    assert.deepEqual(frost.templates[0].recipes[0].parts.map(([id]) => index.get(id).n), ["冰晶","冰冷的柄","冰冷金属"]);
    await page.setViewportSize({width, height:740});
    for (const [name, id, actor, region] of components) {
      await page.goto(new URL("../dist/index.html#mode=" + mode + "&id=" + encodeURIComponent(spearId), import.meta.url).href);
      const part = panel.getByRole("button", {name, exact:true});
      await part.waitFor({timeout:5000});
      assert.equal(await panel.locator(".part .icon").count(), 2);
      assert.ok(await panel.evaluate(e => e.scrollWidth <= e.clientWidth));
      await part.click({timeout:3000});
      await panel.getByText(actor, {exact:true}).waitFor({timeout:5000});
      assert.ok(page.url().includes(id));
      assert.ok((await panel.innerText()).includes(region));
    }
  }
});
