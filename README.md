# 职场肉鸽（Workplace Roguelike）

网页肉鸽类职场体验游戏。

- **当前进度**：里程碑 5 已完成（结局评价 9 维度 + 结局 LLM 报告 + 记者模式）—— MVP 核心流程闭环
- **下一阶段**：二期（账号/支付/排行榜、局外解锁、小程序迁移、真实非自回归模型）

## 技术栈（冻结）

- 前端：React 18 + TypeScript + Vite + Zustand + React Router
- 后端：Node.js + Fastify（LLM 代理骨架）
- 共享：`@wr/shared`（数据模型、跨端适配器、游戏规则、Laya 引擎、事件系统、LLM 桩、存档）
- 部署目标：腾讯云 / 阿里云 静态托管 + 云函数

## 目录结构

```
workplace-roguelike/
├── apps/
│   ├── web/
│   │   └── src/
│   │       ├── pages/       # Home（菜单）
│   │       ├── flow/        # GameFlow（按 phase 渲染屏幕）
│   │       ├── screens/     # 创建角色/出身/路线/就业/考公/进入企业/事件/自由环节/终点
│   │       ├── store/       # gameStore（Zustand 状态机接线）
│   │       └── platform/    # Web 适配层实现
│   └── server/
│       └── src/             # Fastify + LLM 代理占位 + 缓存键
├── packages/
│   └── shared/
│       ├── config/          # JSON 配置表
│       ├── test/            # Vitest 单元测试
│       └── src/
│           ├── types/       # 数据模型
│           ├── adapters/    # 跨端抽象
│           ├── game/        # 状态机/出身/就业/考公/往届生/rng/NPC/Laya/事件/自由环节/共享池
│           ├── llm/         # LLM 桩接口
│           ├── save/        # 存档
│           └── ...
├── docs/                    # 里程碑计划与验收清单
├── package.json             # npm workspaces 根
└── tsconfig.base.json
```

## 快速开始

```bash
npm install          # 安装依赖
npm run dev:web      # 前端 http://localhost:5173
npm run dev:server   # 后端 http://localhost:8787/health
npm run typecheck    # 类型检查（三包）
npm run test         # 单元测试
npm run build        # 前端构建
```

## 里程碑进度

### 里程碑 1（骨架）
monorepo 骨架、React/Vite/Zustand、Fastify 骨架、跨端抽象、数据模型、配置表。

### 里程碑 2（开局流程）
菜单 → 创建角色 → 出身 roll（重roll≤3/手动改≤2/保底）→ 路线（就业/考公）→ 判定 → 往届生效应 → 存档 → 状态机。

### 里程碑 3（事件循环）
- 事件系统：8 大事件，模板优先 + LLM 桩润色，规则结算（无 EventJudge）
- Laya 决策引擎：规则/效用引擎，输出 5 核心字段 + risk_level + reason_tag（反歧视白名单）
- 自由环节：AP 消耗、11 种自由行动、消费策略
- NPC 系统：生成、状态、记忆（short/long + salience 阈值）
- 共享信息池：记录决策，moral_valence 由规则引擎算

### 里程碑 4（LLM 接入）
- 后端 LLM 代理 `/llm/:role`（laya/eventjudge/fallback），Key 从环境变量 `DEEPSEEK_API_KEY` 读取
- 真实 LLM：Laya→`deepseek-flash`、EventJudge→`deepseek-v4-pro`、fallback→GLM
- SSE 流式输出（EventJudge reasoning）
- Schema 校验 + 重试 + 降级、合规后处理（L2 改写/L3 拒绝）、反歧视硬校验、缓存、错误码、Prompt 模板

### 里程碑 5（结局评价 + 记者模式）
- 结局评价 9 维度（能力/兴趣/价值观/性格/抗压/薪资/稳定性/道德/职业前景），规则映射（冻结 A4），道德由 shared_pool 聚合
- 结局 LLM 报告 Schema（评语/高光/遗憾/建议）+ 新闻稿 Schema（headline/lead/body/verdict）
- 记者模式：观察视角/评论/介入 + 4 项评分（客观性/完整度/伦理/洞察），ReporterLLM 用 deepseek-flash
- 总评分档：高度适配(≥80)/适配(60-79)/一般(40-59)/不适合(<40)
- 完整流程闭环：游玩模式（菜单→出身→路线→进企业→8事件→结局评价）、记者模式（菜单→出身→观察→新闻稿）

### 里程碑 6（世界基建 + 事件扩充，进行中）
- P0-1 边界流程：全局「返回菜单」、异步提交 busy 防连点、存档清理、8 个边界测试

> MVP 核心流程已闭环；二期含账号/支付/排行榜、局外解锁、小程序迁移、真实非自回归模型。

## 内容库清单（packages/shared/config/）

| 库 | 文件 | 加载器 | 内容 | 数量 |
|----|------|--------|------|------|
| 命名表 | naming-table.json | loadConfig | 虚构企业名/人名/项目/客户/地名 | 40 企业 |
| 概率表 | background-probability.json | loadConfig | 出身条件概率 | — |
| clamp | clamp-ranges.json | loadConfig | 数值硬/软边界 | — |
| 消费策略 | consumption-strategy.json | loadConfig | 住房/饮食/出行/穿搭 | — |
| 行业岗位 | industries.json | loadIndustries | 6 行业 × 岗位 | 6 行业 / 42 岗位 |
| 企业库 | companies.json | loadCompanies | 虚构企业档案 | 40 企业 |
| 能力库 | abilities.json | loadAbilities | 通用 20 + 行业 48 | 68 能力 |

> 内容填充分 4 批交付：批次 1（行业/企业/能力）已完成，批次 2-4（NPC 人设/事件模板/共享池/对话/结果/消费/提示词）待交付。
