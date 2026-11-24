// 提供商工厂：根据角色与密钥配置构建 HttpLlmProvider

import { HttpLlmProvider, MODEL_REGISTRY, type LlmRole } from './llmProvider';

export function createProvider(role: LlmRole, env: NodeJS.ProcessEnv): HttpLlmProvider {
  const model = MODEL_REGISTRY[role];
  const isGlm = model === 'glm-4.7-flash';
  return new HttpLlmProvider({
    baseUrl: isGlm
      ? (env.GLM_BASE_URL ?? 'https://open.bigmodel.cn/api/paas/v4')
      : (env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com'),
    apiKey: isGlm ? (env.GLM_API_KEY ?? '') : (env.DEEPSEEK_API_KEY ?? ''),
    model,
  });
}
