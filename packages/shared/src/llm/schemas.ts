// LLM 输出 Schema 校验（字段级：枚举/类型/范围）+ 反歧视硬校验（无第三方依赖）

export interface AttitudeChangeLike {
  delta: number;
  reason_tag: string;
}

export const FORBIDDEN_REASON_TAGS = ['gender', 'region', 'education', 'age', 'marriage'];
export const ALLOWED_REASON_TAGS = ['performance', 'betrayal', 'incompetence', 'conflict', 'none'];
export const LAYA_INTENTS = ['support', 'oppose', 'neutral', 'delay', 'betray', 'help', 'watch', 'probe'];
export const ATTITUDE_DIMENSIONS = ['goodwill', 'trust', 'hostility', 'respect'];
export const MEMORY_TYPES = ['short_term', 'long_term'];
export const OUTCOMES = ['success', 'partial', 'failure'];
export const FATES = ['normal', 'promoted', 'demoted', 'retired', 'under_investigation'];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isIntegerIn(v: unknown, min: number, max: number): boolean {
  return typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
}

function isNumberIn(v: unknown, min: number, max: number): boolean {
  return typeof v === 'number' && v >= min && v <= max;
}

/**
 * Laya 输出字段级校验：
 * intent 枚举、attitude_changes(delta 整数 -10..10、dimension/reason_tag 枚举)、
 * memory_update(type 枚举、salience 0..1)、risk_level 0..1。
 */
export function validateLayaOutput(v: unknown): boolean {
  if (!isRecord(v)) return false;
  if (typeof v.npc_id !== 'string' || v.npc_id.length === 0) return false;
  if (typeof v.action_id !== 'string' || v.action_id.length === 0) return false;
  if (typeof v.intent !== 'string' || !LAYA_INTENTS.includes(v.intent)) return false;
  if (typeof v.dialogue !== 'string' || v.dialogue.trim().length === 0) return false;

  if (!Array.isArray(v.attitude_changes)) return false;
  for (const c of v.attitude_changes) {
    if (!isRecord(c)) return false;
    if (typeof c.target !== 'string') return false;
    if (typeof c.dimension !== 'string' || !ATTITUDE_DIMENSIONS.includes(c.dimension)) return false;
    if (!isIntegerIn(c.delta, -10, 10)) return false;
    if (typeof c.reason_tag !== 'string' || !ALLOWED_REASON_TAGS.includes(c.reason_tag)) return false;
  }

  if (!Array.isArray(v.memory_update)) return false;
  for (const m of v.memory_update) {
    if (!isRecord(m)) return false;
    if (typeof m.type !== 'string' || !MEMORY_TYPES.includes(m.type)) return false;
    if (typeof m.content !== 'string') return false;
    if (!isNumberIn(m.salience, 0, 1)) return false;
  }

  if (v.risk_level !== null && !isNumberIn(v.risk_level, 0, 1)) return false;
  return true;
}

/**
 * EventJudge 输出字段级校验：
 * result.outcome 枚举、impacts.player 结构、impacts.npcs[].fate 枚举等。
 */
export function validateEventJudgeOutput(v: unknown): boolean {
  if (!isRecord(v)) return false;

  const result = v.result;
  if (!isRecord(result)) return false;
  if (typeof result.summary !== 'string') return false;
  if (typeof result.outcome !== 'string' || !OUTCOMES.includes(result.outcome)) return false;

  if (typeof v.reasoning !== 'string') return false;

  const impacts = v.impacts;
  if (!isRecord(impacts)) return false;

  const player = impacts.player;
  if (!isRecord(player)) return false;
  if (!isRecord(player.stat_deltas)) return false;
  if (!Array.isArray(player.ability_changes)) return false;
  if (!Array.isArray(player.new_traits)) return false;
  if (!isRecord(player.moral_record)) return false;

  if (!Array.isArray(impacts.npcs)) return false;
  for (const n of impacts.npcs) {
    if (!isRecord(n)) return false;
    if (typeof n.npc_id !== 'string') return false;
    if (!isRecord(n.stat_deltas)) return false;
    if (typeof n.fate !== 'string' || !FATES.includes(n.fate)) return false;
    if (!Array.isArray(n.attitude_changes_applied)) return false;
  }

  if (!Array.isArray(v.hooks)) return false;
  if (!Array.isArray(v.fate_changes)) return false;
  if (!Array.isArray(v.new_characters)) return false;
  if (!Array.isArray(v.retired_characters)) return false;
  return true;
}

/**
 * 反歧视硬校验（Laya 输出）：
 * delta < 0 且 reason_tag ∈ {gender,region,education,age,marriage} → 拒绝。
 */
export function validateAntiDiscrimination(attitudeChanges: AttitudeChangeLike[]): boolean {
  for (const c of attitudeChanges) {
    if (c.delta < 0 && FORBIDDEN_REASON_TAGS.includes(c.reason_tag)) {
      return false;
    }
  }
  return true;
}
