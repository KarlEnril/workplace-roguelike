import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import type { EndingScores } from '@wr/shared';
import { useGameStore } from '../src/store/gameStore';
import { GameFlow } from '../src/flow/GameFlow';
import { Home } from '../src/pages/Home';

beforeEach(() => {
  useGameStore.getState().restart();
  localStorage.clear();
});

function renderApp(initialPath = '/game') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game" element={<GameFlow />} />
      </Routes>
    </MemoryRouter>,
  );
}

const endingScores: EndingScores = {
  能力: 70, 兴趣: 70, 价值观: 70, 性格: 70, 抗压: 70, 薪资: 70, 稳定性: 70, 道德: 70, 职业前景: 70,
};

describe('里程碑6 边界：从结局页返回菜单', () => {
  it('点击「重新开始」回首页并重置状态', async () => {
    useGameStore.setState({ phase: 'ending', endingScores, endingFit: '适配' });
    renderApp();
    expect(await screen.findByText('结局评价')).toBeInTheDocument();

    fireEvent.click(screen.getByText('重新开始'));

    expect(await screen.findByText('开始游戏')).toBeInTheDocument();
    expect(useGameStore.getState().phase).toBe('menu');
    expect(useGameStore.getState().player).toBeNull();
  });
});

describe('里程碑6 边界：从记者模式返回菜单', () => {
  it('新闻稿页「重新开始」回首页并重置', async () => {
    useGameStore.setState({
      phase: 'news_report',
      reporterScoring: { 客观性: 20, 完整度: 20, 伦理: 20, 洞察: 20 },
    });
    renderApp();
    expect(await screen.findByText('新闻稿')).toBeInTheDocument();

    fireEvent.click(screen.getByText('重新开始'));

    expect(await screen.findByText('开始游戏')).toBeInTheDocument();
    expect(useGameStore.getState().phase).toBe('menu');
    expect(useGameStore.getState().reporterScoring).toBeNull();
  });
});

describe('里程碑6 边界：任意屏幕中途退出', () => {
  it('全局「返回菜单」从创建角色页退出', async () => {
    useGameStore.setState({ phase: 'create_character' });
    renderApp();
    expect(await screen.findByText('返回菜单')).toBeInTheDocument();

    fireEvent.click(screen.getByText('返回菜单'));

    expect(await screen.findByText('开始游戏')).toBeInTheDocument();
    expect(useGameStore.getState().phase).toBe('menu');
  });

  it('全局「返回菜单」从事件页退出（即使无 currentEvent）', async () => {
    useGameStore.setState({ phase: 'event' });
    renderApp();
    expect(await screen.findByText('返回菜单')).toBeInTheDocument();

    fireEvent.click(screen.getByText('返回菜单'));

    expect(await screen.findByText('开始游戏')).toBeInTheDocument();
    expect(useGameStore.getState().phase).toBe('menu');
    expect(useGameStore.getState().currentEvent).toBeNull();
  });
});

describe('里程碑6 边界：从事件页刷新浏览器', () => {
  it('store 重置（模拟刷新）后回首页不白屏', async () => {
    // 刷新后 store 回到初始 menu 状态，但 URL 停留在 /game
    renderApp('/game');
    expect(await screen.findByText('开始游戏')).toBeInTheDocument();
    expect(useGameStore.getState().phase).toBe('menu');
  });
});
