import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

export function EndingScreen() {
  const navigate = useNavigate();
  const player = useGameStore((s) => s.player);
  const endingScores = useGameStore((s) => s.endingScores);
  const endingFit = useGameStore((s) => s.endingFit);
  const restart = useGameStore((s) => s.restart);

  if (!endingScores) return null;

  const items: Array<[string, number]> = [
    ['能力', endingScores.能力],
    ['兴趣', endingScores.兴趣],
    ['价值观', endingScores.价值观],
    ['性格', endingScores.性格],
    ['抗压', endingScores.抗压],
    ['薪资', endingScores.薪资],
    ['稳定性', endingScores.稳定性],
    ['道德', endingScores.道德],
    ['职业前景', endingScores.职业前景],
  ];

  return (
    <main className="page">
      <h2>结局评价</h2>
      <div className="fit-hero">
        <div className="label">{player?.name} 的职业适配度</div>
        <div className="value">{endingFit}</div>
      </div>
      <h3>九维评分</h3>
      <div>
        {items.map(([k, v]) => (
          <div key={k} className="score">
            <span>{k}</span>
            <div className="bar">
              <i style={{ width: `${v}%` }} />
            </div>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <p className="meta">结局评语 / 高光 / 遗憾 / 建议由 ReporterLLM 生成（deepseek-flash，Schema 校验）。</p>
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
