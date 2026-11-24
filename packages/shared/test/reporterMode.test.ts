import { describe, it, expect } from 'vitest';
import { scoreReporter, reporterTotal } from '../src/game/reporterMode';

describe('记者模式评分', () => {
  it('4 项评分均在 0-25', () => {
    const s = scoreReporter(['observe_npc', 'observe_data', 'comment']);
    for (const v of Object.values(s)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(25);
    }
  });

  it('介入降低客观性与伦理', () => {
    const neutral = scoreReporter(['observe_npc', 'observe_data']);
    const intervene = scoreReporter(['observe_npc', 'intervene']);
    expect(intervene.客观性).toBeLessThan(neutral.客观性);
    expect(intervene.伦理).toBeLessThan(neutral.伦理);
  });

  it('总分为 4 项之和', () => {
    const s = scoreReporter(['observe_npc', 'comment']);
    expect(reporterTotal(s)).toBe(s.客观性 + s.完整度 + s.伦理 + s.洞察);
  });

  it('极端玩法无偏置：全观察 > 全评论 > 全介入', () => {
    const allObserve = scoreReporter(['observe_npc', 'observe_npc', 'observe_npc', 'observe_npc']);
    const allComment = scoreReporter(['comment', 'comment', 'comment', 'comment']);
    const allIntervene = scoreReporter(['intervene', 'intervene', 'intervene', 'intervene']);
    expect(reporterTotal(allObserve)).toBeGreaterThan(reporterTotal(allComment));
    expect(reporterTotal(allComment)).toBeGreaterThan(reporterTotal(allIntervene));
    expect(reporterTotal(allIntervene)).toBe(0);
    expect(reporterTotal(allObserve)).toBeLessThanOrEqual(100);
  });
});
