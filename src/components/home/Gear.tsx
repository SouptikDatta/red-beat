import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import gearAthlete from '@/assets/images/gear-athlete.webp';
import { ExerciseMedia } from '@/components/exercise/ExerciseMedia';
import { ArrowTile, ButtonLink } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Reveal, RevealLines } from '@/components/ui/Reveal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCatalogue } from '@/hooks/useCatalogue';
import { cn, formatNumber } from '@/lib/cn';
import { targetLabel, titleCase } from '@/lib/muscles';
import { hashString, mulberry32, shuffled } from '@/lib/random';

/** Icon per equipment type (literal class names so Tailwind can see them). */
const EQUIP_ICON: Record<string, string> = {
  'body weight': 'icon-[ph--person-simple-run-bold]',
  dumbbell: 'icon-[ph--barbell-bold]',
  barbell: 'icon-[ph--barbell-bold]',
  cable: 'icon-[ph--link-simple-bold]',
  band: 'icon-[ph--infinity-bold]',
  'resistance band': 'icon-[ph--infinity-bold]',
  'leverage machine': 'icon-[ph--gear-six-bold]',
  'smith machine': 'icon-[ph--gear-six-bold]',
  'sled machine': 'icon-[ph--gear-six-bold]',
  kettlebell: 'icon-[ph--bowling-ball-bold]',
  'stability ball': 'icon-[ph--circle-dashed-bold]',
  'medicine ball': 'icon-[ph--circle-dashed-bold]',
  'stationary bike': 'icon-[ph--bicycle-bold]',
  'ez barbell': 'icon-[ph--barbell-bold]',
  weighted: 'icon-[ph--stack-bold]',
};
const iconFor = (eq: string) => EQUIP_ICON[eq] ?? 'icon-[ph--sparkle-bold]';
/** The long tail, minus one-off combinations like "dumbbell, exercise ball". */
const moreKit = (facets: { value: string; count: number }[]) =>
  facets.slice(6).filter((f) => f.count >= 3 && !/[,(]/.test(f.value));

export function Gear() {
  const { data } = useCatalogue();
  const top = data?.equipment.slice(0, 6) ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const active = picked ?? top[0]?.value ?? null;

  const list = (active && data?.byEquipment.get(active)) || [];
  const targetCounts = new Map<string, number>();
  for (const ex of list) targetCounts.set(ex.target, (targetCounts.get(ex.target) ?? 0) + 1);
  const topTargets = [...targetCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const samples = active ? shuffled(list, mulberry32(hashString(active))).slice(0, 3) : [];

  return (
    <section
      className="theme-dark noise relative isolate overflow-hidden bg-[#140203] py-20 text-white sm:py-28"
      aria-labelledby="gear-title"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-1/4 left-1/4 h-[90%] w-[90%] rounded-full bg-[radial-gradient(closest-side,rgb(215_20_26/0.55),transparent)] blur-2xl" />
        <div className="absolute right-0 bottom-0 h-2/3 w-2/3 bg-[radial-gradient(closest-side,rgb(120_6_10/0.55),transparent)]" />
      </div>

      <div className="container-x">
        <Eyebrow label="Equipment" invert className="mb-8" />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="gear-title" className="display text-[clamp(2.75rem,7vw,6rem)]">
            <RevealLines
              lines={['Every goal needs', <span className="text-brand-400">the right gear</span>]}
            />
          </h2>
          <Reveal className="max-w-sm text-[0.8rem] leading-relaxed text-white/65 uppercase">
            Dumbbells in a hotel room or a full rack at the gym: filter the whole library by what
            you have.
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-0">
          {/* Equipment list */}
          <Reveal className="min-w-0 lg:border-y lg:border-white/12">
            <ul
              className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:gap-0"
              role="tablist"
              aria-label="Equipment"
            >
              {(top.length ? top : Array.from({ length: 6 }, () => undefined)).map((f, i) => (
                <li
                  key={f?.value ?? i}
                  className="shrink-0 lg:border-b lg:border-white/12 lg:last:border-b-0"
                >
                  {f ? (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={f.value === active}
                      onClick={() => setPicked(f.value)}
                      className={cn(
                        'group flex w-full items-center gap-4 border px-4 py-3 text-left transition-colors lg:border-0 lg:px-2 lg:py-5',
                        f.value === active
                          ? 'border-brand bg-brand text-white lg:bg-transparent lg:text-brand-400'
                          : 'border-white/15 text-white/75 hover:text-white',
                      )}
                    >
                      <span className={cn(iconFor(f.value), 'size-5 shrink-0')} />
                      <span className="display text-xl whitespace-nowrap lg:flex-1 lg:text-3xl">
                        {titleCase(f.value)}
                      </span>
                      <span className="font-mono text-xs opacity-70 max-lg:hidden">
                        {formatNumber(f.count)}
                      </span>
                      <span
                        className={cn(
                          'icon-[ph--arrow-right-bold] size-4 transition-transform max-lg:hidden',
                          f.value === active
                            ? 'translate-x-0'
                            : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
                        )}
                      />
                    </button>
                  ) : (
                    <Skeleton className="h-12 w-36 bg-white/10 lg:my-3 lg:h-10 lg:w-full" />
                  )}
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Athlete */}
          <div className="relative hidden lg:block">
            <img
              src={gearAthlete}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute -top-28 left-1/2 h-[calc(100%+9rem)] w-auto max-w-none -translate-x-1/2 object-contain drop-shadow-[0_40px_60px_rgb(0_0_0/0.6)]"
            />
          </div>

          {/* Featured card */}
          <div
            className="relative min-w-0 border border-white/12 bg-white/[0.04] p-6 backdrop-blur-md sm:p-8"
            role="tabpanel"
            aria-live="polite"
          >
            <AnimatePresence mode="wait">
              <m.div
                key={active ?? 'loading'}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-2 eyebrow text-white/50">Featured kit</p>
                    {active ? (
                      <h3 className="display text-5xl">{titleCase(active)}</h3>
                    ) : (
                      <Skeleton className="h-12 w-48 bg-white/10" />
                    )}
                  </div>
                  <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand text-white">
                    <span className={cn(iconFor(active ?? ''), 'size-6')} />
                  </span>
                </div>

                <p className="mt-6 font-mono text-xs text-white/60 uppercase">
                  <span className="display text-4xl text-white">{formatNumber(list.length)}</span>{' '}
                  exercises
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  {topTargets.map(([t, n]) => (
                    <div
                      key={t}
                      className="grid grid-cols-[7rem_1fr_2.5rem] items-center gap-3 text-xs"
                    >
                      <span className="truncate text-white/80 uppercase">{targetLabel(t)}</span>
                      <span className="h-1 overflow-hidden bg-white/10">
                        <m.span
                          className="block h-full bg-brand-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${(n / (topTargets[0]?.[1] || 1)) * 100}%` }}
                          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </span>
                      <span className="text-right font-mono text-white/50">{n}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 grid grid-cols-3 gap-2">
                  {samples.length
                    ? samples.map((ex) => (
                        <Link
                          key={ex.id}
                          to={`/exercises/${encodeURIComponent(ex.id)}`}
                          title={ex.name}
                          className="group relative aspect-square overflow-hidden border border-white/10"
                        >
                          <ExerciseMedia media={ex.media} alt={ex.name} />
                          <span className="absolute inset-0 bg-brand/0 transition-colors group-hover:bg-brand/20" />
                        </Link>
                      ))
                    : Array.from({ length: 3 }, (_, i) => (
                        <Skeleton key={i} className="aspect-square bg-white/10" />
                      ))}
                </div>

                <div className="mt-8 flex items-center">
                  <ButtonLink
                    to={active ? `/exercises?equip=${encodeURIComponent(active)}` : '/exercises'}
                    variant="inverse"
                    size="lg"
                    className="flex-1"
                  >
                    Browse {active ? titleCase(active).toLowerCase() : 'kit'}
                  </ButtonLink>
                  <ArrowTile className="size-13" />
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        {data && moreKit(data.equipment).length > 0 && (
          <Reveal className="mt-12 flex flex-wrap gap-2 border-t border-white/12 pt-8">
            <span className="mr-2 self-center eyebrow text-white/50">More kit</span>
            {moreKit(data.equipment).map((f) => (
              <Link
                key={f.value}
                to={`/exercises?equip=${encodeURIComponent(f.value)}`}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 px-4 text-[0.8rem] capitalize transition-colors hover:border-brand-400 hover:text-brand-400"
              >
                {f.value}
                <span className="font-mono text-[0.68rem] text-white/45">{f.count}</span>
              </Link>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
}
