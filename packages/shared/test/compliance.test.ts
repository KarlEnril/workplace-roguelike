import { describe, it, expect } from 'vitest';
import { scanCompliance, metaphorRewrite } from '../src/compliance/compliance';

describe('合规后处理', () => {
  it('L1 正常内容直接通过', () => {
    const r = scanCompliance('今天加班完成了项目。');
    expect(r.action).toBe('pass');
    expect(r.tier).toBe('L1');
  });

  it('L3 具体违法内容拒绝', () => {
    const r = scanCompliance('他因为贪污被调查。');
    expect(r.action).toBe('reject');
    expect(r.tier).toBe('L3');
  });

  it('L2 敏感内容隐喻改写', () => {
    const r = scanCompliance('酒桌上的劝酒让他很为难。');
    expect(r.action).toBe('rewrite');
    expect(r.text).not.toContain('劝酒');
    expect(r.text).toContain('难以推脱的敬酒');
  });

  it('metaphorRewrite 逐词替换', () => {
    expect(metaphorRewrite('进局子', ['进局子'])).toBe('接受调查');
  });
});
