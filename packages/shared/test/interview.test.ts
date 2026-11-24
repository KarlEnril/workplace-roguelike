import { describe, it, expect } from 'vitest';
import {
  loadInterviewQuestions,
  drawInterviewQuestions,
  scoreInterview,
  interviewRateBonus,
  shouldCountUmpFail,
  tagsForSharedPool,
  interviewerStyleOf,
  INTERVIEW_QUESTION_COUNT,
  INTERVIEW_MAJOR_QUESTION_COUNT,
  INTERVIEW_PASS_LINE,
} from '../src/game/interview';
import { calcEmploymentSuccessRate } from '../src/game/employmentJudge';
import { rollBackground } from '../src/game/backgroundRoll';
import { llmStub, type InterviewFeedback } from '../src/llm/stub';

const draw = (seed: string, tier = '中厂') =>
  drawInterviewQuestions({ style: 'corporate', seed, major: '计算机', companyTier: tier });

describe('面试环节（规则引擎）', () => {
  it('题库：含专业专属与通用题，每题 3 选项，带难度', () => {
    const all = loadInterviewQuestions();
    expect(all.some((q) => q.style === 'corporate' && q.major === '计算机')).toBe(true);
    expect(all.some((q) => q.style === 'civil' && q.major === '*')).toBe(true);
    for (const q of all) {
      expect(q.options.length).toBe(3);
      expect(q.difficulty).toBeGreaterThanOrEqual(1);
      expect(q.difficulty).toBeLessThanOrEqual(3);
    }
  });

  it('8 题 = 3 专业专属 + 5 通用，且 seed 可复现', () => {
    const a = draw('seed-1');
    const b = draw('seed-1');
    expect(a.length).toBe(INTERVIEW_QUESTION_COUNT);
    expect(a.filter((q) => q.major === '计算机').length).toBe(INTERVIEW_MAJOR_QUESTION_COUNT);
    expect(a.filter((q) => q.major === '*').length).toBe(INTERVIEW_QUESTION_COUNT - INTERVIEW_MAJOR_QUESTION_COUNT);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
  });

  it('题目难度随档次变化：大厂更难、小厂更易', () => {
    const avgDifficulty = (tier: string) => {
      const qs = draw('seed-diff', tier);
      return qs.reduce((s, q) => s + q.difficulty, 0) / qs.length;
    };
    expect(avgDifficulty('大厂')).toBeGreaterThan(avgDifficulty('小厂'));
    expect(interviewerStyleOf('大厂')).toBe('pressure');
    expect(interviewerStyleOf('小厂')).toBe('pragmatic');
    expect(interviewerStyleOf('中厂')).toBe('steady');
  });

  it('规则评分：全选最高分通过，全选最低分不通过', () => {
    const questions = draw('seed-2');
    const best = questions.map((q) => ({
      question_id: q.id,
      option_id: [...q.options].sort((x, y) => y.score - x.score)[0].id,
    }));
    const worst = questions.map((q) => ({
      question_id: q.id,
      option_id: [...q.options].sort((x, y) => x.score - y.score)[0].id,
    }));
    const high = scoreInterview(questions, best);
    const low = scoreInterview(questions, worst);
    expect(high.score).toBeGreaterThanOrEqual(INTERVIEW_PASS_LINE);
    expect(high.passed).toBe(true);
    expect(low.score).toBeLessThan(INTERVIEW_PASS_LINE);
    expect(low.passed).toBe(false);
  });

  it('未作答按 0 分计', () => {
    const questions = draw('seed-3');
    const result = scoreInterview(questions, []);
    expect(result.score).toBe(0);
    expect(result.passed).toBe(false);
  });

  it('面试加权：高分提升就业成功率，低分降低', () => {
    expect(interviewRateBonus(60)).toBe(0);
    expect(interviewRateBonus(90)).toBeGreaterThan(0);
    expect(interviewRateBonus(30)).toBeLessThan(0);
    const bg = rollBackground('interview-rate');
    const base = calcEmploymentSuccessRate(bg, [], '中厂', 0, 60);
    const high = calcEmploymentSuccessRate(bg, [], '中厂', 0, 95);
    const low = calcEmploymentSuccessRate(bg, [], '中厂', 0, 20);
    expect(high).toBeGreaterThanOrEqual(base);
    expect(low).toBeLessThanOrEqual(base);
  });

  it('Q5：面试失败两轮才计 1 次往届生失败', () => {
    expect(shouldCountUmpFail(1)).toBe(false);
    expect(shouldCountUmpFail(2)).toBe(true);
  });

  it('共享池标签包含 interview 标记', () => {
    const q = loadInterviewQuestions()[0];
    expect(tagsForSharedPool(q.options[0])).toContain('interview');
  });

  it('LLM 桩按档次风格生成面试反馈', async () => {
    const fb: InterviewFeedback = await llmStub.interviewFeedback({
      style: 'corporate',
      result: { score: 88, passed: true, correct: 3, total: 3 },
      pickedTags: ['honest'],
      interviewerStyle: 'pressure',
      companyTier: '大厂',
    });
    expect(fb.summary).toContain('88');
    expect(fb.summary).toContain('大厂');
    expect(fb.suggestions.length).toBeGreaterThan(0);
  });
});
