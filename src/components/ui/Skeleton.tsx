import { cn } from '@/lib/cn';

/** Shimmering placeholder block (a span, so it is valid inside text and buttons). */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('relative block overflow-hidden bg-surface-2/80 dark:bg-surface-2', className)}
    >
      <span className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/35 to-transparent dark:via-white/[0.06]" />
    </span>
  );
}

export function ExerciseCardSkeleton() {
  return (
    <div className="flex flex-col border border-line bg-surface" aria-hidden>
      <Skeleton className="aspect-square w-full" />
      <div className="flex flex-col gap-3 p-3 sm:p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-4/5" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading exercises"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }, (_, i) => (
        <ExerciseCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Route-level fallback while a lazy page chunk loads. */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page" className="container-x pt-32 pb-24">
      <Skeleton className="mb-4 h-3 w-40" />
      <Skeleton className="mb-3 h-16 w-3/4 max-w-2xl" />
      <Skeleton className="mb-12 h-16 w-1/2 max-w-lg" />
      <GridSkeleton count={4} />
    </div>
  );
}
