import { readVisibleEntries } from '@wr/shared';
import { useGameStore } from '../store/gameStore';

export function ReporterScreen() {
  const choices = useGameStore((s) => s.reporterChoices);
  const doReporterChoice = useGameStore((s) => s.doReporterChoice);
  const finishReporter = useGameStore((s) => s.finishReporter);
  const sharedPool = useGameStore((s) => s.sharedPool);
  const interviewRecords = readVisibleEntries(sharedPool, 'reporter').filter((e) => e.tags.includes('interview'));

  return (
    <main className="page">
      <h2>记者模式 · 观察</h2>
      <p>你以旁观者身份观察职场事件（记者模式共 4 个事件，此处为观察环节）。</p>
      <p className="meta">已做选择：{choices.length} 次</p>
      <h3>面试留痕（共享池观察）</h3>
      {interviewRecords.length > 0 ? (
        <ul className="kv">
          {interviewRecords.map((e) => (
            <li key={e.id}>
              <span>{e.action_summary}</span>
              <span>{e.tags.filter((t) => t !== 'interview').join('、') || '中性'}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="meta">暂无面试记录。</p>
      )}
      <div className="field">
        <button onClick={() => doReporterChoice('observe_npc')}>观察某个 NPC</button>
        <button onClick={() => doReporterChoice('observe_data')}>观察数据</button>
        <button onClick={() => doReporterChoice('comment')}>写下评论</button>
        <button onClick={() => doReporterChoice('intervene')}>介入提示（有限次）</button>
      </div>
      <button className="btn btn-primary" onClick={finishReporter}>
        完成观察，生成新闻稿
      </button>
    </main>
  );
}
