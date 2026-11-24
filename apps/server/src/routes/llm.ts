import type { FastifyInstance, FastifyReply } from 'fastify';
import { LLM_ERROR_CODE } from '../../../../packages/shared/src/errors/errorCodes';
import { createProvider } from '../services/providerFactory';
import { processOutput } from '../services/llmService';
import { buildCacheKey, InMemoryCache } from '../services/cache';
import { type LlmPayload, type LlmResponse, type LlmRole } from '../services/llmProvider';

const ROLES: LlmRole[] = ['laya', 'eventjudge', 'reporter', 'fallback'];

interface LlmBody {
  event_id?: string;
  player_choice?: unknown;
  messages?: { role: 'system' | 'user' | 'assistant'; content: string }[];
  max_tokens?: number;
  temperature?: number;
}

/** 调用 + 重试 1 次 + 降级到 fallback */
async function callWithRetry(role: LlmRole, payload: LlmPayload): Promise<LlmResponse | null> {
  const provider = createProvider(role, process.env);
  try {
    return await provider.complete(payload);
  } catch {
    try {
      return await provider.complete(payload);
    } catch {
      if (role !== 'fallback') {
        try {
          const fb = createProvider('fallback', process.env);
          return await fb.complete(payload);
        } catch {
          return null;
        }
      }
      return null;
    }
  }
}

async function handleStream(reply: FastifyReply, payload: LlmPayload): Promise<void> {
  reply.raw.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  const provider = createProvider('eventjudge', process.env);
  try {
    const res = await provider.completeStream(payload, (delta) => {
      reply.raw.write(`data: ${JSON.stringify(delta)}\n\n`);
    });
    reply.raw.write(`data: ${JSON.stringify({ done: true, content: res.content })}\n\n`);
    reply.raw.end();
  } catch {
    reply.raw.write(`data: ${JSON.stringify({ error: LLM_ERROR_CODE.INSUFFICIENT_BALANCE })}\n\n`);
    reply.raw.end();
  }
}

export async function llmRoutes(app: FastifyInstance): Promise<void> {
  const cache = new InMemoryCache();

  app.post<{ Params: { role: string }; Body: LlmBody }>('/llm/:role', async (req, reply) => {
    const { role } = req.params as { role: string };
    if (!ROLES.includes(role as LlmRole)) {
      return reply.code(400).send({ ok: false, error: LLM_ERROR_CODE.SCHEMA_INVALID, message: 'invalid_role' });
    }
    const body = req.body ?? {};
    const payload: LlmPayload = {
      messages: body.messages ?? [],
      max_tokens: body.max_tokens ?? (role === 'eventjudge' ? 4000 : 2000),
      temperature: body.temperature,
    };

    // 缓存（仅 event_id + player_choice_hash）
    const cacheKey = body.event_id ? buildCacheKey(body.event_id, body.player_choice) : null;
    if (cacheKey) {
      const cached = cache.get(cacheKey);
      if (cached) {
        return reply.send({ ok: true, cached: true, result: cached });
      }
    }

    // SSE 流式（EventJudge reasoning）
    if (role === 'eventjudge') {
      await handleStream(reply, payload);
      return reply;
    }

    // 非流式 + 重试 + 降级
    const result = await callWithRetry(role as LlmRole, payload);
    if (!result) {
      return reply.code(502).send({
        ok: false,
        error: LLM_ERROR_CODE.INSUFFICIENT_BALANCE,
        message: 'LLM 不可用（主模型与降级模型均失败）',
      });
    }

    const processed = processOutput(role as LlmRole, result);
    if (!processed.valid) {
      // Schema/反歧视校验失败：重试 1 次
      const retry = await callWithRetry(role as LlmRole, payload);
      if (retry) {
        const p2 = processOutput(role as LlmRole, retry);
        if (p2.valid && !p2.rejected) {
          if (cacheKey) cache.set(cacheKey, p2.data, 10 * 60 * 1000);
          return reply.send({ ok: true, result: p2.data, complianceTier: p2.complianceTier });
        }
      }
      return reply.code(502).send({
        ok: false,
        error: LLM_ERROR_CODE.SCHEMA_INVALID,
        message: '输出未通过 Schema 校验',
        fallback: 'rule_engine',
      });
    }

    if (processed.rejected) {
      return reply.send({ ok: true, rejected: true, tier: 'L3', fallback_text: '（合规）内容命中 L3 黑名单，已回退预置模板' });
    }

    if (cacheKey) cache.set(cacheKey, processed.data, 10 * 60 * 1000);
    return reply.send({ ok: true, result: processed.data, complianceTier: processed.complianceTier });
  });
}
