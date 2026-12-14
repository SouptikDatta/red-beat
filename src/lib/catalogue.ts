import { TARGETS } from './muscles';
import {
  BODY_PARTS,
  hasPhotos,
  type BodyPart,
  type Catalogue,
  type Difficulty,
  type Exercise,
} from './types';

/** Photo exercises (no watermark) before GIF-only ones, then A → Z. */
const featured = (a: Exercise, b: Exercise) =>
  Number(hasPhotos(b)) - Number(hasPhotos(a)) || a.name.localeCompare(b.name);
const byName = (a: Exercise, b: Exercise) => a.name.localeCompare(b.name);

export interface Facet<T extends string = string> {
  value: T;
  count: number;
}

export interface CatalogueIndex extends Catalogue {
  byId: Map<string, Exercise>;
  byBodyPart: Map<BodyPart, Exercise[]>;
  byTarget: Map<string, Exercise[]>;
  byEquipment: Map<string, Exercise[]>;
  bodyParts: Facet<BodyPart>[];
  targets: Facet[];
  equipment: Facet[];
  /** Lower-cased searchable text per exercise id. */
  haystack: Map<string, string>;
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

const facets = <K extends string>(map: Map<K, unknown[]>): Facet<K>[] =>
  [...map.entries()]
    .map(([value, list]) => ({ value, count: list.length }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));

/** Built once per catalogue (memoised by TanStack Query's `select`). */
export function buildIndex(catalogue: Catalogue): CatalogueIndex {
  const byId = new Map<string, Exercise>();
  const byBodyPart = new Map<BodyPart, Exercise[]>();
  const byTarget = new Map<string, Exercise[]>();
  const byEquipment = new Map<string, Exercise[]>();
  const haystack = new Map<string, string>();

  const exercises = [...catalogue.exercises].sort(featured);
  for (const ex of exercises) {
    byId.set(ex.id, ex);
    push(byBodyPart, ex.bodyPart, ex);
    push(byTarget, ex.target, ex);
    push(byEquipment, ex.equipment, ex);
    haystack.set(
      ex.id,
      [
        ex.name,
        ex.target,
        TARGETS[ex.target]?.label,
        ex.bodyPart,
        ex.equipment,
        ...ex.secondaryMuscles,
      ]
        .join(' ')
        .toLowerCase(),
    );
  }

  return {
    ...catalogue,
    exercises,
    byId,
    byBodyPart,
    byTarget,
    byEquipment,
    bodyParts: BODY_PARTS.filter((b) => byBodyPart.has(b)).map((value) => ({
      value,
      count: byBodyPart.get(value)!.length,
    })),
    targets: facets(byTarget),
    equipment: facets(byEquipment),
    haystack,
  };
}

/* ------------------------------------------------------------------ */
/* Filtering & search                                                  */
/* ------------------------------------------------------------------ */

export type SortKey = 'featured' | 'relevance' | 'name' | 'difficulty';

export interface ExerciseFilters {
  q?: string;
  bodyPart?: BodyPart | null;
  target?: string | null;
  equipment?: string | null;
  difficulty?: Difficulty | null;
  sort?: SortKey;
}

const DIFF_RANK: Record<Difficulty, number> = { beginner: 0, intermediate: 1, advanced: 2 };

function score(ex: Exercise, text: string, tokens: string[], phrase: string): number {
  const name = ex.name.toLowerCase();
  let s = 0;
  if (name === phrase) s += 100;
  else if (name.startsWith(phrase)) s += 60;
  else if (name.includes(phrase)) s += 40;
  for (const t of tokens) {
    if (name.includes(t)) s += 10;
    else if (text.includes(t)) s += 3;
  }
  return s;
}

export function filterExercises(index: CatalogueIndex, f: ExerciseFilters): Exercise[] {
  let list: Exercise[] =
    (f.bodyPart && index.byBodyPart.get(f.bodyPart)) ||
    (f.target && index.byTarget.get(f.target)) ||
    (f.equipment && index.byEquipment.get(f.equipment)) ||
    index.exercises;
  if (f.bodyPart && !index.byBodyPart.has(f.bodyPart)) list = [];

  list = list.filter(
    (ex) =>
      (!f.bodyPart || ex.bodyPart === f.bodyPart) &&
      (!f.target || ex.target === f.target) &&
      (!f.equipment || ex.equipment === f.equipment) &&
      (!f.difficulty || ex.difficulty === f.difficulty),
  );

  const phrase = (f.q ?? '').toLowerCase().trim();
  if (phrase) {
    const tokens = phrase.split(/\s+/).filter(Boolean);
    const scored: { ex: Exercise; s: number }[] = [];
    for (const ex of list) {
      const text = index.haystack.get(ex.id) ?? '';
      if (!tokens.every((t) => text.includes(t))) continue;
      scored.push({ ex, s: score(ex, text, tokens, phrase) });
    }
    if (!f.sort || f.sort === 'relevance') {
      return scored.sort((a, b) => b.s - a.s || featured(a.ex, b.ex)).map((x) => x.ex);
    }
    list = scored.map((x) => x.ex);
  }

  if (f.sort === 'difficulty') {
    return [...list].sort(
      (a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty] || featured(a, b),
    );
  }
  if (f.sort === 'name') return [...list].sort(byName);
  return list; // index order: photos first, then A → Z
}
