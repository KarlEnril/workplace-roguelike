// LLM 编排服务：解析 JSON、Schema 校验、合规后处理、反歧视校验

import { scanCompliance } from '../../../../packages/shared/src/compliance/compliance';
import {
  validateLayaOutput,
  validateEventJudgeOutput,
  validateAntiDiscrimination,
} from '../../../../packages/shared/src/llm/schemas';
import type { LlmRole, LlmResponse } from './llmProvider';

export function extractJson(text: string): unknown | null {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    /* ignore */
  }
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) {
    try {
      return JSON.parse(fenced[1]);
    } catch {
      /* ignore */
    }
  }
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      /* ignore */
    }
  }
  return null;
}

export interface ProcessedResult {
  valid: boolean;
  rejected?: boolean;
  complianceTier?: 'L1' | 'L2' | 'L3';
  data?: unknown;
  text?: string;
}

/** 对 LLM 输出做：Schema 校验 + 合规后处理 + 反歧视校验 */
export function processOutput(role: LlmRole, response: LlmResponse): ProcessedResult {
  const json = extractJson(response.content);
  if (json === null) {
    return { valid: false, text: response.content };
  }

  const schemaOk =
    role === 'eventjudge' || role === 'reporter' ? validateEventJudgeOutput(json) : validateLayaOutput(json);
  if (!schemaOk) {
    return { valid: false, text: response.content };
  }

  // 反歧视硬校验（Laya 输出）
  if (role === 'laya') {
    const ac = (json as { attitude_changes?: { delta: number; reason_tag: string }[] }).attitude_changes ?? [];
    if (!validateAntiDiscrimination(ac)) {
      return { valid: false, text: response.content };
    }
  }

  // 合规后处理（对 dialogue/description 等文本字段）
  const compliance = scanCompliance(JSON.stringify(json));
  if (compliance.action === 'reject') {
    return { valid: false, rejected: true, complianceTier: 'L3' };
  }

  return { valid: true, complianceTier: compliance.tier, data: json };
}
