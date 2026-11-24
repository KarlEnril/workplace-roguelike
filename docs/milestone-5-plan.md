# 里程碑 5 任务清单

## 范围与禁止项
**范围**：结局评价 9 维度、结局 LLM 报告、记者模式（4 事件 + 新闻稿）、完整流程走通。
**禁止项**：真实非自回归模型、账号/支付/排行榜、局外解锁（均二期）。

## 任务分解（T1–T9）

| 编号 | 任务 | 模块 | 验收标准 |
|------|------|------|----------|
| T1 | 结局评价 9 维度（规则映射，冻结 A4） | shared | 各维度 0–100，道德由 shared_pool 聚合 |
| T2 | 结局 LLM 报告 Schema（评语/高光/遗憾/建议）校验 | shared | 结构校验通过 |
| T3 | 记者模式：观察视角/评论/介入 + 4 项评分 | shared | 选择类型与评分正确 |
| T4 | 新闻稿 Schema（headline/lead/body/verdict）校验 | shared | 结构校验 |
| T5 | ReporterLLM 用 deepseek-flash（模型名修正） | server | reporter 角色映射 flash |
| T6 | 结局总评分档（高度适配/适配/一般/不适合） | shared | 分档正确 |
| T7 | Web：结局屏（9 维度 + LLM 报告） | web | UI 展示 |
| T8 | Web：记者模式流程 + 新闻稿屏 | web | 流程走通 |
| T9 | 测试 + 验证 | — | typecheck/test/build 通过 |

## 验收标准（预览）
1. 游玩模式完整走通：菜单→出身→路线→进企业→8 事件→结局评价（9 维度 + LLM 报告）。
2. 记者模式走通：菜单→出身→观察→4 事件→新闻稿（headline/lead/body/verdict + 4 项评分）。
3. 结局评价 9 维度实际评分示例。
4. ReporterLLM 用 deepseek-flash，控制成本。
5. typecheck/test/build 通过。
