export const BODY_PARTS = [
  'chest',
  'back',
  'shoulders',
  'upper arms',
  'lower arms',
  'upper legs',
  'lower legs',
  'waist',
  'cardio',
  'neck',
] as const;

export type BodyPart = (typeof BODY_PARTS)[number];

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export type ExerciseMedia =
  | { kind: 'gif'; src: string }
  /** Start/finish photos; `gif` is the ExerciseDB animation of the same movement, if matched. */
  | { kind: 'frames'; frames: string[]; gif?: string };

/** Unwatermarked photos available (free-exercise-db), shown before ExerciseDB GIFs. */
export const hasPhotos = (ex: { media: ExerciseMedia }) => ex.media.kind === 'frames';

export interface Exercise {
  id: string;
  name: string;
  bodyPart: BodyPart;
  /** Primary muscle, in ExerciseDB vocabulary (e.g. "pectorals", "quads"). */
  target: string;
  secondaryMuscles: string[];
  equipment: string;
  media: ExerciseMedia;
  instructions: string[];
  description?: string;
  difficulty: Difficulty;
  category: string;
  mechanic?: 'compound' | 'isolation';
  force?: 'push' | 'pull' | 'static';
}

export type DataSource = 'exercisedb' | 'free-exercise-db';

export interface Catalogue {
  source: DataSource;
  fetchedAt: number;
  exercises: Exercise[];
  /** Why the fallback dataset is in use (no-key, quota, network…). */
  fallbackReason?: string;
  /** Live catalogue merged with the open dataset: how many exercises show photos. */
  photoCount?: number;
  /** Old free-exercise-db id → merged ExerciseDB id, so earlier links keep working. */
  aliases?: Record<string, string>;
}

export interface Video {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  views?: string;
  length?: string;
  published?: string;
}
