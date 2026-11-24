// 内容库加载器（复用 loadConfig 模式：直接 import JSON + 返回类型化对象）
// 库 1 行业与岗位 / 库 2 企业 / 库 6 能力

import industriesJson from '../../config/industries.json';
import companiesJson from '../../config/companies.json';
import abilitiesJson from '../../config/abilities.json';
import type { IndustriesCatalog } from '../types/industry';
import type { CompanyCatalog } from '../types/company';
import type { AbilityCatalog } from '../types/ability';

export function loadIndustries(): IndustriesCatalog {
  return industriesJson as IndustriesCatalog;
}

export function loadCompanies(): CompanyCatalog {
  return companiesJson as CompanyCatalog;
}

export function loadAbilities(): AbilityCatalog {
  return abilitiesJson as AbilityCatalog;
}
