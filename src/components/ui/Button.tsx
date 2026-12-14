import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cn } from '@/lib/cn';

type Variant = 'solid' | 'brand' | 'outline' | 'ghost' | 'inverse';
type Size = 'sm' | 'md' | 'lg';

const base =
  'group/btn relative inline-flex items-center justify-center gap-2 font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] whitespace-nowrap transition-[background-color,color,border-color,transform,box-shadow] duration-200 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 select-none';

const variants: Record<Variant, string> = {
  // Ink on paper / paper on ink, flips with theme.
  solid: 'bg-ink text-bg hover:bg-brand hover:text-white',
  brand: 'bg-brand text-white hover:bg-brand-600 shadow-[0_8px_24px_-10px_rgb(215_20_26/0.8)]',
  outline: 'border border-line-strong text-ink hover:border-brand hover:text-brand',
  ghost: 'text-ink hover:bg-surface-2',
  // White button for dark sections (hero), like the reference "Learn more".
  inverse: 'bg-white text-night hover:bg-brand hover:text-white',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5',
  md: 'h-11 px-5',
  lg: 'h-13 px-7 text-[0.78rem]',
};

interface Common {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant = 'solid',
  size = 'md',
  className,
  children,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = 'solid',
  size = 'md',
  className,
  children,
  ...rest
}: Common & LinkProps) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </Link>
  );
}

/** Square red arrow tile used next to CTAs (reference style). */
export function ArrowTile({
  className,
  direction = 'right',
}: {
  className?: string;
  direction?: 'right' | 'up-right' | 'left';
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-11 shrink-0 place-items-center bg-brand text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover/btn:translate-x-0.5',
        className,
      )}
    >
      {direction === 'right' && <span className="icon-[ph--arrow-right-bold] size-4" />}
      {direction === 'up-right' && <span className="icon-[ph--arrow-up-right-bold] size-4" />}
      {direction === 'left' && <span className="icon-[ph--arrow-left-bold] size-4" />}
    </span>
  );
}

export function IconButton({
  label,
  className,
  children,
  ...rest
}: {
  label: string;
  className?: string;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-200 active:scale-95 disabled:opacity-40',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
