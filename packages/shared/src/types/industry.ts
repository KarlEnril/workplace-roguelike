// 行业与岗位库类型（库 1）

export interface TierDistribution {
  大厂: number;
  中厂: number;
  小厂: number;
  国企: number;
  外企: number;
  创业公司: number;
}

export interface Position {
  position_id: string;
  name: string;
  career_path: string[];
  salary_range: { min: number; max: number };
  entry_salary: number;
}

export interface Industry {
  industry_id: string;
  name: string;
  description: string;
  tier_distribution: TierDistribution;
  positions: Position[];
  event_tendencies: string[];
}

export interface IndustriesCatalog {
  schema_version: string;
  industries: Industry[];
}
