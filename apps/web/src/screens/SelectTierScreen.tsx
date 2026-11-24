import { useGameStore } from '../store/gameStore';

const TIERS = [
  { value: '大厂', desc: '竞争激烈 · 压力面 · 高薪高压' },
  { value: '外企', desc: '流程规范 · 压力面 · 重视背景' },
  { value: '中厂', desc: '稳健成长 · 稳健面 · 能力优先' },
  { value: '国企', desc: '稳定务实 · 稳健面 · 论资历' },
  { value: '小厂', desc: '灵活务实 · 务实面 · 一人多岗' },
  { value: '创业公司', desc: '高风险高回报 · 务实面 · 节奏快' },
];

export function SelectTierScreen() {
  const selectCompanyTier = useGameStore((s) => s.selectCompanyTier);
  const selected = useGameStore((s) => s.selectedCompanyTier);
  const player = useGameStore((s) => s.player);

  return (
    <main className="page">
      <h2>选择目标企业档次</h2>
      <p className="box">
        你的专业是「{player?.background.major ?? '未知'}」。企业档次决定面试题的难度与面试官风格，选好后进入面试。
      </p>
      <div className="tier-list">
        {TIERS.map((t) => (
          <button
            key={t.value}
            className={`btn btn-block tier-option ${selected === t.value ? 'selected' : ''}`}
            onClick={() => selectCompanyTier(t.value)}
          >
            <strong>{t.value}</strong>
            <span className="meta">{t.desc}</span>
          </button>
        ))}
      </div>
      <p className="meta">提示：面试未通过会回到这里，可重新选择档次。</p>
    </main>
  );
}
