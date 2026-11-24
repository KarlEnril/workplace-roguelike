import { describe, it, expect } from 'vitest';
import { FREE_ACTIONS, applyFreeAction, applyConsumption, energyMax } from '../src/game/freeAction';

describe('自由环节', () => {
  it('AP 消耗与效果 clamp', () => {
    const stats = { energy: 50, pressure: 50, money: 1000, renmai: 50 };
    const action = FREE_ACTIONS.find((a) => a.action_id === 'overtime')!;
    const next = applyFreeAction(stats, action);
    expect(next.energy).toBe(40);
    expect(next.pressure).toBe(60);
    expect(next.money).toBe(1800);
  });

  it('精力上限随年龄衰减（E-D5）', () => {
    expect(energyMax(30)).toBe(100);
    expect(energyMax(40)).toBe(85);
    expect(energyMax(60)).toBe(40);
  });

  it('消费策略应用（恢复精力 + 花钱）', () => {
    const stats = { energy: 50, pressure: 50, money: 10000, renmai: 0 };
    const c = { housing: '市中心', diet: '自己做饭', transport: '公交', dress: '朴素' };
    const next = applyConsumption(stats, c, 25);
    expect(next.energy).toBeGreaterThan(50);
    expect(next.money).toBeLessThan(10000);
  });
});
