import { m } from 'motion/react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { ExerciseMedia } from '@/components/exercise/ExerciseMedia';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState, Segmented } from '@/components/ui/Controls';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCatalogue } from '@/hooks/useCatalogue';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useUrlState } from '@/hooks/useUrlState';
import { cn } from '@/lib/cn';
import { targetLabel, titleCase } from '@/lib/muscles';
import {
  generatePlan,
  type Access,
  type Goal,
  type PlanDay,
  type PlannerInput,
} from '@/lib/planner';
import { DIFFICULTIES, type Difficulty } from '@/lib/types';
import { toast } from '@/stores/toast';
import { useWorkouts } from '@/stores/workouts';

const GOALS: { value: Goal; label: string; icon: string; blurb: string }[] = [
  {
    value: 'strength',
    label: 'Strength',
    icon: 'icon-[ph--barbell-bold]',
    blurb: 'Heavy, low reps',
  },
  {
    value: 'muscle',
    label: 'Muscle',
    icon: 'icon-[ph--person-arms-spread-bold]',
    blurb: 'Size & shape',
  },
  {
    value: 'fat-loss',
    label: 'Fat loss',
    icon: 'icon-[ph--flame-bold]',
    blurb: 'Circuits + cardio',
  },
  {
    value: 'mobility',
    label: 'Mobility',
    icon: 'icon-[ph--person-simple-tai-chi-bold]',
    blurb: 'Move better',
  },
];
const ACCESS: { value: Access; label: string }[] = [
  { value: 'gym', label: 'Full gym' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'bodyweight', label: 'Bodyweight' },
];
const DAYS = [2, 3, 4, 5, 6];
const MINUTES = [30, 45, 60, 75];

const pick = <T,>(value: string | null, options: readonly T[], fallback: T): T =>
  options.find((o) => String(o) === value) ?? fallback;

