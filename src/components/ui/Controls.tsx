import type { ButtonHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** Pill toggle used for filters. */
export function Chip({
  active,
  children,
  count,
  className,
  ...rest
}: {
  active?: boolean;
  children: ReactNode;
  count?: number;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.8rem] font-medium capitalize transition-all duration-200 active:scale-95',
        active
          ? 'border-brand bg-brand text-white shadow-[0_6px_20px_-8px_rgb(215_20_26/0.9)]'
          : 'border-line-strong text-ink hover:border-ink',
        className,
      )}
      {...rest}
    >
      {children}
      {count !== undefined && (
        <span className={cn('font-mono text-[0.68rem]', active ? 'text-white/75' : 'text-muted')}>
          {count}
        </span>
      )}
    </button>
  );
}

/** Small static tag (target muscle, equipment…). */
export function Tag({
  children,
  tone = 'default',
  className,
}: {
  children: ReactNode;
  tone?: 'default' | 'brand' | 'dark';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.68rem] font-medium tracking-wide capitalize',
        tone === 'default' && 'bg-surface-2 text-ink',
        tone === 'brand' && 'bg-brand/12 text-brand dark:bg-brand/20 dark:text-brand-400',
        tone === 'dark' && 'bg-black/70 text-white backdrop-blur',
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Styled native <select> (best mobile UX + accessibility for free). */
export function Select({
  label,
  className,
  children,
  ...rest
}: {
  label: string;
  className?: string;
  children: ReactNode;
} & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={cn('relative flex min-w-0 flex-col gap-1.5', className)}>
      <span className="eyebrow text-muted">{label}</span>
      <span className="relative">
        <select
          className="h-11 w-full appearance-none truncate border border-line-strong bg-surface pr-9 pl-3.5 text-sm capitalize transition-colors outline-none hover:border-ink focus-visible:border-brand"
          {...rest}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute top-1/2 right-3 icon-[ph--caret-down-bold] size-3.5 -translate-y-1/2 text-muted" />
      </span>
    </label>
  );
}

/** Segmented control (radio group). */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <fieldset className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <legend className="mb-1.5 eyebrow text-muted">{label}</legend>
      <div role="radiogroup" className="flex w-full border border-line-strong bg-surface p-1">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={cn(
                'h-9 flex-1 px-2 text-xs font-semibold tracking-wide whitespace-nowrap capitalize transition-colors duration-200',
                active ? 'bg-ink text-bg' : 'text-muted hover:text-ink',
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center border border-dashed border-line-strong px-6 py-16 text-center">
      <div className="mb-5 grid size-16 place-items-center rounded-full bg-brand/10 text-brand">
        {icon}
      </div>
      <h3 className="mb-2 display text-3xl">{title}</h3>
      {children && <p className="mb-6 max-w-md text-sm text-muted">{children}</p>}
      {action}
    </div>
  );
}

/** Difficulty as three bars. */
export function DifficultyMeter({
  level,
  className,
  compact,
}: {
  level: 'beginner' | 'intermediate' | 'advanced';
  className?: string;
  /** Hide the text label on small screens. */
  compact?: boolean;
}) {
  const n = level === 'beginner' ? 1 : level === 'intermediate' ? 2 : 3;
  return (
    <span
      className={cn('inline-flex items-center gap-1.5', className)}
      title={`Difficulty: ${level}`}
    >
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn('w-1 rounded-full', i <= n ? 'bg-brand' : 'bg-line-strong')}
            style={{ height: 4 + i * 3 }}
          />
        ))}
      </span>
      <span className={cn('text-[0.7rem] text-muted capitalize', compact && 'max-sm:sr-only')}>
        {level}
      </span>
    </span>
  );
}
