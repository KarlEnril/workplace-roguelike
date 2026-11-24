// 真实 LLM 提供商（DeepSeek / GLM），支持非流式与 SSE 流式

export type LlmRole = 'laya' | 'eventjudge' | 'reporter' | 'fallback';

export const MODEL_REGISTRY = {
  laya: 'deepseek-flash',
  eventjudge: 'deepseek-v4-pro',
  reporter: 'deepseek-flash',
  fallback: 'glm-4.7-flash',
} as const;

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmPayload {
  messages: LlmMessage[];
  max_tokens?: number;
  temperature?: number;
}

export interface LlmResponse {
  content: string;
  reasoning?: string;
  model: string;
  finish_reason?: string;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
}

export class LlmApiError extends Error {
  constructor(public status: number, public body: string) {
    super(`LLM API ${status}: ${body}`);
    this.name = 'LlmApiError';
  }
}

export interface ProviderConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  timeoutMs?: number;
}

export class HttpLlmProvider {
  constructor(private cfg: ProviderConfig) {}

  private buildBody(payload: LlmPayload, stream: boolean) {
    return JSON.stringify({
      model: this.cfg.model,
      messages: payload.messages,
      max_tokens: payload.max_tokens ?? 1000,
      temperature: payload.temperature ?? 0.7,
      stream,
    });
  }

  private buildHeaders() {
    return {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.cfg.apiKey,
    };
  }

  async complete(payload: LlmPayload): Promise<LlmResponse> {
    const res = await fetch(this.cfg.baseUrl + '/chat/completions', {
      method: 'POST',
      headers: this.buildHeaders(),
      body: this.buildBody(payload, false),
      signal: AbortSignal.timeout(this.cfg.timeoutMs ?? 20000),
    });
    if (!res.ok) {
      throw new LlmApiError(res.status, await res.text());
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string; reasoning_content?: string }; finish_reason?: string }[];
      model?: string;
      usage?: LlmResponse['usage'];
    };
    const msg = json.choices?.[0]?.message ?? {};
    return {
      content: typeof msg.content === 'string' ? msg.content : '',
      reasoning: typeof msg.reasoning_content === 'string' ? msg.reasoning_content : undefined,
      model: json.model ?? this.cfg.model,
      finish_reason: json.choices?.[0]?.finish_reason,
      usage: json.usage,
    };
  }

  async completeStream(
    payload: LlmPayload,
    onDelta: (delta: { reasoning?: string; content?: string }) => void,
  ): Promise<LlmResponse> {
    const res = await fetch(this.cfg.baseUrl + '/chat/completions', {
      method: 'POST',
      headers: this.buildHeaders(),
      body: this.buildBody(payload, true),
      signal: AbortSignal.timeout(this.cfg.timeoutMs ?? 20000),
    });
    if (!res.ok || !res.body) {
      throw new LlmApiError(res.status, await res.text());
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let content = '';
    let reasoning = '';
    let buffer = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const data = trimmed.slice(5).trim();
        if (data === '[DONE]') continue;
        try {
          const json = JSON.parse(data);
          const delta = json.choices?.[0]?.delta ?? {};
          if (typeof delta.reasoning_content === 'string') {
            reasoning += delta.reasoning_content;
            onDelta({ reasoning: delta.reasoning_content });
          }
          if (typeof delta.content === 'string') {
            content += delta.content;
            onDelta({ content: delta.content });
          }
        } catch {
          // 忽略无法解析的行
        }
      }
    }
    return { content, reasoning: reasoning || undefined, model: this.cfg.model };
  }
}
