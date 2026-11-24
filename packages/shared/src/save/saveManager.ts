// 存档系统：基于 StorageAdapter 抽象，写入前做 Schema 校验

import type { StorageAdapter } from '../adapters/StorageAdapter';
import { STORE_KEYS, type SaveData } from '../types/save';

export interface SaveManager {
  save(data: SaveData): void;
  load(): SaveData | null;
  clear(): void;
}

/** 轻量 Schema 校验：检查版本号与关键字段存在性 */
export function validateSaveData(value: unknown): value is SaveData {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.version === 'v1' &&
    typeof v.player === 'object' && v.player !== null &&
    typeof v.npcs === 'object' && v.npcs !== null &&
    typeof v.events === 'object' && v.events !== null &&
    typeof v.shared_pool === 'object' && v.shared_pool !== null &&
    typeof v.meta === 'object' && v.meta !== null
  );
}

export function createSaveManager(storage: StorageAdapter): SaveManager {
  return {
    save(data) {
      if (!validateSaveData(data)) {
        throw new Error('保存失败：存档数据校验未通过');
      }
      storage.set(STORE_KEYS.save, data);
    },
    load() {
      const data = storage.get<SaveData>(STORE_KEYS.save);
      return data !== null && validateSaveData(data) ? data : null;
    },
    clear() {
      storage.remove(STORE_KEYS.save);
    },
  };
}
