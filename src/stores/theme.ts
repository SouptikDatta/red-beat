import { useEffect } from 'react';
import { flushSync } from 'react-dom';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeChoice = 'light' | 'dark';

/** Where the switch was triggered from, so the reveal can grow out of it. */
export type ThemeOrigin = { x: number; y: number };

interface ThemeState {
  theme: ThemeChoice;
  setTheme: (t: ThemeChoice, origin?: ThemeOrigin) => void;
  toggle: (origin?: ThemeOrigin) => void;
}

const osTheme = (): ThemeChoice =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';

function paint(theme: ThemeChoice) {
  const dark = theme === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? '#0a0a0a' : '#eae8e1');
}

/**
 * Swap themes with a circular reveal (View Transitions API), falling back to
 * a short colour cross-fade where that API is missing.
 */
function switchTheme(update: () => void, next: ThemeChoice, origin?: ThemeOrigin) {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    update();
    paint(next);
    return;
  }

  if (!document.startViewTransition) {
    root.classList.add('theme-fading');
    update();
    paint(next);
    window.setTimeout(() => root.classList.remove('theme-fading'), 450);
    return;
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? 0;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  // Freeze CSS transitions so the new snapshot is the finished theme.
  root.classList.add('theme-switching');
  const vt = document.startViewTransition(() => {
    flushSync(update);
    paint(next);
  });
  vt.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 650,
          easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    )
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove('theme-switching'));
}

/** Persisted under `redbeat-theme`; index.html reads it before first paint. */
export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      // First visit follows the OS; after that the visitor's pick sticks.
      theme: osTheme(),
      setTheme: (theme, origin) => {
        if (theme === get().theme) return;
        switchTheme(() => set({ theme }), theme, origin);
      },
      toggle: (origin) => get().setTheme(get().theme === 'dark' ? 'light' : 'dark', origin),
    }),
    {
      name: 'redbeat-theme',
      version: 1,
      // v0 had a third "system" option: resolve it to whatever the OS uses now.
      migrate: (persisted) => {
        const t = (persisted as { theme?: string } | undefined)?.theme;
        return { theme: t === 'light' || t === 'dark' ? t : osTheme() } as ThemeState;
      },
    },
  ),
);

/** Keeps <html class="dark"> in sync with the store (e.g. on first load). */
export function useApplyTheme() {
  const theme = useTheme((s) => s.theme);
  useEffect(() => paint(theme), [theme]);
}

/** Centre of the clicked element, used as the reveal origin. */
export const originOf = (el: Element): ThemeOrigin => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
