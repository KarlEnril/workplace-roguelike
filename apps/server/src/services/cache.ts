import { createHash } from 'node:crypto';

/**
 * 补充#2：缓存键只对 event_id + player_choice_hash 做缓存，
 * NPC 决策部分不缓存。
 */
export function buildCacheKey(eventId: string, playerChoice: unknown): string {
  const choiceHash = createHash('sha256')
    .update(JSON.stringify(playerChoice ?? ''))
    .digest('hex')
    .slice(0, 16);
  return `ej:${eventId}:${choiceHash}`;
}

export class InMemoryCache {
  private store = new Map<string, { value: unknown; expiresAt: number }>();

  get(key: string): unknown | null {
    const item = this.store.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return item.value;
  }

  set(key: string, value: unknown, ttlMs: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }
}
