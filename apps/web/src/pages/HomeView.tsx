interface HomeViewProps {
  onStart?: () => void;
  companyCount?: number;
  backgroundRows?: number;
}

/** 首页纯展示组件：无 hooks / 无 store / 无 router 依赖，可被 SSR 预渲染 */
export function HomeView({ onStart, companyCount, backgroundRows }: HomeViewProps) {
  return (
    <>
      <header className="topbar">
        <span className="brand">职场肉鸽</span>
      </header>
      <main className="page">
        <h1>职场肉鸽</h1>
        <p className="subtitle">一次重来的职场人生，每一次抉择都算数。</p>
        <button className="btn btn-primary btn-lg" onClick={onStart}>
          开始游戏
        </button>

        <section className="box">
          <h2>这是一款怎样的游戏？</h2>
          <p>
            职场肉鸽是一款网页肉鸽类职场体验游戏。你将从随机出身与专业开始，选择就业企业或考公考编，
            经历面试、入职、事件抉择与自由行动，最终走向属于自己的结局评价。每一次选择都会真实影响
            你的能力、人脉、压力、道德记录与职业前景。
          </p>
        </section>

        <section className="box">
          <h2>游戏流程</h2>
          <ol className="flow-list">
            <li>创建角色与出身：roll 出学历、学校、专业与经历</li>
            <li>选择路线：就业企业（选档次 → 面试 → 投递）或考公考编（岗位 → 笔试 → 面试 → 政审）</li>
            <li>入职后的职场事件循环：8 个事件，每个事件都要在同事的反应中做出抉择</li>
            <li>结局评价：9 个维度综合评价你的这一年</li>
          </ol>
        </section>

        <section className="box">
          <h2>特色</h2>
          <p>
            面试题目贴合你的专业，企业档次决定难度与面试官风格；NPC 同事会根据性格与立场对你的行为
            做出不同反应；支持记者模式，从旁观视角观察并记录职场百态。
          </p>
        </section>

        <p className="meta">
          已载入 {companyCount ?? 40} 家企业 · {backgroundRows ?? 12} 条出身概率
        </p>
      </main>
    </>
  );
}
