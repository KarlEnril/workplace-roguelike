# 里程碑 1 验收清单

## 验收目标
确认项目骨架可运行、类型可编译、配置可加载，且**不含任何游戏逻辑**。

## 一、需检查的文件

### 根目录
- [ ] `package.json`（npm workspaces 根，含 dev:web / dev:server / build / typecheck / test 脚本）
- [ ] `tsconfig.base.json`（strict、Bundler 解析、resolveJsonModule）
- [ ] `.gitignore`
- [ ] `README.md`（技术栈 / 目录结构 / 快速开始）
- [ ] `CHANGELOG.md`（0.1.0 里程碑 1 条目）

### packages/shared
- [ ] `package.json`（name=@wr/shared，main/types 指向 src/index.ts）
- [ ] `tsconfig.json`
- [ ] `config/naming-table.json`（含 `pending_review`）
- [ ] `config/background-probability.json`
- [ ] `config/clamp-ranges.json`
- [ ] `config/consumption-strategy.json`
- [ ] `src/types/player.ts`（PlayerState + `HISTORY_DETAIL_LIMIT`）
- [ ] `src/types/npc.ts`
- [ ] `src/types/event.ts`（EventResult 已展开为具体类型）
- [ ] `src/types/sharedPool.ts`
- [ ] `src/types/save.ts`（SaveData + `migrate` 签名 + `STORE_KEYS`）
- [ ] `src/types/config.ts`
- [ ] `src/adapters/StorageAdapter.ts`（接口 + MemoryStorageAdapter）
- [ ] `src/adapters/HttpAdapter.ts`（接口）
- [ ] `src/adapters/PlatformService.ts`（接口）
- [ ] `src/config/loadConfig.ts`
- [ ] `src/prompts/promptTemplates.ts`
- [ ] `src/errors/errorCodes.ts`
- [ ] `src/index.ts`（统一导出）
- [ ] `test/config.test.ts`

### apps/web
- [ ] `package.json` / `tsconfig.json` / `vite.config.ts` / `index.html`
- [ ] `src/main.tsx` / `src/App.tsx` / `src/styles.css`
- [ ] `src/pages/Home.tsx`（显示配置加载数量 + Zustand 计数）
- [ ] `src/pages/Game.tsx`（占位）
- [ ] `src/store/useAppStore.ts`
- [ ] `src/platform/webPlatform.ts`（Web 适配层实现）

### apps/server
- [ ] `package.json` / `tsconfig.json` / `.env.example`
- [ ] `src/index.ts`（`/health` + 注册 llm 路由）
- [ ] `src/routes/llm.ts`
- [ ] `src/services/llmProvider.ts`（MODEL_REGISTRY + StubLlmProvider）
- [ ] `src/services/cache.ts`（buildCacheKey + InMemoryCache）

## 二、需执行的命令与期望结果

| 命令 | 期望结果 |
|------|----------|
| `npm install` | 安装成功，无致命错误 |
| `npm run typecheck` | server / web / shared 三包全部通过 |
| `npm run test` | 2 tests passed |
| `npm run build` | `vite build` 成功产出 `dist/` |
| `npm run dev:web` | 打开 http://localhost:5173，首页显示"企业名 15 个 / 概率行 4 条"，Zustand 计数可 +1，可导航到 `/game` 占位页 |
| `npm run dev:server` | http://localhost:8787/health 返回 `{"ok":true,...}`；`POST /llm/laya` 返回 stub（未配密钥不报错） |

## 三、验收结论
- 全部通过 → 回复「里程碑 1 验收通过，进入里程碑 2」
- 若发现游戏逻辑混入 → 需回退到里程碑 1 范围
