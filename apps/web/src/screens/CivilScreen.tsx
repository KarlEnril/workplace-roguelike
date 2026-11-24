import { useGameStore } from '../store/gameStore';

export function CivilScreen() {
  const phase = useGameStore((s) => s.phase);
  const steps = useGameStore((s) => s.civilSteps);
  const civilSelect = useGameStore((s) => s.civilSelect);
  const civilWritten = useGameStore((s) => s.civilWritten);
  const civilReview = useGameStore((s) => s.civilReview);
  const interviewFeedback = useGameStore((s) => s.interviewFeedback);
  const busy = useGameStore((s) => s.busy);

  return (
    <main className="page">
      <h2>考公考编</h2>
      <ul className="steps">
        {steps.map((s, i) => (
          <li key={i} className={s.passed ? 'ok' : 'no'}>
            <span className="step-dot" />
            <div className="stage">
              <div>{s.stage}</div>
              <div className="detail">{s.detail}</div>
            </div>
            <span className="state">{s.passed ? '通过' : '未通过'}</span>
          </li>
        ))}
      </ul>
      {phase === 'civil_select_position' && (
        <button className="btn btn-primary" onClick={civilSelect}>
          开始岗位匹配
        </button>
      )}
      {interviewFeedback && (
        <div className="box">
          <p>{interviewFeedback.summary}</p>
          <p className="meta">建议：{interviewFeedback.suggestions.join('；')}</p>
        </div>
      )}
      {phase === 'civil_written' && (
        <button className="btn btn-primary" onClick={civilWritten}>
          进入笔试
        </button>
      )}
      {phase === 'civil_political_review' && (
        <button className="btn btn-primary" onClick={civilReview}>
          进入政审
        </button>
      )}
    </main>
  );
}
