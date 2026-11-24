import { useGameStore } from '../store/gameStore';

export function ChooseRouteScreen() {
  const chooseRoute = useGameStore((s) => s.chooseRoute);
  const employmentResult = useGameStore((s) => s.employmentResult);
  const umpEffect = useGameStore((s) => s.umpEffect);
  const civilSteps = useGameStore((s) => s.civilSteps);

  const lastCivilFail = [...civilSteps].reverse().find((s) => !s.passed);

  return (
    <main className="page">
      <h2>选择路线</h2>
      {employmentResult && !employmentResult.success && (
        <div className="box warn">
          <p>上次就业失败：{employmentResult.reason}</p>
          <p>建议：{employmentResult.suggestions.join('、')}</p>
        </div>
      )}
      {lastCivilFail && (
        <div className="box warn">
          <p>
            考公考编失败于「{lastCivilFail.stage}」：{lastCivilFail.detail}
          </p>
        </div>
      )}
      {umpEffect > 0 && (
        <p className="warn">往届生效应：-{Math.round(umpEffect * 100)}%（仅影响就业判定）</p>
      )}
      <div className="field">
        <button className="btn btn-primary" onClick={() => chooseRoute('employment')}>就业企业</button>
        <button className="btn" onClick={() => chooseRoute('civil')}>考公考编</button>
      </div>
    </main>
  );
}
