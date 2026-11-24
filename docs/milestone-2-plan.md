# 里程碑 2 任务清单

## 范围与禁止项

**范围**：菜单页、出身 roll、路线选择、就业判定、考公考编四段式判定、往届生效应、存档接入、游戏流程状态机。

**禁止项**：不进入事件循环、不实现 Laya / EventJudge、不接真实 LLM（所有 LLM 调用走桩函数，返回预置 JSON）。

---

## 一、游戏流程状态机（完整定义）

### 状态枚举

```ts
type GamePhase =
  | 'menu'                    // 菜单页
  | 'create_character'        // 输入名称 + 选择模式
  | 'roll_background'         // 出身 roll（重roll≤3 / 手动改≤2）
  | 'choose_route'            // 路线选择（就业 / 考公考编）
  | 'judge_employment'        // 就业判定
  | 'civil_select_position'   // 考公：岗位选择
  | 'civil_written'           // 考公：笔试
  | 'civil_interview'         // 考公：面试
  | 'civil_political_review'  // 考公：政审
  | 'enter_company';          // 进入企业（里程碑 2 终点占位）
```

### 状态转换表

| 当前状态 | 触发动作 | 下一状态 |
|----------|----------|----------|
| menu | 点击「开始游戏」 | create_character |
| create_character | 提交名称+模式（校验通过） | roll_background |
| roll_background | 确认出身（重roll≤3 / 手动改≤2） | choose_route |
| choose_route | 选「就业企业」 | judge_employment |
| choose_route | 选「考公考编」 | civil_select_position |
| judge_employment | 判定成功 | enter_company |
| judge_employment | 判定失败（fail_count+1） | choose_route |
| civil_select_position | 岗位匹配通过 | civil_written |
| civil_select_position | 无匹配岗位 | choose_route |
| civil_written | 笔试通过 | civil_interview |
| civil_written | 笔试失败 | choose_route |
| civil_interview | 面试通过 | civil_political_review |
| civil_interview | 面试失败 | choose_route |
| civil_political_review | 政审通过 | enter_company |
| civil_political_review | 政审否决 | choose_route |
| enter_company | （里程碑 2 终点，暂停） | — |

### 往届生效应（冻结 D29 / B22）
- `fail_count` 仅累计「就业企业」路线判定失败次数；效果仅降低就业成功率。
- 公式：`effect = min(0.30, 0.10 * (fail_count - 2))`，`fail_count >= 3` 才生效。
- UI 显示：`往届生 -X%`。
- 注：考公考编失败回 `choose_route`，但不累计往届生 `fail_count`（待里程碑 2 内确认此小项，不阻塞）。

---

## 二、任务分解（颗粒度 0.5 天）

| 编号 | 任务 | 模块 | 类型 | 验收标准 |
|------|------|------|------|----------|
| T1 | 状态机定义：`GamePhase` 类型 + 转换表 + 纯函数 `transition(state, action)` | shared | 规则 | 类型检查通过；转换表完整覆盖上表 |
| T2 | 存档接入：基于 `STORE_KEYS` + `StorageAdapter` 实现 save/load/clear | shared+web | 规则 | 单测通过（内存适配器 round-trip） |
| T3 | 菜单页 + 创建角色：输入名称（非空/长度校验）、选模式（记者/游玩） | web | 规则 | UI 可交互，提交后进入出身页 |
| T4 | 出身 roll：按 `background-probability.json` 生成（seed 可复现）；重roll限3次；手动改≤2项 | shared+web | 规则 | 概率表读取正确；重roll/手动改计数正确 |
| T5 | 路线选择页：就业企业 / 考公考编 | web | 规则 | 选择后进入对应判定 |
| T6 | 就业判定：规则成功率（玩家档次+企业档次+往届生效应）+ 随机判定 + LLM桩回显理由 | shared+web | 规则+桩 | 公式正确；失败3次触发往届生；UI 显示 |
| T7 | 考公考编四段式：岗位→笔试→面试（桩）→政审 | shared+web | 规则+桩 | 四段流程正确；任一失败回 choose_route |
| T8 | 往届生效应：公式 + UI 显示 | shared+web | 规则 | 公式与显示正确 |
| T9 | 集成接线：Zustand 管理 GamePhase+PlayerState；关键状态切换自动存档 | web | 规则 | 完整流程可走通（菜单→出身→路线→判定→进企业占位/回路线） |

