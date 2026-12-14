import { describe, expect, it } from 'vitest';
import { buildIndex, filterExercises } from './catalogue';
import { MAP_TO_TARGETS, TARGETS, secondaryToMap } from './muscles';
import { displayName, mergeCatalogues, normalizeExerciseDb, normalizeFreeDb } from './normalize';
import { chooseSplit, generatePlan, type PlannerInput } from './planner';
import { complementary, exerciseOfTheDay, muscleRecommendations, sameTarget } from './recommend';
import { sanitizeQuery, slimVideos } from '../../server/rapidapi';
import type { Exercise } from './types';

const rawDb = [
  {
    id: '0001',
    name: '3/4 sit-up',
    bodyPart: 'waist',
    target: 'abs',
    equipment: 'body weight',
    gifUrl: 'https://v2.exercisedb.io/image/a',
    secondaryMuscles: ['hip flexors', 'lower back'],
    instructions: ['Lie down.', 'Curl up.'],
    description: 'Core move.',
    difficulty: 'beginner',
    category: 'strength',
  },
  { id: 'bad', name: 'no gif', bodyPart: 'waist', target: 'abs' },
  { id: '0002', name: 'x', bodyPart: 'tail', target: 'abs', gifUrl: 'g' },
];

const rawFree = [
  {
    id: 'Barbell_Squat',
    name: 'Barbell Squat',
    level: 'expert',
    mechanic: 'compound',
    force: 'push',
    equipment: 'barbell',
    primaryMuscles: ['quadriceps'],
    secondaryMuscles: ['glutes', 'middle back'],
    instructions: ['Squat.'],
    category: 'powerlifting',
    images: ['Barbell_Squat/0.jpg', 'Barbell_Squat/1.jpg'],
  },
  {
    id: 'Jog',
    name: 'Jogging',
    level: 'beginner',
    equipment: null,
    primaryMuscles: ['quadriceps'],
    secondaryMuscles: [],
    instructions: [],
    category: 'cardio',
    images: ['Jog/0.jpg'],
  },
  {
    id: 'NoMuscle',
    name: 'X',
    primaryMuscles: ['unknown'],
    images: ['a.jpg'],
    category: 'strength',
  },
];

describe('normalize', () => {
  it('maps ExerciseDB records and drops invalid ones', () => {
    const out = normalizeExerciseDb(rawDb);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({
      id: '0001',
      name: '3/4 Sit-Up',
      bodyPart: 'waist',
      difficulty: 'beginner',
      media: { kind: 'gif', src: 'https://v2.exercisedb.io/image/a' },
    });
  });

  it('maps free-exercise-db onto ExerciseDB vocabulary', () => {
    const out = normalizeFreeDb(rawFree, 'https://cdn/');
    expect(out).toHaveLength(2);
    const [squat, jog] = out;
    expect(squat).toMatchObject({
      target: 'quads',
      bodyPart: 'upper legs',
      difficulty: 'advanced',
      category: 'strength',
      mechanic: 'compound',
      secondaryMuscles: ['glutes', 'upper back'],
      media: {
        kind: 'frames',
        frames: ['https://cdn/Barbell_Squat/0.jpg', 'https://cdn/Barbell_Squat/1.jpg'],
      },
    });
    expect(jog).toMatchObject({
      bodyPart: 'cardio',
      target: 'cardiovascular system',
      equipment: 'body weight',
    });
  });

  it('title-cases names', () => {
    expect(displayName('dumbbell incline t-raise')).toBe('Dumbbell Incline T-Raise');
    expect(displayName('push-up (wall)')).toBe('Push-Up (Wall)');
  });

  it('returns [] for non-array payloads', () => {
    expect(normalizeExerciseDb({ message: 'quota' })).toEqual([]);
    expect(normalizeFreeDb(null, '')).toEqual([]);
  });
});

describe('muscle maps', () => {
  it('every map target exists in TARGETS', () => {
    for (const targets of Object.values(MAP_TO_TARGETS)) {
      for (const t of targets ?? []) expect(TARGETS[t], t).toBeDefined();
    }
  });
  it('maps secondary muscle names to regions', () => {
    expect(secondaryToMap('lower back')).toEqual(['lower-back']);
    expect(secondaryToMap('rear deltoids')).toEqual(['back-deltoids']);
    expect(secondaryToMap('hip flexors')).toEqual(['quadriceps']);
    expect(secondaryToMap('abductors')).toEqual(['abductors']);
    expect(secondaryToMap('mystery')).toEqual([]);
  });
});

// A synthetic catalogue big enough to exercise search, recommendations and the planner.
function makeCatalogue(): Exercise[] {
  const targets = Object.entries(TARGETS);
  const equipment = ['dumbbell', 'barbell', 'body weight', 'cable', 'band'];
  const levels = ['beginner', 'intermediate', 'advanced'] as const;
  const list: Exercise[] = [];
  let n = 0;
  for (const [target, info] of targets) {
    for (let i = 0; i < 9; i++) {
      n++;
      list.push({
        id: String(n).padStart(4, '0'),
        name: `${equipment[i % 5]} ${target} move ${i}`,
        bodyPart: info.bodyPart,
        target,
        secondaryMuscles: i % 3 === 0 ? ['a', 'b', 'c'] : ['a'],
        equipment: equipment[i % 5],
        media: { kind: 'gif', src: `g${n}` },
        instructions: [],
        difficulty: levels[i % 3],
        category: info.bodyPart === 'cardio' ? 'cardio' : i === 8 ? 'stretching' : 'strength',
      });
    }
  }
  return list;
}

