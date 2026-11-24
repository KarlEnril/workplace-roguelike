import { useGameStore } from '../store/gameStore';

export function EmploymentScreen() {
  const resolve = useGameStore((s) => s.resolveEmployment);
  const umpFailCount = useGameStore((s) => s.umpFailCount);
  const umpEffect = useGameStore((s) => s.umpEffect);
  const interviewFeedback = useGameStore((s) => s.interviewFeedback);
  const interview = useGameStore((s) => s.player?.interview);
  const tier = useGameStore((s) => s.selectedCompanyTier);
  const busy = useGameStore((s) => s.busy);

  return (
    <main className="page">
      <h2>投递判定</h2>
      {interviewFeedback && (
        <div className="box">
          <p>{interviewFeedback.summary}</p>
          <p className="meta">建议：{interviewFeedback.suggestions.join('；')}</p>
          <p className="meta">面试分 {interview?.score ?? 60} 已按 ±15% 加权到本次投递成功率。</p>
        </div>
      )}
      <p className="box">
        目标企业档次：<strong>{tier}</strong>
      </p>
      <p>
        已失败 {umpFailCount} 次
        {umpEffect > 0 && `（往届生 -${Math.round(umpEffect * 100)}%）`}
      </p>
      <button className="btn btn-primary btn-block" onClick={() => resolve(tier)} disabled={busy}>
        {busy ? '判定中…' : '投递简历并判定结果'}
      </button>
    </main>
  );
}