---

## 三、LLM vs 规则拆分

| 部分 | 类型 | 说明 |
|------|------|------|
| 菜单 / 创建角色 | 纯规则（UI+校验） | 无 LLM |
| 出身 roll | 纯规则（概率表） | 无 LLM |
| 路线选择 | 纯规则（UI） | 无 LLM |
| 就业成功率计算 | 纯规则 | 玩家档次 + 企业档次 + 往届生效应 |
| 就业「成功/失败」裁决 | 纯规则（随机） | 规则决定，非 LLM |
| 就业「理由/建议」文本 | **LLM 桩** | `judgeEmployment` 返回预置 JSON |
| 考公：岗位匹配 | 纯规则 | 专业学历匹配表 |
| 考公：笔试 | 纯规则 | 通过率 + 随机 |
| 考公：面试 | **LLM 桩 + 规则** | 桩返回面试分，规则比较阈值 |
| 考公：政审 | 纯规则 | 检查 moral_record / flags |
| 往届生效应 | 纯规则 | 公式计算 |
| 存档 | 纯规则 | StorageAdapter |

---

## 四、LLM 桩接口设计（规格，非实现）

> 里程碑 2：桩函数返回预置 JSON；里程碑 3：替换为真实 API（经 HttpAdapter → `server /llm/:role`）。输入输出形状与《LLM 交互协议》对齐，保证替换无痛。

```ts
export interface EmploymentJudgeInput {
  player: {
    background: Background;
    abilities: Ability[];
    ump_effect: number;      // 往届生效应 0~0.3
  };
  company: { tier: string };
  position: { required_abilities: RequiredAbility[] };
}

export interface EmploymentJudgeResult {
  success: boolean;          // 由规则引擎决定，桩回显
  score: number;             // 0~100
  reason: string;            // 桩提供
  suggestions: string[];     // 桩提供
}

export interface CivilInterviewInput {
  player: { background: Background; abilities: Ability[] };
  position: { name: string; requirements: string[] };
}

export interface CivilInterviewResult {
  score: number;             // 0~100，桩提供，规则比较阈值
  reason: string;
}

/** 桩接口（里程碑2实现为固定 JSON；里程碑3替换为真实调用） */
export interface LlmStub {
  judgeEmployment(input: EmploymentJudgeInput): Promise<EmploymentJudgeResult>;
  civilInterview(input: CivilInterviewInput): Promise<CivilInterviewResult>;
}
```

### 桩预置 JSON 示例

```json
// judgeEmployment 桩返回
{ "success": true, "score": 78, "reason": "（桩）综合素质与岗位匹配，建议录用", "suggestions": ["提升沟通能力", "补充项目经验"] }
```

```json
// civilInterview 桩返回
{ "score": 82, "reason": "（桩）表达清晰、专业对口" }
```

---

## 五、里程碑 2 验收标准（预览）

1. 完整流程可走通：菜单 → 创建角色 → 出身 roll → 路线 → 判定 → 进企业占位 / 回路线。
2. 出身重 roll 限 3 次、手动改 ≤2 项生效。
3. 就业失败 ≥3 次触发往届生效应并显示 `-X%`。
4. 考公考编四段式全部可跑通。
5. 存档经 StorageAdapter 可保存/读取。
6. 所有 LLM 调用为桩，未接真实 API。
7. `npm run typecheck` / `npm run test` / `npm run build` 全部通过。
