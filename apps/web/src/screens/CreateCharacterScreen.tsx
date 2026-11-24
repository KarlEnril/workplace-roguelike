import { useState } from 'react';
import type { Mode } from '@wr/shared';
import { useGameStore } from '../store/gameStore';

export function CreateCharacterScreen() {
  const submit = useGameStore((s) => s.submitCharacter);
  const [name, setName] = useState('');
  const [mode, setMode] = useState<Mode>('play');
  const [error, setError] = useState('');

  const onSubmit = () => {
    const n = name.trim();
    if (!n) {
      setError('请输入名称');
      return;
    }
    if (n.length > 20) {
      setError('名称过长（不超过 20 字）');
      return;
    }
    submit(n, mode);
  };

  return (
    <main className="page">
      <h2>创建角色</h2>
      <div className="field">
        <label>名称：</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="请输入玩家名称" />
      </div>
      <div className="field">
        <span>模式：</span>
        <label>
          <input type="radio" checked={mode === 'play'} onChange={() => setMode('play')} /> 游玩模式
        </label>
        <label>
          <input type="radio" checked={mode === 'reporter'} onChange={() => setMode('reporter')} /> 记者模式
        </label>
      </div>
      {error && <p className="warn">{error}</p>}
      <button className="btn btn-primary" onClick={onSubmit}>
        确认，生成出身
      </button>
    </main>
  );
}
