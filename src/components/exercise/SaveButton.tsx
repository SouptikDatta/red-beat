import { m } from 'motion/react';
import type { MouseEvent } from 'react';
import { cn } from '@/lib/cn';
import type { Exercise } from '@/lib/types';
import { toast } from '@/stores/toast';
import { useIsFavorite, useWorkouts, type SavedExercise } from '@/stores/workouts';

/** Heart toggle that bookmarks an exercise on this device. */
export function SaveButton({
  exercise,
  className,
  withLabel,
}: {
  exercise: Exercise | SavedExercise;
  className?: string;
  withLabel?: boolean;
}) {
  const saved = useIsFavorite(exercise.id);
  const toggle = useWorkouts((s) => s.toggleFavorite);
  const onClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const now = toggle(exercise);
    toast(now ? 'Saved to My workouts' : 'Removed from saved', now ? 'heart' : 'info');
  };
  const label = saved ? `Remove ${exercise.name} from saved` : `Save ${exercise.name}`;

  if (withLabel) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        aria-label={label}
        className={cn(
          'inline-flex h-11 items-center gap-2 border px-4 font-mono text-[0.72rem] tracking-[0.12em] uppercase transition-colors',
          saved
            ? 'border-brand bg-brand text-white'
            : 'border-line-strong hover:border-brand hover:text-brand',
          className,
        )}
      >
        {saved ? (
          <span className="icon-[ph--heart-straight-fill] size-4" />
        ) : (
          <span className="icon-[ph--heart-straight-bold] size-4" />
        )}
        {saved ? 'Saved' : 'Save'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      title={saved ? 'Saved' : 'Save'}
      className={cn(
        'grid size-9 place-items-center rounded-full backdrop-blur transition-colors',
        saved ? 'bg-brand text-white' : 'bg-black/55 text-white hover:bg-brand',
        className,
      )}
    >
      <m.span
        key={String(saved)}
        initial={{ scale: 0.4 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 18 }}
        className="grid place-items-center"
      >
        {saved ? (
          <span className="icon-[ph--heart-straight-fill] size-4" />
        ) : (
          <span className="icon-[ph--heart-straight-bold] size-4" />
        )}
      </m.span>
    </button>
  );
}
