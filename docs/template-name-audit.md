# 物品模板名称差异核对

覆盖两套规则的 Object、Weapon、Armor。每套 2842 个定义有 RootTemplate 值，含继承、隐藏和空 UUID。两套规则下的对照结果相同。

对正向模板的有效 Stats 未指回自身的定义，查找正向模板链之外直接声明该 Stats ID 的模板。按模板继承后的 DisplayName 读取游戏简体中文。下表仅列存在不同中文名或正向查不到名称的情况。计数单位为 Stats 定义，同名模板不合并计数。没有按可获得性筛选。

正向与反向分别回答“Stats 声明了哪个模板”和“哪些模板使用这份 Stats”。反向候选不保证是实际放置实例，不能仅凭不同名认定哪一方有误。

## 直接声明 RootTemplate（9）

| Stats ID | 正向模板名 | 反向模板名 | 反向模板数 |
|---|---|---|---:|
| `ARM_DrunkGoblinRing` | 绿宝石戒指 | 粉碎机之戒 | 1 |
| `ARM_Ring` | 黯淡的戒指 | 戒指 | 1 |
| `CONS_FOOD_Sausage_D` | 风干的猪肉肠 | 香辣猪肉肠 | 1 |
| `CONS_FOOD_Sausage_Piled` | 香辣猪肉肠 | 干香肠串 | 1 |
| `OBJ_Destr_Wall_Wood` | 风化的墙 | 破酒桶 | 1 |
| `OBJ_FOOD_PorkPiece_D` | 猪大排 | 切碎的猪肉 | 1 |
| `OBJ_Wall_Of_Stone` | 石墙术卷轴 | 石柱 | 1 |
| `QUEST_WYR_FatherCarrionJar` | 瓷瓶 | 骨灰罐 | 1 |
| `UNI_LOW_MephitLilquid` | 治疗药水 | 魔蝠体液 | 1 |

## 继承 RootTemplate（22）

| Stats ID | 正向模板名 | 反向模板名 | 反向模板数 |
|---|---|---|---:|
| `COL_BalthazarRitualCandle` | 蜡烛 | 仪式蜡烛 | 1 |
| `DEN_Apprentice_AntidoteCauldron` | 大锅 | 冒泡的大锅 | 1 |
| `DEN_GoblinBarrel` | 木桶 | 运输桶 | 1 |
| `LOW_KurwinCoffin_KoboldGang_Hole` | 暗影战栗 | 狗头人洞穴 | 1 |
| `LOW_OskarsBeloved_CounterfeitPortrait` | 白棕胡子男的肖像画 | 一个贵族生前的假肖像画 | 1 |
| `LOW_OskarsBeloved_CounterfeitPortrait_NoValue` | 白棕胡子男的肖像画 | 一个贵族生前的假肖像画 | 1 |
| `LOW_OskarsBeloved_PlayerPortrait` | 一个贸易大师的肖像画 | 个人肖像 | 1 |
| `OBJ_Barrel_Huge` | 木桶 | 大木桶 | 1 |
| `OBJ_Crystal_PurpleFluorite_Mineable_Family` | 紫萤石 | 发光的宝石 | 1 |
| `OBJ_Mine` | 开裂墙壁 | 陷阱 | 1 |
| `OBJ_Tool_Shovel_Small` | 铲子 | 小铲 | 1 |
| `OBJ_Wardrobe` | 重箱子 | 衣柜 | 1 |
| `QUEST_GOB_SuspiciousMeat` | 猪大排 | 可疑的肉块 | 1 |
| `QUEST_WYR_RestoredMagicRing` | 黯淡的戒指 | 魔法戒指 | 1 |
| `Quest_SCL_Moonblade` | 长剑 +1 | 月之刃 | 1 |
| `SCL_SpidersLyre` | 里拉琴 | 蜘蛛里拉琴 | 1 |
| `SHA_Shadowquake_Item_Boss` | 暗影战栗 | 深度暗影战栗 | 1 |
| `UND_SharFort_Gem` | 黄玉 | 月长石 | 1 |
| `UND_Wand_Fireballs_Snapped` | 弯曲的火球术魔杖 | 坏掉的火球魔杖 | 1 |
| `UNI_NarrativeLoot_SilverDagger` | 匕首 | 抛光匕首 | 1 |
| `UNI_TWN_Scroll_FleshToGold` | 石化术卷轴 | 已署名的贸易签证 | 1 |
| `WYR_Circus_MumblingStaff` | 长棍 | 呢喃法师之杖 | 1 |

## 多个反向模板（21）

