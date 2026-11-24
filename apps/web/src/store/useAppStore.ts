import { create } from 'zustand';

interface AppState {
  count: number;
  bump: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  count: 0,
  bump: () => set((s) => ({ count: s.count + 1 })),
}));
