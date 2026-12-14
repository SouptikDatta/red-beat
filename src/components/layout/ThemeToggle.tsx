import { cn } from '@/lib/cn';
import { originOf, useTheme, type ThemeChoice } from '@/stores/theme';

const LABEL: Record<ThemeChoice, string> = { dark: 'Dark', light: 'Light' };

/** Flips between dark and light. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme((s) => s.theme);
  const toggle = useTheme((s) => s.toggle);
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={(e) => toggle(originOf(e.currentTarget))}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={cn(
        'relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full transition-colors duration-200 hover:bg-white/10',
        className,
      )}
    >
      <span key={theme} className="grid animate-fade-in place-items-center">
        {theme === 'dark' ? (
          <span className="icon-[ph--moon-stars-bold] size-[1.15rem]" />
        ) : (
          <span className="icon-[ph--sun-bold] size-[1.15rem]" />
        )}
      </span>
    </button>
  );
}

/** Explicit light / dark picker (mobile menu / footer). */
export function ThemePicker({ className }: { className?: string }) {
  const theme = useTheme((s) => s.theme);
  const setTheme = useTheme((s) => s.setTheme);
  const options: { value: ThemeChoice; icon: string }[] = [
    { value: 'light', icon: 'icon-[ph--sun-bold]' },
    { value: 'dark', icon: 'icon-[ph--moon-stars-bold]' },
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
          onClick={(e) => setTheme(o.value, originOf(e.currentTarget))}
          className={cn(
            'flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-300',
            theme === o.value ? 'bg-white text-night' : 'text-white/70 hover:text-white',
          )}
        >
          <span className={cn(o.icon, 'size-4')} />
          {LABEL[o.value]}
        </button>
      ))}
    </div>
  );
}