| Stats ID | 正向模板名 | 反向模板名 | 反向模板数 |
|---|---|---|---:|
| `ARM_Amulet` | 白银护符 | 狗项圈、项链 | 4 |
| `CONS_DRINK_Water` | 水 | 一壶水、一杯水 | 2 |
| `CONS_DRINK_Wine_Bottle` | 伊斯班克 | 修道院火酒、阿萨巴黄昏 | 2 |
| `FOR_DangerousBook` | 旧书 | 《塞尔死灵法术典籍》 | 3 |
| `FOR_DestructibleWall_Stone` | 开裂墙壁 | 枯竭的秘银矿脉、秘银矿脉 | 2 |
| `GOB_DestructibleWall_Stone` | 开裂墙壁 | 墙壁 | 3 |
| `GOB_Priestess_Statue` | 雕像 | 构造、雕像 | 2 |
| `OBJ_Bottle` | 小瓶子 | 染料、睡眠药水空瓶 | 2 |
| `OBJ_Chandelier` | 蜡烛 | 枝形吊灯 | 2 |
| `OBJ_Chest` | 资料箱 | 书架、升降机、壁柜、大罐、展示柜、破书架、破橱柜、破衣柜 | 28 |
| `OBJ_Crate_Big` | 板条箱 | 大木箱、木箱 | 2 |
| `OBJ_Crate_Stack` | 板条箱 | 木制板条箱 | 3 |
| `OBJ_Cup` | 杯子 | 杯子、酒樽 | 2 |
| `OBJ_Destr_Support_Wood_Fragile` | 木支架 | —、木板、木桥、木质基座、毁坏的桥梁、破损的地板、破碎的大理石、笼子、荒废的桥梁、路障 | 26 |
| `OBJ_Destr_Support_Wood_Strong` | 木支架 | 摇摇欲坠的屋顶、朽烂地板、牢固的木支架 | 4 |
| `OBJ_GargoyleTurret` | 开裂墙壁 | 陷阱、陷阱灯塔 | 4 |
| `OBJ_Painting_Portrait_Generic` | 白棕胡子男的肖像画 | 一个贵族生前的肖像画、一个贵族的镀金肖像、严厉谴责、凯瑟里克·索姆与梅洛迪亚·索姆的无框肖像画、凯瑟里克·索姆与梅洛迪亚·索姆的画像、姐妹之舞、戈塔什的英勇肖像画、椭圆框的拉斐尔肖像、烈焰中的拉斐尔、熔融阴影中的拉斐尔、班恩的肖像、生手破坏过的维拉基斯肖像画、白棕胡子男的肖像画、维拉基斯的小肖像画、维拉基斯的肖像、被破坏的维拉基斯肖像画、贵族问候我们、身着板甲的少年、躺着的拉瑞斯安 | 21 |
| `QUEST_Indestructible_Camp_Bedroll` | 睡袋 | 睡袋、进行一次长休 | 10 |
| `QUEST_UND_Raft_Fastener` | 板条箱 | 小艇 | 4 |
| `WPN_Goblin_BrandingTool` | 巨斧 | 邪教烙铁 | 2 |
| `WPN_MagicStaff` | 法杖 | 卡扎多尔的法杖、洛若坎的法杖 | 3 |

## 正向缺少名称（5）

| Stats ID | 正向模板名 | 反向模板名 | 反向模板数 |
|---|---|---|---:|
| `FOR_PLT_Floor` | — | 屋顶 | 1 |
| `OBJ_BoulderThrowable` | — | 松动的巨石 | 1 |
| `OBJ_RuneTablet_Wolf_A` | — | 狼之符文 | 1 |
| `QUEST_WYR_RinglessGemstone` | — | 戒指宝石 | 1 |
| `SHA_LastJusticiar_RatTunnel_Destructible` | — | 老鼠地道 | 1 |

## WPN_MagicStaff 的模板与关卡实例

Shared.pak › Public/SharedDev/RootTemplates/_merged.lsf 中，WPN_HUM_Cazador_Staff_A、CINE_WPN_HUM_Cazador_Staff_A、WPN_HUM_Magicstaff_Lorroakan_A 均直接声明 DisplayName 和 Stats = WPN_MagicStaff。两个中文名来自三个模板。检查 Shared、Gustav、GustavX 的关卡 Items，仅找到一处直接引用这三个模板的实例，位于 Mods/Shared/Levels/SYS_EQGeneration_NonEQ_A/Items/_merged.lsf，名称 WPN_HUM_Cazador_Staff_A_000，UUID 3427fb69-fde0-4452-8eff-fb3c3955fa4f。该实例沿用模板名称。毛绒熊的容器动作则直接声明在 S_HAG_TeddyBear 实例上。

Gustav.pak › Public/GustavDev/Stats/Generated/Equipment.txt 第 108 行的 GLO_Cazador 装备 MAG_LC_CazadorVampiric_Quarterstaff（悲伤），第 452 行的 EQP_LOW_RamazithsTower_Lorroakan 装备 MAG_LC_Lorroakan_Quarterstaff（阿斯卡特拉的绝望）。核对 Public/GustavDev/RootTemplates/_merged.lsf，前者父模板为 WPN_HUM_Cazador_Staff_A，后者父模板为 WPN_HUM_Quarterstaff_A_2。两件装备都声明各自的 Stats 和 DisplayName。

## 模板证据

下列每组首行为正向 UUID 和该模板有效 Stats，其余行为反向候选。缺失名称用 — 表示。

