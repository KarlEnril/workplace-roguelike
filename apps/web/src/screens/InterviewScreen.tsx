import { useGameStore } from '../store/gameStore';

export function InterviewScreen() {
  const phase = useGameStore((s) => s.phase);
  const questions = useGameStore((s) => s.interviewQuestions);
  const answers = useGameStore((s) => s.interviewAnswers);
  const answerInterview = useGameStore((s) => s.answerInterview);
  const submitEmploymentInterview = useGameStore((s) => s.submitEmploymentInterview);
  const submitCivilInterview = useGameStore((s) => s.submitCivilInterview);
  const busy = useGameStore((s) => s.busy);
  const npcs = useGameStore((s) => s.npcs);

  const isCivil = phase === 'civil_interview';
  const interviewer = Object.values(npcs).find((n) => n.role === 'interviewer');
  const submit = isCivil ? submitCivilInterview : submitEmploymentInterview;
  const answeredCount = answers.length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  return (
    <main className="page">
      <h2>{isCivil ? '结构化面试' : '企业面试'}</h2>
      <p className="box">
        面试官：{interviewer?.name ?? '面试官'}　·　请作答 {questions.length} 道题，作答将在共享池中留痕。
      </p>
      <p className="meta">已作答 {answeredCount}/{questions.length}</p>

      {questions.map((q, index) => (
        <section className="box interview-q" key={q.id}>
          <h3>第 {index + 1} 题</h3>
          <p className="interview-q-text">{q.question}</p>
          <div className="interview-options">
            {q.options.map((opt) => {
              const selected = answers.some((a) => a.question_id === q.id && a.option_id === opt.id);
              return (
                <button
                  key={opt.id}
                  className={`btn btn-block interview-option ${selected ? 'selected' : ''}`}
                  onClick={() => answerInterview(q.id, opt.id)}
                  disabled={busy}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <button className="btn btn-primary btn-block" onClick={submit} disabled={busy || !allAnswered}>
        {busy ? '评定中…' : allAnswered ? '提交面试' : `还有 ${questions.length - answeredCount} 题未作答`}
      </button>
    </main>
  );
}
