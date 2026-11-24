import { describe, it, expect } from 'vitest';
import { rollBackground } from '../src/game/backgroundRoll';

describe('出身 roll', () => {
  it('相同 seed 生成相同出身（可复现）', () => {
    const a = rollBackground('seed-abc');
    const b = rollBackground('seed-abc');
    expect(a).toEqual(b);
  });

  it('不同 seed 大概率生成不同出身', () => {
    const a = rollBackground('seed-abc');
    const b = rollBackground('seed-xyz');
    expect(a.education !== b.education || a.major !== b.major || a.school_tier !== b.school_tier).toBe(true);
  });

  it('保底规则：比赛/科研/实习不能全为"无"', () => {
    for (let i = 0; i < 200; i++) {
      const bg = rollBackground('guarantee-' + i);
      const allNone = bg.competition === '无' && bg.research === '无' && bg.internship === '无';
      expect(allNone).toBe(false);
    }
  });

  it('出身字段完整', () => {
    const bg = rollBackground('fields');
    expect(bg.major).toBeTruthy();
    expect(bg.education).toBeTruthy();
    expect(bg.school_tier).toBeTruthy();
    expect(typeof bg.family_support).toBe('number');
  });
});
