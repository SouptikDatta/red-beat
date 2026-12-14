import { useCatalogue } from '@/hooks/useCatalogue';
import { cn, formatNumber } from '@/lib/cn';

const REASONS: Record<string, string> = {
  'no-key': 'API key not configured',
  quota: 'API quota reached',
  auth: 'API key rejected',
  forced: 'demo mode',
};

/** Tells the viewer which dataset is live (transparent for client demos). */
export function DataSourceBadge({ className }: { className?: string }) {
  const { data, isPending, isError } = useCatalogue();
  const live = data?.source === 'exercisedb';
  const label = isPending
    ? 'Connecting…'
    : isError
      ? 'Data unavailable'
      : live
        ? `Live · ExerciseDB${data.photoCount ? ' + open photos' : ''} · ${formatNumber(data.exercises.length)} exercises`
        : `Open dataset · ${formatNumber(data?.exercises.length ?? 0)} exercises`;
  const title = !data
    ? undefined
    : live
      ? data.photoCount
        ? `${formatNumber(data.photoCount)} with unwatermarked photos (free-exercise-db), the rest with ExerciseDB animations`
        : undefined
      : `Using free-exercise-db (${REASONS[data.fallbackReason ?? ''] ?? 'API unavailable'})`;
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-wide uppercase',
        className,
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          isPending
            ? 'animate-pulse bg-white/50'
            : live
              ? 'bg-emerald-400'
              : isError
                ? 'bg-brand'
                : 'bg-amber-400',
        )}
      />
      {label}
    </span>
  );
}
