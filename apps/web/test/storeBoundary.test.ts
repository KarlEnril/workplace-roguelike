import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore } from '../src/store/gameStore';

beforeEach(() => {
  useGameStore.getState().restart();
  localStorage.clear();
});

async function driveToJudgeEmployment() {
  const s = useGameStore.getState();
  s.submitCharacter('测试', 'play');
  s.confirmBackground();
  s.chooseRoute('employment');
  expect(useGameStore.getState().phase).toBe('select_company_tier');
  useGameStore.getState().selectCompanyTier('中厂');
  expect(useGameStore.getState().phase).toBe('employment_interview');
  expect(useGameStore.getState().interviewQuestions.length).toBe(8);
  const questions = useGameStore.getState().interviewQuestions;
  for (const q of questions) {
    const best = [...q.options].sort((a, b) => b.score - a.score)[0];
    useGameStore.getState().answerInterview(q.id, best.id);
  }
  await useGameStore.getState().submitEmploymentInterview();
  expect(useGameStore.getState().phase).toBe('judge_employment');
}

describe('里程碑6 边界：状态重置', () => {
  it('restart() 清除全部局内状态并回到菜单', async () => {
    await driveToJudgeEmployment();

    useGameStore.getState().restart();

    const r = useGameStore.getState();
    expect(r.phase).toBe('menu');
    expect(r.player).toBeNull();
    expect(r.npcs).toEqual({});
    expect(r.sharedPool.entries).toEqual([]);
    expect(r.currentEvent).toBeNull();
    expect(r.endingScores).toBeNull();
    expect(r.endingFit).toBeNull();
    expect(r.reporterChoices).toEqual([]);
    expect(r.reporterScoring).toBeNull();
    expect(r.rollCount).toBe(0);
    expect(r.umpFailCount).toBe(0);
    expect(r.busy).toBe(false);
  });
});

describe('里程碑6 边界：防重复提交（busy 守卫）', () => {
  it('异步提交同步进入 busy，二次调用被拦截', async () => {
    await driveToJudgeEmployment();

    const p1 = useGameStore.getState().resolveEmployment('中厂');
    // 同步进入 busy（守卫已上锁）
    expect(useGameStore.getState().busy).toBe(true);
    // busy 期间的第二次调用应被拦截
    const p2 = useGameStore.getState().resolveEmployment('大厂');
    expect(useGameStore.getState().busy).toBe(true);

    await Promise.all([p1, p2]);

    const r = useGameStore.getState();
    expect(r.busy).toBe(false);
    expect(['enter_company', 'choose_route']).toContain(r.phase);
  });

  it('busy=true 时动作直接返回，不改动状态', async () => {
    await driveToJudgeEmployment();
    useGameStore.setState({ busy: true });

    const phaseBefore = useGameStore.getState().phase;
    const resultBefore = useGameStore.getState().employmentResult;
    await useGameStore.getState().resolveEmployment('中厂');

    expect(useGameStore.getState().phase).toBe(phaseBefore);
    expect(useGameStore.getState().employmentResult).toBe(resultBefore);
  });
});
