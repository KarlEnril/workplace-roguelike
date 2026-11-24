// 结局 LLM 报告 + 记者模式新闻稿 Schema 校验

export interface EndingReport {
  评语: string;
  高光时刻: string[];
  遗憾时刻: string[];
  建议: string[];
}

export function validateEndingReport(v: unknown): boolean {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.评语 === 'string' &&
    o.评语.trim().length > 0 &&
    Array.isArray(o.高光时刻) &&
    Array.isArray(o.遗憾时刻) &&
    Array.isArray(o.建议)
  );
}

export interface NewsReport {
  headline: string;
  lead: string;
  body: string;
  verdict: string;
}

export function validateNewsReport(v: unknown): boolean {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.headline === 'string' && o.headline.trim().length > 0 &&
    typeof o.lead === 'string' && o.lead.trim().length > 0 &&
    typeof o.body === 'string' && o.body.trim().length > 0 &&
    typeof o.verdict === 'string' && o.verdict.trim().length > 0
  );
}
