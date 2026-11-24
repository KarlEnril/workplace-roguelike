import { describe, it, expect } from 'vitest';
import { rollBackground } from '../src/game/backgroundRoll';
import { calcEmploymentSuccessRate, playerScore, companyDifficulty } from '../src/game/employmentJudge';

const bg = rollBackground('emp-test');

describe('就业判定（规则）', () => {
  it('成功率在 [0.05, 0.95] 区间', () => {
    const rate = calcEmploymentSuccessRate(bg, [], '中厂', 0);
    expect(rate).toBeGreaterThanOrEqual(0.05);
    expect(rate).toBeLessThanOrEqual(0.95);
  });

  it('往届生效应降低成功率', () => {
    const base = calcEmploymentSuccessRate(bg, [], '中厂', 0);
    const penalized = calcEmploymentSuccessRate(bg, [], '中厂', 0.2);
    expect(penalized).toBeLessThan(base);
  });

  it('大厂比小厂更难（成功率更低）', () => {
    const big = calcEmploymentSuccessRate(bg, [], '大厂', 0);
    const small = calcEmploymentSuccessRate(bg, [], '小厂', 0);
    expect(big).toBeLessThan(small);
  });

  it('玩家档次评分在 0~100 且公司难度映射正确', () => {
    const s = playerScore(bg, []);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
    expect(companyDifficulty('大厂')).toBeGreaterThan(companyDifficulty('小厂'));
  });
});
