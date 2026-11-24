// NPC 系统：生成、状态管理、记忆（short/long + salience 阈值）

import type { NPCState, NpcRole, MemoryEntry } from '../types/npc';
import { createRng, pickWeighted } from './rng';
import { loadConfig } from '../config/loadConfig';

export const SALIENCE_THRESHOLD = 0.5;

export function generateNpc(role: NpcRole, seed: string): NPCState {
  const config = loadConfig();
  const rng = createRng('npc:' + role + ':' + seed);
  const name = pickWeighted(
    rng,
    config.naming_table.persons.map((p) => [p, 1] as [string, number]),
  );
  return {
    npc_id: 'npc_' + role + '_' + seed,
    name,
    role,
    personality: {
      ambition: Math.round(rng() * 100),
      morality: Math.round(rng() * 100),
      sociability: Math.round(rng() * 100),
      competence: Math.round(rng() * 100),
    },
    goals: {
      income: Math.round(rng() * 100),
      stability: Math.round(rng() * 100),
      power: Math.round(rng() * 100),
    },
    interests: [],
    relationships: {},
    memory: { short_term: [], long_term: [] },
    status: 'active',
    profile_ref: 'template:' + role,
  };
}

/** 追加记忆：salience >= 阈值进长期，否则仅短期 */
export function addMemory(npc: NPCState, content: string, salience: number): NPCState {
  const entry: MemoryEntry = { content, salience, created_at: new Date().toISOString() };
  const short_term = [entry, ...npc.memory.short_term].slice(0, 20);
  const long_term =
    salience >= SALIENCE_THRESHOLD ? [entry, ...npc.memory.long_term].slice(0, 50) : npc.memory.long_term;
  return { ...npc, memory: { short_term, long_term } };
}
