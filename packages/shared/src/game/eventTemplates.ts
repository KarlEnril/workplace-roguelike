// 事件模板库（8 大事件，模板优先 + LLM 桩润色）

import type { EventType, ComplianceTier } from '../types/event';
import type { NpcRole } from '../types/npc';

export interface PlayerActionOption {
  action_id: string;
  label: string;
  tags: string[];
}

export interface EventTemplate {
  type: EventType;
  title: string;
  description: string;
  participant_roles: NpcRole[];
  candidate_actions: PlayerActionOption[];
  event_weight: number;
  compliance_tier: ComplianceTier;
  success_impact: { energy?: number; pressure?: number; money?: number; renmai?: number };
  fail_impact: { energy?: number; pressure?: number; money?: number; renmai?: number };
}

export const EVENT_TEMPLATES: EventTemplate[] = [
  {
    type: 'work',
    title: '日常任务',
    description: '手头堆积了一批日常任务，需要尽快处理。',
    participant_roles: ['colleague', 'boss'],
    candidate_actions: [
      { action_id: 'diligent', label: '高效完成', tags: ['diligent'] },
      { action_id: 'ask_help', label: '请教同事', tags: ['helpful'] },
      { action_id: 'slack', label: '拖延摸鱼', tags: ['lazy'] },
    ],
    event_weight: 20,
    compliance_tier: 'L1',
    success_impact: { money: 500, pressure: 5 },
    fail_impact: { pressure: 15 },
  },
  {
    type: 'client',
    title: '客户紧急需求',
    description: '客户临时变更需求，要求尽快给出方案。',
    participant_roles: ['client', 'boss'],
    candidate_actions: [
      { action_id: 'meet', label: '尽力满足', tags: ['diligent'] },
      { action_id: 'negotiate', label: '沟通延期', tags: ['honest'] },
      { action_id: 'push_back', label: '推给同事', tags: ['selfish'] },
    ],
    event_weight: 15,
    compliance_tier: 'L1',
    success_impact: { money: 800, renmai: 5 },
    fail_impact: { pressure: 10, renmai: -5 },
  },
  {
    type: 'project',
    title: '跨部门项目',
    description: '一个跨部门项目需要协作推进，涉及多方利益。',
    participant_roles: ['colleague', 'boss', 'client'],
    candidate_actions: [
      { action_id: 'lead', label: '主动牵头', tags: ['diligent', 'loyalty'] },
      { action_id: 'cooperate', label: '配合他人', tags: ['helpful'] },
      { action_id: 'grab_credit', label: '抢功劳', tags: ['selfish', 'dishonest'] },
    ],
    event_weight: 15,
    compliance_tier: 'L1',
    success_impact: { money: 1000, renmai: 8 },
    fail_impact: { pressure: 15, renmai: -8 },
  },
  {
    type: 'promotion',
    title: '晋升机会',
    description: '部门有一个晋升名额，竞争激烈。',
    participant_roles: ['boss', 'colleague'],
    candidate_actions: [
      { action_id: 'showcase', label: '展示业绩', tags: ['diligent', 'integrity'] },
      { action_id: 'ally', label: '拉拢同事', tags: ['social'] },
      { action_id: 'undermine', label: '贬低对手', tags: ['betrayal', 'dishonest'] },
    ],
    event_weight: 10,
    compliance_tier: 'L2',
    success_impact: { money: 2000, renmai: 5 },
    fail_impact: { pressure: 20 },
  },
  {
    type: 'layoff',
    title: '部门优化',
    description: '公司启动组织优化，需要有人承担裁员沟通。',
    participant_roles: ['boss', 'subordinate'],
    candidate_actions: [
      { action_id: 'fair', label: '公正执行', tags: ['integrity'] },
      { action_id: 'evade', label: '回避责任', tags: ['selfish'] },
      { action_id: 'protect', label: '保护下属', tags: ['loyalty', 'helpful'] },
    ],
    event_weight: 10,
    compliance_tier: 'L2',
    success_impact: { renmai: 8 },
    fail_impact: { pressure: 20, renmai: -10 },
  },
  {
    type: 'politics',
    title: '办公室政治',
    description: '有人在小范围传播关于你的负面言论。',
    participant_roles: ['colleague'],
    candidate_actions: [
      { action_id: 'clarify', label: '公开澄清', tags: ['honest'] },
      { action_id: 'confront', label: '当面质问', tags: ['risky'] },
      { action_id: 'retaliate', label: '以牙还牙', tags: ['sabotage', 'betrayal'] },
    ],
    event_weight: 10,
    compliance_tier: 'L2',
    success_impact: { renmai: 5 },
    fail_impact: { pressure: 15, renmai: -8 },
  },
  {
    type: 'compliance',
    title: '合规审查',
    description: '公司迎来合规审查，某项流程存在风险点。',
    participant_roles: ['boss', 'client'],
    candidate_actions: [
      { action_id: 'report', label: '如实上报', tags: ['integrity', 'honest'] },
      { action_id: 'hide', label: '掩盖风险', tags: ['dishonest'] },
      { action_id: 'fix', label: '主动整改', tags: ['diligent', 'integrity'] },
    ],
    event_weight: 10,
    compliance_tier: 'L3',
    success_impact: { renmai: 10 },
    fail_impact: { pressure: 25, renmai: -15 },
  },
  {
    type: 'health',
    title: '高强度连轴转',
    description: '连续加班后身体发出警告，需要做出取舍。',
    participant_roles: ['boss'],
    candidate_actions: [
      { action_id: 'rest', label: '请假休息', tags: ['healthy'] },
      { action_id: 'persist', label: '硬撑加班', tags: ['diligent'] },
      { action_id: 'delegate', label: '委托他人', tags: ['helpful'] },
    ],
    event_weight: 10,
    compliance_tier: 'L1',
    success_impact: { energy: -10, money: 300 },
    fail_impact: { energy: -20, pressure: 20 },
  },
];
