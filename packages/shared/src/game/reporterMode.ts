// 记者模式：观察视角/评论/介入 选择 + 新闻稿 4 项评分（各 0-25）

export type ReporterChoice = 'observe_npc' | 'observe_data' | 'comment' | 'intervene';

export interface ReporterScoring {
  客观性: number; // 0-25
  完整度: number; // 0-25
  伦理: number;   // 0-25
  洞察: number;   // 0-25
}

const clamp25 = (n: number): number => Math.max(0, Math.min(25, Math.round(n)));

/**
 * 4 项评分（每项 0-25，对应冻结 A2「4 项各 25 分」）：
 * - 客观性：以可观察事实（数据/NPC）为据，评论属主观、介入属偏袒 → 扣分
 * - 完整度：观察广度（多视角覆盖）
 * - 伦理：基线中性，介入（越界）扣分，数据透明加分
 * - 洞察：评论分析 + 近距离观察
 * 设计原则：各项需「主动挣得」，而非默认满分；介入是硬伤。
 */
export function scoreReporter(choices: ReporterChoice[]): ReporterScoring {
  const observeNpc = choices.filter((c) => c === 'observe_npc').length;
  const observeData = choices.filter((c) => c === 'observe_data').length;
  const comment = choices.filter((c) => c === 'comment').length;
  const intervene = choices.filter((c) => c === 'intervene').length;

  return {
    客观性: clamp25(observeData * 6 + observeNpc * 3 - comment * 4 - intervene * 12),
    完整度: clamp25((observeNpc + observeData) * 6),
    伦理: clamp25(15 + observeData * 3 - intervene * 10),
    洞察: clamp25(comment * 6 + observeNpc * 3),
  };
}

/** 新闻稿总分 = 4 项求和（0-100） */
export function reporterTotal(s: ReporterScoring): number {
  return s.客观性 + s.完整度 + s.伦理 + s.洞察;
}
