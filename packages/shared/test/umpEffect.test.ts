import { describe, it, expect } from 'vitest';
import { calcUmpEffect } from '../src/game/umpEffect';

describe('往届生效应', () => {
  it('失败 <3 次无惩罚', () => {
    expect(calcUmpEffect(0)).toBe(0);
    expect(calcUmpEffect(1)).toBe(0);
    expect(calcUmpEffect(2)).toBe(0);
  });

  it('失败 3 次起线性递增，上限 0.3', () => {
    expect(calcUmpEffect(3)).toBeCloseTo(0.1);
    expect(calcUmpEffect(4)).toBeCloseTo(0.2);
    expect(calcUmpEffect(5)).toBeCloseTo(0.3);
    expect(calcUmpEffect(10)).toBeCloseTo(0.3);
  });
});
