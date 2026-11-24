// 就业判定：规则引擎基础成功率（玩家档次 + 企业档次 + 往届生效应），可解释公式

import type { Ability, Background } from '../types/player';
import type { Rng } from './rng';
import { interviewRateBonus } from './interview';

const EDUCATION_SCORE: Record<string, number> = { 专科: 30, 本科: 50, 硕士: 70, 博士: 85, 海归: 75 };
const SCHOOL_SCORE: Record<string, number> = { 顶尖: 100, 985: 90, 211: 80, 一本: 65, 二本: 50, 三本: 35, 专科: 30, 职校: 25, 海外: 85 };
const COMPETITION_SCORE: Record<string, number> = { 国家级: 20, 省级: 12, 校级: 6, 无: 0 };
const RESEARCH_SCORE: Record<string, number> = { 论文: 20, 专利: 15, 项目: 12, 实验室: 8, 无: 0 };
const COMPANY_DIFFICULTY: Record<string, number> = { 大厂: 0.85, 中厂: 0.55, 小厂: 0.3, 国企: 0.6, 外企: 0.75, 创业公司: 0.4, 事业单位: 0.5 };

/** 各企业档次的入职月薪（人民币，用于薪资维度区分度） */
const COMPANY_SALARY: Record<string, number> = { 大厂: 25000, 外企: 22000, 国企: 15000, 中厂: 15000, 创业公司: 10000, 小厂: 8000, 事业单位: 9000 };

export function salaryForCompanyTier(tier: string): number {
  return COMPANY_SALARY[tier] ?? 12000;
}

/** 玩家档次评分 0~100（由出身 + 能力推导） */
export function playerScore(background: Background, abilities: Ability[]): number {
  const edu = EDUCATION_SCORE[background.education] ?? 50;
  const school = SCHOOL_SCORE[background.school_tier] ?? 50;
  const comp = COMPETITION_SCORE[background.competition] ?? 0;
  const res = RESEARCH_SCORE[background.research] ?? 0;
  const intern = background.internship === '有' ? 60 : 0;
  return Math.round(0.45 * edu + 0.3 * school + 0.15 * ((comp + res) / 2) + 0.1 * intern);
}

export function companyDifficulty(tier: string): number {
  return COMPANY_DIFFICULTY[tier] ?? 0.5;
}

/**
 * 可解释成功率公式（含面试加权 Q4-B）：
 * rate = clamp(0.05, 0.95, 0.30 + 0.55*(playerScore/100) - 0.30*companyDifficulty - umpEffect + interviewBonus)
 * interviewScore 默认 60（无面试记录时视为中性，不影响原公式）
 */
export function calcEmploymentSuccessRate(
  background: Background,
  abilities: Ability[],
  companyTier: string,
  umpEffect: number,
  interviewScore = 60,
): number {
  const score = playerScore(background, abilities);
  const diff = companyDifficulty(companyTier);
  const bonus = interviewRateBonus(interviewScore);
  const raw = 0.3 + 0.55 * (score / 100) - 0.3 * diff - umpEffect + bonus;
  return Math.min(0.95, Math.max(0.05, raw));
}

export function rollEmployment(rng: Rng, rate: number): boolean {
  return rng() < rate;
}
