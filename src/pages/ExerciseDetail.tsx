import { m } from 'motion/react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { AddToRoutine } from '@/components/exercise/AddToRoutine';
import { BodyMap } from '@/components/exercise/BodyMap';
import { ExerciseMedia, type MediaView } from '@/components/exercise/ExerciseMedia';
import { ExerciseRail } from '@/components/exercise/ExerciseRail';
import { SaveButton } from '@/components/exercise/SaveButton';
import { VideoSection } from '@/components/exercise/VideoSection';
import { Button, ButtonLink } from '@/components/ui/Button';
import { DifficultyMeter, EmptyState, Tag } from '@/components/ui/Controls';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Reveal } from '@/components/ui/Reveal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useExercise } from '@/hooks/useCatalogue';
import { usePageTitle } from '@/hooks/usePageTitle';
import type { MapMuscle } from '@/lib/bodyMapData';
import { BODY_PART_INFO, TARGETS, secondaryToMap, targetLabel, titleCase } from '@/lib/muscles';
import { complementary, isCompound, sameEquipment, sameTarget } from '@/lib/recommend';
import type { Exercise } from '@/lib/types';
import { cn } from '@/lib/cn';
import { toast } from '@/stores/toast';

const EASE = [0.16, 1, 0.3, 1] as const;

const VIEWS: { value: MediaView; label: string; icon: string }[] = [
  { value: 'photos', label: 'Photos', icon: 'icon-[ph--images-bold]' },
  { value: 'animation', label: 'Animation', icon: 'icon-[ph--play-circle-bold]' },
];

/** Photos first; a Photos / Animation switch when the ExerciseDB GIF is available too. */
function MediaPanel({ exercise: ex }: { exercise: Exercise }) {
  const [view, setView] = useState<MediaView>('photos');
  const both = ex.media.kind === 'frames' && !!ex.media.gif;
  return (
    <>
      <ExerciseMedia media={ex.media} alt={`${ex.name} demonstration`} view={view} priority />
      {both ? (
        <div
          role="radiogroup"
          aria-label="Demo type"
          className="absolute top-4 left-4 flex bg-black/75 p-1 font-mono text-[0.68rem] tracking-wide text-white uppercase backdrop-blur"
        >
          {VIEWS.map((v) => (
            <button
              key={v.value}
              type="button"
              role="radio"
              aria-checked={view === v.value}
              onClick={() => setView(v.value)}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1.5 transition-colors',
                view === v.value ? 'bg-brand text-white' : 'text-white/70 hover:text-white',
              )}
            >
              <span className={cn(v.icon, 'size-3.5')} aria-hidden />
              {v.label}
            </button>
          ))}
        </div>
      ) : (
        <Tag tone="dark" className="absolute top-4 left-4">
          {ex.media.kind === 'gif' ? 'Animated demo' : 'Start / finish'}
        </Tag>
      )}
    </>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-x pt-28 pb-20 sm:pt-32" role="status" aria-label="Loading exercise">
      <Skeleton className="mb-8 h-3 w-64" />
      <div className="grid gap-10 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-2/3" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-16 rounded-full" />
          </div>
          <Skeleton className="mt-6 h-24 w-full" />
          <div className="mt-4 flex gap-3">
            <Skeleton className="h-11 w-28" />
            <Skeleton className="h-11 w-40" />
          </div>
        </div>
      </div>
    </div>
  );
}

function musclesFor(ex: Exercise) {
  const primary = TARGETS[ex.target]?.map ?? [];
  const secondary = [...new Set(ex.secondaryMuscles.flatMap(secondaryToMap))].filter(
    (mm) => !primary.includes(mm),
  );
  // The soleus regions are calves on the back view.
  const withSoleus = (list: MapMuscle[]): MapMuscle[] =>
    list.includes('calves') ? [...list, 'left-soleus', 'right-soleus'] : list;
  return { primary: withSoleus(primary), secondary: withSoleus(secondary) };
}

