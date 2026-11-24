import { describe, it, expect } from 'vitest';
import { validateEndingReport, validateNewsReport } from '../src/llm/reportSchema';

describe('结局报告 / 新闻稿 Schema', () => {
  it('结局报告结构校验', () => {
    const ok = { 评语: '适配', 高光时刻: ['a'], 遗憾时刻: [], 建议: ['b'] };
    expect(validateEndingReport(ok)).toBe(true);
    expect(validateEndingReport({ 评语: '' })).toBe(false);
    expect(validateEndingReport({ 评语: 'x', 高光时刻: 'not-array' })).toBe(false);
  });

  it('新闻稿结构校验', () => {
    const ok = { headline: 'h', lead: 'l', body: 'b', verdict: 'v' };
    expect(validateNewsReport(ok)).toBe(true);
    expect(validateNewsReport({ headline: '', lead: 'l', body: 'b', verdict: 'v' })).toBe(false);
    expect(validateNewsReport({ headline: 'h' })).toBe(false);
  });
});
