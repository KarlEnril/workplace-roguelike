// 存档数据结构与迁移规格

import type { PlayerState } from './player';
import type { NPCState } from './npc';
import type { EventState } from './event';
import type { SharedPool } from './sharedPool';

export const CURRENT_SAVE_VERSION = 'v1';

export interface SaveData {
  version: 'v1';
  player: PlayerState;
  npcs: Record<string, NPCState>;
  events: Record<string, EventState>;
  shared_pool: SharedPool;
  meta: {
    route: string;
    mode: string;
    seed: string;
    saved_at: string;
  };
}

/**
 * 补充#6：存档版本迁移规格
 * migrate(saveData, fromVersion, toVersion) => SaveData
 * 迁移注册表按需填充，里程碑后续实现具体迁移逻辑。
 */
export type MigrateFn = (saveData: unknown, fromVersion: string, toVersion: string) => SaveData;

export const migrations: Record<string, MigrateFn> = {};

/** 存储键常量（经 StorageAdapter 抽象，web→localStorage / 微信→wx.storage） */
export const STORE_KEYS = {
  save: 'game:save:v1',
  sharedPool: 'game:sharedpool:v1',
  config: 'game:config:v1',
} as const;
