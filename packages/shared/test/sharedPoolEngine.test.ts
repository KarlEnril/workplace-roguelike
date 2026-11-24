import { describe, it, expect } from 'vitest';
import { recordEntry, actorMoralValence, readVisibleEntries } from '../src/game/sharedPoolEngine';

type Pool = Parameters<typeof recordEntry>[0];

describe('共享信息池', () => {
  it('记录决策并计算 moral_valence', () => {
    let pool = { entries: [] } as Pool;
    pool = recordEntry(pool, { round: 1, actor_type: 'player', actor_id: 'p1', action_summary: '高效完成', tags: ['diligent'], visibility: ['public'] });
    expect(pool.entries.length).toBe(1);
    expect(pool.entries[0].moral_valence).toBeGreaterThan(0);
  });

  it('actorMoralValence 取平均且 clamp', () => {
    let pool = { entries: [] } as Pool;
    pool = recordEntry(pool, { round: 1, actor_type: 'player', actor_id: 'p1', action_summary: 'x', tags: ['diligent'], visibility: ['public'] });
    pool = recordEntry(pool, { round: 2, actor_type: 'player', actor_id: 'p1', action_summary: 'y', tags: ['lazy'], visibility: ['public'] });
    const v = actorMoralValence(pool, 'p1');
    expect(v).toBeGreaterThanOrEqual(-1);
    expect(v).toBeLessThanOrEqual(1);
  });

  it('visibility 过滤：只读 visibility 含自身或 public 的条目', () => {
    let pool = { entries: [] } as Pool;
    pool = recordEntry(pool, { round: 1, actor_type: 'player', actor_id: 'p1', action_summary: '公开', tags: ['diligent'], visibility: ['public'] });
    pool = recordEntry(pool, { round: 2, actor_type: 'npc', actor_id: 'npcA', action_summary: '私密', tags: ['selfish'], visibility: ['player'] });
    pool = recordEntry(pool, { round: 3, actor_type: 'npc', actor_id: 'npcB', action_summary: '定向', tags: ['loyalty'], visibility: ['npcA'] });

    expect(readVisibleEntries(pool, 'npcA').length).toBe(2); // public + npcA 专属
    expect(readVisibleEntries(pool, 'npcB').length).toBe(1); // 仅 public
    expect(readVisibleEntries(pool, 'player').length).toBe(2); // public + player 专属
  });
});
