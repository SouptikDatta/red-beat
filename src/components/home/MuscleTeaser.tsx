import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import muscleAthlete from '@/assets/images/muscle-athlete.webp';
import { BodyMap } from '@/components/exercise/BodyMap';
import { ExerciseMedia } from '@/components/exercise/ExerciseMedia';
import { ArrowTile, ButtonLink } from '@/components/ui/Button';
import { DifficultyMeter } from '@/components/ui/Controls';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Reveal, RevealLines } from '@/components/ui/Reveal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCatalogue } from '@/hooks/useCatalogue';
import type { MapMuscle } from '@/lib/bodyMapData';
import { formatNumber } from '@/lib/cn';
import { MAP_LABELS, MAP_TO_TARGETS, TARGETS } from '@/lib/muscles';
import { muscleRecommendations } from '@/lib/recommend';

/** Both soleus halves are the same muscle group: light them together. */
const linked = (muscle: MapMuscle): MapMuscle[] =>
  muscle === 'calves' || muscle === 'left-soleus' || muscle === 'right-soleus'
    ? ['calves', 'left-soleus', 'right-soleus']
    : [muscle];

export function MuscleTeaser() {
  const { data } = useCatalogue();
  const [muscle, setMuscle] = useState<MapMuscle>('chest');
  const targets = MAP_TO_TARGETS[muscle] ?? [];
  const primary = targets[0];
  const info = primary ? TARGETS[primary] : undefined;
  const recs = data ? muscleRecommendations(data, targets, 'home') : undefined;
  const picks = recs ? recs.routine.map((r) => r.exercise).slice(0, 3) : [];
  const lit = linked(muscle);

  return (
    <section
      className="relative overflow-hidden border-b border-line bg-surface py-20 sm:py-28"
      aria-labelledby="map-title"
    >
      <img
        src={muscleAthlete}
        alt=""
        aria-hidden
        loading="lazy"
        className="pointer-events-none absolute -right-24 bottom-0 hidden w-[46rem] max-w-none opacity-[0.07] grayscale lg:block dark:opacity-[0.1]"
      />
      <div className="relative container-x">
        <Eyebrow label="Interactive muscle map" className="mb-8" />
        <h2 id="map-title" className="mb-12 display text-[clamp(2.75rem,7vw,6rem)]">
          <RevealLines
            lines={['Tap a muscle.', <span className="text-brand">Train it right.</span>]}
          />
        </h2>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <Reveal className="relative grid grid-cols-2 gap-4 border border-line bg-bg p-6 sm:gap-10 sm:p-10">
            {(['front', 'back'] as const).map((view) => (
              <figure key={view} className="flex flex-col items-center gap-4">
                <div className="w-full max-w-[13rem]">
                  <BodyMap
                    view={view}
                    primary={lit}
                    onSelect={setMuscle}
                    label={`${view === 'front' ? 'Front' : 'Back'} muscles: choose one`}
                  />
                </div>
                <figcaption className="eyebrow text-muted">{view}</figcaption>
              </figure>
            ))}
            <p className="absolute top-4 left-4 flex items-center gap-2 font-mono text-[0.65rem] text-muted uppercase">
              <span className="icon-[ph--hand-tap-bold] size-4 text-brand" /> Click any region
            </p>
          </Reveal>

          <div aria-live="polite" className="flex flex-col">
            <AnimatePresence mode="wait">
              <m.div
                key={muscle}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-1 flex-col"
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-5">
                  <h3 className="display text-[clamp(2.5rem,5vw,4rem)]">
                    {MAP_LABELS[muscle] ?? muscle}
                  </h3>
                  {recs ? (
                    <span className="shrink-0 font-mono text-xs text-muted">
                      <span className="text-ink">{formatNumber(recs.total)}</span> exercises
                    </span>
                  ) : (
                    <Skeleton className="h-4 w-20 shrink-0" />
                  )}
                </div>
                {info && (
                  <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">{info.blurb}</p>
                )}

                <p className="mt-8 mb-3 eyebrow text-brand">Coach’s picks</p>
                <ol className="flex flex-col divide-y divide-line border-y border-line">
                  {(data ? picks : Array.from({ length: 3 }, () => undefined)).map((ex, i) => (
                    <li key={ex?.id ?? i}>
                      {ex ? (
                        <Link
                          to={`/exercises/${encodeURIComponent(ex.id)}`}
                          className="group flex items-center gap-4 py-3 transition-colors hover:text-brand"
                        >
                          <span className="font-mono text-xs text-muted">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className="size-14 shrink-0 overflow-hidden border border-line">
                            <ExerciseMedia media={ex.media} alt="" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold uppercase [font-stretch:88%]">
                              {ex.name}
                            </span>
                            <span className="text-xs text-muted capitalize">{ex.equipment}</span>
                          </span>
                          <DifficultyMeter level={ex.difficulty} className="max-sm:hidden" />
                          <span className="icon-[ph--arrow-right-bold] size-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand" />
                        </Link>
                      ) : (
                        <div className="flex items-center gap-4 py-3">
                          <Skeleton className="size-14" />
                          <div className="flex flex-1 flex-col gap-2">
                            <Skeleton className="h-4 w-2/3" />
                            <Skeleton className="h-3 w-1/3" />
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                </ol>

                <div className="mt-8 flex items-center">
                  <ButtonLink
                    to={primary ? `/muscles?m=${encodeURIComponent(primary)}` : '/muscles'}
                    size="lg"
                  >
                    Open muscle guide
                  </ButtonLink>
                  <ArrowTile className="size-13" />
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
