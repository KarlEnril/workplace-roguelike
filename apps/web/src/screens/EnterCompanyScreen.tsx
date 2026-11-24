import { useGameStore } from '../store/gameStore';

export function EnterCompanyScreen() {
  const player = useGameStore((s) => s.player);
  const result = useGameStore((s) => s.employmentResult);
  const civilSteps = useGameStore((s) => s.civilSteps);
  const startEvents = useGameStore((s) => s.startEvents);
  const busy = useGameStore((s) => s.busy);

  return (
    <main className="page">
      <h2>已进入企业</h2>
      <p>
        {player?.name}（{player?.mode === 'play' ? '游玩' : '记者'}模式）已入职。
      </p>
      {result && result.success && (
        <p>
          {result.reason}　建议：{result.suggestions.join('、')}
        </p>
      )}
      {civilSteps.length > 0 && <p>考公考编通过：{civilSteps.map((s) => s.stage).join(' → ')}</p>}
      <button className="btn btn-primary" onClick={startEvents} disabled={busy}>
        开始职场生涯（进入事件循环）
      </button>
    </main>
  );
}
