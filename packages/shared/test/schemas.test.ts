import { describe, it, expect } from 'vitest';
import {
  validateLayaOutput,
  validateEventJudgeOutput,
  validateAntiDiscrimination,
} from '../src/llm/schemas';

function validLaya() {
  return {
    npc_id: 'npc_1',
    action_id: 'support',
    intent: 'support',
    dialogue: '好',
    attitude_changes: [{ target: 'player', dimension: 'respect', delta: 5, reason_tag: 'performance' }],
    memory_update: [{ type: 'short_term', content: 'x', salience: 0.5 }],
    risk_level: 0.5,
  };
}

describe('Schema 字段级校验', () => {
  it('合法 Laya 输出通过', () => {
    expect(validateLayaOutput(validLaya())).toBe(true);
  });

  it('intent 为中文 → false', () => {
    expect(validateLayaOutput({ ...validLaya(), intent: '认可玩家能力并表达合作意愿' })).toBe(false);
  });

  it('intent 8 值枚举（delay/betray/probe 均合法）', () => {
    for (const intent of ['support', 'oppose', 'neutral', 'delay', 'betray', 'help', 'watch', 'probe']) {
      expect(validateLayaOutput({ ...validLaya(), intent })).toBe(true);
    }
  });

  it('dialogue 为空字符串 → false（必填校验）', () => {
    expect(validateLayaOutput({ ...validLaya(), dialogue: '' })).toBe(false);
  });

  it('delta 为 0.2 浮点 → false', () => {
    const v = validLaya();
    v.attitude_changes[0].delta = 0.2;
    expect(validateLayaOutput(v)).toBe(false);
  });

  it('delta 超出 -10..10 → false', () => {
    const v = validLaya();
    v.attitude_changes[0].delta = 12;
    expect(validateLayaOutput(v)).toBe(false);
  });

  it('memory_update.type 为 observation → false', () => {
    const v = validLaya();
    v.memory_update[0].type = 'observation';
    expect(validateLayaOutput(v)).toBe(false);
  });

  it('reason_tag 为受保护属性 → false（含枚举校验）', () => {
    const v = validLaya();
    v.attitude_changes[0].reason_tag = 'gender';
    expect(validateLayaOutput(v)).toBe(false);
  });

  it('risk_level 为字符串 "low" → false', () => {
    expect(validateLayaOutput({ ...validLaya(), risk_level: 'low' })).toBe(false);
  });

  it('EventJudge outcome 为中文 → false', () => {
    const v = {
      result: { summary: 'x', outcome: '成功' },
      reasoning: '...',
      impacts: {
        player: { stat_deltas: {}, ability_changes: [], new_traits: [], moral_record: { valence: 0, tags: [] } },
        npcs: [],
      },
      hooks: [], fate_changes: [], new_characters: [], retired_characters: [],
    };
    expect(validateEventJudgeOutput(v)).toBe(false);
  });

  it('EventJudge impacts.player 缺字段 → false', () => {
    const v = {
      result: { summary: 'x', outcome: 'success' },
      reasoning: '...',
      impacts: { player: { reputation: '+1' }, npcs: [] },
      hooks: [], fate_changes: [], new_characters: [], retired_characters: [],
    };
    expect(validateEventJudgeOutput(v)).toBe(false);
  });

  it('合法 EventJudge 输出通过', () => {
    const v = {
      result: { summary: 'x', outcome: 'success' },
      reasoning: '...',
      impacts: {
        player: {
          stat_deltas: { energy: -1, pressure: 1, money: 100, renmai: 2 },
          ability_changes: [], new_traits: [], moral_record: { valence: 0.3, tags: ['diligent'] },
        },
        npcs: [{ npc_id: 'n1', stat_deltas: {}, fate: 'normal', attitude_changes_applied: [] }],
      },
      hooks: [], fate_changes: [], new_characters: [], retired_characters: [],
    };
    expect(validateEventJudgeOutput(v)).toBe(true);
  });

  it('反歧视：delta<0 且 reason_tag 为受保护属性 → 拒绝', () => {
    expect(validateAntiDiscrimination([{ delta: -5, reason_tag: 'gender' }])).toBe(false);
    expect(validateAntiDiscrimination([{ delta: -5, reason_tag: 'performance' }])).toBe(true);
  });
});
