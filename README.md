# 博德之门 3 · 数据查询

查询物品、技能、被动、状态、召唤物与地表的游戏定义，在荣誉和非荣誉规则间切换。从词条打开伤害联动图，查看对应的加值与触发链路。

[主站](https://bg3-data-browser.pages.dev/) · [备用站](https://don-fon.github.io/bg3-data-browser/) · [查询说明](docs/guides/explorer.md) · [游戏 Bug 记录](docs/reference/bugs.md) · [项目文档](docs/README.md)

## 本地构建

使用 Node.js 24。日常构建使用仓库内的游戏数据快照，无需安装游戏。

~~~sh
npm ci
npm run build
~~~

双击 `dist/index.html` 离线使用，或运行 `npm run dev` 打开 [本地站点](http://127.0.0.1:5173/)。发布前运行 `npm run build:pages`，仅上传 `.stats-cache/pages/` 的内容。伤害联动图使用 `index.html#mode=honour&id=damage-graph`。

- `web/` 包含数据查询和伤害联动图的页面、组件与样式。
- `packages/` 负责解析、引用、分类和伤害规则，`scripts/` 包含提取和审计工具。
- `data/` 保存构建用的结构化游戏数据和图集。`.stats-cache/` 存放本机中间结果。
- `npm run typecheck` 检查类型。`npm test` 重新构建并运行测试，浏览器测试需要 Google Chrome。

## 维护

- [更新游戏数据](docs/guides/refresh.md) · [维护伤害联动图](docs/guides/graph.md)
- [项目文档](docs/README.md) · [待办与实测队列](docs/maintenance/TODO.md)

## 自动部署

推送到 `main` 后，GitHub Actions 使用 Node.js 24 安装依赖、检查类型、构建并校验数据。检查通过后，Cloudflare Pages 主站与 GitHub Pages 备用站并行发布同一份带内容哈希的站点。Cloudflare Pages 通过 `_headers` 为 `/assets/*` 设置一年浏览器缓存，入口 HTML 保持每次验证。GitHub Pages 使用平台默认缓存策略。一个平台发布失败不会阻塞另一个平台。也可以在 [Actions](https://github.com/don-fon/bg3-data-browser/actions/workflows/pages.yml) 手动运行。

Cloudflare Pages 只发布 `main`。仓库的 Actions 变量 `CLOUDFLARE_ACCOUNT_ID` 指定账户，密钥 `CLOUDFLARE_API_TOKEN` 需要该账户的 Cloudflare Pages 编辑权限。更新令牌后可在 Actions 中重新运行失败的发布任务。
