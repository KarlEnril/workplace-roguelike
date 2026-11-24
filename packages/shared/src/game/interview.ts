// 面试环节：题库加载（配置表 + 专业/档次抽题）、规则评分、就业加权、往届生计数判定
// 选择题评分由规则引擎完成，叙事反馈由 llmStub 生成（见 llm/stub.ts）

import interviewQuestions from '../../config/interview-questions.json';
import { createRng } from './rng';

export type InterviewStyle = 'corporate' | 'civil';

export interface InterviewOption {
  id: string;
  label: string;
  /** 规则评分 0~100 */
  score: number;
  /** 能力/道德标签，进入共享池供道德聚合与结局评价使用 */
  tags: string[];
  intent: string;
}

export interface InterviewQuestion {
  id: string;
  style: InterviewStyle;
  /** '*' 表示通用题，否则为专业专属 */
  major: string;
  /** 难度 1~3：1易 2中 3难 */
  difficulty: number;
  question: string;
  options: InterviewOption[];
}

export interface InterviewAnswer {
  question_id: string;
  option_id: string;
}

export interface InterviewResult {
  score: number;
  passed: boolean;
  correct: number;
  total: number;
}

/** 面试记录（写入 PlayerState，供结局评价与记者观察使用） */
export interface InterviewRecord {
  style: InterviewStyle;
  score: number;
  passed: boolean;
  interviewer_npc_id: string;
  answered_at: string;
}

export const INTERVIEW_PASS_LINE = 60;
/** 每场面试题目总数（Q1：8 题） */
export const INTERVIEW_QUESTION_COUNT = 8;
/** 其中专业专属题数量（其余为通用题） */
export const INTERVIEW_MAJOR_QUESTION_COUNT = 3;
/** 面试失败累计达到该次数才计 1 次往届生失败（Q5） */
export const UMP_FAIL_AFTER_INTERVIEW_FAILS = 2;

/** 企业档次 → 题目难度（Q5-①：大厂难、小厂易） */
export const TIER_DIFFICULTY: Record<string, number> = {
  大厂: 3,
  外企: 3,
  中厂: 2,
  国企: 2,
  事业单位: 2,
  小厂: 1,
  创业公司: 1,
};

/** 面试官风格随档次变化（Q5-①） */
export type InterviewerStyle = 'pressure' | 'steady' | 'pragmatic';
export function interviewerStyleOf(tier: string): InterviewerStyle {
  if (TIER_DIFFICULTY[tier] === 3) return 'pressure';
  if (TIER_DIFFICULTY[tier] === 1) return 'pragmatic';
  return 'steady';
}

const isInterviewStyle = (v: string): v is InterviewStyle => v === 'corporate' || v === 'civil';

/** 从配置表加载全部面试题（运行时做一次类型收敛） */
export function loadInterviewQuestions(): InterviewQuestion[] {
  return interviewQuestions.questions
    .filter((q) => isInterviewStyle(q.style))
    .map((q) => ({
      id: q.id,
      style: q.style as InterviewStyle,
      major: q.major,
      difficulty: q.difficulty,
      question: q.question,
      options: q.options.map((o) => ({
        id: o.id,
        label: o.label,
        score: o.score,
        tags: [...o.tags],
        intent: o.intent,
      })),
    }));
}

/** 洗牌（确定性） */
function shuffled<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 按 seed/专业/档次确定性抽题（Q1/Q2/Q3）：
 * - 3 道专业专属题（major 匹配；无匹配时用其它专业专属题兜底）
 * - 5 道通用题（major='*'）
 * - 两池都按目标难度优先，不足部分用邻近难度补齐
 * - 公考（civil）不受企业档次影响，难度取 2
 */
export function drawInterviewQuestions(params: {
  style: InterviewStyle;
  seed: string;
  major: string;
  companyTier?: string;
  count?: number;
}): InterviewQuestion[] {
  const { style, seed, major, companyTier, count = INTERVIEW_QUESTION_COUNT } = params;
  const all = loadInterviewQuestions().filter((q) => q.style === style);
  const targetDifficulty = style === 'corporate' ? (TIER_DIFFICULTY[companyTier ?? ''] ?? 2) : 2;
  const rng = createRng(`interview:${style}:${major}:${companyTier ?? ''}:${seed}`);

  const majorPool = all.filter((q) => q.major === major && q.major !== '*');
  const fallbackMajorPool = all.filter((q) => q.major !== '*');
  const commonPool = all.filter((q) => q.major === '*');

  const pickByDifficulty = (pool: InterviewQuestion[], n: number): InterviewQuestion[] => {
    const sorted = [...pool].sort(
      (a, b) => Math.abs(a.difficulty - targetDifficulty) - Math.abs(b.difficulty - targetDifficulty),
    );
    return sorted.slice(0, n);
  };

  const majorCount = Math.min(INTERVIEW_MAJOR_QUESTION_COUNT, count);
  const majorQuestions = pickByDifficulty(
    majorPool.length >= majorCount ? majorPool : fallbackMajorPool,
    majorCount,
  );
  const commonQuestions = pickByDifficulty(commonPool, count - majorQuestions.length);

  return shuffled([...majorQuestions, ...commonQuestions], rng);
}

/** 规则评分：各题所选选项 score 取平均，未作答按 0 计 */
export function scoreInterview(questions: InterviewQuestion[], answers: InterviewAnswer[]): InterviewResult {
  const byQuestion = new Map(answers.map((a) => [a.question_id, a.option_id]));
  const scores = questions.map((q) => {
    const optionId = byQuestion.get(q.id);
    const option = q.options.find((o) => o.id === optionId);
    return option?.score ?? 0;
  });
  const total = questions.length;
  const raw = total === 0 ? 0 : scores.reduce((s, v) => s + v, 0) / total;
  const score = Math.round(raw);
  return {
    score,
    passed: score >= INTERVIEW_PASS_LINE,
    correct: scores.filter((s) => s >= INTERVIEW_PASS_LINE).length,
    total,
  };
}

/** 就业加权：以 60 分为基准，映射到 [-0.15, +0.15] 的成功率加成 */
export function interviewRateBonus(score: number): number {
  const clamp = Math.max(0, Math.min(100, score));
  return ((clamp - INTERVIEW_PASS_LINE) / 100) * 0.5;
}

/** Q5：面试失败累计达到阈值才计 1 次往届生失败 */
export function shouldCountUmpFail(consecutiveInterviewFails: number): boolean {
  return consecutiveInterviewFails >= UMP_FAIL_AFTER_INTERVIEW_FAILS;
}

/** 把选项里的道德标签规范到共享池可见标签（附加 interview 标记供结局/记者识别） */
export function tagsForSharedPool(option: InterviewOption): string[] {
  return [...new Set(['interview', ...option.tags])];
}
