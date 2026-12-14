import { AnimatePresence, m } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { BodyMap } from '@/components/exercise/BodyMap';
import { ExerciseCard } from '@/components/exercise/ExerciseCard';
import { ExerciseMedia } from '@/components/exercise/ExerciseMedia';
import { VideoSection } from '@/components/exercise/VideoSection';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Controls';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { ExerciseCardSkeleton, Skeleton } from '@/components/ui/Skeleton';
import { useCatalogue } from '@/hooks/useCatalogue';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useUrlState } from '@/hooks/useUrlState';
import type { MapMuscle } from '@/lib/bodyMapData';
import { cn, formatNumber } from '@/lib/cn';
import { BODY_PART_INFO, MAP_TO_TARGETS, TARGETS, targetLabel, titleCase } from '@/lib/muscles';
import { muscleRecommendations } from '@/lib/recommend';
import { BODY_PARTS, DIFFICULTIES, type Difficulty } from '@/lib/types';
import { toast } from '@/stores/toast';
import { useWorkouts } from '@/stores/workouts';

const DEFAULT = 'pectorals';
const EASE = [0.16, 1, 0.3, 1] as const;

/** Targets grouped by body region, for the accessible chip list. */
const GROUPS = BODY_PARTS.map((bp) => ({
  part: bp,
  targets: Object.entries(TARGETS)
    .filter(([, info]) => info.bodyPart === bp)
    .map(([key]) => key),
})).filter((g) => g.targets.length > 0);

const regionsFor = (target: string): MapMuscle[] => {
  const map = TARGETS[target]?.map ?? [];
  return map.includes('calves') ? [...map, 'left-soleus', 'right-soleus'] : map;
};

