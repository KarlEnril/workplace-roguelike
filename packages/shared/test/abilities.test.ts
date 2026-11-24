import { describe, it, expect } from 'vitest';
import { initialAbilities, levelUpAbility } from '../src/game/abilities';
import { rollBackground } from '../src/game/backgroundRoll';

describe('能力背包初始化', () => {
  it('从出身推导 2-4 个能力项', () => {
    const bg = rollBackground('abi-test');
    const abis = initialAbilities(bg, 'abi-test');
    expect(abis.length).toBeGreaterThanOrEqual(2);
    expect(abis.length).toBeLessThanOrEqual(4);
    for (const a of abis) {
      expect(a.level).toBeGreaterThanOrEqual(1);
      expect(a.level).toBeLessThanOrEqual(5);
      expect(a.name).toBeTruthy();
      expect(a.source).toBeTruthy();
    }
  });

  it('专业对应能力映射正确', () => {
    const bg = { ...rollBackground('x'), major: '计算机' };
    const abis = initialAbilities(bg, 'x');
    expect(abis.some((a) => a.name === '编程能力')).toBe(true);
  });

  it('seed 可复现', () => {
    const bg = rollBackground('same');
    expect(initialAbilities(bg, 'same')).toEqual(initialAbilities(bg, 'same'));
  });

  it('levelUpAbility 提升等级且上限 V(5)', () => {
    const abis = initialAbilities(rollBackground('lv'), 'lv');
    const id = abis[0].ability_id;
    let leveled = abis;
    for (let i = 0; i < 10; i++) leveled = levelUpAbility(leveled, id);
    const target = leveled.find((a) => a.ability_id === id)!;
    expect(target.level).toBe(5);
    expect(target.level).toBeGreaterThan(abis[0].level);
  });

  it('走完 8 个事件后至少一项能力等级提升（模拟事件轮换）', () => {
    let abis = initialAbilities(rollBackground('grow'), 'grow');
    const before = abis.map((a) => a.level);
    for (let i = 0; i < 8; i++) {
      if (abis.length > 0) {
        const target = abis[i % abis.length];
        abis = levelUpAbility(abis, target.ability_id);
      }
    }
    const after = abis.map((a) => a.level);
    expect(after.some((v, i) => v > before[i])).toBe(true);
  });
});
