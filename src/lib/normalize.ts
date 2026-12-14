import { titleCase } from './muscles';
import { BODY_PARTS, type BodyPart, type Difficulty, type Exercise } from './types';

const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v.trim() : fallback);
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : [];

const isBodyPart = (v: string): v is BodyPart => (BODY_PARTS as readonly string[]).includes(v);

function toDifficulty(v: string): Difficulty {
  if (v === 'beginner' || v === 'intermediate' || v === 'advanced') return v;
  if (v === 'expert') return 'advanced';
  return 'intermediate';
}

/** Display name: ExerciseDB names are lower-case ("3/4 sit-up" → "3/4 Sit-Up"). */
export function displayName(name: string): string {
  return titleCase(name.replace(/\s+/g, ' ').trim());
}

/* ------------------------------------------------------------------ */
/* ExerciseDB (RapidAPI)                                               */
/* ------------------------------------------------------------------ */

export function normalizeExerciseDb(raw: unknown): Exercise[] {
  if (!Array.isArray(raw)) return [];
  const out: Exercise[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    const id = str(r?.id);
    const gif = str(r?.gifUrl);
    const bodyPart = str(r?.bodyPart).toLowerCase();
    if (!id || !gif || !isBodyPart(bodyPart)) continue;
    out.push({
      id,
      name: displayName(str(r.name, 'Exercise')),
      bodyPart,
      target: str(r.target).toLowerCase(),
      secondaryMuscles: strArr(r.secondaryMuscles).map((m) => m.toLowerCase()),
      equipment: str(r.equipment, 'body weight').toLowerCase(),
      media: { kind: 'gif', src: gif },
      instructions: strArr(r.instructions),
      description: str(r.description) || undefined,
      difficulty: toDifficulty(str(r.difficulty)),
      category: str(r.category, 'strength').toLowerCase(),
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* free-exercise-db (public domain fallback)                           */
/* ------------------------------------------------------------------ */

/** free-exercise-db primary muscle → [ExerciseDB target, body part]. */
const FREE_MUSCLE_MAP: Record<string, [string, BodyPart]> = {
  abdominals: ['abs', 'waist'],
  quadriceps: ['quads', 'upper legs'],
  hamstrings: ['hamstrings', 'upper legs'],
  glutes: ['glutes', 'upper legs'],
  adductors: ['adductors', 'upper legs'],
  abductors: ['abductors', 'upper legs'],
  calves: ['calves', 'lower legs'],
  chest: ['pectorals', 'chest'],
  shoulders: ['delts', 'shoulders'],
  triceps: ['triceps', 'upper arms'],
  biceps: ['biceps', 'upper arms'],
  forearms: ['forearms', 'lower arms'],
  lats: ['lats', 'back'],
  'middle back': ['upper back', 'back'],
  'lower back': ['spine', 'back'],
  traps: ['traps', 'back'],
  neck: ['levator scapulae', 'neck'],
};

const FREE_EQUIPMENT_MAP: Record<string, string> = {
  'body only': 'body weight',
  kettlebells: 'kettlebell',
  bands: 'band',
  'e-z curl bar': 'ez barbell',
  'exercise ball': 'stability ball',
  'foam roll': 'roller',
  machine: 'leverage machine',
};

const FREE_CATEGORY_MAP: Record<string, string> = {
  powerlifting: 'strength',
  'olympic weightlifting': 'strength',
  strongman: 'strength',
};

export function normalizeFreeDb(raw: unknown, mediaBase: string): Exercise[] {
  if (!Array.isArray(raw)) return [];
  const out: Exercise[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    const id = str(r?.id);
    const images = strArr(r?.images);
    const primary = strArr(r?.primaryMuscles)[0]?.toLowerCase();
    const category = str(r?.category).toLowerCase();
    if (!id || images.length === 0) continue;

    let target: string;
    let bodyPart: BodyPart;
    if (category === 'cardio') {
      [target, bodyPart] = ['cardiovascular system', 'cardio'];
    } else if (primary && FREE_MUSCLE_MAP[primary]) {
      [target, bodyPart] = FREE_MUSCLE_MAP[primary];
    } else continue;

    const equipment = str(r.equipment, 'body only').toLowerCase() || 'body only';
    const mechanic = str(r.mechanic);
    const force = str(r.force);
    out.push({
      id,
      name: displayName(str(r.name, 'Exercise')),
      bodyPart,
      target,
      secondaryMuscles: strArr(r.secondaryMuscles).map((m) =>
        m.toLowerCase() === 'middle back' ? 'upper back' : m.toLowerCase(),
      ),
      equipment: FREE_EQUIPMENT_MAP[equipment] ?? equipment,
      media: { kind: 'frames', frames: images.slice(0, 2).map((p) => mediaBase + p) },
      instructions: strArr(r.instructions),
      difficulty: toDifficulty(str(r.level)),
      category: FREE_CATEGORY_MAP[category] ?? (category || 'strength'),
      mechanic: mechanic === 'compound' || mechanic === 'isolation' ? mechanic : undefined,
      force: force === 'push' || force === 'pull' || force === 'static' ? force : undefined,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Merge: ExerciseDB catalogue + free-exercise-db photos               */
/* ------------------------------------------------------------------ */

/**
 * Every ExerciseDB exercise, plus every free-exercise-db exercise.
 * Where `matches` (ExerciseDB id → free id, see scripts/build-photo-map.mjs) pairs the same
 * movement, the two become one entry: ExerciseDB's details with the unwatermarked photos,
 * keeping the GIF as the animation/fallback.
 */
export function mergeCatalogues(
  rapid: Exercise[],
  free: Exercise[],
  matches: Record<string, string>,
): { exercises: Exercise[]; aliases: Record<string, string> } {
  const freeById = new Map(free.map((ex) => [ex.id, ex]));
  const rapidIds = new Set(rapid.map((ex) => ex.id));
  const used = new Set<string>();
  const aliases: Record<string, string> = {};

  const exercises = rapid.map((ex): Exercise => {
    const photo = freeById.get(matches[ex.id] ?? '');
    if (!photo || photo.media.kind !== 'frames' || ex.media.kind !== 'gif') return ex;
    used.add(photo.id);
    aliases[photo.id] ??= ex.id;
    return {
      ...ex,
      media: { kind: 'frames', frames: photo.media.frames, gif: ex.media.src },
      mechanic: ex.mechanic ?? photo.mechanic,
      force: ex.force ?? photo.force,
    };
  });
  for (const ex of free) if (!used.has(ex.id) && !rapidIds.has(ex.id)) exercises.push(ex);
  return { exercises, aliases };
}
