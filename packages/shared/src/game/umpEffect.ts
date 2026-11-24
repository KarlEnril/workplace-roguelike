// 往届生效应：失败 ≥3 次触发（冻结 D29/B22，仅累计就业失败、仅影响就业成功率）

/**
 * 计算往届生效应惩罚比例（0~0.3）
 * failCount < 3 → 0
 * failCount >= 3 → min(0.30, 0.10 * (failCount - 2))
 */
export function calcUmpEffect(failCount: number): number {
  if (failCount < 3) return 0;
  return Math.min(0.3, 0.1 * (failCount - 2));
}
