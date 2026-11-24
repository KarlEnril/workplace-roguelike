// 配置表类型

export interface NamingTable {
  companies: string[];
  persons: string[];
  projects: string[];
  clients: string[];
  places: string[];
  pending_review: string[];
}

export interface BackgroundProbabilityRow {
  education: string;
  major: string;
  school_tier: string;
  p_research: number;
  p_competition: number;
  p_internship: number;
  note?: string;
}

export interface ClampRanges {
  hard: { min: number; max: number };
  soft: { stage: string; field: string; max: number }[];
}

export interface ConsumptionOption {
  option: string;
  energy_recovery: number;
  pressure: number;
  money: number;
  renmai: number;
}

export interface ConsumptionStrategy {
  housing: ConsumptionOption[];
  diet: ConsumptionOption[];
  transport: ConsumptionOption[];
  dress: ConsumptionOption[];
}

export interface AppConfig {
  naming_table: NamingTable;
  background_probability: { rows: BackgroundProbabilityRow[] };
  clamp_ranges: ClampRanges;
  consumption_strategy: ConsumptionStrategy;
}
