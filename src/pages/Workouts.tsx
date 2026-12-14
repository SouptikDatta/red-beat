import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ExerciseMedia } from '@/components/exercise/ExerciseMedia';
import { SaveButton } from '@/components/exercise/SaveButton';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, ButtonLink, IconButton } from '@/components/ui/Button';
import { EmptyState, Tag } from '@/components/ui/Controls';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { usePageTitle } from '@/hooks/usePageTitle';
import { cn } from '@/lib/cn';
import { targetLabel } from '@/lib/muscles';
import { toast } from '@/stores/toast';
import { routineMinutes, useWorkouts, type Routine, type SavedExercise } from '@/stores/workouts';

const REST = [30, 45, 60, 75, 90, 120, 150, 180];
const field =
  'h-9 border border-line-strong bg-bg px-2 text-sm outline-none transition-colors hover:border-ink focus-visible:border-brand';

function RoutineCard({ routine }: { routine: Routine }) {
  const { renameRoutine, deleteRoutine, updateItem, removeItem, moveItem } = useWorkouts();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(routine.name);
  const [confirming, setConfirming] = useState(false);
  const minutes = routineMinutes(routine);
  const sets = routine.items.reduce((s, it) => s + it.sets, 0);

  return (
    <m.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="border border-line bg-surface"
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-5 sm:p-6">
        <div className="min-w-0 flex-1">
          {editing ? (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                renameRoutine(routine.id, name);
                setEditing(false);
              }}
            >
              <label htmlFor={`rn-${routine.id}`} className="sr-only">
                Routine name
              </label>
              <input
                id={`rn-${routine.id}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                autoFocus
                className={cn(field, 'h-11 flex-1 text-base font-semibold')}
              />
              <Button type="submit" variant="brand">
                Save
              </Button>
            </form>
          ) : (
            <h3 className="truncate display text-3xl sm:text-4xl">{routine.name}</h3>
          )}
          <p className="mt-2 font-mono text-xs text-muted uppercase">
            {routine.items.length} exercises · {sets} sets · ~{minutes} min
          </p>
        </div>
        <div className="flex items-center gap-1">
          {!editing && (
            <IconButton
              label="Rename routine"
              onClick={() => (setName(routine.name), setEditing(true))}
              className="hover:bg-surface-2"
            >
              <span className="icon-[ph--pencil-simple-bold] size-4" />
            </IconButton>
          )}
          {confirming ? (
            <span className="flex items-center gap-2">
              <Button
                size="sm"
                variant="brand"
                onClick={() => {
                  deleteRoutine(routine.id);
                  toast(`Deleted “${routine.name}”`, 'info');
                }}
              >
                Delete
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </span>
          ) : (
            <IconButton
              label="Delete routine"
              onClick={() => setConfirming(true)}
              className="hover:bg-brand/10 hover:text-brand"
            >
              <span className="icon-[ph--trash-bold] size-4" />
            </IconButton>
          )}
        </div>
      </header>

      {routine.items.length === 0 ? (
        <div className="flex flex-col items-start gap-4 p-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>This routine is empty. Add exercises from the library or from any exercise page.</p>
          <ButtonLink to="/exercises" variant="outline" size="sm">
            Browse exercises
          </ButtonLink>
        </div>
      ) : (
        <ol>
          {routine.items.map((it, i) => (
            <li
              key={it.uid}
              className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-line p-4 last:border-b-0 sm:grid-cols-[2rem_4rem_minmax(0,1fr)_auto_auto] sm:items-center sm:px-6"
            >
              <span className="hidden display text-2xl text-brand sm:block">{i + 1}</span>
              <Link
                to={`/exercises/${encodeURIComponent(it.exercise.id)}`}
                className="size-14 overflow-hidden border border-line sm:size-16"
              >
                <ExerciseMedia media={it.exercise.media} alt="" />
              </Link>
              <div className="min-w-0">
                <Link
                  to={`/exercises/${encodeURIComponent(it.exercise.id)}`}
                  className="block truncate font-bold uppercase [font-stretch:88%] hover:text-brand"
                >
                  {it.exercise.name}
                </Link>
                <p className="text-xs text-muted capitalize">
                  {targetLabel(it.exercise.target)} · {it.exercise.equipment}
                </p>
              </div>
              <div className="col-span-2 flex flex-wrap items-end gap-2 sm:col-span-1">
                <label className="flex flex-col gap-1">
                  <span className="eyebrow text-[0.6rem] text-muted">Sets</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={it.sets}
                    onChange={(e) =>
                      updateItem(routine.id, it.uid, {
                        sets: Math.min(10, Math.max(1, Number(e.target.value) || 1)),
                      })
                    }
                    className={cn(field, 'w-16')}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="eyebrow text-[0.6rem] text-muted">Reps</span>
                  <input
                    value={it.reps}
                    maxLength={12}
                    onChange={(e) => updateItem(routine.id, it.uid, { reps: e.target.value })}
                    className={cn(field, 'w-20')}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="eyebrow text-[0.6rem] text-muted">Rest</span>
                  <select
                    value={it.restSec}
                    onChange={(e) =>
                      updateItem(routine.id, it.uid, { restSec: Number(e.target.value) })
                    }
                    className={cn(field, 'w-24')}
                  >
                    {[...new Set([...REST, it.restSec])]
                      .sort((a, b) => a - b)
                      .map((s) => (
                        <option key={s} value={s}>
                          {s < 60
                            ? `${s}s`
                            : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`}
                        </option>
                      ))}
                  </select>
                </label>
              </div>
              <div className="col-span-2 flex justify-end gap-1 sm:col-span-1">
                <IconButton
                  label="Move up"
                  disabled={i === 0}
                  onClick={() => moveItem(routine.id, it.uid, -1)}
                  className="hover:bg-surface-2"
                >
                  <span className="icon-[ph--caret-up-bold] size-4" />
                </IconButton>
                <IconButton
                  label="Move down"
                  disabled={i === routine.items.length - 1}
                  onClick={() => moveItem(routine.id, it.uid, 1)}
                  className="hover:bg-surface-2"
                >
                  <span className="icon-[ph--caret-down-bold] size-4" />
                </IconButton>
                <IconButton
                  label={`Remove ${it.exercise.name}`}
                  onClick={() => removeItem(routine.id, it.uid)}
                  className="hover:bg-brand/10 hover:text-brand"
                >
                  <span className="icon-[ph--x-bold] size-4" />
                </IconButton>
              </div>
            </li>
          ))}
        </ol>
      )}
    </m.article>
  );
}

