import { describe, it, expect } from 'vitest';
import { loadConfig } from '../src/config/loadConfig';
import { MemoryStorageAdapter } from '../src/adapters/StorageAdapter';

describe('loadConfig', () => {
  it('加载配置表', () => {
    const cfg = loadConfig();
    expect(cfg.naming_table.companies.length).toBeGreaterThan(0);
    expect(cfg.naming_table.pending_review.length).toBeGreaterThan(0);
    expect(cfg.background_probability.rows.length).toBeGreaterThan(0);
    expect(cfg.clamp_ranges.hard.max).toBe(100);
    expect(cfg.consumption_strategy.housing.length).toBeGreaterThan(0);
  });
});

describe('MemoryStorageAdapter', () => {
  it('set/get/remove', () => {
    const s = new MemoryStorageAdapter();
    s.set('k', { a: 1 });
    expect(s.get('k')).toEqual({ a: 1 });
    s.remove('k');
    expect(s.get('k')).toBeNull();
  });
});
