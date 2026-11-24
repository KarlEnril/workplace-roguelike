# 变更日志

## [0.6.1] - 里程碑 6 内容填充·批次 1（2026-10-02）

### 新增（世界基建内容库，纯 JSON + 类型 + 加载器，不改逻辑）
- 命名表 `naming-table.json`：企业名 15 → 40（新增 25 个虚构名）
- 库 1 `industries.json`：6 行业 × 7 岗位 = 42 岗位（含职级路径、薪资、企业档次分布、事件倾向）
- 库 2 `companies.json`：40 个虚构企业（行业/档次/规模/文化标签/加班强度/招聘偏好/典型 NPC 池/描述）
- 库 6 `abilities.json`：68 项能力（通用 20 + 6 行业 × 8，含 5 级等级描述、获取途径）
- 类型：`types/industry.ts` / `types/company.ts` / `types/ability.ts`
- 加载器：`config/loadContent.ts`（`loadIndustries` / `loadCompanies` / `loadAbilities`）
- 测试：`test/content.test.ts`（8 用例，验证可解析、字段完整、数量达标）

## [0.6.0] - 里程碑 6 P0-1（2026-10-02）

### 新增
- 前端测试环境：`@wr/web` 接入 vitest + jsdom + @testing-library/react（`vitest.config.ts` / `test/setup.ts`），根 `npm test` 现在跑全部 workspace
- 边界流程测试 8 个（`apps/web/test/`）：结局页返回菜单、记者模式返回菜单、任意屏幕中途退出（×2）、事件页刷新、状态重置、防重复提交（×2）

### 修正（边界测试发现并修复的 bug）
- 除结局/新闻稿页外，其余屏幕均无「返回菜单」入口 → 在 `GameFlow` 顶层加全局「返回菜单」栏，覆盖任意屏幕中途退出
- 5 个异步提交动作（投递/面试/开始事件/事件行动/结束自由环节）无防重复提交守卫 → 加 `busy` 状态 + try/finally 上锁，快速连点被拦截，杜绝重复写共享池/重复调桩
- `restart`/`start` 未清残留存档 → 加 `saveManager.clear()`，满足「无残留数据」

## [0.5.0] - 里程碑 5（2026-10-02）

### 新增
- 结局评价 9 维度（`endingEvaluation.ts`）：能力/兴趣/价值观/性格/抗压/薪资/稳定性/道德/职业前景，规则映射（冻结 A4），道德由 shared_pool 聚合；总评分档
- 结局 LLM 报告 Schema + 新闻稿 Schema（`reportSchema.ts`，字段级校验）
- 记者模式（`reporterMode.ts`）：观察视角/评论/介入 + 4 项评分
- ReporterLLM 模型修正为 `deepseek-flash`（成本控制）
- 状态机扩展：ending / reporter_observe / news_report
- 前端：结局屏（9 维度 + 分档）、记者观察屏、新闻稿屏
- 单元测试扩展至 75 个（19 个测试文件）

### 修正
- Laya `intent` 枚举由 5 值补回 8 值（support/oppose/neutral/delay/betray/help/watch/probe，冻结 C04）
- Laya `dialogue` 增加非空校验
- 能力背包：新增 `initialAbilities`（出身推导 2-4 个初始能力项，冻结 D18），修复走完 8 事件背包仍为空
- 能力成长：新增 `levelUpAbility`（工作/自由环节「学习」提升能力，上限 V，冻结 D19）
- 结局公式明确：抗压=100-压力-崩溃惩罚；薪资=月薪 4 万满分（每 400 元 1 分）；稳定性=50 基线-跳槽-往届生失败
- 薪资体系：就业成功按企业档次设月薪（大厂25000/中厂15000/小厂8000…），考公8000
- 记者评分重设计：消除「默认满分」偏置，各维度需主动挣得（4 项各 0-25）
- Laya/reporter `max_tokens` 提升至 2000（防推理挤占预算）；Provider 捕获 `finish_reason`
- 修复「重新开始」白屏：新增 `restart()`（重置全部局内字段回 menu）+ 状态机 `RESET` 转换 + GameFlow 对 `menu` 重定向
- Laya dialogue 模板多样化：按 intent × (morality/power/goodwill 高/低) 8 语气分组，共 64 条文案，同 intent 下 2×2×2 种变化
- 全局确认无 `reload()` / `window.location` 残留（白屏根因已彻底清除）

## [0.4.0] - 里程碑 4（2026-10-02）
- 后端真实 LLM 代理、SSE 流式、合规后处理、Schema 校验、反歧视硬校验、缓存、错误码、Prompt 模板；模型名修正

## [0.3.0] - 里程碑 3（2026-10-02）
- 事件系统、Laya 规则引擎、自由环节、NPC 系统、共享信息池、状态机扩展

## [0.2.0] - 里程碑 2（2026-10-02）
- 状态机、出身 roll、就业判定、考公考编四段式、往届生效应、存档

## [0.1.0] - 里程碑 1（2026-10-01）
- monorepo 骨架、React/Vite/Zustand、Fastify 骨架、跨端抽象、数据模型、配置表
