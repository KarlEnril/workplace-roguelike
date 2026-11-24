// 玩家数据模型（对应《数据模型与存储结构》v1）

import type { InterviewRecord } from '../game/interview';

export type Education = '专科' | '本科' | '硕士' | '博士' | '海归';
export type Mode = 'reporter' | 'play';
export type Route = 'employment' | 'civil' | null;

/** 能力项（背包式技能槽，非单一数值） */
export interface Ability {
  ability_id: string;
  name: string;
  /** 等级 I–V，对应 1–5 */
  level: 1 | 2 | 3 | 4 | 5;
  category: string;
  source: string;
  obtained_at: string;
  last_used_at: string;
}

export interface Background {
  major: string;
  education: Education;
  school_tier: string;
  competition: string;
  research: string;
  internship: string;
  /** 中性数值，避免地域/阶层歧视 */
  family_support: number;
  personality: Record<string, number>;
  talent: string[];
}

export interface Stats {
  energy: number;
  pressure: number;
  money: number;
  renmai: number;
}

/** 隐性道德记录，由规则引擎计算，不交 LLM 自由判定 */
export interface MoralRecord {
  valence: number;
  tags: string[];
}

export interface Career {
  level: number;
  salary: number;
  performance: number;
}

/** 往届生效应状态 */
export interface UmpStatus {
  fail_count: number;
  effect_value: number;
}

export interface Consumption {
  housing: string;
  diet: string;
  transport: string;
  dress: string;
}

export interface ChoiceRecord {
  round: number;
  event_id: string;
  action_id: string;
  intent: string;
  moral_valence: number;
  tags: string[];
}

export interface PlayerState {
  id: string;
  name: string;
  mode: Mode;
  seed: string;
  background: Background;
  route: Route;
  stats: Stats;
  abilities: Ability[];
  moral_record: MoralRecord;
  career: Career;
  ump: UmpStatus;
  ap: { current: number; max: number };
  consumption: Consumption;
  age: number;
  history: ChoiceRecord[];
  flags: string[];
  /** 最近一次面试记录（可选，兼容旧存档） */
  interview?: InterviewRecord;
}

/** 补充#5：history 截断策略——保留最近 N 条详细记录，更早的做摘要压缩 */
export const HISTORY_DETAIL_LIMIT = 50;
