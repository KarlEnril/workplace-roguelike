import { describe, it, expect } from 'vitest';
import { createRng } from '../src/game/rng';
import { rollBackground } from '../src/game/backgroundRoll';
import {
  selectPosition,
  matchPosition,
  writtenPassRate,
  rollWritten,
  interviewPass,
  politicalReview,
} from '../src/game/civilService';

describe('考公考编四段式', () => {
  it('岗位匹配：专业 + 学历都满足才通过', () => {
    const bg = rollBackground('civil-1');
    const pos = selectPosition(bg);
    if (pos) {
      expect(matchPosition(bg, pos)).toBe(true);
    }
  });

  it('基层岗接受任意专业', () => {
    const pos = { id: 'g', name: '基层岗', required_major: ['*'], required_education: ['专科', '本科'] };
    expect(matchPosition({ ...rollBackground('x'), major: '法学', education: '专科' }, pos)).toBe(true);
  });

  it('笔试通过率在 [0.1, 0.95]', () => {
    const bg = rollBackground('civil-w');
    expect(writtenPassRate(bg)).toBeGreaterThanOrEqual(0.1);
    expect(writtenPassRate(bg)).toBeLessThanOrEqual(0.95);
  });

  it('笔试判定可复现', () => {
    const bg = rollBackground('civil-wr');
    const a = rollWritten(createRng('seed'), bg);
    const b = rollWritten(createRng('seed'), bg);
    expect(a).toBe(b);
  });

  it('面试分数阈值判定', () => {
    expect(interviewPass(82)).toBe(true);
    expect(interviewPass(59)).toBe(false);
  });

  it('政审默认通过，命中否决标记则不通过', () => {
    expect(politicalReview([])).toBe(true);
    expect(politicalReview(['political_review_blocked'])).toBe(false);
  });
});
