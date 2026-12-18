// 构建后预渲染：用 Vite 的 SSR 能力把首页渲染成静态 HTML，注入 dist/index.html
// 并把 SEO 元信息里的 __SITE_URL__ 占位符替换为真实站点地址
// 站点地址来源：环境变量 SITE_URL > 默认占位（部署时务必设置 SITE_URL）

import { createServer } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const distDir = path.join(root, 'dist');
const indexPath = path.join(distDir, 'index.html');

const siteUrl = (process.env.SITE_URL || 'https://example.vercel.app').replace(/\/$/, '');
const placeholder = '__SITE_URL__';

async function main() {
  const server = await createServer({
    root,
    configFile: path.join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });

  let staticHome = '';
  try {
    const ssr = await server.ssrLoadModule('/src/ssr-entry.tsx');
    staticHome = ssr.renderStaticHome();
  } finally {
    await server.close();
  }

  let html = await readFile(indexPath, 'utf8');
  html = html.replace('__PRERENDER_CONTENT__', staticHome);
  html = html.split(placeholder).join(siteUrl);
  await writeFile(indexPath, html, 'utf8');
  // GitHub Pages 等静态托管：未知路径回退到 404.html，让前端路由可直接刷新
  await writeFile(path.join(distDir, '404.html'), html, 'utf8');
  // 为 /game/ 生成真实入口，静态托管下直接访问返回 200（canonical 仍指向首页）
  const gameDir = path.join(distDir, 'game');
  await mkdir(gameDir, { recursive: true });
  await writeFile(path.join(gameDir, 'index.html'), html, 'utf8');

  // 同步替换 SEO 静态文件中的站点地址占位符
  for (const name of ['robots.txt', 'sitemap.xml']) {
    const file = path.join(distDir, name);
    try {
      const text = await readFile(file, 'utf8');
      await writeFile(file, text.split(placeholder).join(siteUrl), 'utf8');
    } catch {
      // 文件不存在则跳过
    }
  }

  console.log(`[prerender] 首页静态 HTML 已注入 dist/index.html`);
  console.log(`[prerender] SEO 站点地址: ${siteUrl}`);
}

main().catch((err) => {
  console.error('[prerender] 失败:', err);
  process.exit(1);
});
