// 共享信息池：记录玩家/NPC 决策，moral_valence 由规则引擎（tag→valence）计算

import type { SharedPool, SharedEntry } from '../types/sharedPool';
import { moralValenceFromTags } from './moral';

export function recordEntry(
  pool: SharedPool,
  entry: Omit<SharedEntry, 'id' | 'timestamp' | 'moral_valence'>,
): SharedPool {
  const full: SharedEntry = {
    ...entry,
    id: 'sp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    moral_valence: moralValenceFromTags(entry.tags),
    timestamp: new Date().toISOString(),
  };
  return { entries: [...pool.entries, full] };
}

/** 计算池中某 actor 的累计道德值（用于后续 Laya/结局，里程碑 3 提供工具函数） */
export function actorMoralValence(pool: SharedPool, actorId: string): number {
  const entries = pool.entries.filter((e) => e.actor_id === actorId);
  if (entries.length === 0) return 0;
  const sum = entries.reduce((s, e) => s + e.moral_valence, 0);
  return Math.max(-1, Math.min(1, sum / entries.length));
}

/**
 * 读取某观察者可见的共享池条目（visibility 过滤，对应 C21/E12）：
 * 只返回 visibility 含 `public` 或含 `viewerId` 的条目。
 */
export function readVisibleEntries(pool: SharedPool, viewerId: string): SharedEntry[] {
  return pool.entries.filter(
    (e) => e.visibility.includes('public') || e.visibility.includes(viewerId),
  );
}
