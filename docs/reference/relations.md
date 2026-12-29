# 来源与派生双向核查

运行构建后，在 PowerShell 中执行以下命令。每份清单包含双方代码名、ID、缺失方向和原因。

```powershell
$env:RELATION_REPORT = ".stats-cache/relations"
node --test tests/relations.test.mjs
```

测试读取两套目录，逐项调用详情页的派生、来源和变体选择逻辑。物品描述中的技能链接计入派生，地表的来源页签计入来源。原始 Character.txt 非角色页面不计入。全量检查在数据层执行，浏览器测试另行抽查实际操作。

| 入口情况 | 荣誉 | 非荣誉 |
| --- | ---: | ---: |
| 直接双向可达，含合并来源 | 13,735 | 13,303 |
| 通过变体切换，省略重复派生 | 546 | 546 |
| 常规页过滤非常规来源 | 3,596 | 3,550 |
| 非常规模板的自身状态不反列模板 | 277 | 277 |
| 常规页过滤非常规派生 | 5 | 5 |

最后三类保留单向入口。最后一类均为 HEAT_METAL_REAPPLY 及其升环状态授予的 Target_HeatMetal_Reapply_MagmaMephit。当前可见性规则不变。

月华之光的移动技能、法师之手的休息状态等有直接授予语句，即使另有间接路径也保留。装备 Stats 的地表操作从实际模板进入。猎人印记同时核对 HUNTERS_MARK 和 HUNTERS_MARK_OWNER。

## 直接施加的状态

派生栏保留本词条通过 `ApplyStatus` 直接施加的状态，即使重新施展的技能也会施加它们。查看猎人印记的投掷附伤时，从 `Target_HuntersMark` 进入「猎人印记猎物」`HUNTERS_MARK`，再看「被引用」中的投掷 `Throw_Throw` 的 `SpellSuccess`。
