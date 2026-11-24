// LLM 错误码表（补充#3：超时/限流/Schema失败/审核拒绝/余额不足 处理策略）

export const LLM_ERROR_CODE = {
  TIMEOUT: 'LLM_TIMEOUT',
  RATE_LIMITED: 'LLM_RATE_LIMITED',
  SCHEMA_INVALID: 'LLM_SCHEMA_INVALID',
  CONTENT_REJECTED: 'LLM_CONTENT_REJECTED',
  INSUFFICIENT_BALANCE: 'LLM_INSUFFICIENT_BALANCE',
} as const;

export type LlmErrorCode = (typeof LLM_ERROR_CODE)[keyof typeof LLM_ERROR_CODE];

export interface LlmErrorHandling {
  code: LlmErrorCode;
  retryable: boolean;
  max_retries: number;
  fallback: string;
}

export const LLM_ERROR_HANDLING: Record<LlmErrorCode, LlmErrorHandling> = {
  LLM_TIMEOUT: {
    code: 'LLM_TIMEOUT',
    retryable: true,
    max_retries: 1,
    fallback: '规则引擎默认决策 / 模板文本',
  },
  LLM_RATE_LIMITED: {
    code: 'LLM_RATE_LIMITED',
    retryable: true,
    max_retries: 2,
    fallback: '切换降级模型 GLM-4.7-Flash',
  },
  LLM_SCHEMA_INVALID: {
    code: 'LLM_SCHEMA_INVALID',
    retryable: true,
    max_retries: 2,
    fallback: '重试失败回退预置模板',
  },
  LLM_CONTENT_REJECTED: {
    code: 'LLM_CONTENT_REJECTED',
    retryable: false,
    max_retries: 0,
    fallback: '隐喻化改写或回退预置模板',
  },
  LLM_INSUFFICIENT_BALANCE: {
    code: 'LLM_INSUFFICIENT_BALANCE',
    retryable: false,
    max_retries: 0,
    fallback: '切换免费降级模型 GLM-4.7-Flash',
  },
};
