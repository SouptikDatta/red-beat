import type { CatalogueIndex } from './catalogue';
import { COMPLEMENTS } from './muscles';
import { hashString, mulberry32, shuffled, todayKey } from './random';
import { DIFFICULTIES, type Difficulty, type Exercise } from './types';

/** Heuristic: compound lifts move several muscle groups or use a bar. */
export function isCompound(ex: Exercise): boolean {
  if (ex.mechanic) return ex.mechanic === 'compound';
  return ex.secondaryMuscles.length >= 3 || /barbell|trap bar|sled/.test(ex.equipment);
}

/** Pick `n` items, preferring variety in a given key, deterministic per seed. */
function pickVaried(
  pool: Exercise[],
  n: number,
  seed: string,
  key: (ex: Exercise) => string,
): Exercise[] {
  const rand = mulberry32(hashString(seed));
  const order = shuffled(pool, rand);
  const seen = new Set<string>();
  const first: Exercise[] = [];
  const rest: Exercise[] = [];
  for (const ex of order) {
    const k = key(ex);
    if (!seen.has(k)) {
      seen.add(k);
      first.push(ex);
    } else rest.push(ex);
  }
  return [...first, ...rest].slice(0, n);
}

export function sameTarget(index: CatalogueIndex, ex: Exercise, n = 12): Exercise[] {
  const pool = (index.byTarget.get(ex.target) ?? []).filter((e) => e.id !== ex.id);
  return pickVaried(pool, n, `t:${ex.id}`, (e) => e.equipment);
}

export function sameEquipment(index: CatalogueIndex, ex: Exercise, n = 12): Exercise[] {
  const pool = (index.byEquipment.get(ex.equipment) ?? []).filter((e) => e.id !== ex.id);
  return pickVaried(pool, n, `e:${ex.id}`, (e) => e.target);
}

/** Antagonist / complementary muscles: builds a balanced session around this exercise. */
export function complementary(index: CatalogueIndex, ex: Exercise, n = 12): Exercise[] {
  const targets = COMPLEMENTS[ex.target] ?? [];
  const pool = targets.flatMap((t) => index.byTarget.get(t) ?? []);
  const sameLevel = pool.filter((e) => e.difficulty === ex.difficulty);
  return pickVaried(sameLevel.length >= n ? sameLevel : pool, n, `c:${ex.id}`, (e) => e.target);
}

const hasGif = (ex: Exercise) => ex.media.kind === 'gif' || ex.media.frames.length > 0;

export function exerciseOfTheDay(index: CatalogueIndex, date = new Date()): Exercise | undefined {
  const pool = index.exercises.filter(
    (e) => e.category === 'strength' && e.bodyPart !== 'neck' && hasGif(e) && isCompound(e),
  );
  const list = pool.length ? pool : index.exercises;
  if (!list.length) return undefined;
  return list[hashString(todayKey(date)) % list.length];
}

export interface MuscleRecommendations {
  total: number;
  byLevel: Record<Difficulty, Exercise[]>;
  routine: { exercise: Exercise; sets: number; reps: string }[];
  equipment: { value: string; count: number }[];
}

/** Muscle-level picks: best options per level + a ready-made mini routine. */
export function muscleRecommendations(
  index: CatalogueIndex,
  targets: string[],
  seed = 'muscle',
): MuscleRecommendations {
  const pool = targets.flatMap((t) => index.byTarget.get(t) ?? []);
  const byLevel = Object.fromEntries(
    DIFFICULTIES.map((d) => [
      d,
      pickVaried(
        pool.filter((e) => e.difficulty === d),
        4,
        `${seed}:${d}:${targets.join()}`,
        (e) => e.equipment,
      ),
    ]),
  ) as Record<Difficulty, Exercise[]>;

  const compounds = pool.filter(isCompound);
  const isolations = pool.filter((e) => !isCompound(e));
  const routinePicks = [
    ...pickVaried(compounds, 2, `${seed}:rc:${targets.join()}`, (e) => e.equipment),
    ...pickVaried(isolations, 3, `${seed}:ri:${targets.join()}`, (e) => e.equipment),
  ];
  const routine = (
    routinePicks.length >= 3 ? routinePicks : pickVaried(pool, 4, seed, (e) => e.equipment)
  ).map((exercise, i) => ({ exercise, sets: i < 2 ? 4 : 3, reps: i < 2 ? '6–10' : '10–15' }));

  const eq = new Map<string, number>();
  for (const e of pool) eq.set(e.equipment, (eq.get(e.equipment) ?? 0) + 1);
  const equipment = [...eq.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return { total: pool.length, byLevel, routine, equipment };
}
