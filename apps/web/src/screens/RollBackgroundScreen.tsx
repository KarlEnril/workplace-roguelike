import { useState } from 'react';
import type { Education } from '@wr/shared';
import { useGameStore } from '../store/gameStore';

const EDUCATIONS: Education[] = ['专科', '本科', '硕士', '博士', '海归'];

export function RollBackgroundScreen() {
  const player = useGameStore((s) => s.player);
  const rollCount = useGameStore((s) => s.rollCount);
  const manualEditCount = useGameStore((s) => s.manualEditCount);
  const reroll = useGameStore((s) => s.reroll);
  const manualEdit = useGameStore((s) => s.manualEdit);
  const confirm = useGameStore((s) => s.confirmBackground);
  const [editEducation, setEditEducation] = useState<Education>('本科');

  if (!player) return null;
  const bg = player.background;

  return (
    <main className="page">
      <h2>出身</h2>
      <ul className="kv">
        <li>专业：{bg.major}</li>
        <li>学历：{bg.education}</li>
        <li>学校档次：{bg.school_tier}</li>
        <li>比赛经历：{bg.competition}</li>
        <li>科研经历：{bg.research}</li>
        <li>实习经历：{bg.internship}</li>
        <li>家庭支持度：{bg.family_support}</li>
      </ul>
      <p>
        重 roll：{rollCount}/3　|　手动修改：{manualEditCount}/2
      </p>
      <div className="field">
        <button onClick={reroll} disabled={rollCount >= 3}>
          重 roll（剩余 {3 - rollCount} 次）
        </button>
      </div>
      <div className="field">
        <span>手动改学历：</span>
        <select value={editEducation} onChange={(e) => setEditEducation(e.target.value as Education)}>
          {EDUCATIONS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        <button
          onClick={() => manualEdit({ education: editEducation })}
          disabled={manualEditCount >= 2}
        >
          应用（剩余 {2 - manualEditCount} 次）
        </button>
      </div>
      <button className="btn btn-primary" onClick={confirm}>
        确认出身，选择路线
      </button>
    </main>
  );
}
