// 考公考编四段式判定：岗位选择 → 笔试 → 面试（桩给分）→ 政审（规则引擎）

import type { Background } from '../types/player';
import type { Rng } from './rng';

export interface CivilPosition {
  id: string;
  name: string;
  required_major: string[];
  required_education: string[];
}

export const CIVIL_POSITIONS: CivilPosition[] = [
  { id: 'tech', name: '技术岗', required_major: ['计算机', '软件工程', '电子信息'], required_education: ['本科', '硕士', '博士'] },
  { id: 'admin', name: '综合管理岗', required_major: ['经济管理', '文学传媒', '法学'], required_education: ['本科', '硕士'] },
  { id: 'grassroots', name: '基层岗', required_major: ['*'], required_education: ['专科', '本科'] },
];

export function matchPosition(background: Background, position: CivilPosition): boolean {
  const majorOk = position.required_major.includes('*') || position.required_major.includes(background.major);
  const eduOk = position.required_education.includes(background.education);
  return majorOk && eduOk;
}

export function selectPosition(background: Background): CivilPosition | null {
  return CIVIL_POSITIONS.find((p) => matchPosition(background, p)) ?? null;
}

/** 笔试通过率（规则：学历加成 + 比赛加成） */
export function writtenPassRate(background: Background): number {
  const eduBonus: Record<string, number> = { 专科: 0, 本科: 0.1, 硕士: 0.2, 博士: 0.25, 海归: 0.15 };
  const compBonus: Record<string, number> = { 国家级: 0.15, 省级: 0.1, 校级: 0.05, 无: 0 };
  const raw = 0.5 + (eduBonus[background.education] ?? 0.1) + (compBonus[background.competition] ?? 0);
  return Math.min(0.95, Math.max(0.1, raw));
}

export function rollWritten(rng: Rng, background: Background): boolean {
  return rng() < writtenPassRate(background);
}

export const INTERVIEW_THRESHOLD = 60;

export function interviewPass(score: number): boolean {
  return score >= INTERVIEW_THRESHOLD;
}

/** 政审：检查是否命中否决标记 */
export function politicalReview(flags: string[]): boolean {
  return !flags.includes('political_review_blocked');
}