async function share(ex: Exercise) {
  const url = window.location.href;
  if (navigator.share) {
    try {
      await navigator.share({ title: `${ex.name} · RED BEAT`, url });
      return;
    } catch {
      return; // user cancelled
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('Link copied', 'link');
  } catch {
    toast('Copy the link from the address bar', 'info');
  }
}

export default function ExerciseDetail() {
  const { id } = useParams();
  const { exercise: ex, index, isPending, isError, refetch } = useExercise(id);
  usePageTitle(ex?.name ?? (isPending ? 'Exercise' : 'Exercise not found'));

  if (isPending) return <DetailSkeleton />;

  if (isError || !ex || !index) {
    return (
      <div className="container-x pt-32 pb-24">
        <EmptyState
          icon={<span className="icon-[ph--barbell-bold] size-7" />}
          title={isError ? 'Can’t load this exercise' : 'Exercise not found'}
          action={
            isError ? (
              <Button variant="brand" onClick={() => refetch()}>
                Try again
              </Button>
            ) : (
              <ButtonLink to="/exercises" variant="brand">
                Browse exercises
              </ButtonLink>
            )
          }
        >
          {isError
            ? 'Check your connection and try again.'
            : 'This exercise isn’t in the current dataset. It may have been renamed, or the demo dataset is active.'}
        </EmptyState>
      </div>
    );
  }

  const part = BODY_PART_INFO[ex.bodyPart];
  const target = TARGETS[ex.target];
  const { primary, secondary } = musclesFor(ex);
  const facts: [string, string][] = [
    ['Target', targetLabel(ex.target)],
    ['Body part', part.label],
    ['Equipment', titleCase(ex.equipment)],
    ['Type', titleCase(ex.mechanic ?? (isCompound(ex) ? 'compound' : 'isolation'))],
    ['Category', titleCase(ex.category)],
    ...(ex.force ? ([['Force', titleCase(ex.force)]] as [string, string][]) : []),
  ];

  const sameT = sameTarget(index, ex);
  const comp = complementary(index, ex);
  const sameE = sameEquipment(index, ex);

  return (
    <article>
      <div className="relative border-b border-line pt-24 pb-14 sm:pt-28 sm:pb-20">
        <div aria-hidden className="grid-lines absolute inset-0 container-x opacity-60" />
        <div className="relative container-x">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.68rem] tracking-wider text-muted uppercase">
              <li>
                <Link to="/exercises" className="hover:text-brand">
                  Exercises
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link
                  to={`/exercises?part=${encodeURIComponent(ex.bodyPart)}`}
                  className="hover:text-brand"
                >
                  {part.label}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li className="max-w-[16rem] truncate text-ink" aria-current="page">
                {ex.name}
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <m.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="relative aspect-square overflow-hidden border border-line bg-white"
            >
              <MediaPanel key={ex.id} exercise={ex} />
              <SaveButton exercise={ex} className="absolute top-4 right-4" />
            </m.div>

            <m.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: EASE }}
              className="flex flex-col"
            >
              <p className="mb-4 eyebrow text-brand">{targetLabel(ex.target)}</p>
              <h1 className="display text-[clamp(2.6rem,6vw,5.25rem)] break-words">{ex.name}</h1>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Tag tone="brand">{part.label}</Tag>
                <Tag>{ex.equipment}</Tag>
                <Tag>{ex.category}</Tag>
                <DifficultyMeter level={ex.difficulty} className="ml-2" />
              </div>

              {ex.description && (
                <p className="mt-8 max-w-xl leading-relaxed text-muted">{ex.description}</p>
              )}
              {!ex.description && target && (
                <p className="mt-8 max-w-xl leading-relaxed text-muted">{target.blurb}</p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <SaveButton exercise={ex} withLabel />
                <AddToRoutine exercise={ex} />
                <Button
                  variant="ghost"
                  onClick={() => share(ex)}
                  className="border border-transparent"
                >
                  <span className="icon-[ph--share-network-bold] size-4" /> Share
                </Button>
              </div>

              <dl className="mt-10 grid grid-cols-2 border-t border-l border-line sm:grid-cols-3">
                {facts.map(([k, v]) => (
                  <div key={k} className="border-r border-b border-line p-4">
                    <dt className="eyebrow text-muted">{k}</dt>
                    <dd className="mt-1.5 text-sm font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </m.div>
          </div>
        </div>
      </div>

      <div className="container-x">
        {/* How to + muscles */}
        <section className="grid gap-12 border-b border-line py-14 sm:py-20 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
          <Reveal>
            <Eyebrow label="Step by step" className="mb-6" />
            <h2 className="mb-8 display text-[clamp(2rem,4.5vw,3.5rem)]">How to do it</h2>
            {ex.instructions.length ? (
              <ol className="flex flex-col">
                {ex.instructions.map((step, i) => (
                  <li
                    key={i}
                    className="grid grid-cols-[3rem_1fr] gap-4 border-t border-line py-5 last:border-b"
                  >
                    <span className="display text-3xl text-brand">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="pt-1 leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-muted">
                No written instructions for this one. Check the videos below.
              </p>
            )}
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col">
            <Eyebrow label="Muscles worked" className="mb-6" />
            <div className="grid grid-cols-2 gap-6 border border-line bg-surface p-6 sm:p-8">
              {(['front', 'back'] as const).map((view) => (
                <figure key={view} className="flex flex-col items-center gap-3">
                  <div className="w-full max-w-[11rem]">
                    <BodyMap
                      view={view}
                      primary={primary}
                      secondary={secondary}
                      label={`${view} view: muscles worked`}
                    />
                  </div>
                  <figcaption className="eyebrow text-muted">{view}</figcaption>
                </figure>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 text-sm">
              <p className="flex items-start gap-3">
                <span className="mt-1 size-3 shrink-0 bg-brand" />
                <span>
                  <strong className="font-semibold">Primary:</strong> {targetLabel(ex.target)}
                </span>
              </p>
              {ex.secondaryMuscles.length > 0 && (
                <p className="flex items-start gap-3">
                  <span className="mt-1 size-3 shrink-0 bg-brand/40" />
                  <span>
                    <strong className="font-semibold">Secondary:</strong>{' '}
                    <span className="capitalize">{ex.secondaryMuscles.join(', ')}</span>
                  </span>
                </p>
              )}
              <Link
                to={`/muscles?m=${encodeURIComponent(ex.target)}`}
                className="mt-2 inline-flex items-center gap-2 self-start eyebrow text-brand hover:underline"
              >
                Explore {targetLabel(ex.target)} training{' '}
                <span className="icon-[ph--arrow-right-bold] size-3.5" />
              </Link>
            </div>
          </Reveal>
        </section>

        <VideoSection
          query={`${ex.name} exercise form`}
          className="border-b border-line py-14 sm:py-20"
          title={
            <div>
              <Eyebrow label="Watch & learn" className="mb-4" />
              <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">Video tutorials</h2>
            </div>
          }
        />

        <ExerciseRail
          title={
            <>
              More for <span className="text-brand">{targetLabel(ex.target)}</span>
            </>
          }
          subtitle="Same target muscle, different equipment"
          exercises={sameT}
        />
        <ExerciseRail
          title="Complete the session"
          subtitle="Opposing and supporting muscles for a balanced workout"
          exercises={comp}
        />
        <ExerciseRail
          title={
            <>
              More with <span className="text-brand capitalize">{ex.equipment}</span>
            </>
          }
          subtitle="Same equipment, different muscles"
          exercises={sameE}
        />
      </div>
    </article>
  );
}
