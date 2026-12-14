import type { ReactNode } from 'react';
import { Carousel } from '@/components/ui/Carousel';
import { ExerciseCardSkeleton } from '@/components/ui/Skeleton';
import type { Exercise } from '@/lib/types';
import { ExerciseCard } from './ExerciseCard';

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  exercises?: Exercise[];
  loading?: boolean;
  toolbar?: ReactNode;
}

/** Section title + horizontally draggable exercise cards. */
export function ExerciseRail({ title, subtitle, exercises, loading, toolbar }: Props) {
  if (!loading && (!exercises || exercises.length === 0)) return null;
  return (
    <section className="py-12 sm:py-16">
      <div className="mb-8 flex flex-col gap-2">
        <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">{title}</h2>
        {subtitle && <p className="text-[0.8rem] text-muted uppercase">{subtitle}</p>}
      </div>
      <Carousel label={typeof title === 'string' ? title : 'Exercises'} toolbar={toolbar}>
        {loading || !exercises
          ? Array.from({ length: 5 }, (_, i) => <ExerciseCardSkeleton key={i} />)
          : exercises.map((ex) => <ExerciseCard key={ex.id} exercise={ex} />)}
      </Carousel>
    </section>
  );
}
