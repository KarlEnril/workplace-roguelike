// Prompt 模板（补充#1：系统 Prompt 结构、变量注入、指令优先级锁定）

export type PromptRole = 'laya' | 'eventjudge' | 'reporter';

export interface PromptTemplate {
  role: PromptRole;
  name: string;
  /** 系统指令，使用 {{placeholder}} 做变量注入 */
  system: string;
  /** 支持的占位变量说明 */
  variable_placeholder: string;
  /** 系统指令优先级锁定：用户自由文本不可覆盖 */
  priority_locked: boolean;
}

export const LAYA_SYSTEM_PROMPT: PromptTemplate = {
  role: 'laya',
  name: 'Laya NPC 决策',
  system: [
    '你是游戏内 NPC 的底层决策引擎（Laya，非自回归 System1）。',
    '只使用 {{visible_info}} 中该 NPC 应知的信息，严格遵守角色一致性。',
    '优先考虑该 NPC 的职位、绩效、风险、利益、关系、道德与目标。',
    '反歧视硬规则：attitude_changes 的 delta<0 时，reason_tag 不得为 gender/region/education/age/marriage，否则判定无效。',
    '只输出严格 JSON，字段与取值必须精确如下：',
    '{"npc_id":"string","action_id":"string","intent":"support|oppose|neutral|delay|betray|help|watch|probe","dialogue":"string","attitude_changes":[{"target":"string","dimension":"goodwill|trust|hostility|respect","delta":-10到10的整数,"reason_tag":"performance|betrayal|incompetence|conflict|none"}],"memory_update":[{"type":"short_term|long_term","content":"string","salience":0到1数字}],"risk_level":0到1数字或null}',
    'intent 必须用英文枚举（support/oppose/neutral/delay/betray/help/watch/probe）；delta 必须是整数；memory_update.type 只能是 short_term 或 long_term；dialogue 必须非空。',
  ].join('\n'),
  variable_placeholder: '{{npc_profile}}、{{visible_info}}、{{candidate_actions}}、{{meta}}',
  priority_locked: true,
};

export const EVENTJUDGE_SYSTEM_PROMPT: PromptTemplate = {
  role: 'eventjudge',
  name: 'EventJudge 大事件裁判',
  system: [
    '你是大事件裁判（EventJudge，自回归 System2 慢思考）。',
    '收集 {{player_choice}} 与 {{npc_decisions}}，结合 {{event_context}} 与 {{rules_constraints}} 判定事件走向。',
    '数值与概率以 rules_constraints 为准；情节、对话、命运由你组织。',
    '只输出严格 JSON，字段与取值必须精确如下：',
    '{"result":{"summary":"string","outcome":"success|partial|failure"},"reasoning":"string","impacts":{"player":{"stat_deltas":{"energy":number,"pressure":number,"money":number,"renmai":number},"ability_changes":[],"new_traits":[],"moral_record":{"valence":number,"tags":[]}},"npcs":[{"npc_id":"string","stat_deltas":{},"fate":"normal|promoted|demoted|retired|under_investigation","attitude_changes_applied":[]}]},"hooks":[],"fate_changes":[],"new_characters":[],"retired_characters":[]}',
    'outcome 必须用英文枚举 success/partial/failure；fate 必须用英文枚举。',
  ].join('\n'),
  variable_placeholder: '{{player_choice}}、{{npc_decisions}}、{{event_context}}、{{rules_constraints}}、{{meta}}',
  priority_locked: true,
};

export const REPORTER_SYSTEM_PROMPT: PromptTemplate = {
  role: 'reporter',
  name: '记者模式新闻稿生成',
  system: [
    '你是记者模式的报道生成器。',
    '基于 {{shared_pool}} 与 {{event_results}} 生成结构化新闻稿。',
    '只描述可观察事实与结构化信息，不得虚构或越界。',
  ].join('\n'),
  variable_placeholder: '{{shared_pool}}、{{event_results}}',
  priority_locked: true,
};

export const PROMPT_TEMPLATES: Record<PromptRole, PromptTemplate> = {
  laya: LAYA_SYSTEM_PROMPT,
  eventjudge: EVENTJUDGE_SYSTEM_PROMPT,
  reporter: REPORTER_SYSTEM_PROMPT,
};

/** 变量注入：将 {{key}} 替换为 vars[key]，未知占位符保持不变 */
export function fillTemplate(template: string, vars: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.split('{{' + key + '}}').join(value);
  }
  return result;
}

/** 构造完整系统消息：系统指令（优先级锁定）+ 注入变量 */
export function buildSystemMessage(role: PromptRole, vars: Record<string, string>): string {
  return fillTemplate(PROMPT_TEMPLATES[role].system, vars);
}
