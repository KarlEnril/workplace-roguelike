import { describe, it, expect } from 'vitest';
import { MemoryStorageAdapter } from '../src/adapters/StorageAdapter';
import { createSaveManager, validateSaveData } from '../src/save/saveManager';
import type { SaveData } from '../src/types/save';

function makeSave(): SaveData {
  return {
    version: 'v1',
    player: {} as SaveData['player'],
    npcs: {},
    events: {},
    shared_pool: { entries: [] },
    meta: { route: '', mode: 'play', seed: 's', saved_at: '' },
  };
}

describe('存档系统', () => {
  it('save/load/clear 往返一致', () => {
    const sm = createSaveManager(new MemoryStorageAdapter());
    const data = makeSave();
    sm.save(data);
    expect(sm.load()).toEqual(data);
    sm.clear();
    expect(sm.load()).toBeNull();
  });

  it('非法数据校验不通过', () => {
    expect(validateSaveData(null)).toBe(false);
    expect(validateSaveData({ version: 'v2' })).toBe(false);
    expect(validateSaveData(makeSave())).toBe(true);
  });

  it('非法数据写入抛错', () => {
    const sm = createSaveManager(new MemoryStorageAdapter());
    expect(() => sm.save({ version: 'v2' } as unknown as SaveData)).toThrow();
  });
});