function FavoriteCard({ exercise }: { exercise: SavedExercise }) {
  const routines = useWorkouts((s) => s.routines);
  const addToRoutine = useWorkouts((s) => s.addToRoutine);
  return (
    <article className="group relative flex flex-col border border-line bg-surface">
      <div className="relative aspect-square overflow-hidden border-b border-line">
        <ExerciseMedia media={exercise.media} alt={exercise.name} />
        <SaveButton exercise={exercise} className="absolute top-3 right-3 z-20" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="eyebrow text-brand">{targetLabel(exercise.target)}</p>
        <h3 className="line-clamp-2 text-[0.95rem] leading-snug font-bold uppercase [font-stretch:88%]">
          <Link to={`/exercises/${encodeURIComponent(exercise.id)}`} className="hover:text-brand">
            {exercise.name}
          </Link>
        </h3>
        <p className="text-xs text-muted capitalize">{exercise.equipment}</p>
        {routines.length > 0 && (
          <label className="mt-auto pt-3">
            <span className="sr-only">Add {exercise.name} to a routine</span>
            <select
              value=""
              onChange={(e) => {
                const r = routines.find((x) => x.id === e.target.value);
                if (!r) return;
                addToRoutine(r.id, exercise);
                toast(`Added to “${r.name}”`);
              }}
              className={cn(field, 'w-full text-xs')}
            >
              <option value="">+ Add to routine…</option>
              {routines.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </article>
  );
}

export default function Workouts() {
  usePageTitle('My workouts');
  const routines = useWorkouts((s) => s.routines);
  const favorites = useWorkouts((s) => s.favorites);
  const createRoutine = useWorkouts((s) => s.createRoutine);
  const [name, setName] = useState('');

  return (
    <>
      <PageHeader
        eyebrow="My workouts"
        title={['Your training,', 'your way']}
        description="Routines and saved exercises live on this device. No account needed."
        aside={
          <div className="flex gap-6 font-mono text-xs text-muted uppercase">
            <span>
              <span className="mr-1 display text-3xl text-ink">{routines.length}</span> routines
            </span>
            <span>
              <span className="mr-1 display text-3xl text-ink">{favorites.length}</span> saved
            </span>
          </div>
        }
      />

      <div className="container-x py-12 sm:py-16">
        <section aria-labelledby="routines-title">
          <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow label="Routines" className="mb-4" />
              <h2 id="routines-title" className="display text-[clamp(2.25rem,5vw,4rem)]">
                Routines
              </h2>
            </div>
            <form
              className="flex w-full gap-2 lg:max-w-md"
              onSubmit={(e) => {
                e.preventDefault();
                createRoutine(name || 'My routine');
                toast('Routine created');
                setName('');
              }}
            >
              <label htmlFor="new-routine-name" className="sr-only">
                New routine name
              </label>
              <input
                id="new-routine-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="New routine, e.g. Leg day"
                maxLength={40}
                className={cn(field, 'h-11 flex-1 bg-surface px-3.5')}
              />
              <Button type="submit" variant="brand">
                <span className="icon-[ph--plus-bold] size-4" /> Create
              </Button>
            </form>
          </div>

          {routines.length === 0 ? (
            <EmptyState
              icon={<span className="icon-[ph--list-numbers-bold] size-7" />}
              title="No routines yet"
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <ButtonLink to="/planner" variant="brand">
                    Generate a plan
                  </ButtonLink>
                  <ButtonLink to="/muscles" variant="outline">
                    Muscle routines
                  </ButtonLink>
                </div>
              }
            >
              Generate a weekly plan, save a ready-made muscle routine, or create one and add
              exercises as you browse.
            </EmptyState>
          ) : (
            <div className="flex flex-col gap-5">
              <AnimatePresence initial={false}>
                {routines.map((r) => (
                  <RoutineCard key={r.id} routine={r} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        <section aria-labelledby="saved-title" className="mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow label="Favourites" className="mb-4" />
              <h2 id="saved-title" className="display text-[clamp(2.25rem,5vw,4rem)]">
                Saved exercises
              </h2>
            </div>
            {favorites.length > 0 && <Tag>{favorites.length} saved</Tag>}
          </div>
          {favorites.length === 0 ? (
            <EmptyState
              icon={<span className="icon-[ph--heart-straight-bold] size-7" />}
              title="Nothing saved yet"
              action={
                <ButtonLink to="/exercises" variant="brand">
                  Explore exercises
                </ButtonLink>
              }
            >
              Tap the heart on any exercise to keep it here.
            </EmptyState>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {favorites.map((f) => (
                <FavoriteCard key={f.id} exercise={f} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
