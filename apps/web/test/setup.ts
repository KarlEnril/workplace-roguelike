import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// globals=false 时 RTL 不会自动 cleanup，这里显式注册，避免 DOM 跨测试累积
afterEach(() => {
  cleanup();
});
