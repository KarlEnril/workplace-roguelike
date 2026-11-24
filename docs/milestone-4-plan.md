# 里程碑 4 任务清单

## 范围与禁止项
**范围**：EventJudge + 真实 LLM 接入、后端 LLM 代理、SSE、Schema 校验/重试/降级、合规后处理、反歧视硬校验、缓存、错误码、Prompt 模板。
**禁止项**：结局评价（M5）、记者模式（M5）、真实非自回归模型（二期）。

## 模型映射（连通性测试确认）
| 角色 | 模型 |
|------|------|
| laya | `deepseek-flash`（非思考） |
| eventjudge | `deepseek-v4-pro`（思考） |
| reporter | `deepseek-v4-pro` |
| fallback | GLM-4.7-Flash |

## 任务分解（T1–T9）

| 编号 | 任务 | 模块 | 验收标准 |
|------|------|------|----------|
| T1 | 合规后处理：黑名单扫描 → L2 隐喻改写 → L3 拒绝回退 | shared | 命中分级正确，测试覆盖 |
| T2 | JSON Schema 校验：EventJudge 输出 / Laya 输出 轻量校验器 | shared | 校验合法/非法输出 |
| T3 | Prompt 模板补全：fillTemplate 变量注入 + 指令优先级锁定 | shared | 变量注入正确 |
| T4 | 反歧视硬校验：Laya reason_tag 白名单校验（delta<0 时） | shared | 拒绝非法 reason_tag |
| T5 | 真实 LLM Provider：DeepSeek/GLM fetch + 超时/重试/降级 | server | 真实调用返回 |
| T6 | /llm/:role 代理：缓存 + 合规 + 校验 + 错误码 | server | 端到端返回 |
| T7 | SSE 流式：EventJudge reasoning 流式 | server | 流式返回 |
| T8 | 错误码表接入 + 缓存键 | server | 复用 shared 错误码 |
| T9 | 测试 + 验证 | — | typecheck/test/build 通过 |

## 验收标准（预览）
1. /llm/:role 支持 laya/eventjudge/fallback，Key 从环境变量读。
2. EventJudge/Laya 真实调用成功（脱敏记录）。
3. SSE 流式 reasoning。
4. Schema 校验失败重试、降级到规则/模板。
5. 合规后处理（L2 改写/L3 拒绝）+ 反歧视硬校验。
6. 缓存命中不重复计费。
7. typecheck/test/build 通过。
