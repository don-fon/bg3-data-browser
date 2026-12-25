# 桶类关卡实例的爆炸脚本核查

按 MapKey 核对原始 LSF。名称相同的实例可能来自不同关卡，不可只按 Name 关联。荣誉与非荣誉用到相同的这批实例和脚本。以下为静态证据。

## 保留脚本的实例

Gustav.pak › Mods/Gustav/Levels/WLD_Main_A/Items/_merged.lsf。四项都有 Scripts → Script → UUID，均有空的 Parameters 节点。节点号从 0 开始。

| 实例 | MapKey | Parameters 节点 | 直接父模板的 ExplosionProjectile |
| --- | --- | --- | --- |
| CONT_Barrel_Alcohol_A_002 | 0177208c-b7f1-4bac-8238-4a67686b9f9e | 183 | Projectile_AlcoholBarrel |
| CONT_Barrel_A_007 | 0204511d-8e94-4bc9-8970-aa825ba432e3 | 272 | Projectile_Barrel_Explosion_Smokepowder |
| S_PLA_EscapingZhentarim_Barrel | 23a9f12f-b35f-4751-8e2e-0164c386d91d | 4713 | Projectile_Barrel_Explosion |
| S_CRA_ExplosiveContraption_000 | 394d6024-4c52-4ed9-b4d8-3cdc36960367 | 7369 | Projectile_Barrel_Explosion |

Shared.pak › Public/Shared/Content/Assets/Scripts/[PAK]_Base/_merged.lsf 把 3250732e-6269-4ebb-b9dd-556c237f687d 映射到 Public/Shared/Scripts/OilBarrel.itemScript。第 3 行给 ExplosionProjectile 设置默认值 Projectile_Barrel_Explosion。第 12–31 行监听火焰伤害，未冻结时执行 ExplodeAt、创建火面并销毁物品。第 34–44 行处理 FetchItemSpellOnDamage。Gustav.pak › Mods/Gustav/Story/RawFiles/Goals/Act1_PLA_HuntCoward.txt 第 403 行以火焰箭攻击上述油桶。

本次导出的关卡覆盖记录中，41 项保留此 UUID 且 Parameters 为空。按下述读取逻辑，15 个火酒桶使用 Projectile_AlcoholBarrel，15 个烟粉桶使用 Projectile_Barrel_Explosion_Smokepowder，10 个油桶及 1 个鹦鹉螺储液罐使用 Projectile_Barrel_Explosion。后 11 个值与 EXTERN 相同，来源仍是父模板。仅投掷不等于触发火焰伤害事件。

## 引擎读取证据

[原始指令与字节](../evidence-roll/script-inheritance.asm) 以 bg3_dx11.exe 的 RVA 标注，首行记录 SHA256。安装 Capstone 后，在项目目录运行 `python evidence-roll/script-trace.py --check` 可复核。BG3_ROOT 指向游戏根目录。以下是静态反汇编，不含游戏运行时跟踪。

1. 03C7BABE 读取 TemplateName 到 +0x14。00F43532–00F43589 在有 TemplateName 时通过 00E7F190 查找模板，将父、子 +0x2E0 分别传给 R9、R8，再调用 00FF9370。另一路传空数组，因此不能把此规则套到所有 ParentTemplateId。
2. 00FF940A 起进入 Scripts，00FF944C 清空原列表（03C7A779），00FF9496 在记录数为零时跳过循环。因此显式空 Scripts 不继承脚本。缺少整个组则沿模板链取已有组。
3. 00FF958A 调用 03C79CF0。03C79D27 读 UUID，03C79D7A 取父列表首个相同 UUID。03C79DB2 在无法进入 Parameters 时跳到 03C7A28C，绕过此轮合并。
4. Parameters 存在时，03C79DD8 调用 03C7A810 读取本地参数。零条时 03C7A87D 跳到 03C7ABBB，返回后仍从 03C79DDD 检查父脚本。03C7A92C 读取 MapKey，03C79EA0–03C79EA3 跳过已有键，03C79EF1–03C79FDA 复制并插入缺失键，03C7A00C 继续循环。
5. 解析器仅用脚本 EXTERN 声明的默认值补齐合并后缺少的键。此处确认的是实例加载阶段，未跟踪脚本 VM 后续写入。

## 清空脚本的实例

Gustav.pak › Mods/GustavDev/Levels/CRE_Main_A/Items/_merged.lsf 中 S_CRE_Brewery_KoboldBarrel02（0ac46981-6956-4874-9c5d-962ad35c98aa）的 Scripts 节点 167 没有子节点。Stats 为 OBJ_Barrel，AnubisConfigName 为 CRE_KoboldBarrel。OnDestroyActions 包含 SurfaceAlcohol。编号 01 到 04 的四个实例均清空 Scripts。

Gustav.pak › Mods/GustavDev/Story/RawFiles/Goals/Act1b_CRE_Brewery.txt 第 31–34 行登记四桶，第 115–122 行在桶被摧毁后生成狗头人。第 109–111 行的爆炸由狗头人获得指定状态触发，不能归给桶的脚本。
