import { describe, it, expect } from 'vitest';
import { evaluateEnding, overallScore, fitLevel } from '../src/game/endingEvaluation';
import type { PlayerState } from '../src/types/player';
import type { SharedPool } from '../src/types/sharedPool';

function makePlayer(overrides: Partial<PlayerState> = {}): PlayerState {
  return {
    id: 'p1',
    name: '测试',
    mode: 'play',
    seed: 's',
    background: { major: '计算机', education: '本科', school_tier: '一本', competition: '无', research: '无', internship: '有', family_support: 60, personality: {}, talent: [] },
    route: 'employment',
    stats: { energy: 70, pressure: 30, money: 5000, renmai: 40 },
    abilities: [],
    moral_record: { valence: 0, tags: [] },
    career: { level: 2, salary: 8000, performance: 70 },
    ump: { fail_count: 0, effect_value: 0 },
    ap: { current: 10, max: 10 },
    consumption: { housing: '近郊', diet: '外卖', transport: '公交', dress: '朴素' },
    age: 25,
    history: [],
    flags: [],
    ...overrides,
  };
}

const emptyPool: SharedPool = { entries: [] };

describe('结局评价 9 维度', () => {
  it('各维度均在 0-100', () => {
    const s = evaluateEnding(makePlayer(), emptyPool);
    for (const v of Object.values(s)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
  });

  it('总评分档阈值', () => {
    expect(fitLevel(85)).toBe('高度适配');
    expect(fitLevel(70)).toBe('适配');
    expect(fitLevel(50)).toBe('一般');
    expect(fitLevel(30)).toBe('不适合');
  });

  it('overallScore 为 9 维平均', () => {
    const s = evaluateEnding(makePlayer(), emptyPool);
    const sum = Object.values(s).reduce((a, b) => a + b, 0);
    expect(overallScore(s)).toBe(Math.round(sum / 9));
  });

  it('道德效价聚合影响道德与价值观', () => {
    const positivePool: SharedPool = {
      entries: [{ id: 'x', round: 1, actor_type: 'player', actor_id: 'p1', action_summary: 'x', moral_valence: 1, tags: ['diligent'], visibility: ['public'], timestamp: 't' }],
    };
    const negPlayer = makePlayer({ history: [{ round: 1, event_id: 'e', action_id: 'x', intent: 'x', moral_valence: -1, tags: ['betrayal'] }] });
    const s1 = evaluateEnding(makePlayer(), positivePool);
    const s2 = evaluateEnding(negPlayer, emptyPool);
    expect(s1.道德).toBeGreaterThan(s2.道德);
    expect(s1.价值观).toBeGreaterThan(s2.价值观);
  });
});
