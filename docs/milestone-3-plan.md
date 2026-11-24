# 里程碑 3 任务清单

## 范围与禁止项
**范围**：事件系统（8 大事件）、Laya 规则引擎、自由环节（AP）、NPC 系统、共享信息池。
**禁止项**：EventJudge（M4）、真实 LLM（M4，全部走桩）、结局评价（M5）、记者模式（M5）。

## 任务分解（T1–T9）

| 编号 | 任务 | 模块 | 验收标准 |
|------|------|------|----------|
| T1 | NPC 系统：生成（模板+命名表）、状态管理、记忆（short/long + salience 阈值） | shared | 生成字段完整；记忆分流正确（salience≥0.5 进长期） |
| T2 | 共享信息池：记录玩家/NPC 决策，moral_valence 由规则引擎（tag→valence）计算 | shared | 记录正确；valence 由 tags 推导、clamp 到 [-1,1] |
| T3 | 事件模板库：8 大事件（模板优先） | shared | 8 个模板字段完整、权重、合规分级 |
| T4 | Laya 决策引擎：规则/效用引擎，输出 5 核心字段 + risk_level + reason_tag，反歧视 | shared | 输出字段完整；reason_tag 限于白名单 |
| T5 | 事件系统：模板优先 + LLM 桩润色 + 规则结算（无 EventJudge） | shared | 事件可生成/结算，产出数值影响与共享池记录 |
| T6 | 自由环节：AP 消耗、自由行动列表、消费策略应用 | shared | AP 扣除正确、行动效果 clamp |
| T7 | 状态机扩展：enter_company → 事件循环 → 自由环节 → 终点 | shared | 新阶段转换正确 |
| T8 | Web 集成：事件屏 + 自由环节屏 + store 接线 | web | UI 可走完 8 事件 + 自由环节 |
| T9 | 测试 + 验证 | — | typecheck / test / build 全通过 |

## 里程碑 3 验收标准（预览）
1. 进入企业后走完 8 个大事件 + 每事件自由环节。
2. Laya 输出 5 字段 + risk_level + reason_tag（反歧视白名单）。
3. 共享池记录决策，moral_valence 规则引擎算。
4. NPC 生成 + 记忆 salience 分流。
5. 所有 LLM 走桩；typecheck / test / build 全通过。
