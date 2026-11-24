// 事件数据模型（EventResult 已展开为具体类型，见补充#4）

export type EventType =
  | 'work' | 'client' | 'project' | 'promotion' | 'layoff' | 'politics'
  | 'compliance' | 'health' | 'accident' | 'training' | 'team-building'
  | 'wine' | 'backstab' | 'report' | 'family';

export type ComplianceTier = 'L1' | 'L2' | 'L3';
export type Outcome = 'success' | 'partial' | 'failure';
export type Fate = 'normal' | 'promoted' | 'demoted' | 'retired' | 'under_investigation';

export interface CandidateAction {
  action_id: string;
  label: string;
  preconditions: string[];
}

/** 补充#E02：解锁条件类型为 ability_level>=X | relationship>=Y | shared_pool_tag_present */
export interface HiddenAction {
  action_id: string;
  unlock_if: string;
}

/** 补充#E02：outcome_rules 结构 */
export interface OutcomeRule {
  outcome_type: string;
  condition: string;
  impact_template: string;
}

export interface RequiredAbility {
  ability_id: string;
  min_level: number;
}

export interface EventState {
  event_id: string;
  title: string;
  type: EventType;
  stage: number;
  description: string;
  participants: string[];
  trigger: { condition: string; route: string };
  required_abilities: RequiredAbility[];
  candidate_actions: CandidateAction[];
  hidden_actions: HiddenAction[];
  constraints: { time_pressure: boolean; multi_stage: boolean };
  outcome_rules: OutcomeRule[];
  impact_hooks: string[];
  next_hooks: { next_event_id: string | null; condition: string }[];
  compliance_tier: ComplianceTier;
  /** 补充#E02：随机池权重 */
  event_weight: number;
  resolved: boolean;
  result?: EventResult;
}

export interface PlayerImpact {
  stat_deltas: {
    energy?: number;
    pressure?: number;
    money?: number;
    renmai?: number;
  };
  ability_changes: { ability_id: string; delta_level: number }[];
  new_traits: string[];
  moral_record: { valence: number; tags: string[] };
}

export interface NpcImpact {
  npc_id: string;
  stat_deltas: Record<string, number>;
  fate: Fate;
  attitude_changes_applied: { target: string; dimension: string; delta: number }[];
}

export interface FateChange {
  npc_id: string;
  fate: Fate;
}

export interface NewCharacter {
  profile: Record<string, unknown>;
}

export interface RetiredCharacter {
  npc_id: string;
  reason: string;
}

/** EventResult 已展开（原 object → 具体类型） */
export interface EventResult {
  outcome: Outcome;
  impacts: {
    player: PlayerImpact;
    npcs: NpcImpact[];
  };
  fate_changes: FateChange[];
  new_characters: NewCharacter[];
  retired_characters: RetiredCharacter[];
}
