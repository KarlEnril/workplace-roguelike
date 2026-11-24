// NPC 数据模型

export type NpcRole = 'colleague' | 'boss' | 'subordinate' | 'client' | 'interviewer';
export type NpcStatus = 'active' | 'retired' | 'under_investigation';

export interface MemoryEntry {
  content: string;
  salience: number;
  created_at: string;
}

export interface RelationshipValues {
  goodwill: number;
  trust: number;
  hostility: number;
  respect: number;
}

export interface NPCState {
  npc_id: string;
  name: string;
  role: NpcRole;
  personality: Record<string, number>;
  goals: Record<string, number>;
  interests: string[];
  relationships: Record<string, RelationshipValues>;
  memory: {
    short_term: MemoryEntry[];
    long_term: MemoryEntry[];
  };
  status: NpcStatus;
  profile_ref: string;
}