describe('catalogue index & search', () => {
  const index = buildIndex({ source: 'exercisedb', fetchedAt: 0, exercises: makeCatalogue() });

  it('builds facets', () => {
    expect(index.byId.size).toBe(index.exercises.length);
    expect(index.targets.find((t) => t.value === 'biceps')?.count).toBe(9);
  });

  it('filters and searches with AND semantics', () => {
    const r = filterExercises(index, { q: 'dumbbell biceps', bodyPart: 'upper arms' });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((e) => e.target === 'biceps' && e.equipment === 'dumbbell')).toBe(true);
    expect(filterExercises(index, { q: 'zzz' })).toEqual([]);
  });

  it('sorts by difficulty', () => {
    const r = filterExercises(index, { target: 'quads', sort: 'difficulty' });
    expect(r[0].difficulty).toBe('beginner');
    expect(r.at(-1)!.difficulty).toBe('advanced');
  });

  it('recommendations exclude the current exercise and are deterministic', () => {
    const ex = index.byTarget.get('biceps')![0];
    const a = sameTarget(index, ex);
    expect(a.some((e) => e.id === ex.id)).toBe(false);
    expect(sameTarget(index, ex).map((e) => e.id)).toEqual(a.map((e) => e.id));
    expect(complementary(index, ex).every((e) => ['triceps', 'forearms'].includes(e.target))).toBe(
      true,
    );
    expect(exerciseOfTheDay(index, new Date(2026, 0, 1))?.id).toBe(
      exerciseOfTheDay(index, new Date(2026, 0, 1))?.id,
    );
    const recs = muscleRecommendations(index, ['pectorals']);
    expect(recs.total).toBe(9);
    expect(recs.routine.length).toBeGreaterThanOrEqual(3);
  });

  it('generates deterministic plans that respect equipment access', () => {
    const input: PlannerInput = {
      goal: 'muscle',
      level: 'intermediate',
      days: 4,
      access: 'dumbbells',
      minutes: 60,
      seed: 7,
    };
    const plan = generatePlan(index, input);
    expect(plan.splitName).toBe('Upper · Lower');
    expect(plan.days).toHaveLength(4);
    for (const d of plan.days) {
      expect(d.items.length).toBeGreaterThan(0);
      for (const it of d.items)
        expect(['dumbbell', 'body weight', 'band']).toContain(it.exercise.equipment);
    }
    expect(generatePlan(index, input)).toEqual(plan);
    expect(generatePlan(index, { ...input, seed: 8 })).not.toEqual(plan);
  });

  it('chooses sensible splits', () => {
    expect(chooseSplit({ goal: 'strength', level: 'beginner', days: 3 }).name).toBe('Full body');
    expect(chooseSplit({ goal: 'strength', level: 'advanced', days: 3 }).name).toBe(
      'Push · Pull · Legs',
    );
    expect(chooseSplit({ goal: 'mobility', level: 'advanced', days: 9 }).days).toHaveLength(6);
  });
});

describe('photo merge', () => {
  const base = {
    bodyPart: 'waist' as const,
    target: 'abs',
    secondaryMuscles: [],
    equipment: 'body weight',
    instructions: [],
    difficulty: 'beginner' as const,
    category: 'strength',
  };
  const rapid: Exercise[] = [
    { ...base, id: '0001', name: '3/4 Sit-Up', media: { kind: 'gif', src: 'g1' } },
    { ...base, id: '0002', name: 'Air Bike', media: { kind: 'gif', src: 'g2' } },
  ];
  const free: Exercise[] = [
    {
      ...base,
      id: '3_4_Sit-Up',
      name: '3/4 Sit-Up',
      media: { kind: 'frames', frames: ['a', 'b'] },
      force: 'pull',
    },
    { ...base, id: 'Ab_Roller', name: 'Wall Sit', media: { kind: 'frames', frames: ['c', 'd'] } },
  ];
  const { exercises, aliases } = mergeCatalogues(rapid, free, { '0001': '3_4_Sit-Up' });

  it('keeps every exercise once, matched pairs merged with the GIF as fallback', () => {
    expect(exercises.map((e) => e.id)).toEqual(['0001', '0002', 'Ab_Roller']);
    expect(exercises[0].media).toEqual({ kind: 'frames', frames: ['a', 'b'], gif: 'g1' });
    expect(exercises[0].force).toBe('pull');
    expect(exercises[1].media.kind).toBe('gif');
    expect(aliases).toEqual({ '3_4_Sit-Up': '0001' });
  });

  it('lists photo exercises first by default, A → Z on request', () => {
    const index = buildIndex({ source: 'exercisedb', fetchedAt: 0, exercises });
    const ids = (sort?: 'name') => filterExercises(index, { sort }).map((e) => e.id);
    expect(ids()).toEqual(['0001', 'Ab_Roller', '0002']);
    expect(ids('name')).toEqual(['0001', '0002', 'Ab_Roller']);
  });
});

describe('server helpers', () => {
  it('sanitises video queries', () => {
    expect(sanitizeQuery('  barbell   curl exercise ')).toBe('barbell curl exercise');
    expect(sanitizeQuery('<script>')).toBeNull();
    expect(sanitizeQuery('a')).toBeNull();
    expect(sanitizeQuery('x'.repeat(81))).toBeNull();
  });
  it('slims YouTube payloads', () => {
    const out = slimVideos({
      contents: [
        {
          video: {
            videoId: 'abc',
            title: 'T',
            channelName: 'C',
            thumbnails: [
              { url: 's', width: 1 },
              { url: 'l', width: 9 },
            ],
          },
        },
        { channel: {} },
      ],
    });
    expect(out).toEqual([
      {
        id: 'abc',
        title: 'T',
        channel: 'C',
        thumbnail: 'l',
        views: undefined,
        length: undefined,
        published: undefined,
      },
    ]);
  });
});
