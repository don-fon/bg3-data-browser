# 从本机 PAK 刷新

收录口径、职业和状态来源、排除清单及局部刷新步骤见 [效果来源与正常游戏可用性](../guides/effect-origins.md)。

依赖 Python、lz4、Pillow 和 Node.js。游戏更新后在项目目录执行以下命令。

```powershell
$data = "D:/SteamLibrary/steamapps/common/Baldurs Gate 3/Data"
npm run stats:refresh -- "$data"
npm run build
npm run sources:classify
npm test
```

刷新会重建本机全量索引 `data/records.json`、图表精简数据 `data/graph/entry-details.json`、批量词条和 [按有效字段扫描的结果](../audits/effective-riders.tsv)。刷新模板时按包加载顺序从 .clc 生成 data/constellations.json，保留配置路径和原文。图标索引统一使用每格 64 像素的逻辑坐标。构建切片时按原图尺寸换算实际像素，召唤物头像每格保留 128 像素，页面仍沿用逻辑坐标。提交数据快照和图集后，常规构建无需读取游戏文件。手工分类保存在 `data/rules/rider-groups.txt` 和 `packages/damage/rules.js`，扫描只校验机制字段，不执行游戏条件。

## 从项目根目录的 ES 模块查询

```js
import { stats } from "./packages/stats/local-stats.mjs";

const spell = stats.get("Target_Smite_Divine_4", { honour: true });
console.log(spell.DisplayName, spell.Description, spell.DescriptionParams);
console.log(spell.TooltipDamageList, spell.SpellSuccess, spell.SpellFlags);
console.log(spell.raw("Description"), spell.origin("Description"));
console.log(spell.inheritanceChain());
```

联动图的数据校验使用 `packages/graph/stats.js` 中同名接口，只含图中条目及依赖。浏览器端通过 `packages/graph/overview.js` 加载联动规则，无需携带离线校验记录。未指定 honour 时取非荣誉。ID 不存在时返回 undefined。文本属性返回中文模板，raw 保留游戏字段值，浮窗负责代入参数。origin 返回字段所在路径、行号及原值。二进制物品模板提供文件路径和文本句柄，无文本行号。inheritanceChain 按当前定义到祖先排列，missingParent 表示未找到的父 ID。

## 解析范围

按补丁文件名中的数字排序，同虚拟路径的后加载文件替换前一文件。项目使用 Shared、SharedDev、Gustav、GustavDev、GustavX 的模块顺序，荣誉模式再加载 Honour 和 HonourX。同名 using 回到上一层定义，其他 using 查找当前模式下的父条目。字段以最近的显式定义为准，空字符串会覆盖父值。模块顺序是本项目对已安装原版数据的建模，未模拟模组加载器或引擎运行时修改。物品模板限现有解析器支持的未压缩 LSF v7。
