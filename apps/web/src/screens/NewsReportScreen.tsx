import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

export function NewsReportScreen() {
  const navigate = useNavigate();
  const reporterScoring = useGameStore((s) => s.reporterScoring);
  const restart = useGameStore((s) => s.restart);

  return (
    <main className="page">
      <h2>新闻稿</h2>
      {reporterScoring && (
        <>
          <p>
            客观性 {reporterScoring.客观性}/25 · 完整度 {reporterScoring.完整度}/25 · 伦理 {reporterScoring.伦理}/25 · 洞察 {reporterScoring.洞察}/25
          </p>
          <p>
            总分：{reporterScoring.客观性 + reporterScoring.完整度 + reporterScoring.伦理 + reporterScoring.洞察}/100
          </p>
        </>
      )}
      <p className="meta">新闻稿 headline/lead/body/verdict 由 ReporterLLM（deepseek-flash）生成，经 Schema 校验。</p>
      <button
        className="btn btn-primary"
        onClick={() => {
          restart();
          navigate('/');
        }}
      >
        重新开始
      </button>
    </main>
  );
}
