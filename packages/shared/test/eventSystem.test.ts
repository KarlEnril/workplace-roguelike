import { describe, it, expect } from 'vitest';
import { createEvent, resolveEvent } from '../src/game/eventSystem';
import type { EventType } from '../src/types/event';

describe('事件系统', () => {
  it('生成事件（模板优先 + 桩润色）', async () => {
    const evt = await createEvent('seed', 0, []);
    expect(evt.event_id).toBeTruthy();
    expect(evt.description).toContain('桩润色');
    expect(evt.participants.length).toBeGreaterThan(0);
    expect(evt.template.candidate_actions.length).toBeGreaterThan(0);
  });

  it('8 个事件类型去重', async () => {
    const used: EventType[] = [];
    for (let i = 0; i < 8; i++) {
      const evt = await createEvent('seed', i, used);
      expect(used).not.toContain(evt.template.type);
      used.push(evt.template.type);
    }
    expect(used.length).toBe(8);
  });

  it('结算产出数值影响与 Laya 决策', async () => {
    const evt = await createEvent('seed', 0, []);
    const action = evt.template.candidate_actions[0];
    const res = resolveEvent(evt, action, 'seed');
    expect(typeof res.success).toBe('boolean');
    expect(res.impacts).toBeTruthy();
    expect(res.laya_outputs.length).toBe(evt.participants.length);
  });
});
