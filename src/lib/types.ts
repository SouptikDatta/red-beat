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

export type ExerciseMedia = { kind: 'gif'; src: string } | { kind: 'frames'; frames: string[] };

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
