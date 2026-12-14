import { Link } from 'react-router';
import { DifficultyMeter, Tag } from '@/components/ui/Controls';
import { cn } from '@/lib/cn';
import { BODY_PART_INFO, targetLabel } from '@/lib/muscles';
import type { Exercise } from '@/lib/types';
import { ExerciseMedia } from './ExerciseMedia';
import { SaveButton } from './SaveButton';

export function ExerciseCard({
  exercise,
  className,
  priority,
}: {
  exercise: Exercise;
  className?: string;
  priority?: boolean;
}) {
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col border border-line bg-surface transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_24px_48px_-24px_rgb(0_0_0/0.45)]',
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden border-b border-line">
        <div className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
          <ExerciseMedia media={exercise.media} alt={exercise.name} priority={priority} />
        </div>
        <Tag tone="dark" className="absolute top-2 left-2 sm:top-3 sm:left-3">
          {BODY_PART_INFO[exercise.bodyPart].label}
        </Tag>
        <SaveButton
          exercise={exercise}
          className="absolute top-2 right-2 z-20 sm:top-3 sm:right-3"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <p className="eyebrow text-brand">{targetLabel(exercise.target)}</p>
        <h3 className="line-clamp-2 text-[0.82rem] leading-snug font-bold tracking-tight uppercase [font-stretch:88%] sm:text-[0.95rem]">
          <Link
            to={`/exercises/${encodeURIComponent(exercise.id)}`}
            className="outline-none after:absolute after:inset-0 after:z-10 focus-visible:after:outline-2 focus-visible:after:outline-brand"
          >
            {exercise.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="truncate text-[0.72rem] text-muted capitalize">
            {exercise.equipment}
          </span>
          <DifficultyMeter level={exercise.difficulty} compact />
        </div>
      </div>
    </article>
  );
}
