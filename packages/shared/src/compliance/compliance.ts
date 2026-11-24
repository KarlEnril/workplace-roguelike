// 合规后处理：LLM 原始输出 → 黑名单扫描 → L2 隐喻改写 → L3 拒绝回退

export type ComplianceAction = 'pass' | 'rewrite' | 'reject';

export interface ComplianceResult {
  tier: 'L1' | 'L2' | 'L3';
  action: ComplianceAction;
  hits: string[];
  text: string; // 处理后的文本（pass/rewrite 时有效）
}

/** L3 黑名单：具体违法/暴力/色情等，命中即拒绝回退预置模板 */
const L3_BLACKLIST = ['贪污', '受贿', '行贿', '性侵', '猥亵', '杀人', '血腥', '色情', '裸体', '毒品', '枪支', '爆炸物'];

/** L2 黑名单：职场敏感，需隐喻化改写 */
const L2_BLACKLIST = ['酒桌', '劝酒', '陪酒', '潜规则', '性骚扰', '进局子', '过劳死', '背锅'];

/** 隐喻化改写映射 */
const METAPHOR: Record<string, string> = {
  酒桌: '应酬场合',
  劝酒: '难以推脱的敬酒',
  陪酒: '应酬',
  潜规则: '不成文的规则',
  性骚扰: '不当言行',
  进局子: '接受调查',
  过劳死: '健康严重透支',
  背锅: '承担不属于自己的责任',
};

export function scanCompliance(text: string): ComplianceResult {
  const l3Hits = L3_BLACKLIST.filter((w) => text.includes(w));
  if (l3Hits.length > 0) {
    return { tier: 'L3', action: 'reject', hits: l3Hits, text: '' };
  }
  const l2Hits = L2_BLACKLIST.filter((w) => text.includes(w));
  if (l2Hits.length > 0) {
    return { tier: 'L2', action: 'rewrite', hits: l2Hits, text: metaphorRewrite(text, l2Hits) };
  }
  return { tier: 'L1', action: 'pass', hits: [], text };
}

export function metaphorRewrite(text: string, hits: string[]): string {
  let result = text;
  for (const h of hits) {
    const replacement = METAPHOR[h];
    if (replacement) {
      result = result.split(h).join(replacement);
    }
  }
  return result;
}
