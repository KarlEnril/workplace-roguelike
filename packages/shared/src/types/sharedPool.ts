// 共享信息池（道德隐性系统）

export type ActorType = 'player' | 'npc';

export interface SharedEntry {
  id: string;
  round: number;
  actor_type: ActorType;
  actor_id: string;
  /** 结构化摘要，非自由文本 */
  action_summary: string;
  /** 由规则引擎依据 tags 计算，不交 LLM 自由判定 */
  moral_valence: number;
  tags: string[];
  /** 可见范围：npc_id 列表，或 "public" */
  visibility: string[];
  timestamp: string;
}

export interface SharedPool {
  entries: SharedEntry[];
}