export default function Muscles() {
  const [params, patch] = useUrlState();
  const raw = params.get('m');
  const target = raw && TARGETS[raw] ? raw : DEFAULT;
  const info = TARGETS[target];
  usePageTitle(`${info.label} exercises · Muscle map`);

  const { data, isPending } = useCatalogue();
  const recs = useMemo(
    () => (data ? muscleRecommendations(data, [target], target) : undefined),
    [data, target],
  );
  const [level, setLevel] = useState<Difficulty>('beginner');
  const createRoutine = useWorkouts((s) => s.createRoutine);

  const select = (t: string) => patch({ m: t });
  const onMap = (muscle: MapMuscle) => {
    const t = MAP_TO_TARGETS[muscle]?.[0];
    if (t) select(t);
  };

  const saveRoutine = () => {
    if (!recs) return;
    createRoutine(
      `${info.label} session`,
      recs.routine.map((r) => ({
        exercise: r.exercise,
        sets: r.sets,
        reps: r.reps,
        restSec: r.sets >= 4 ? 120 : 75,
      })),
    );
    toast(`“${info.label} session” saved to My workouts`);
  };

  const lit = regionsFor(target);
  const levelList = recs?.byLevel[level] ?? [];

  return (
    <>
      <PageHeader
        eyebrow="Muscle map"
        title={['Know your', 'muscles']}
        description="Tap a muscle on the map or pick one from the list. Get the best exercises for every level, a ready-made routine and video tutorials."
      />

      <div className="container-x grid gap-12 py-10 sm:py-14 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-16">
        {/* Map + list */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="grid grid-cols-2 gap-4 border border-line bg-surface p-5 sm:p-7">
            {(['front', 'back'] as const).map((view) => (
              <figure key={view} className="flex flex-col items-center gap-3">
                <div className="w-full max-w-[10rem]">
                  <BodyMap
                    view={view}
                    primary={lit}
                    onSelect={onMap}
                    label={`${view} muscles: choose one`}
                  />
                </div>
                <figcaption className="eyebrow text-muted">{view}</figcaption>
              </figure>
            ))}
          </div>

          <nav aria-label="All muscles" className="mt-6 flex flex-col gap-4">
            {GROUPS.map((g) => (
              <div key={g.part}>
                <p className="mb-2 eyebrow text-muted">{BODY_PART_INFO[g.part].label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {g.targets.map((t) => {
                    const active = t === target;
                    const count = data?.byTarget.get(t)?.length;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={active}
                        onClick={() => select(t)}
                        className={cn(
                          'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors',
                          active
                            ? 'border-brand bg-brand text-white'
                            : 'border-line-strong hover:border-ink',
                        )}
                      >
                        {targetLabel(t)}
                        {count !== undefined && (
                          <span
                            className={cn(
                              'font-mono text-[0.62rem]',
                              active ? 'text-white/75' : 'text-muted',
                            )}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Details */}
        <div className="min-w-0" aria-live="polite">
          <AnimatePresence mode="wait">
            <m.div
              key={target}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <header className="border-b border-line pb-8">
                <p className="mb-3 eyebrow text-brand">{BODY_PART_INFO[info.bodyPart].label}</p>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <h2 className="display text-[clamp(3rem,7vw,5.5rem)]">{info.label}</h2>
                  {recs ? (
                    <Link
                      to={`/exercises?target=${encodeURIComponent(target)}`}
                      className="group mb-2 flex items-center gap-2 font-mono text-xs uppercase hover:text-brand"
                    >
                      All {formatNumber(recs.total)} exercises
                      <span className="icon-[ph--arrow-right-bold] size-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  ) : (
                    <Skeleton className="mb-2 h-4 w-32" />
                  )}
                </div>
                <p className="mt-4 max-w-2xl leading-relaxed text-muted">{info.blurb}</p>
                {recs && recs.equipment.length > 0 && (
                  <div className="mt-6 flex flex-wrap items-center gap-2">
                    <span className="mr-1 eyebrow text-muted">Train it with</span>
                    {recs.equipment.map((e) => (
                      <Link
                        key={e.value}
                        to={`/exercises?target=${encodeURIComponent(target)}&equip=${encodeURIComponent(e.value)}`}
                        className="inline-flex h-7 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-xs capitalize transition-colors hover:bg-brand hover:text-white"
                      >
                        {e.value}{' '}
                        <span className="font-mono text-[0.62rem] opacity-60">{e.count}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </header>

              {/* Routine */}
              <section className="border-b border-line py-10" aria-labelledby="routine-title">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <Eyebrow label="Ready-made" className="mb-3" />
                    <h3 id="routine-title" className="display text-4xl">
                      {info.label} mini routine
                    </h3>
                  </div>
                  <Button
                    variant="brand"
                    onClick={saveRoutine}
                    disabled={!recs || recs.routine.length === 0}
                  >
                    <span className="icon-[ph--floppy-disk-bold] size-4" /> Save routine
                  </Button>
                </div>
                <ol className="flex flex-col border-t border-line">
                  {isPending || !recs
                    ? Array.from({ length: 4 }, (_, i) => (
                        <li key={i} className="flex items-center gap-4 border-b border-line py-3">
                          <Skeleton className="size-16" />
                          <div className="flex flex-1 flex-col gap-2">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-3 w-1/4" />
                          </div>
                        </li>
                      ))
                    : recs.routine.map((r, i) => (
                        <li key={r.exercise.id} className="border-b border-line">
                          <Link
                            to={`/exercises/${encodeURIComponent(r.exercise.id)}`}
                            className="group grid grid-cols-[2rem_4rem_minmax(0,1fr)_auto] items-center gap-4 py-3"
                          >
                            <span className="display text-2xl text-brand">{i + 1}</span>
                            <span className="size-16 overflow-hidden border border-line">
                              <ExerciseMedia media={r.exercise.media} alt="" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-bold uppercase [font-stretch:88%] transition-colors group-hover:text-brand">
                                {r.exercise.name}
                              </span>
                              <span className="text-xs text-muted capitalize">
                                {r.exercise.equipment}
                              </span>
                            </span>
                            <span className="text-right font-mono text-sm">
                              {r.sets} × {r.reps}
                            </span>
                          </Link>
                        </li>
                      ))}
                </ol>
                <p className="mt-4 text-xs text-muted">
                  Compound lifts first, then isolation work. Rest 2 min on the heavy sets, 60–90 s
                  on the rest.
                </p>
              </section>

              {/* By level */}
              <section className="border-b border-line py-10" aria-labelledby="levels-title">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <Eyebrow label="Best picks" className="mb-3" />
                    <h3 id="levels-title" className="display text-4xl">
                      By level
                    </h3>
                  </div>
                  <Segmented
                    label="Difficulty"
                    value={level}
                    onChange={setLevel}
                    options={DIFFICULTIES.map((d) => ({ value: d, label: titleCase(d) }))}
                    className="w-full sm:w-auto sm:min-w-80"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                  {isPending || !recs
                    ? Array.from({ length: 4 }, (_, i) => <ExerciseCardSkeleton key={i} />)
                    : levelList.map((ex) => <ExerciseCard key={ex.id} exercise={ex} />)}
                </div>
                {recs && levelList.length === 0 && (
                  <p className="border border-dashed border-line-strong p-6 text-center text-sm text-muted">
                    No {level} exercises for this muscle in the current dataset. Try another level.
                  </p>
                )}
              </section>

              <VideoSection
                key={target}
                query={info.videoQuery}
                limit={4}
                className="py-10"
                title={
                  <div>
                    <Eyebrow label="Watch & learn" className="mb-3" />
                    <h3 className="display text-4xl">{info.label} workouts on video</h3>
                  </div>
                }
              />

              <div className="flex items-center border-t border-line pt-8">
                <ButtonLink to={`/planner`} variant="solid" size="lg">
                  Build a full weekly plan
                </ButtonLink>
              </div>
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
