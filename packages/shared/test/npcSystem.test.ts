import { describe, it, expect } from 'vitest';
import { generateNpc, addMemory } from '../src/game/npcSystem';

describe('NPC 系统', () => {
  it('生成 NPC 字段完整', () => {
    const npc = generateNpc('colleague', 'seed');
    expect(npc.npc_id).toBeTruthy();
    expect(npc.name).toBeTruthy();
    expect(npc.role).toBe('colleague');
    expect(npc.status).toBe('active');
    expect(typeof npc.personality.morality).toBe('number');
  });

  it('记忆 salience 分流（高进长期，低仅短期）', () => {
    let npc = generateNpc('boss', 's');
    npc = addMemory(npc, '高重要事件', 0.8);
    npc = addMemory(npc, '低重要事件', 0.2);
    expect(npc.memory.long_term.length).toBe(1);
    expect(npc.memory.short_term.length).toBe(2);
  });
});
