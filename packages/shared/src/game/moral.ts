// 道德标签 → 效价值（规则引擎计算，不交 LLM 自由判定）

const TAG_VALENCE: Record<string, number> = {
  loyalty: 0.5,
  integrity: 0.5,
  helpful: 0.4,
  honest: 0.4,
  diligent: 0.3,
  healthy: 0.1,
  social: 0.1,
  selfish: -0.4,
  betrayal: -0.6,
  dishonest: -0.5,
  sabotage: -0.6,
  lazy: -0.2,
  risky: -0.1,
};

export function moralValenceFromTags(tags: string[]): number {
  const sum = tags.reduce((s, t) => s + (TAG_VALENCE[t] ?? 0), 0);
  return Math.max(-1, Math.min(1, sum));
}
