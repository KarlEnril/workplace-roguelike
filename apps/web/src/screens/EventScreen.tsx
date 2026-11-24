import { useGameStore } from '../store/gameStore';

const ROLE_LABEL: Record<string, string> = {
  colleague: '同事',
  boss: '上司',
  subordinate: '下属',
  client: '客户',
};

export function EventScreen() {
  const currentEvent = useGameStore((s) => s.currentEvent);
  const choosePlayerAction = useGameStore((s) => s.choosePlayerAction);
  const eventIndex = useGameStore((s) => s.eventIndex);
  const player = useGameStore((s) => s.player);
  const busy = useGameStore((s) => s.busy);

  if (!currentEvent) return null;

  return (
    <main className="page">
      <h2>
        事件 {eventIndex + 1}/8：{currentEvent.template.title}
      </h2>
      <p className="box">{currentEvent.description}</p>
      <p className="meta">
        参与者：
        {currentEvent.participants.map((p) => `${p.name}(${ROLE_LABEL[p.role] ?? p.role})`).join('、')}
      </p>
      <p className="meta">
        精力 {player?.stats.energy} / 压力 {player?.stats.pressure} / 金钱 {player?.stats.money} / 人脉 {player?.stats.renmai}
      </p>
      <h3>选择你的行动</h3>
      {currentEvent.template.candidate_actions.map((a) => (
        <div key={a.action_id} className="field">
          <button className="btn btn-block" onClick={() => choosePlayerAction(a.action_id)} disabled={busy}>
            {a.label}
          </button>
        </div>
      ))}
    </main>
  );
}
