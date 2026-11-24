# 职场肉鸽 · Vercel 部署与 SEO 指南

本项目是 monorepo，前端在 `apps/web`。已配置好 Vercel 部署所需的全部文件：

- `vercel.json`：构建命令、输出目录、SPA 路由重写
- `apps/web/scripts/prerender.mjs`：构建后预渲染，产出可被搜索引擎抓取的静态首页 HTML
- `apps/web/index.html`：完整的 SEO meta（description / OG / Twitter / JSON-LD / canonical）
- `apps/web/public/`：sitemap.xml、robots.txt、og-image.svg

按下面步骤操作即可得到 HTTPS 链接并被搜索引擎收录。

---

## 一、准备

1. 注册 GitHub 账号并新建一个空仓库（建议 Private 也可以，Vercel 能读取）
2. 注册 Vercel 账号（https://vercel.com，可用 GitHub 账号直接登录，免费 Hobby 计划足够）

---

## 二、把代码推到 GitHub

在项目根目录 `workplace-roguelike/` 下执行（PowerShell）：

```powershell
git init
git add .
git commit -m "init: workplace-roguelike with SEO prerender"
git branch -M main
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

> 如果项目已在 git 仓库里，只需 `git add . && git commit && git push`。

---

## 三、在 Vercel 导入并部署

1. 登录 Vercel → **Add New… → Project**
2. Import 刚才的 GitHub 仓库（首次需授权 Vercel 访问 GitHub）
3. 配置页通常会自动识别 `vercel.json`，请确认：
   - **Framework Preset**: Vite
   - **Root Directory**: 留空（保持仓库根，因为 `vercel.json` 在根目录）
   - **Build Command**: `npm run build:web`
   - **Output Directory**: `apps/web/dist`
   - **Install Command**: `npm install`
4. 在 **Environment Variables** 添加一条（关键，决定 SEO 里的域名）：
   - Name: `SITE_URL`
   - Value: 你的 Vercel 域名，例如 `https://workplace-roguelike.vercel.app`
   - 先留空也能部署（会用默认 `https://example.vercel.app`），但**部署后务必补上并重新部署**
5. 点 **Deploy**，等待构建完成

> 构建日志里应看到 `[prerender] 首页静态 HTML 已注入 dist/index.html` 和 `[prerender] SEO 站点地址: https://…`，说明预渲染成功。

---

## 四、拿到 HTTPS 链接

部署成功后，Vercel 会给出类似下面的免费 HTTPS 域名：

```
https://workplace-roguelike.vercel.app
```

这就是你的公开链接，可以直接分享。Vercel 自动配置 HTTPS 证书和全球 CDN。

---

## 五、配置正式域名（SITE_URL）

因为免费子域名在首次部署前未知，推荐这样处理：

1. 第一次部署拿到域名后，回到 Vercel 项目 → **Settings → Environment Variables**
2. 把 `SITE_URL` 设为你的真实域名（如 `https://workplace-roguelike.vercel.app`）
3. 重新部署：**Deployments → 最新一条 → Redeploy**（勾选使用现有构建缓存或直接重新构建）
4. 重新部署后，`canonical`、`og:url`、`sitemap.xml`、`robots.txt` 里的域名都会变成真实地址

> 如果你有自己的域名，可在 **Settings → Domains** 绑定，然后把 `SITE_URL` 设成你的自定义域名即可。

---

## 六、让搜索引擎收录（SEO）

预渲染已让首页对爬虫可见，但要真正被收录，还需主动提交：

### Google
1. 打开 https://search.google.com/search-console
2. 添加资源（网址前缀），填入 `https://workplace-roguelike.vercel.app`
3. 验证所有权（推荐用 DNS TXT 记录，或 HTML 文件验证）
4. 左侧 **站点地图（Sitemaps）** → 输入 `sitemap.xml` → 提交
5. 等待抓取，可用 **网址检查** 工具输入首页 → 请求编入索引

### Bing
1. 打开 https://www.bing.com/webmasters
2. 添加站点并验证
3. 提交 sitemap：`https://workplace-roguelike.vercel.app/sitemap.xml`

### 验证抓取效果
- 浏览器打开 `view-source:https://你的域名/`，应能看到 `<div id="root"><header…` 开头的完整静态 HTML
- 在搜索引擎搜索 `site:你的域名`，收录后会出现首页

---

## 七、常见注意点

- **每次改域名都要重设 `SITE_URL` 并重新部署**，否则 canonical/og 会指向旧域名
- **不要**直接改 `dist/` 里的文件；dist 是构建产物，每次部署会重新生成，应改源码后重新构建
- 本项目后端 `@wr/server` 是 LLM 代理骨架，demo 用本地 `llmStub` 即可完整游玩，**无需部署后端**
- 若将来接入真实 LLM，再单独部署后端云函数并配置 `DEEPSEEK_API_KEY` 等环境变量

---

## 八、本地验证预渲染

```powershell
# 用测试域名验证预渲染产物
$env:SITE_URL = 'https://wr-demo.vercel.app'
npm run build:web

# 检查产出
Get-Content apps/web/dist/index.html | Select-String '这是一款怎样的游戏|og:image|VideoGame'
Get-Content apps/web/dist/sitemap.xml
```
