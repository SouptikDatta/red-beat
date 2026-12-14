import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Exercise, ExerciseMedia } from '@/lib/types';

/** A snapshot, so saved items survive a data-source switch or an API outage. */
export interface SavedExercise {
  id: string;
  name: string;
  target: string;
  bodyPart: string;
  equipment: string;
  media: ExerciseMedia;
}

export interface RoutineItem {
  uid: string;
  exercise: SavedExercise;
  sets: number;
  reps: string;
  restSec: number;
}

export interface Routine {
  id: string;
  name: string;
  createdAt: number;
  items: RoutineItem[];
}

export const snapshot = (ex: Exercise | SavedExercise): SavedExercise => ({
  id: ex.id,
  name: ex.name,
  target: ex.target,
  bodyPart: ex.bodyPart,
  equipment: ex.equipment,
  media: ex.media,
});

const uid = () => Math.random().toString(36).slice(2, 10);

interface WorkoutState {
  favorites: SavedExercise[];
  routines: Routine[];
  toggleFavorite: (ex: Exercise | SavedExercise) => boolean;
  createRoutine: (name: string, items?: Omit<RoutineItem, 'uid'>[]) => string;
  renameRoutine: (id: string, name: string) => void;
  deleteRoutine: (id: string) => void;
  addToRoutine: (routineId: string, ex: Exercise | SavedExercise) => void;
  updateItem: (
    routineId: string,
    itemUid: string,
    patch: Partial<Omit<RoutineItem, 'uid' | 'exercise'>>,
  ) => void;
  removeItem: (routineId: string, itemUid: string) => void;
  moveItem: (routineId: string, itemUid: string, dir: -1 | 1) => void;
}

const mapRoutine = (routines: Routine[], id: string, fn: (r: Routine) => Routine) =>
  routines.map((r) => (r.id === id ? fn(r) : r));

export const useWorkouts = create<WorkoutState>()(
  persist(
    (set, get) => ({
      favorites: [],
      routines: [],

      toggleFavorite: (ex) => {
        const exists = get().favorites.some((f) => f.id === ex.id);
        set({
          favorites: exists
            ? get().favorites.filter((f) => f.id !== ex.id)
            : [snapshot(ex), ...get().favorites],
        });
        return !exists;
      },

      createRoutine: (name, items = []) => {
        const id = uid();
        const routine: Routine = {
          id,
          name: name.trim() || 'My routine',
          createdAt: Date.now(),
          items: items.map((it) => ({ ...it, exercise: snapshot(it.exercise), uid: uid() })),
        };
        set({ routines: [routine, ...get().routines] });
        return id;
      },

      renameRoutine: (id, name) =>
        set({
          routines: mapRoutine(get().routines, id, (r) => ({ ...r, name: name.trim() || r.name })),
        }),

      deleteRoutine: (id) => set({ routines: get().routines.filter((r) => r.id !== id) }),

      addToRoutine: (routineId, ex) =>
        set({
          routines: mapRoutine(get().routines, routineId, (r) => ({
            ...r,
            items: [
              ...r.items,
              { uid: uid(), exercise: snapshot(ex), sets: 3, reps: '8–12', restSec: 90 },
            ],
          })),
        }),

      updateItem: (routineId, itemUid, patch) =>
        set({
          routines: mapRoutine(get().routines, routineId, (r) => ({
            ...r,
            items: r.items.map((it) => (it.uid === itemUid ? { ...it, ...patch } : it)),
          })),
        }),

      removeItem: (routineId, itemUid) =>
        set({
          routines: mapRoutine(get().routines, routineId, (r) => ({
            ...r,
            items: r.items.filter((it) => it.uid !== itemUid),
          })),
        }),

      moveItem: (routineId, itemUid, dir) =>
        set({
          routines: mapRoutine(get().routines, routineId, (r) => {
            const i = r.items.findIndex((it) => it.uid === itemUid);
            const j = i + dir;
            if (i < 0 || j < 0 || j >= r.items.length) return r;
            const items = [...r.items];
            [items[i], items[j]] = [items[j], items[i]];
            return { ...r, items };
          }),
        }),
    }),
    { name: 'redbeat-workouts', version: 1 },
  ),
);

export const useIsFavorite = (id: string) =>
  useWorkouts((s) => s.favorites.some((f) => f.id === id));

/** Rough session length: work ~45 s per set + rest, plus a 8-minute warm-up. */
export const routineMinutes = (r: Routine) =>
  r.items.length === 0
    ? 0
    : Math.round((8 * 60 + r.items.reduce((s, it) => s + it.sets * (45 + it.restSec), 0)) / 60);
