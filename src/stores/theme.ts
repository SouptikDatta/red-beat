import { useEffect } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeChoice = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: ThemeChoice;
  setTheme: (t: ThemeChoice) => void;
  cycle: () => void;
}

const ORDER: ThemeChoice[] = ['dark', 'light', 'system'];

/** Persisted under `redbeat-theme`; index.html reads it before first paint. */
export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      cycle: () => set({ theme: ORDER[(ORDER.indexOf(get().theme) + 1) % ORDER.length] }),
    }),
    { name: 'redbeat-theme' },
  ),
);

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function apply(theme: ThemeChoice) {
  const dark = theme === 'dark' || (theme === 'system' && media().matches);
  const root = document.documentElement;
  root.classList.add('theme-switching');
  root.classList.toggle('dark', dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? '#0a0a0a' : '#eae8e1');
  requestAnimationFrame(() => root.classList.remove('theme-switching'));
}

/** Keeps <html class="dark"> in sync with the store and the OS setting. */
export function useApplyTheme() {
  const theme = useTheme((s) => s.theme);
  useEffect(() => {
    apply(theme);
    if (theme !== 'system') return;
    const mq = media();
    const onChange = () => apply('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);
}
