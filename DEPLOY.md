# 职场肉鸽 · 部署与 SEO 指南

本项目是 monorepo，前端在 `apps/web`，是一个纯静态站点（存档用 `localStorage`，运行时不依赖后端）。

## 当前线上地址

- 线上站点：https://karlenril.github.io/workplace-roguelike/
- GitHub 仓库：https://github.com/KarlEnril/workplace-roguelike
- 托管方式：GitHub Pages，由 GitHub Actions 自动构建部署

站内已包含的 SEO 配置：

- `apps/web/index.html`：description / keywords / canonical / Open Graph / Twitter / JSON-LD，以及 `__SITE_URL__` 占位符
- `apps/web/scripts/prerender.mjs`：构建后用 Vite SSR 把首页渲染为静态 HTML 注入 `dist/index.html`，同时把占位符替换为真实域名，并生成 `game/index.html` 与 `404.html` 供前端路由直接访问/刷新
- `apps/web/public/`：`sitemap.xml`、`robots.txt`、`og-image.svg`
- `.github/workflows/deploy-pages.yml`：每次推送 `master` 自动 typecheck / test / build 并部署到 GitHub Pages

---

## 一、GitHub Pages 部署（当前方式）

### 自动部署

推送到 `master` 即可触发：

```powershell
git add .
git commit -m "your change"
git push
```

工作流会执行：

```bash
npm ci
npm run typecheck
npm run test
BASE_PATH=/workplace-roguelike/ SITE_URL=https://karlenril.github.io/workplace-roguelike npm run build:web
```

然后上传 `apps/web/dist` 到 GitHub Pages。部署进度在仓库 **Actions** 页查看。

### 一次性开启 Pages（已完成）

仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**（也可通过 API：`POST /repos/KarlEnril/workplace-roguelike/pages`，body `{"build_type":"workflow"}`）。

### 子路径说明

GitHub Pages 项目站点运行在 `/workplace-roguelike/` 子路径下：

- `apps/web/vite.config.ts` 的 `base` 读取环境变量 `BASE_PATH`
- `apps/web/src/main.tsx` 的 `BrowserRouter` 使用 `import.meta.env.BASE_URL` 作为 `basename`
- `dist/game/index.html` 让 `/workplace-roguelike/game/` 直接返回 200 并能加载应用；未知路径由 `dist/404.html` 回退渲染

如果以后仓库改名或绑定自定义域名，同步修改 `.github/workflows/deploy-pages.yml` 里的 `SITE_URL` 与 `BASE_PATH`（根域名则设 `BASE_PATH: /`）。

---

## 二、本地构建与验证

```powershell
# 模拟 GitHub Pages 构建（PowerShell 不会转换路径）
$env:BASE_PATH = '/workplace-roguelike/'
$env:SITE_URL = 'https://karlenril.github.io/workplace-roguelike'
npm run build:web

# 检查产物
Select-String -Path apps/web/dist/index.html -Pattern '这是一款怎样的游戏|og:image|VideoGame'
Get-Content apps/web/dist/sitemap.xml
Get-Content apps/web/dist/robots.txt
```

Git Bash 下需要加 `MSYS_NO_PATHCONV=1`：

```bash
MSYS_NO_PATHCONV=1 BASE_PATH=/workplace-roguelike/ SITE_URL=https://karlenril.github.io/workplace-roguelike npm run build:web
```

不设置 `SITE_URL` 会退回占位域名 `https://example.vercel.app`，正式部署时必须在工作流中设置。

---

## 三、让搜索引擎收录（SEO）

站点已预渲染，爬虫不执行 JS 也能看到完整首页内容。要真正被收录，需要站点所有者用自己的账号提交：

### Google Search Console
1. 打开 https://search.google.com/search-console
2. 添加资源 → 网址前缀：`https://karlenril.github.io/workplace-roguelike/`
3. 验证所有权（推荐用 HTML 标记：把 Google 给的 `<meta name="google-site-verification" ...>` 加到 `apps/web/index.html` 的 `<head>` 并推送；或下载 HTML 验证文件放入 `apps/web/public/` 后推送）
4. 左侧 **站点地图（Sitemaps）** → 输入 `sitemap.xml` → 提交
   （完整地址：`https://karlenril.github.io/workplace-roguelike/sitemap.xml`）
5. 用 **网址检查** 输入首页 → 请求编入索引

### Bing Webmaster Tools
1. 打开 https://www.bing.com/webmasters
2. 添加站点 `https://karlenril.github.io/workplace-roguelike/` 并验证（可直接从 Google Search Console 导入）
3. 提交 sitemap：`https://karlenril.github.io/workplace-roguelike/sitemap.xml`

### 验证抓取效果
- 打开 `view-source:https://karlenril.github.io/workplace-roguelike/`，应能看到 `<div id="root"><header…` 开头的完整静态 HTML
- `https://karlenril.github.io/workplace-roguelike/robots.txt` 应包含 sitemap 地址
- 收录后搜索 `site:karlenril.github.io/workplace-roguelike`

---

## 四、备选：Vercel 部署

`vercel.json` 已保留，之后如果登录 Vercel 也可以直接导入仓库：

1. 在 Vercel 用 GitHub 登录 → **Add New… → Project** → Import `KarlEnril/workplace-roguelike`
2. 确认 **Framework Preset**: Vite，**Root Directory**: 留空，**Build Command**: `npm run build:web`，**Output Directory**: `apps/web/dist`，**Install Command**: `npm install`
3. **Environment Variables** 添加 `SITE_URL` = 你的 Vercel 域名（带 `https://`，不带尾斜杠，例如 `https://workplace-roguelike.vercel.app`）
4. 部署后若域名与首次不同，修改 `SITE_URL` 并 Redeploy

> Vercel 是根路径部署（`BASE_PATH` 不设置，默认 `/`），`vercel.json` 的 rewrites 会把 `/game` 等路径重写到 `index.html`。

---

## 五、常见注意点

- **每次改域名都要更新 `SITE_URL`（以及 Pages 的 `BASE_PATH`）并重新部署**，否则 canonical / og / sitemap 会指向旧地址
- **不要**直接改 `dist/` 里的文件；`dist` 是构建产物，应改源码后重新构建
- 后端 `@wr/server` 是 LLM 代理骨架，demo 用本地 `llmStub` 即可完整游玩，**无需部署后端**
- 若将来接入真实 LLM，再单独部署后端云函数并配置 `DEEPSEEK_API_KEY` 等环境变量
