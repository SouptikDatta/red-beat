import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useTheme, type ThemeChoice } from '@/stores/theme';

const LABEL: Record<ThemeChoice, string> = { dark: 'Dark', light: 'Light', system: 'System' };

/** Cycles dark → light → system. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme((s) => s.theme);
  const cycle = useTheme((s) => s.cycle);
  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Theme: ${LABEL[theme]}. Click to change.`}
      title={`Theme: ${LABEL[theme]}`}
      className={cn(
        'relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full transition-colors duration-200 hover:bg-white/10',
        className,
      )}
    >
      <span key={theme} className="grid animate-fade-in place-items-center">
        {theme === 'dark' && <span className="icon-[ph--moon-stars-bold] size-[1.15rem]" />}
        {theme === 'light' && <span className="icon-[ph--sun-bold] size-[1.15rem]" />}
        {theme === 'system' && <span className="icon-[ph--circle-half-bold] size-[1.15rem]" />}
      </span>
    </button>
  );
}

/** Explicit three-way picker (mobile menu / footer). */
export function ThemePicker({ className }: { className?: string }) {
  const theme = useTheme((s) => s.theme);
  const setTheme = useTheme((s) => s.setTheme);
  const options: { value: ThemeChoice; icon: ReactNode }[] = [
    { value: 'light', icon: <span className="icon-[ph--sun-bold] size-4" /> },
    { value: 'dark', icon: <span className="icon-[ph--moon-stars-bold] size-4" /> },
    { value: 'system', icon: <span className="icon-[ph--circle-half-bold] size-4" /> },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className={cn('inline-flex rounded-full border border-white/15 p-1', className)}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={theme === o.value}
          onClick={() => setTheme(o.value)}
          className={cn(
            'flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors',
            theme === o.value ? 'bg-white text-night' : 'text-white/70 hover:text-white',
          )}
        >
          {o.icon}
          {LABEL[o.value]}
        </button>
      ))}
    </div>
  );
}
