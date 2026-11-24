import { useGameStore } from '../store/gameStore';

export function Milestone3EndScreen() {
  const player = useGameStore((s) => s.player);
  const sharedPool = useGameStore((s) => s.sharedPool);
  const showEnding = useGameStore((s) => s.showEnding);

  return (
    <main className="page">
      <h2>职场生涯告一段落</h2>
      <p>{player?.name} 完成了 8 个职场事件与自由环节。</p>
      <p>共享信息池共记录 {sharedPool.entries.length} 条决策。</p>
      <button className="btn btn-primary" onClick={showEnding}>
        查看结局评价
      </button>
    </main>
  );
}
