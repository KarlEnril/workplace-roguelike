// 自由环节：行动力(AP)消耗、自由行动列表、消费策略

import type { Stats, Consumption } from '../types/player';
import type { AppConfig } from '../types/config';
import { loadConfig } from '../config/loadConfig';

export interface FreeAction {
  action_id: string;
  label: string;
  ap_cost: number;
  effect: { energy?: number; pressure?: number; money?: number; renmai?: number };
  tags: string[];
}

export const FREE_ACTIONS: FreeAction[] = [
  { action_id: 'chat', label: '和同事聊天', ap_cost: 1, effect: { renmai: 3 }, tags: ['social'] },
  { action_id: 'gift', label: '送礼', ap_cost: 2, effect: { renmai: 6, money: -500 }, tags: ['social'] },
  { action_id: 'treat', label: '请客', ap_cost: 3, effect: { renmai: 10, money: -1000, pressure: -5 }, tags: ['social'] },
  { action_id: 'overtime', label: '加班', ap_cost: 2, effect: { energy: -10, pressure: 10, money: 800 }, tags: ['diligent'] },
  { action_id: 'study', label: '学习提升', ap_cost: 2, effect: { energy: -5 }, tags: ['diligent'] },
  { action_id: 'fitness', label: '健身', ap_cost: 1, effect: { energy: 8, pressure: -5 }, tags: ['healthy'] },
  { action_id: 'find_client', label: '找客户', ap_cost: 2, effect: { renmai: 5 }, tags: ['social'] },
  { action_id: 'find_boss', label: '找老板', ap_cost: 2, effect: { renmai: 4 }, tags: ['social'] },
  { action_id: 'job_hop', label: '跳槽', ap_cost: 3, effect: { pressure: -10 }, tags: ['risky'] },
  { action_id: 'slack', label: '摸鱼', ap_cost: 1, effect: { energy: 5, pressure: -3 }, tags: ['lazy'] },
  { action_id: 'side_business', label: '副业', ap_cost: 2, effect: { money: 600, energy: -8 }, tags: ['risky'] },
];

function clampStat(n: number): number {
  return Math.max(0, Math.min(100, n));
}

export function applyFreeAction(stats: Stats, action: FreeAction): Stats {
  return {
    energy: clampStat(stats.energy + (action.effect.energy ?? 0)),
    pressure: clampStat(stats.pressure + (action.effect.pressure ?? 0)),
    money: stats.money + (action.effect.money ?? 0),
    renmai: clampStat(stats.renmai + (action.effect.renmai ?? 0)),
  };
}

/** 精力上限随年龄衰减（E-D5：35 岁起线性下降，下限 40） */
export function energyMax(age: number): number {
  if (age <= 35) return 100;
  return Math.max(40, 100 - (age - 35) * 3);
}

/** 应用消费策略（住房/饮食/出行/穿搭），叠加精力恢复/压力/金钱/人脉 */
export function applyConsumption(
  stats: Stats,
  consumption: Consumption,
  age: number,
  config: AppConfig = loadConfig(),
): Stats {
  const dims: Array<keyof Consumption> = ['housing', 'diet', 'transport', 'dress'];
  let energy = 0;
  let pressure = 0;
  let money = 0;
  let renmai = 0;

  for (const dim of dims) {
    const option = config.consumption_strategy[dim].find((o) => o.option === consumption[dim]);
    if (option) {
      energy += option.energy_recovery;
      pressure += option.pressure;
      money += option.money;
      renmai += option.renmai;
    }
  }

  const max = energyMax(age);
  return {
    energy: clampStat(Math.min(max, stats.energy + energy)),
    pressure: clampStat(stats.pressure + pressure),
    money: stats.money + money,
    renmai: clampStat(stats.renmai + renmai),
  };
}
