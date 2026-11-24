import { renderToString } from 'react-dom/server';
import { HomeView } from './pages/HomeView';

/** 供构建时预渲染调用：把首页渲染为静态 HTML（无 router/store 依赖） */
export function renderStaticHome(): string {
  return renderToString(<HomeView />);
}
