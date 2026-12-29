# 读物正文

普通读物和配方共用详情页的「正文」区块。正文在物品简介和代码之间，默认展开，可点击收起。正文随模板分块加载，不加入目录搜索。

## 取值路径

1. 读取有效 RootTemplate 上的 OnUsePeaceActions，沿用父模板继承和子模板整组覆盖规则。
2. 只取 ActionType 为 11（Book）的 Attributes.BookId。逐项跳过空值，继续处理后续阅读动作。
3. 从 Shared、Gustav、GustavX 及补丁包的 Localization/*.lsf 读取 TranslatedStringKey。以 UUID 精确匹配 BookId，用 Content 的句柄读取简体中文 chinese.loca。不按书名或 Stats ID 猜测正文。
4. 物品内相同正文只展示一次。原始模板保留全部引用。界面保留换行、空行、粗体和斜体，用文本节点显示其余内容。

## 验证

本地数据共 1,538 个非空 BookId，全部命中中文正文。荣誉和非荣誉各 1,807 条读物，包含 1,786 条普通读物和 21 条配方。131 条引用 GEN_Unreadable，展示游戏原有的无法阅读提示。

- 在失落之镜自省的第一个 BookId 为空，第二个有效。
- 灰斥候的日志的两个 BookId 不同，中文正文相同。
- 测试逐条核对有效模板和输出，浏览器检查分段、折叠与跨词条切换。

运行 `npm run stats:refresh -- "$data"` 会同步刷新正文。已有模板缓存时也可单独运行 `python -X utf8 scripts/extract/books.py "$data"`，再执行 `npm run build` 和 `node --test tests/books.test.mjs`。
