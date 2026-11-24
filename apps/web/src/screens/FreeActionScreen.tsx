import { FREE_ACTIONS } from '@wr/shared';
import { useGameStore } from '../store/gameStore';

const INTENT_LABEL: Record<string, string> = {
  support: '支持',
  oppose: '反对',
  neutral: '中立',
  delay: '观望',
  betray: '背离',
  help: '协助',
  watch: '冷眼旁观',
  probe: '试探',
};

export function FreeActionScreen() {
  const currentEvent = useGameStore((s) => s.currentEvent);
  const lastEventNarrative = useGameStore((s) => s.lastEventNarrative);
  const doFreeAction = useGameStore((s) => s.doFreeAction);
  const endFreeAction = useGameStore((s) => s.endFreeAction);
  const busy = useGameStore((s) => s.busy);
  const player = useGameStore((s) => s.player);

  const nameOf = (npcId: string) =>
    currentEvent?.participants.find((p) => p.npc_id === npcId)?.name ?? '同事';

  return (
    <main className="page">
      <h2>自由环节</h2>
      <p className="box">{lastEventNarrative || '事件已处理，你在工位上稍作喘息。'}</p>
      {currentEvent && currentEvent.laya_outputs.length > 0 && (
        <div className="box">
          <h3>同事的反应</h3>
          <ul className="dialogue-list">
            {currentEvent.laya_outputs.map((o, i) => (
              <li key={`${o.npc_id}-${i}`} className={`dialogue-line intent-${o.intent}`}>
                <strong>{nameOf(o.npc_id)}</strong>
                <span className="intent-tag">{INTENT_LABEL[o.intent] ?? o.intent}</span>
                <p>{o.dialogue}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <h3>自由行动（AP {player?.ap.current ?? 0}）</h3>
      {FREE_ACTIONS.map((action) => (
        <button
          key={action.action_id}
          className="btn btn-block"
          onClick={() => doFreeAction(action.action_id)}
          disabled={busy || (player?.ap.current ?? 0) < action.ap_cost}
        >
          {action.label} <span className="meta">（AP {action.ap_cost}）</span>
        </button>
      ))}
      <button className="btn btn-primary btn-block" onClick={endFreeAction} disabled={busy}>
        {busy ? '处理中…' : '结束自由环节，继续'}
      </button>
    </main>
  );
}
