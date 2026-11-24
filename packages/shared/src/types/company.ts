// 企业库类型（库 2）

export type CompanyTier = '大厂' | '中厂' | '小厂' | '国企' | '外企' | '创业公司';
export type RecruitmentPreference = '看重学历' | '看重能力' | '看重关系';

export interface Company {
  company_id: string;
  name: string;
  industry: string;
  tier: CompanyTier;
  /** 规模描述，如 "20000+人" */
  scale: string;
  culture_tags: string[];
  /** 加班强度 1-5，5 为最严重 */
  overtime_level: number;
  recruitment_preference: RecruitmentPreference;
  /** 该公司常见 NPC 行为类型（对应库 3 的 archetype 行为倾向） */
  typical_npc_pool: string[];
  description: string;
}

export interface CompanyCatalog {
  schema_version: string;
  companies: Company[];
}
