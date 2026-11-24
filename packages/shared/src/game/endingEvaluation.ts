// 结局评价 9 维度（规则映射，冻结 A4）+ 总评分档

import type { PlayerState } from '../types/player';
import type { SharedPool } from '../types/sharedPool';
import { actorMoralValence } from './sharedPoolEngine';

export interface EndingScores {
  能力: number;
  兴趣: number;
  价值观: number;
  性格: number;
  抗压: number;
  薪资: number;
  稳定性: number;
  道德: number;
  职业前景: number;
}

export type FitLevel = '高度适配' | '适配' | '一般' | '不适合';

const clamp100 = (n: number): number => Math.max(0, Math.min(100, Math.round(n)));

const EDUCATION_SCORE: Record<string, number> = { 专科: 40, 本科: 55, 硕士: 70, 博士: 85, 海归: 75 };

/** 月薪 4 万视为薪资满分 100（每 400 元 = 1 分；应届大厂 25000 → 63） */
const SALARY_FULL_MARK = 40000;

/**
 * 9 维度评分（规则映射表，不交 LLM 自由评）：
 * 道德由 shared_pool 的 moral_valence 聚合（规则引擎算）。
 */
export function evaluateEnding(player: PlayerState, pool: SharedPool): EndingScores {
  const valence = actorMoralValence(pool, player.id); // -1..1
  const history = player.history;
  const pos = history.filter((h) => h.moral_valence > 0).length;
  const neg = history.filter((h) => h.moral_valence < 0).length;
  // 面试表现：以 60 分为基准，每±1 分影响约 0.4（满分区间 ±16）
  const interviewScore = player.interview?.score ?? 60;
  const interviewDelta = (interviewScore - 60) * 0.4;

  // 能力：能力背包平均等级(I-V→20-100)，无能力时用学历兜底
  const 能力 =
    player.abilities.length > 0
      ? clamp100((player.abilities.reduce((s, a) => s + a.level, 0) / player.abilities.length) * 20)
      : clamp100(EDUCATION_SCORE[player.background.education] ?? 55);

  // 兴趣：正向选择越多兴趣越高（占位：后续接 personality.interests 重合度）
  const 兴趣 = clamp100(50 + pos * 5 - neg * 3);

  // 价值观：道德效价归一
  const 价值观 = clamp100(50 + valence * 50);

  // 性格：中性默认 + 正向选择 + 面试表现
  const 性格 = clamp100(50 + Math.min(10, pos * 2) + interviewDelta * 0.5);

  // 抗压：压力 0→100、压力 100→0；崩溃标记 -30（历史峰值/崩溃追踪为后续增强）
  const 抗压 = clamp100(100 - player.stats.pressure - (player.flags.includes('崩溃') ? 30 : 0));

  // 薪资：月薪 2 万 = 满分 100，线性换算（每 200 元 1 分）
  const 薪资 = clamp100(player.career.salary > 0 ? player.career.salary / (SALARY_FULL_MARK / 100) : 50);

  // 稳定性：入职即 50 基线；跳槽/被裁 -20；往届生失败 -5/次
  const 稳定性 = clamp100(50 - (player.flags.includes('job_hop') ? 20 : 0) - player.ump.fail_count * 5);

  // 道德：道德效价聚合（规则引擎算，与价值观同源但独立展示）
  const 道德 = clamp100(50 + valence * 50);

  // 职业前景：职级 + 绩效 + 人脉 + 面试表现
  const 职业前景 = clamp100((player.career.level - 1) * 15 + player.career.performance * 0.5 + player.stats.renmai * 0.3 + interviewDelta);

  return { 能力, 兴趣, 价值观, 性格, 抗压, 薪资, 稳定性, 道德, 职业前景 };
}

/** 总评分 = 9 维平均 */
export function overallScore(scores: EndingScores): number {
  const values = Object.values(scores);
  return Math.round(values.reduce((s, v) => s + v, 0) / values.length);
}

/** 总评分档（冻结：高度适配≥80 / 适配60-79 / 一般40-59 / 不适合<40） */
export function fitLevel(total: number): FitLevel {
  if (total >= 80) return '高度适配';
  if (total >= 60) return '适配';
  if (total >= 40) return '一般';
  return '不适合';
}