const fmtRest = (s: number) =>
  s === 0 ? '—' : s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function DayCard({ day, index, onSave }: { day: PlanDay; index: number; onSave: () => void }) {
  return (
    <m.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="break-inside-avoid border border-line bg-surface"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
        <div className="flex items-center gap-4">
          <span className="grid size-12 place-items-center bg-brand display text-2xl text-white">
            {index + 1}
          </span>
          <div>
            <h3 className="display text-3xl">{day.name}</h3>
            <p className="font-mono text-[0.68rem] text-muted uppercase">
              {day.focus} · ~{day.minutes} min
            </p>
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={onSave} className="no-print">
          <span className="icon-[ph--floppy-disk-bold] size-3.5" /> Save day
        </Button>
      </header>
      {day.items.length === 0 ? (
        <p className="p-5 text-sm text-muted">
          No matching exercises for this day with the current equipment. Try another equipment
          option.
        </p>
      ) : (
        <ol>
          {day.items.map((it, i) => (
            <li key={it.exercise.id} className="border-b border-line last:border-b-0">
              <Link
                to={`/exercises/${encodeURIComponent(it.exercise.id)}`}
                className="group grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 sm:grid-cols-[1.5rem_3.5rem_minmax(0,1fr)_auto_auto] sm:gap-4"
              >
                <span className="hidden font-mono text-xs text-muted sm:block">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="size-13 overflow-hidden border border-line sm:size-14">
                  <ExerciseMedia media={it.exercise.media} alt="" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold uppercase [font-stretch:88%] transition-colors group-hover:text-brand">
                    {it.exercise.name}
                  </span>
                  <span className="text-xs text-muted capitalize">
                    {targetLabel(it.exercise.target)} · {it.exercise.equipment}
                  </span>
                </span>
                <span className="text-right font-mono text-sm whitespace-nowrap">
                  {it.reps.includes('min') ? it.reps : `${it.sets} × ${it.reps}`}
                </span>
                <span
                  className="hidden w-14 text-right font-mono text-xs text-muted sm:block"
                  title="Rest between sets"
                >
                  {fmtRest(it.restSec)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </m.article>
  );
}

export default function Planner() {
  usePageTitle('Workout planner');
  const { data, isPending, isError, refetch } = useCatalogue();
  const [params, set] = useUrlState();
  const createRoutine = useWorkouts((s) => s.createRoutine);

  const input: PlannerInput = {
    goal: pick(
      params.get('goal'),
      GOALS.map((g) => g.value),
      'muscle',
    ),
    level: pick(params.get('level'), DIFFICULTIES, 'beginner' as Difficulty),
    days: pick(params.get('days'), DAYS, 3),
    access: pick(
      params.get('access'),
      ACCESS.map((a) => a.value),
      'gym',
    ),
    minutes: pick(params.get('min'), MINUTES, 60),
    seed: Number(params.get('seed')) || 1,
  };

  const { goal, level, days, access, minutes, seed } = input;
  const plan = useMemo(
    () => (data ? generatePlan(data, { goal, level, days, access, minutes, seed }) : undefined),
    [data, goal, level, days, access, minutes, seed],
  );

  const saveDay = (day: PlanDay) => {
    createRoutine(
      `${day.name} · ${titleCase(goal.replace('-', ' '))}`,
      day.items.map((it) => ({
        exercise: it.exercise,
        sets: it.sets,
        reps: it.reps,
        restSec: it.restSec,
      })),
    );
    toast(`“${day.name}” saved to My workouts`);
  };
  const saveAll = () => {
    if (!plan) return;
    [...plan.days].reverse().forEach((d, i) =>
      createRoutine(
        `Day ${plan.days.length - i} · ${d.name}`,
        d.items.map((it) => ({
          exercise: it.exercise,
          sets: it.sets,
          reps: it.reps,
          restSec: it.restSec,
        })),
      ),
    );
    toast(`${plan.days.length} days saved to My workouts`);
  };

  const totalMin = plan?.days.reduce((s, d) => s + d.minutes, 0) ?? 0;
  const totalEx = plan?.days.reduce((s, d) => s + d.items.length, 0) ?? 0;

  return (
    <>
      <PageHeader
        eyebrow="Workout planner"
        title={['Your week,', 'planned']}
        description="Choose your goal, level, schedule and equipment. Get a complete weekly plan built from the exercise library. Change anything and it updates instantly."
        className="no-print"
      />

      <div className="container-x grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-14">
        {/* Form */}
        <aside className="no-print flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <fieldset>
            <legend className="mb-3 eyebrow text-muted">Goal</legend>
            <div className="grid grid-cols-2 gap-2" role="radiogroup">
              {GOALS.map((g) => {
                const active = g.value === goal;
                return (
                  <button
                    key={g.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => set({ goal: g.value })}
                    className={cn(
                      'flex flex-col items-start gap-3 border p-4 text-left transition-colors',
                      active
                        ? 'border-brand bg-brand text-white'
                        : 'border-line-strong bg-surface hover:border-ink',
                    )}
                  >
                    <span className={cn(g.icon, 'size-6', active ? 'text-white' : 'text-brand')} />
                    <span>
                      <span className="block display text-xl">{g.label}</span>
                      <span
                        className={cn('text-[0.7rem]', active ? 'text-white/80' : 'text-muted')}
                      >
                        {g.blurb}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <Segmented
            label="Experience"
            value={level}
            onChange={(v) => set({ level: v })}
            options={DIFFICULTIES.map((d) => ({ value: d, label: titleCase(d) }))}
          />
          <Segmented
            label="Days per week"
            value={days}
            onChange={(v) => set({ days: v })}
            options={DAYS.map((d) => ({ value: d, label: d }))}
          />
          <Segmented
            label="Equipment"
            value={access}
            onChange={(v) => set({ access: v })}
            options={ACCESS}
          />
          <Segmented
            label="Session length"
            value={minutes}
            onChange={(v) => set({ min: v })}
            options={MINUTES.map((n) => ({ value: n, label: `${n}m` }))}
          />
          <div className="flex flex-wrap gap-2 border-t border-line pt-6">
            <Button
              variant="solid"
              onClick={() => set({ seed: seed + 1 })}
              disabled={!plan}
              className="flex-1"
            >
              <span className="icon-[ph--shuffle-bold] size-4" /> Shuffle exercises
            </Button>
          </div>
        </aside>

        {/* Plan */}
        <section aria-live="polite" aria-busy={isPending} className="min-w-0">
          {isError ? (
            <EmptyState
              icon={<span className="icon-[ph--wifi-slash-bold] size-7" />}
              title="Can’t build a plan right now"
              action={
                <Button variant="brand" onClick={() => refetch()}>
                  Try again
                </Button>
              }
            >
              The exercise library didn’t load. Check your connection and try again.
            </EmptyState>
          ) : !plan ? (
            <div className="flex flex-col gap-5" role="status" aria-label="Building your plan">
              <Skeleton className="h-28 w-full" />
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-72 w-full" />
              ))}
            </div>
          ) : (
            <>
              <div className="mb-6 flex flex-col gap-5 border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <Eyebrow label="Your split" className="mb-3" />
                  <p className="display text-4xl">{plan.splitName}</p>
                  <p className="mt-2 font-mono text-xs text-muted uppercase">
                    {plan.days.length} days · {totalEx} exercises · ~{totalMin} min / week ·{' '}
                    {titleCase(level)} · {ACCESS.find((a) => a.value === access)?.label}
                  </p>
                </div>
                <div className="no-print flex flex-wrap gap-2">
                  <Button variant="brand" onClick={saveAll}>
                    <span className="icon-[ph--floppy-disk-bold] size-4" /> Save all
                  </Button>
                  <Button variant="outline" onClick={() => window.print()}>
                    <span className="icon-[ph--printer-bold] size-4" /> Print
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-5">
                {plan.days.map((d, i) => (
                  <DayCard
                    key={`${seed}-${i}-${d.name}`}
                    day={d}
                    index={i}
                    onSave={() => saveDay(d)}
                  />
                ))}
              </div>

              <aside className="mt-8 border-l-2 border-brand bg-surface p-5 sm:p-6">
                <p className="mb-3 eyebrow text-brand">Coach notes</p>
                <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                  {plan.tips.map((t) => (
                    <li key={t} className="flex gap-3">
                      <span className="mt-1 icon-[ph--check-bold] size-3.5 shrink-0 text-brand" />
                      {t}
                    </li>
                  ))}
                  <li className="flex gap-3 text-muted">
                    <span className="mt-1 icon-[ph--info-bold] size-3.5 shrink-0" />
                    Warm up for 5–8 minutes first. This is general guidance, not medical advice.
                  </li>
                </ul>
              </aside>
            </>
          )}
        </section>
      </div>
    </>
  );
}