```text
ARM_Amulet -> 51873c0d-f319-45e6-a6a2-79164cd8f3db (Stats = ARM_Amulet_Necklace_A_Silver_Orange)
  <- 25ecd0e9-709b-497d-815a-3be9b2c69f61 BASE_LOOT_Necklace_Common [项链]
  <- f5e6c5d5-7361-446f-aa78-d394b2e4042c LOOT_GEN_Dog_Collar_A [狗项圈]
  <- b1e7bbad-db77-4790-af6b-f300b52498e7 UNI_ClericPetCollar [狗项圈]
  <- 788772cf-fa7c-478f-997d-7f3d03f7e9bc BASE_LOOT_Necklace_Rare [项链]
ARM_DrunkGoblinRing -> 41eed7f8-308a-4ab8-9f47-8ef619d6da57 (Stats = ARM_Ring_B)
  <- 3023d5a5-14f0-4549-8ff2-1f34336c243c Quest_GOB_DrunkGoblin_Ring [粉碎机之戒]
ARM_Ring -> ecf4a8a4-7859-4a82-8c08-0c9526f29500 (Stats = ARM_Ring_A_Simple_Gold)
  <- aea3df9f-c407-46ab-8564-713022febaa7 LOOT_Ring_Makeup_Test [戒指]
COL_BalthazarRitualCandle -> ac805261-e2e4-49fd-b20e-5d89e335ad5e (Stats = OBJ_Candle_Gold_Purple)
  <- 4075b462-15a9-4f4d-b3af-843a6b9d1ae7 UNI_COL_NecroLab_Candle [仪式蜡烛]
CONS_DRINK_Water -> 640302a8-d841-44d6-996d-2addda644306 (Stats = CONS_DRINK_Water_Bottle)
  <- e25346e5-1a98-449c-80dd-8fcf4b086b50 CONS_GEN_Drink_Cup_Metal_A_Water [一杯水]
  <- cb2e851f-8a75-4899-b705-0f079e8e55bc CONS_Drink_Water_Jug_A [一壶水]
CONS_DRINK_Wine_Bottle -> 2a176188-5a1c-4e70-9be9-ca55502d00b2 (Stats = CONS_Drink_Wine_Bottle_A)
  <- 2bfa8ee0-33ef-4fd6-9262-436b5bb0d3ff CONS_Drink_Wine_A [阿萨巴黄昏]
  <- 68feae6a-e244-4302-9694-2efb89b5783c CONS_Drink_FireWine [修道院火酒]
CONS_FOOD_Sausage_D -> 3c35d25a-0d61-4071-b35b-9359f52c2d46 (Stats = CONS_FOOD_Sausage)
  <- 005ee9c5-23d0-41e6-b4d7-cff4570bc5b5 CONS_GEN_Food_Meat_Sausage_B_Individual_A [香辣猪肉肠]
CONS_FOOD_Sausage_Piled -> 005ee9c5-23d0-41e6-b4d7-cff4570bc5b5 (Stats = CONS_FOOD_Sausage_D)
  <- 834deb55-cae7-4aa3-95a2-e04512e67740 CONS_GEN_Food_Meat_Sausage_A_Piled_A [干香肠串]
DEN_Apprentice_AntidoteCauldron -> 676138d7-60ba-432b-8483-9665d1920007 (Stats = OBJ_Cauldron)
  <- 7ffc896d-1916-4f9a-8cac-9ff5892e0227 UNI_DEC_GEN_BoilingCauldron_Apprentice_Antidote [冒泡的大锅]
DEN_GoblinBarrel -> 1849ce97-45ac-43ea-9518-9f80aaa0c005 (Stats = OBJ_Barrel)
  <- 7f19a186-4f04-4a8d-b1eb-c2442b3eba33 Quest_DEN_GoblinBarrel [运输桶]
FOR_DangerousBook -> bf6d9682-47cd-460c-972c-7a5d22514fdc (Stats = OBJ_Book)
  <- 215dc202-2b77-4825-b6d1-c72954f6394a UNI_FOR_ThayanTome_Socketed [《塞尔死灵法术典籍》]
  <- feecea9b-c091-46fd-9795-738e9c0e3019 UNI_FOR_ThayanTome_Unsocketed [《塞尔死灵法术典籍》]
  <- 79f752d4-1680-4eaa-acfa-1c92c9b9477b UNI_FOR_ThayanTome_Open [《塞尔死灵法术典籍》]
FOR_DestructibleWall_Stone -> f0b8705f-bc6f-44a2-b6f7-521f4524e179 (Stats = OBJ_Destr_Wall_Stone)
  <- 10264293-4bf7-41b7-aa59-7065496d6209 PUZ_Underdark_Ore_Boulder_Mithral_Vein_A [秘银矿脉]
  <- 5f731414-d8cb-415d-bb08-1d780ef80286 PUZ_Underdark_Ore_Boulder_Mithral_Vein_A_Mined_A [枯竭的秘银矿脉]
FOR_PLT_Floor -> de8b63e8-1223-4a56-9541-9eede1eea679 (Stats = —)
  <- df9bfad7-4ee6-4eac-8b16-5d826323ac1d BLD_Dungeon_Temple_Roof_Rubble_Breakable_A [屋顶]
GOB_DestructibleWall_Stone -> f0b8705f-bc6f-44a2-b6f7-521f4524e179 (Stats = OBJ_Destr_Wall_Stone)
  <- 61eba7d5-193e-4a71-9e80-bf0374c12605 PUZ_GEN_Abbey_Wall_Breakable_A [墙壁]
  <- 183153fc-10d2-43f0-a0ca-0ced735adef5 PUZ_GEN_Castle_Wall_Breakable_A [墙壁]
  <- 4f4defc3-6d75-43e3-b490-b19f81307848 PUZ_GEN_Castle_Wall_Breakable_B [墙壁]
GOB_Priestess_Statue -> 3cb2cf4d-4126-4d78-9215-a345b10bdc23 (Stats = —)
  <- 1308e876-6541-447f-b3b4-2f981965435d QUEST_GoblinPriestess_Statue [雕像]
  <- e5f721ed-e0f8-4b50-8a9d-c064d666b573 QUEST_GoblinPriestess_Statue_Broken [构造]
LOW_KurwinCoffin_KoboldGang_Hole -> cb76d5b0-3eae-4fa5-af75-9bedd1215368 (Stats = SHA_Shadowquake_Item)
  <- 09a68c0c-7f97-4e5d-8675-7dc061a583e9 PUZ_LOW_KoboldHoleItem [狗头人洞穴]
LOW_OskarsBeloved_CounterfeitPortrait -> 82ad7f96-b84c-4ab0-98bb-b534c69726ba (Stats = Painting_Portrait_Rectangle_A)
  <- 31fd4753-ed72-4acb-9500-922dcda28872 LOW_OskarsBeloved_CounterfitPainting_OskarValue [一个贵族生前的假肖像画]
LOW_OskarsBeloved_CounterfeitPortrait_NoValue -> 82ad7f96-b84c-4ab0-98bb-b534c69726ba (Stats = Painting_Portrait_Rectangle_A)
  <- 68e60d97-ce42-4f3f-bc7c-02ab2543a716 LOW_OskarsBeloved_CounterfitPainting_LowValue [一个贵族生前的假肖像画]
LOW_OskarsBeloved_PlayerPortrait -> 7f7f86c0-41ca-4938-b4da-2719a3f69102 (Stats = Painting_Portrait_Rectangle_F)
  <- 4069b438-2fd9-46c3-a5c0-a248039a3b52 FUR_GEN_Painting_Portrait_Square_Player_A [个人肖像]
OBJ_Barrel_Huge -> 1849ce97-45ac-43ea-9518-9f80aaa0c005 (Stats = OBJ_Barrel)
  <- ea88e966-92fb-4dba-9059-61289eae8c70 BLD_Tavern_Barrel_Wine_A_Dirty_A [大木桶]
OBJ_Bottle -> af808d7c-c8d6-4924-94a9-35bffd450803 (Stats = OBJ_Bottle_Destructible)
  <- 1a750a66-e5c2-40be-9f62-0a4bf3ddb403 BASE_LOOT_Dye [染料]
  <- d2986570-0c0a-434e-a393-65c3047113e8 S_LOW_Overdose_OpenedSleepPotion [睡眠药水空瓶]
OBJ_BoulderThrowable -> 00000000-0000-0000-0000-000000000000 (Stats = —)
  <- e5dad8d6-6e77-4596-b200-bf345174777c Quest_CMB_BoulderThrowable [松动的巨石]
OBJ_Chandelier -> 34df8770-06c5-4752-a7b6-25d4f64d64dc (Stats = OBJ_Candle)
  <- 8aa49514-f69a-408b-98b2-67946d966522 LTS_DUN_Chandelier_B [枝形吊灯]
  <- 54d1aee4-3015-47ec-bdc2-8999582acbe0 LTS_DUN_Chandelier_A [枝形吊灯]
OBJ_Chest -> 3baeb26e-7d36-4d5c-95fd-9352f2e4bbc4 (Stats = OBJ_Chest_Wood)
  <- 0332afb3-e027-4389-8bcd-04ef0a90b5e9 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_6W_B [书架]
  <- 8f3ddbbd-54a2-44da-9002-1f7e7691775d FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_4W_Brown_A [壁柜]
  <- d48c21a4-bf95-481d-bcdb-b52fc367c24e FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_6W_A [壁柜]
  <- 06d2c13a-4492-417c-9322-e5de3213feea FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_2W_A [壁柜]
  <- 09c330ca-53e2-4883-8743-41494e1fb627 FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_2W_Destroyed_A [破橱柜]
  <- 959ef546-6bf7-4b5d-81ce-c20c95daa892 FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_2W_Brown_A [壁柜]
  <- 96c5f251-20a0-41bd-a5b7-85a9fbd9eb7f FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_2W_A [壁柜]
  <- 970cb6b6-fec5-411a-952b-0497d79ee872 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_4W_Brown_A [壁柜]
  <- 9729e02e-bab3-4284-ba40-5b4b313bce23 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_2W_Brown_A [壁柜]
  <- 12cd6f74-40c9-48f7-b8f7-40556c670464 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_2W_Brown_Destroyed_B [破书架]
  <- 57e5d9bd-ebef-49b9-abe1-d49c0234977d FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_4W_B [书架]
  <- 14e41864-9b65-47c6-a1e4-8d14f37d86e2 FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_4W_Destroyed_A [破橱柜]
  <- 1bbfc10f-76dd-48b9-a62c-733046e80c7a FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_2W_Destroyed_B [破书架]
  <- 232c7b64-4eeb-4243-a9c4-1fe3751f063b FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_2W_B [书架]
  <- 67eb4550-277d-4fa9-aa74-8216fdce6d84 FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_4W_Brown_Destroyed_A [破橱柜]
  <- abf611e1-86d2-41c1-8e5d-45344250d7f2 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_6W_A [壁柜]
  <- 277786d9-0396-47a1-9d04-f00b6b6a2481 FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_6W_Brown_A [壁柜]
  <- 27bd650d-821b-46d4-9934-ecd3109acb58 FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_4W_A [壁柜]
  <- 2cbdd999-7d0c-4d59-8b9e-8b2f706125c8 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_2W_Brown_B [书架]
  <- b63d32d7-4e26-49b4-96a5-105db0dd2f87 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_4W_A [壁柜]
  <- fdd3af15-9989-43d4-8cc3-f19cf0e993e5 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_6W_Brown_B [书架]
  <- 7daba9e4-71aa-4f77-a550-9543b25b4ca1 FUR_GEN_Bookcase_Wood_Poor_A_1D_2H_2W_Brown_Destroyed_A [破橱柜]
  <- 3bc66ca0-4fd3-4c8a-8f88-f3b8d5f65d80 FUR_GEN_Wardrobe_Wood_Poor_A [破衣柜]
  <- 80ae7bcc-8b86-44c5-826e-24a9fb54586e FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_4W_Brown_B [书架]
  <- 868e557c-b8d8-4866-9eb6-c8d40f7c51e8 FUR_GEN_Bookcase_Wood_Poor_A_1D_3H_6W_Brown_A [壁柜]
  <- 1e624f1f-e24b-4267-b48b-889e07df575e DEC_Necromancer_Lab_Pot_Big_A [大罐]
  <- 5ed2cd75-85c8-448c-af1b-5b953c4f9d49 FUR_GEN_Display_Case_C [展示柜]
  <- 8adaee86-eb93-4f7f-917e-c4f44ffeda3c DEC_GEN_Dumbwaiter_A [升降机]
OBJ_Crate_Big -> 23578669-058f-4318-8e51-87523fc1307f (Stats = OBJ_Crate)
  <- a3a6f5e7-7f77-45cf-b701-827ac7e10462 CONT_Emerald_Enclave_Crate_Wood_C [木箱]
  <- 632c0add-f026-447a-8eb3-e915dbb899fd CONT_Zhentarim_Crate_Wood_C [大木箱]
OBJ_Crate_Stack -> 23578669-058f-4318-8e51-87523fc1307f (Stats = OBJ_Crate)
  <- 0402786b-de54-4e4b-b551-1f2acb5f61a8 UNI_DEC_GEN_Crate_Stack_B [木制板条箱]
  <- 6ded8312-9f38-4c48-bb6e-2dc0d3ba6042 UNI_DEC_GEN_Crate_Stack_C [木制板条箱]
  <- b9cb5ac8-8ba0-4568-898c-86feda9bf77e UNI_DEC_GEN_Crate_Stack_A [木制板条箱]
OBJ_Crystal_PurpleFluorite_Mineable_Family -> e5196c3f-ddc9-42df-9273-1206de1b4a60 (Stats = OBJ_Crystal_PurpleFluorite_Mineable)
  <- 9ef7a1c5-c2fb-4066-8d4d-5c02b362657e LTS_GEN_Gem_Glowing_Family_A [发光的宝石]
OBJ_Cup -> 66ee4e64-a517-4570-8c37-dd7b42cab6ee (Stats = OBJ_Cup_Rich)
  <- 51a26c5a-ad6d-49de-b902-76b2faa70ee8 CONS_Drink_Wine_Glass_A [酒樽]
  <- 5bf2bda3-613d-467a-9901-b468bb326856 CONS_GEN_Drink_Cup_Metal_A_Flipped [杯子]
OBJ_Destr_Support_Wood_Fragile -> 96b6edfc-e1c7-4349-b3ac-ef3ca63440c2 (Stats = OBJ_Destr_Support_Wood)
  <- 4786c6e4-0d3e-405e-a09e-9a73a0574522 PLT_Zhent_Bridge_A_Explode [荒废的桥梁]
  <- 936bbdb2-3d8b-4842-b6db-0c42886f8cb3 PLT_Platform_Goblin_07_Explode [毁坏的桥梁]
  <- 10f3bc44-31e2-4bb5-b200-fd9eb9a2c36f PLT_Platform_Goblin_05_Explode [荒废的桥梁]
  <- 9890d0cb-9006-42ae-89ee-6754021d3e3b PLT_Goblin_Platform_10_Explode [毁坏的桥梁]
  <- 9da1f1a5-de4e-4092-ab0a-1a424a1bbd7e PLT_Platform_Goblin_02_Explode [荒废的桥梁]
  <- 5e6e4b99-dfe6-465f-9d88-7dc7a04c83a5 PLT_Platform_Goblin_04_Explode [荒废的桥梁]
  <- 1cdadf9e-69dd-40fd-88f0-90e85bccdae6 PLT_Platform_Goblin_06_Explode [荒废的桥梁]
  <- 1f479ce8-c120-4e48-99de-f844c76bf9a3 PLT_Bandit_Platform_05_Explode [毁坏的桥梁]
  <- 634c9b42-4990-4a44-9fe9-4d18f651ffa9 BLD_GEN_Bridge_Wood_LoosePlank_B_Explode [木板]
  <- ab72c10e-7cd7-49c0-b512-6918cf403910 PLT_TWN_TollhouseDestructibleRoof_Explode [—]
  <- f2bca895-1fc5-4d93-b6b2-011b5cc89fc5 DEC_GEN_Railcart_A_Bench_A_Explode [毁坏的桥梁]
  <- aeb2a645-145d-47bc-b125-c5b3fcd486e4 BLD_GEN_Plank_D_Wood_A_Dynamic_A [木板]
  <- 296601f8-1082-45db-a6c4-346022d1b7be PLT_Bridge_Goblin_Explode [荒废的桥梁]
  <- 2b80fe6d-b90c-41f0-9ae4-d8e1e766f98f PLT_Platform_Goblin_03_Explode [荒废的桥梁]
  <- b4d78b91-222e-43f2-82fd-6a1fae228abe QUEST_PLT_Collector_Floor_Explode [荒废的桥梁]
  <- b83ca5d2-97a1-4c8c-ad69-8888b42f32dd PUZ_PLT_CHA_CageBottom_Mesh_Explode [木质基座]
  <- 3b269df9-1582-4201-9968-0899d309faa5 BLD_GOB_HereticCage_Platform_Explode [笼子]
  <- 8743b149-aae5-4df8-a5c3-9fae93870c02 PLT_Log_Explode [毁坏的桥梁]
  <- 05c37d6c-71e7-432d-a8f0-e59727833482 BLD_GEN_Barricade_I_Wood_A_Explode [路障]
  <- 60505c03-1432-4b20-972c-c124998cc682 BLD_GEN_Platform_Floor_Wood_A_4D_4W_piece_D_Explode [破损的地板]
  <- 1873d47b-807d-42e9-a5fd-d08444dd0d03 BLD_GEN_Platform_Floor_Wood_A_4D_4W_piece_B_Explode [破损的地板]
  <- e7957c6f-fddc-4119-bf4d-d77db22b9ada PLT_MonasteryBrewery_03_Explode [荒废的桥梁]
  <- 18ab9546-bfd0-4dfb-a6cf-2ebeb1d31efc PLT_MonasteryBrewery_01_Explode [荒废的桥梁]
  <- 7c08c9c6-b068-42c3-a905-a2622448f1df PLT_MonasteryBrewery_02_Explode [荒废的桥梁]
  <- 17742f3f-9c7f-4dab-be21-0d653a80cb12 QUEST_CHA_Marble_Fissure_Explode [破碎的大理石]
  <- 229e3dc9-e15a-4cf8-bdfb-721a5b2f5e53 PLT_PLA_GithChokepointBridge_Explode [木桥]
OBJ_Destr_Support_Wood_Strong -> 96b6edfc-e1c7-4349-b3ac-ef3ca63440c2 (Stats = OBJ_Destr_Support_Wood)
  <- dd5ad8ac-2cfb-4356-94b7-812aedbf5c51 BLD_GEN_Scaffolding_Wood_B_Platform_A_Dynamic [摇摇欲坠的屋顶]
  <- 9965ef72-5c67-4ed8-9bf2-0d0b1359e6a7 BLD_Goblins_Scaffolding_Wood_12H_5W_A_Destruct_Target [牢固的木支架]
  <- 21962caf-11d8-479d-9fc8-097399e28ef6 BLD_GEN_Platform_Floor_Wood_Old_A_4D_4W_piece_D_Dynamic [朽烂地板]
  <- b46952e9-eb53-4025-bc3e-4518520a1e51 BLD_GEN_Platform_Floor_Wood_Old_A_4D_4W_piece_B_Dynamic [朽烂地板]
OBJ_Destr_Wall_Wood -> d374f147-8d09-4972-9261-b729d955b7d2 (Stats = OBJ_Destr_Wall_Stone)
  <- 66e8cf5a-9d48-4821-9666-864bbb6d7862 PUZ_GEN_WineBarrel_A [破酒桶]
OBJ_FOOD_PorkPiece_D -> 52640540-c541-413d-8606-d0c83d670fe2 (Stats = OBJ_FOOD_PorkPiece_C)
  <- 7836d86c-9bac-4a18-85b2-a90496d1a7a8 CONS_GEN_Food_Meat_PorkPiece_D [切碎的猪肉]
OBJ_GargoyleTurret -> f0b8705f-bc6f-44a2-b6f7-521f4524e179 (Stats = OBJ_Destr_Wall_Stone)
  <- c23b88d3-e029-4658-8498-a69c783568cf BASE_TRAP_TURRET [陷阱]
  <- 5fd453c0-ef21-4145-beab-7a0303cd34bf PUZ_Foundry_Turret_Grenade_Instantiator_A_TOBEDELETED [陷阱]
  <- 95d0974a-cb7a-49d2-816a-11345a049a53 BASE_TRAP_CONST_TURRET [陷阱]
  <- 18cdfeff-7e12-49ec-b1ad-3f0306960dee BLD_Dungeon_SharTemple_Beacon_A_2W_3H_Top_A_FireWall [陷阱灯塔]
OBJ_Mine -> f0b8705f-bc6f-44a2-b6f7-521f4524e179 (Stats = OBJ_Destr_Wall_Stone)
  <- b43d2c62-dd68-4ebd-86ac-ef3a2a4167f4 BASE_TRAP_MINE [陷阱]
OBJ_Painting_Portrait_Generic -> 82ad7f96-b84c-4ab0-98bb-b534c69726ba (Stats = Painting_Portrait_Rectangle_A)
  <- 54400081-82a4-4c36-8507-d2c6afa1a7be FUR_GEN_Painting_Portrait_Vlaakith_B_Vandalized_Failed_A [生手破坏过的维拉基斯肖像画]
  <- de28168f-2d5a-452e-a5ff-537d92202b39 FUR_GEN_Painting_Portrait_Round_A [一个贵族生前的肖像画]
  <- a27fdcc7-7222-40e0-8184-84b45ba0d600 FUR_GEN_Painting_Portrait_Round_D [白棕胡子男的肖像画]
  <- e9f157a4-d26c-4f2e-ae0d-b690649cba3a CINE_FUR_GEN_Painting_Portrait_Ketheric_Nightsong_A [凯瑟里克·索姆与梅洛迪亚·索姆的画像]
  <- 682d39e5-67ae-46b6-aecd-5b724530e331 FUR_GEN_Painting_Portrait_Raphael_A [熔融阴影中的拉斐尔]
  <- f303e5d7-b32b-4844-bcc3-053380462ba3 FUR_GEN_Painting_Portrait_Round_B [一个贵族的镀金肖像]
  <- 2b728203-f01d-4d90-aea9-b8ad3625f2af FUR_GEN_Painting_Portrait_Round_C [贵族问候我们]
  <- b9a4e46f-42ec-4d5a-a648-17c2f234a218 FUR_GEN_Painting_Portrait_Raphael_C [烈焰中的拉斐尔]
  <- c9f7da1d-8d63-4636-be12-9272a2287efd FUR_GEN_Painting_Portrait_Bane_A [班恩的肖像]
  <- cb5502eb-4d96-48e3-8431-8403c7a6ede8 CINE_FUR_GEN_Painting_Portrait_Ketheric_Nightsong_B [凯瑟里克·索姆与梅洛迪亚·索姆的无框肖像画]
  <- dfa080d4-3c49-4eb5-b095-1d2f5a657ae3 FUR_HoH_Painting_Rectangle_B [严厉谴责]
  <- 3fe385f7-b247-45cd-9364-2c5a7af874a1 FUR_GEN_Painting_Portrait_Raphael_D [椭圆框的拉斐尔肖像]
  <- ffe3490b-154a-414f-a3d1-644b18dc3a1d FUR_HoH_Painting_Rectangle_C [躺着的拉瑞斯安]
  <- 4bdb9f29-45fa-4782-bad9-ff1ac5046a2c FUR_GEN_Painting_Portrait_Vlaakith_B_Vandalized_Success_A [被破坏的维拉基斯肖像画]
  <- 5ba0fc3c-dfee-4ec5-a0f9-95e43afa943f FUR_GEN_Painting_Portrait_Vlaakith_B [维拉基斯的小肖像画]
  <- 60b6a4da-4f5c-46ab-a4c9-1d87ed2c1eed FUR_GEN_Painting_Portrait_Rectangle_M [身着板甲的少年]
  <- 8119ce2f-71eb-412b-b433-a4dc0b19d5ae FUR_GEN_Painting_Portrait_Vlaakith_A [维拉基斯的肖像]
  <- 836aab33-78db-4b1f-be9d-c6f16a8acc34 FUR_GEN_Painting_Portrait_Raphael_B [烈焰中的拉斐尔]
  <- 86d36f55-9c60-48b8-a5e5-73ae43151401 FUR_HoH_Painting_Rectangle_A [姐妹之舞]
  <- 90d68d9b-e6cc-4a67-a3b1-a45e498087b5 FUR_GEN_Painting_Portrait_Vlaakith_A_Vandalized [被破坏的维拉基斯肖像画]
  <- 9a5a9588-27c4-4e44-b8a2-0eeb0e932967 BOOK_GEN_Paper_Gortash_Poster_A [戈塔什的英勇肖像画]
OBJ_RuneTablet_Wolf_A -> 00000000-0000-0000-0000-000000000000 (Stats = —)
  <- 5c801098-a72b-43f2-ac1f-e8d3f6ccfaba PUZ_Druids_Rune_Stone_A_Tablet_Wolf_A [狼之符文]
OBJ_Tool_Shovel_Small -> 73efd1f7-5616-4ca8-84e6-6128aa6efaea (Stats = OBJ_Tool_Shovel)
  <- f4242851-8bf5-47b0-926e-d7b2c932e109 TOOL_GEN_Shovel_Small_A [小铲]
OBJ_Wall_Of_Stone -> d13587f4-a1f4-4833-bd1e-da1c7951d680 (Stats = OBJ_Scroll_WallOfStone)
  <- 12daecf2-d13f-4b61-ae70-728336c6c7dd VFX_Static_Wall_Spell_Stone_A_HighLeft_A [石柱]
OBJ_Wardrobe -> 0b90bf9d-66fd-4741-be1f-39181efca97a (Stats = OBJ_Chest_Heavy)
  <- 75096a53-003c-4623-9044-e6e454d4adec FUR_GEN_Wardrobe_A [衣柜]
QUEST_GOB_SuspiciousMeat -> 52640540-c541-413d-8606-d0c83d670fe2 (Stats = OBJ_FOOD_PorkPiece_C)
  <- f57ad063-af4c-411c-9c91-9ca02cd57dd4 QUEST_GOB_SuspiciousMeat [可疑的肉块]
QUEST_Indestructible_Camp_Bedroll -> a1645f21-4934-4225-882f-b1e002874782 (Stats = OBJ_Bedroll)
  <- 89ee9a0f-0571-46ce-9541-b5141a08188a UNI_TOOL_Camp_Bedroll_Open_E_DONOTUSE [进行一次长休]
  <- 97d58d1d-2eee-4cd2-bbee-a2194624a175 UNI_TOOL_Camp_Bedroll_Open_F_DONOTUSE [进行一次长休]
  <- 59f6996f-b95d-43d1-9ebc-8de6930e9256 UNI_TOOL_Camp_Bedroll_Open_B_DONOTUSE [进行一次长休]
  <- 5c1f646e-18ad-4741-a67e-8a8bc30480b8 UNI_TOOL_Camp_Bedroll_Open_H_DONOTUSE [进行一次长休]
  <- a1fc935a-2502-4ad1-b1c4-f23334934c07 UNI_TOOL_Camp_Bedroll_Open_G_DONOTUSE [进行一次长休]
  <- e9c4f029-28e6-4626-8d3d-c62da17d862a UNI_TOOL_Camp_Bedroll_Open_C_DONOTUSE [进行一次长休]
  <- ea6e19be-3283-4092-b4fe-5350225a2bad UNI_TOOL_Camp_Bedroll_Open_D_DONOTUSE [进行一次长休]
  <- ad1f91df-63ae-4f45-b940-aae444116a8c UNI_TOOL_Camp_Bedroll_Open_A_DONOTUSE [进行一次长休]
  <- 711d4995-7913-4217-8785-2159bbf178df SCRIPTING_Campfire_Bedroll_Closed [睡袋]
  <- 4474843a-b4bb-4075-8456-3a3f8215fccc UNI_TOOL_Camp_Bedroll_Closed_A_DONOTUSE [睡袋]
QUEST_UND_Raft_Fastener -> 23578669-058f-4318-8e51-87523fc1307f (Stats = OBJ_Crate)
  <- 9a3cff9a-37a9-48b5-953d-f77730796b3f BLD_Ship_Darklake_Raft_A_Bridge_Side_L [小艇]
  <- 1af0766f-baae-4a05-8103-fe6398c4f97a BLD_Ship_Darklake_Raft_A_Bridge_Front [小艇]
  <- ebf1edd3-2ff6-44b5-a6b8-1e417ec74650 BLD_Ship_Darklake_Raft_A_Bridge_Back [小艇]
  <- b9fb4061-f3a3-4a72-a629-d21683891d69 BLD_Ship_Darklake_Raft_A_Bridge_Side_R [小艇]
QUEST_WYR_FatherCarrionJar -> fb080082-2b56-49dd-9031-bf02ce3260f8 (Stats = OBJ_Vase)
  <- e2b52df4-c8f0-4c65-88c7-24339458a291 UNI_PhilgravesMansion_CanopicJar_Brain [骨灰罐]
QUEST_WYR_RestoredMagicRing -> ecf4a8a4-7859-4a82-8c08-0c9526f29500 (Stats = ARM_Ring_A_Simple_Gold)
  <- 9030e638-b086-4e0d-aeb9-365b03470679 QUEST_WYR_RestoredMagicRing [魔法戒指]
QUEST_WYR_RinglessGemstone -> 00000000-0000-0000-0000-000000000000 (Stats = —)
  <- 219a9d40-41b3-4225-a187-64bbc8e96525 QUEST_WYR_RinglessGemstone [戒指宝石]
Quest_SCL_Moonblade -> 3fc2ba50-3070-4caa-abe8-3bf885969bde (Stats = WPN_Longsword_1)
  <- 9046e0e3-1e70-4267-9430-3901201e8cbd Quest_SCL_Moonblade [月之刃]
SCL_SpidersLyre -> 13739f15-7366-4d7f-9926-991e98b9e964 (Stats = ARM_Instrument_Lyre)
  <- 98282bec-aeaa-4490-ae43-0c27bed58c74 UNI_SCL_SpidersLyre [蜘蛛里拉琴]
SHA_LastJusticiar_RatTunnel_Destructible -> 00000000-0000-0000-0000-000000000000 (Stats = —)
  <- 3c7bd24f-c0b1-4839-b31e-1b74f05b59ef RatTunnel_Teleport [老鼠地道]
SHA_Shadowquake_Item_Boss -> cb76d5b0-3eae-4fa5-af75-9bedd1215368 (Stats = SHA_Shadowquake_Item)
  <- ee7cff9c-2d59-46b7-8558-c2de94a3ed55 PUZ_SHA_Shadowquake_Item_Boss [深度暗影战栗]
UND_SharFort_Gem -> 55524c47-c62f-45ac-8505-426cb04707c9 (Stats = OBJ_Topaz)
  <- 73786a58-63c7-407a-af07-b612cd2b11ec UNI_UND_SharFort_Gem [月长石]
UND_Wand_Fireballs_Snapped -> 7fe2b8bb-473a-4a1b-96a6-840a629c2444 (Stats = UND_Wand_Fireballs_Crooked)
  <- b3720630-15ba-4384-87c6-56392097e02c UNI_TOOL_Wand_Fireballs_Snapped [坏掉的火球魔杖]
UNI_LOW_MephitLilquid -> d47006e9-8a51-453d-b200-9e0d42e9bbab (Stats = OBJ_Potion_Healing)
  <- 1cb6c2f9-0548-4e7a-8bd3-853ce02f8bf5 UNI_Potion_MephitLiquid [魔蝠体液]
UNI_NarrativeLoot_SilverDagger -> 569b0f3d-abcd-4b01-aaf0-979091288163 (Stats = WPN_Dagger)
  <- 7dbbded9-04fa-4b70-8b5a-131beedc1479 UNI_NarrativeRoot_SilverDagger [抛光匕首]
UNI_TWN_Scroll_FleshToGold -> a9135751-3a8a-4070-9f3a-11d24d123a3f (Stats = OBJ_Scroll_FleshToStone)
  <- f2c940ba-3049-49d2-bb90-af9f4830057c UNI_TWN_TollhousePass_Signed [已署名的贸易签证]
WPN_Goblin_BrandingTool -> d5712e24-ce9e-42ce-8fad-6e049b62c28c (Stats = WPN_Greataxe)
  <- 4d64bcbe-a37d-4537-8ff1-510083989435 TOOL_GOB_Branding_Tool_A [邪教烙铁]
  <- 60f96f90-ae41-455c-90fb-c8b611c7dc3e CINE_TOOL_GOB_Branding_Tool_A [邪教烙铁]
WPN_MagicStaff -> 48318705-311a-4b4c-b911-18d260d6db0f (Stats = WPN_Quarterstaff)
  <- 10123d22-dcba-4469-a45c-ca719f1f43df WPN_HUM_Magicstaff_Lorroakan_A [洛若坎的法杖]
  <- cf5e22bc-493c-459e-8b05-c1d903960f17 CINE_WPN_HUM_Cazador_Staff_A [卡扎多尔的法杖]
  <- 3d4fa7bf-b914-47ff-b663-6566a335210e WPN_HUM_Cazador_Staff_A [卡扎多尔的法杖]
WYR_Circus_MumblingStaff -> b5c85eb7-ed4f-4e90-a317-5547ddaf3650 (Stats = WPN_Quarterstaff_Druid)
  <- cd8e6f82-d128-4077-916e-a6179fd1d190 UNI_WYR_Circus_MumblingStaff [呢喃法师之杖]
```
