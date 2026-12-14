import { cn } from '@/lib/cn';

/** "RED BEAT® ------ LABEL" section marker from the reference layouts. */
export function Eyebrow({
  label,
  className,
  invert,
}: {
  label: string;
  className?: string;
  invert?: boolean;
}) {
  return (
    <p className={cn('flex items-center gap-2 eyebrow', className)}>
      <span
        className={cn(
          'font-display text-[0.95rem] tracking-[0.02em]',
          invert ? 'text-white' : 'text-ink',
        )}
      >
        RED BEAT<sup className="text-[0.55em]">®</sup>
      </span>
      <span
        aria-hidden
        className="h-px w-10 border-t border-dashed border-current opacity-50 sm:w-14"
      />
      <span className="text-brand">{label}</span>
    </p>
  );
}
