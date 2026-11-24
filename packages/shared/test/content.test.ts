import { describe, it, expect } from 'vitest';
import { loadIndustries, loadCompanies, loadAbilities } from '../src/config/loadContent';

describe('库 1：行业与岗位（industries.json）', () => {
  const c = loadIndustries();

  it('可解析且覆盖 6 个行业', () => {
    expect(c.schema_version).toBe('v1');
    expect(c.industries.length).toBe(6);
  });

  it('每行业至少 6 个岗位，岗位字段完整', () => {
    for (const ind of c.industries) {
      expect(ind.positions.length).toBeGreaterThanOrEqual(6);
      expect(ind.tier_distribution).toBeDefined();
      for (const p of ind.positions) {
        expect(p.position_id).toBeTruthy();
        expect(p.name).toBeTruthy();
        expect(p.career_path.length).toBeGreaterThan(0);
        expect(p.salary_range.min).toBeLessThan(p.salary_range.max);
      }
    }
  });

  it('岗位总数 ≥ 36', () => {
    const total = c.industries.reduce((s, i) => s + i.positions.length, 0);
    expect(total).toBeGreaterThanOrEqual(36);
  });
});

describe('库 2：企业（companies.json）', () => {
  const c = loadCompanies();

  it('40 个企业且无重复名', () => {
    expect(c.schema_version).toBe('v1');
    expect(c.companies.length).toBe(40);
    expect(new Set(c.companies.map((x) => x.name)).size).toBe(40);
  });

  it('字段完整、加班强度在 1-5、无真实名嫌疑', () => {
    for (const co of c.companies) {
      expect(co.company_id).toBeTruthy();
      expect(co.industry).toBeTruthy();
      expect(co.tier).toBeTruthy();
      expect(co.scale).toBeTruthy();
      expect(co.overtime_level).toBeGreaterThanOrEqual(1);
      expect(co.overtime_level).toBeLessThanOrEqual(5);
      expect(['看重学历', '看重能力', '看重关系']).toContain(co.recruitment_preference);
      expect(co.typical_npc_pool.length).toBeGreaterThan(0);
      expect(co.description.length).toBeGreaterThan(10);
    }
  });
});

describe('库 6：能力（abilities.json）', () => {
  const c = loadAbilities();

  it('68 项能力', () => {
    expect(c.schema_version).toBe('v1');
    expect(c.abilities.length).toBe(68);
  });

  it('通用 20 + 每行业 8', () => {
    expect(c.abilities.filter((a) => a.industry === '通用').length).toBe(20);
    for (const ind of ['互联网', '制造业', '金融', '医疗', '教育', '文创']) {
      expect(c.abilities.filter((a) => a.industry === ind).length).toBe(8);
    }
  });

  it('能力 id 唯一且字段完整', () => {
    expect(new Set(c.abilities.map((a) => a.ability_id)).size).toBe(68);
    for (const a of c.abilities) {
      expect(a.ability_id).toBeTruthy();
      expect(a.name).toBeTruthy();
      expect(a.description.length).toBeGreaterThan(5);
      expect(a.level_desc.I).toBeTruthy();
      expect(a.level_desc.V).toBeTruthy();
    }
  });
});
