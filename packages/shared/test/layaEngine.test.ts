import { describe, it, expect } from 'vitest';
import { layaDecide } from '../src/game/layaEngine';
import { generateNpc } from '../src/game/npcSystem';

const ALLOWED = ['performance', 'betrayal', 'incompetence', 'conflict', 'none'];

describe('Laya 决策引擎', () => {
  it('输出 5 核心字段 + risk_level + reason_tag', () => {
    const npc = generateNpc('colleague', 's');
    const out = layaDecide({ npc, player_choice: { action_id: 'diligent', tags: ['diligent'] }, seed: 'seed' });
    expect(out.npc_id).toBe(npc.npc_id);
    expect(out.action_id).toBeTruthy();
    expect(out.intent).toBeTruthy();
    expect(out.dialogue).toBeTruthy();
    expect(Array.isArray(out.attitude_changes)).toBe(true);
    expect(Array.isArray(out.memory_update)).toBe(true);
    expect(typeof out.risk_level).toBe('number');
  });

  it('reason_tag 限于白名单（反歧视硬约束）', () => {
    const npc = generateNpc('colleague', 's');
    for (const tags of [['diligent'], ['betrayal'], ['lazy'], ['honest'], ['selfish']]) {
      const out = layaDecide({ npc, player_choice: { action_id: 'x', tags }, seed: 'seed' });
      for (const c of out.attitude_changes) {
        expect(ALLOWED).toContain(c.reason_tag);
      }
    }
  });

  it('正面行为提升好感，负面行为降低好感', () => {
    const npc = generateNpc('colleague', 's');
    const pos = layaDecide({ npc, player_choice: { action_id: 'x', tags: ['diligent'] }, seed: 'a' });
    const neg = layaDecide({ npc, player_choice: { action_id: 'x', tags: ['betrayal'] }, seed: 'b' });
    const posGoodwill = pos.attitude_changes.find((c) => c.dimension === 'goodwill')?.delta ?? 0;
    const negGoodwill = neg.attitude_changes.find((c) => c.dimension === 'goodwill')?.delta ?? 0;
    expect(posGoodwill).toBeGreaterThan(0);
    expect(negGoodwill).toBeLessThan(0);
  });

  it('对话模板多样化：不同 NPC 产出不同 dialogue', () => {
    const dialogues = new Set<string>();
    for (let i = 0; i < 20; i++) {
      const npc = generateNpc('colleague', 'n' + i);
      const out = layaDecide({ npc, player_choice: { action_id: 'diligent', tags: ['diligent'] }, seed: 's' });
      dialogues.add(out.dialogue);
    }
    expect(dialogues.size).toBeGreaterThan(1);
  });

  it('台词口语化：无 Laya 前缀，同一 NPC 多 seed 有多种说法', () => {
    const npc = generateNpc('colleague', 'fixed');
    const lines = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const out = layaDecide({ npc: { ...npc, relationships: { player: { goodwill: 80, trust: 50, hostility: 0, respect: 50 } } }, player_choice: { action_id: 'diligent', tags: ['diligent'] }, seed: 's' + i });
      expect(out.dialogue).not.toContain('Laya');
      lines.add(out.dialogue);
    }
    expect(lines.size).toBeGreaterThan(2);
  });

  it('对话按 personality 分组：高道德 vs 低道德同 intent 不同语气', () => {
    const mkNpc = (morality: number) => ({
      ...generateNpc('colleague', 's'),
      personality: { ambition: 50, morality, sociability: 50, competence: 50 },
      goals: { income: 50, stability: 50, power: 50 },
      relationships: { player: { goodwill: 50, trust: 50, hostility: 0, respect: 50 } },
    });
    const high = mkNpc(80);
    const low = mkNpc(20);
    const out1 = layaDecide({ npc: high, player_choice: { action_id: 'diligent', tags: ['diligent'] }, seed: 'x' });
    const out2 = layaDecide({ npc: low, player_choice: { action_id: 'diligent', tags: ['diligent'] }, seed: 'x' });
    expect(out1.intent).toBe(out2.intent);
    expect(out1.dialogue).not.toBe(out2.dialogue);
  });
});
