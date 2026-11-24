// 事件系统：模板优先 + LLM 桩润色 + 规则结算（里程碑 3 无 EventJudge）

import type { EventType } from '../types/event';
import type { NPCState } from '../types/npc';
import { EVENT_TEMPLATES, type EventTemplate, type PlayerActionOption } from './eventTemplates';
import { generateNpc } from './npcSystem';
import { layaDecide, type LayaOutput } from './layaEngine';
import { createRng, pickWeighted } from './rng';
import { llmStub } from '../llm/stub';

export interface EventInstance {
  event_id: string;
  template: EventTemplate;
  description: string;
  participants: NPCState[];
  player_action: PlayerActionOption | null;
  resolved: boolean;
  success: boolean | null;
  laya_outputs: LayaOutput[];
  narrative: string;
}

export interface EventResolution {
  success: boolean;
  impacts: { energy: number; pressure: number; money: number; renmai: number };
  narrative: string;
  laya_outputs: LayaOutput[];
}

/** 生成事件：按权重从模板池挑选（去重），LLM 桩润色描述 */
export async function createEvent(
  seed: string,
  index: number,
  usedTypes: EventType[],
): Promise<EventInstance> {
  const available = EVENT_TEMPLATES.filter((t) => !usedTypes.includes(t.type));
  const pool = available.length > 0 ? available : EVENT_TEMPLATES;
  const rng = createRng('event:' + seed + ':' + index);
  const template = pickWeighted(
    rng,
    pool.map((t) => [t, t.event_weight] as [EventTemplate, number]),
  );
  const description = await llmStub.polishEvent({ title: template.title, description: template.description });
  const participants = template.participant_roles.map((role) =>
    generateNpc(role, seed + ':' + index + ':' + role),
  );
  return {
    event_id: 'evt_' + index,
    template,
    description,
    participants,
    player_action: null,
    resolved: false,
    success: null,
    laya_outputs: [],
    narrative: '',
  };
}

/** 规则结算（无 EventJudge）：NPC Laya 决策 → 支持/反对计数 → 成功率 → 数值影响 */
export function resolveEvent(
  evt: EventInstance,
  playerAction: PlayerActionOption,
  seed: string,
): EventResolution {
  const laya_outputs = evt.participants.map((npc) =>
    layaDecide({ npc, player_choice: { action_id: playerAction.action_id, tags: playerAction.tags }, seed }),
  );

  const support = laya_outputs.filter((o) => o.intent === 'help' || o.intent === 'support').length;
  const oppose = laya_outputs.filter((o) => o.intent === 'oppose').length;

  const rng = createRng('resolve:' + seed + ':' + evt.event_id);
  const base = 0.6 + support * 0.1 - oppose * 0.15;
  const success = rng() < Math.min(0.95, Math.max(0.1, base));

  const impact = success ? evt.template.success_impact : evt.template.fail_impact;

  return {
    success,
    impacts: {
      energy: impact.energy ?? 0,
      pressure: impact.pressure ?? 0,
      money: impact.money ?? 0,
      renmai: impact.renmai ?? 0,
    },
    narrative: success ? '事件顺利解决。' : '事件处理失当，留下了隐患。',
    laya_outputs,
  };
}
