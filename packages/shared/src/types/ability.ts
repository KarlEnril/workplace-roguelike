// 能力库类型（库 6）：能力目录/定义，与运行时「能力背包」Ability（types/player）解耦

export interface AbilityLevelDesc {
  I: string;
  II: string;
  III: string;
  IV: string;
  V: string;
}

export interface AbilityDefinition {
  ability_id: string;
  name: string;
  /** 通用 / 行业能力 */
  category: string;
  /** 通用 或 行业名 */
  industry: string;
  description: string;
  sources: string[];
  level_desc: AbilityLevelDesc;
}

export interface AbilityCatalog {
  schema_version: string;
  abilities: AbilityDefinition[];
}
