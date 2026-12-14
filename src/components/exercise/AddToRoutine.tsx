import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/cn';
import type { Exercise } from '@/lib/types';
import { toast } from '@/stores/toast';
import { useWorkouts } from '@/stores/workouts';

/** "Add to routine" button + picker dialog (create a routine inline). */
export function AddToRoutine({ exercise, className }: { exercise: Exercise; className?: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const routines = useWorkouts((s) => s.routines);
  const addToRoutine = useWorkouts((s) => s.addToRoutine);
  const createRoutine = useWorkouts((s) => s.createRoutine);

  const add = (id: string, routineName: string) => {
    addToRoutine(id, exercise);
    setOpen(false);
    toast(`Added to “${routineName}”`);
  };

  return (
    <>
      <Button variant="solid" size="md" className={className} onClick={() => setOpen(true)}>
        <span className="icon-[ph--plus-bold] size-4" /> Add to routine
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add to routine">
        <div className="flex flex-col gap-5 p-5">
          <p className="text-sm text-muted">
            Add <strong className="text-ink">{exercise.name}</strong> to one of your routines.
            Routines are saved on this device.
          </p>
          {routines.length > 0 && (
            <ul
              className="flex max-h-64 flex-col divide-y divide-line overflow-auto border border-line"
              data-lenis-prevent
            >
              {routines.map((r) => {
                const has = r.items.some((it) => it.exercise.id === exercise.id);
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => add(r.id, r.name)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2"
                    >
                      <span>
                        <span className="block font-semibold">{r.name}</span>
                        <span className="text-xs text-muted">
                          {r.items.length} exercise{r.items.length === 1 ? '' : 's'}
                          {has && ' · already included'}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'icon-[ph--plus-circle-bold] size-5',
                          has ? 'text-muted' : 'text-brand',
                        )}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              const routineName = name.trim() || 'My routine';
              const id = createRoutine(routineName);
              add(id, routineName);
              setName('');
            }}
          >
            <label className="sr-only" htmlFor="new-routine">
              New routine name
            </label>
            <input
              id="new-routine"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New routine, e.g. Push day"
              maxLength={40}
              className="h-11 flex-1 border border-line-strong bg-bg px-3.5 text-sm outline-none focus-visible:border-brand"
            />
            <Button type="submit" variant="brand">
              Create &amp; add
            </Button>
          </form>
          <Link
            to="/workouts"
            className="self-start eyebrow text-muted hover:text-brand"
            onClick={() => setOpen(false)}
          >
            Manage my workouts →
          </Link>
        </div>
      </Modal>
    </>
  );
}
