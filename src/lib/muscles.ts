import type { MapMuscle } from './bodyMapData';
import type { BodyPart } from './types';

export type MapView = 'front' | 'back';

export interface TargetInfo {
  label: string;
  bodyPart: BodyPart;
  /** Regions on the body map. */
  map: MapMuscle[];
  view: MapView;
  blurb: string;
  /** YouTube search phrase for muscle-level video suggestions. */
  videoQuery: string;
}

/** The 19 ExerciseDB target muscles, with display info. */
export const TARGETS: Record<string, TargetInfo> = {
  pectorals: {
    label: 'Chest',
    bodyPart: 'chest',
    map: ['chest'],
    view: 'front',
    blurb: 'Pressing power and upper-body width. Trains pushing strength for everyday life.',
    videoQuery: 'best chest workout',
  },
  'serratus anterior': {
    label: 'Serratus',
    bodyPart: 'chest',
    map: ['obliques'],
    view: 'front',
    blurb: 'The "boxer\'s muscle" that keeps your shoulder blades stable when you push and reach.',
    videoQuery: 'serratus anterior exercises',
  },
  delts: {
    label: 'Shoulders',
    bodyPart: 'shoulders',
    map: ['front-deltoids', 'back-deltoids'],
    view: 'front',
    blurb: 'Rounded, resilient shoulders built for overhead strength and healthy joints.',
    videoQuery: 'best shoulder workout',
  },
  lats: {
    label: 'Lats',
    bodyPart: 'back',
    map: ['upper-back'],
    view: 'back',
    blurb: 'The widest muscles of the back. They drive every pull-up, row and swim stroke.',
    videoQuery: 'best lat exercises',
  },
  'upper back': {
    label: 'Upper back',
    bodyPart: 'back',
    map: ['upper-back', 'trapezius'],
    view: 'back',
    blurb: 'Rhomboids and mid-traps that hold good posture and protect the shoulders.',
    videoQuery: 'upper back workout',
  },
  traps: {
    label: 'Traps',
    bodyPart: 'back',
    map: ['trapezius'],
    view: 'back',
    blurb: 'Neck-to-mid-back stabilisers that carry loads and keep your shoulders strong.',
    videoQuery: 'trap exercises',
  },
  spine: {
    label: 'Lower back',
    bodyPart: 'back',
    map: ['lower-back'],
    view: 'back',
    blurb: 'Spinal erectors that brace the torso for lifting, bending and athletic movement.',
    videoQuery: 'lower back strengthening exercises',
  },
  biceps: {
    label: 'Biceps',
    bodyPart: 'upper arms',
    map: ['biceps'],
    view: 'front',
    blurb: 'Elbow flexors for curling, carrying and pulling. The classic showpiece muscle.',
    videoQuery: 'best biceps workout',
  },
  triceps: {
    label: 'Triceps',
    bodyPart: 'upper arms',
    map: ['triceps'],
    view: 'back',
    blurb: 'Two-thirds of your upper arm. Locks out every press and push.',
    videoQuery: 'best triceps workout',
  },
  forearms: {
    label: 'Forearms',
    bodyPart: 'lower arms',
    map: ['forearm'],
    view: 'front',
    blurb: 'Grip strength that carries over to every pull, hang and heavy hold.',
    videoQuery: 'forearm grip workout',
  },
  abs: {
    label: 'Abs',
    bodyPart: 'waist',
    map: ['abs', 'obliques'],
    view: 'front',
    blurb: 'A strong core transfers force between upper and lower body and protects the spine.',
    videoQuery: 'best ab workout',
  },
  quads: {
    label: 'Quads',
    bodyPart: 'upper legs',
    map: ['quadriceps'],
    view: 'front',
    blurb: 'Front-of-thigh power for squatting, sprinting, jumping and climbing stairs.',
    videoQuery: 'best quad exercises',
  },
  hamstrings: {
    label: 'Hamstrings',
    bodyPart: 'upper legs',
    map: ['hamstring'],
    view: 'back',
    blurb: 'Back-of-thigh muscles for hip hinge strength, speed and knee health.',
    videoQuery: 'best hamstring exercises',
  },
  glutes: {
    label: 'Glutes',
    bodyPart: 'upper legs',
    map: ['gluteal'],
    view: 'back',
    blurb: "The body's biggest muscle group: hip power for lifting, running and posture.",
    videoQuery: 'best glute workout',
  },
  adductors: {
    label: 'Adductors',
    bodyPart: 'upper legs',
    map: ['adductor'],
    view: 'back',
    blurb: 'Inner-thigh muscles that stabilise the hips and knees in squats and lunges.',
    videoQuery: 'adductor exercises',
  },
  abductors: {
    label: 'Abductors',
    bodyPart: 'upper legs',
    map: ['abductors'],
    view: 'front',
    blurb: 'Outer-hip muscles that keep knees tracking well and hips level when you move.',
    videoQuery: 'hip abductor exercises',
  },
  calves: {
    label: 'Calves',
    bodyPart: 'lower legs',
    map: ['calves', 'left-soleus', 'right-soleus'],
    view: 'back',
    blurb: 'Spring-loaded lower legs for running, jumping and ankle stability.',
    videoQuery: 'best calf workout',
  },
  'levator scapulae': {
    label: 'Neck',
    bodyPart: 'neck',
    map: ['neck'],
    view: 'front',
    blurb: 'Neck stabilisers that ease desk tension and support the shoulders.',
    videoQuery: 'neck strengthening exercises',
  },
  'cardiovascular system': {
    label: 'Cardio',
    bodyPart: 'cardio',
    map: [],
    view: 'front',
    blurb: 'Heart and lung fitness: the engine behind every rep, round and run.',
    videoQuery: 'cardio workout at home',
  },
};

export const targetLabel = (target: string) => TARGETS[target]?.label ?? titleCase(target);

export interface BodyPartInfo {
  label: string;
  map: MapMuscle[];
  view: MapView;
  blurb: string;
}

export const BODY_PART_INFO: Record<BodyPart, BodyPartInfo> = {
  chest: { label: 'Chest', map: ['chest'], view: 'front', blurb: 'Press, fly, push.' },
  back: {
    label: 'Back',
    map: ['upper-back', 'lower-back', 'trapezius'],
    view: 'back',
    blurb: 'Pull, row, hinge.',
  },
  shoulders: {
    label: 'Shoulders',
    map: ['front-deltoids', 'back-deltoids'],
    view: 'front',
    blurb: 'Press, raise, rotate.',
  },
  'upper arms': {
    label: 'Arms',
    map: ['biceps', 'triceps'],
    view: 'front',
    blurb: 'Curl, extend, lock out.',
  },
  'lower arms': { label: 'Forearms', map: ['forearm'], view: 'front', blurb: 'Grip, hold, carry.' },
  'upper legs': {
    label: 'Legs',
    map: ['quadriceps', 'abductors'],
    view: 'front',
    blurb: 'Squat, lunge, drive.',
  },
  'lower legs': {
    label: 'Calves',
    map: ['calves', 'left-soleus', 'right-soleus'],
    view: 'back',
    blurb: 'Raise, jump, sprint.',
  },
  waist: {
    label: 'Core',
    map: ['abs', 'obliques'],
    view: 'front',
    blurb: 'Brace, rotate, resist.',
  },
  cardio: { label: 'Cardio', map: [], view: 'front', blurb: 'Move, sweat, breathe.' },
  neck: { label: 'Neck', map: ['neck'], view: 'front', blurb: 'Stabilise, align.' },
};

export const MAP_LABELS: Partial<Record<MapMuscle, string>> = {
  chest: 'Chest',
  obliques: 'Obliques & serratus',
  abs: 'Abs',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearm: 'Forearms',
  'front-deltoids': 'Front delts',
  'back-deltoids': 'Rear delts',
  trapezius: 'Traps',
  'upper-back': 'Lats & upper back',
  'lower-back': 'Lower back',
  neck: 'Neck',
  quadriceps: 'Quads',
  abductors: 'Outer hips',
  adductor: 'Inner thighs',
  hamstring: 'Hamstrings',
  gluteal: 'Glutes',
  calves: 'Calves',
  'left-soleus': 'Calves',
  'right-soleus': 'Calves',
};

/** Clicking a map region selects these ExerciseDB targets (first = primary). */
export const MAP_TO_TARGETS: Partial<Record<MapMuscle, string[]>> = {
  chest: ['pectorals'],
  obliques: ['abs', 'serratus anterior'],
  abs: ['abs'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearm: ['forearms'],
  'front-deltoids': ['delts'],
  'back-deltoids': ['delts'],
  trapezius: ['traps', 'upper back'],
  'upper-back': ['lats', 'upper back'],
  'lower-back': ['spine'],
  neck: ['levator scapulae'],
  quadriceps: ['quads'],
  abductors: ['abductors'],
  adductor: ['adductors'],
  hamstring: ['hamstrings'],
  gluteal: ['glutes'],
  calves: ['calves'],
  'left-soleus': ['calves'],
  'right-soleus': ['calves'],
};

/** Secondary-muscle names (ExerciseDB + free-exercise-db vocab) → map regions. */
const SECONDARY_RULES: [RegExp, MapMuscle[]][] = [
  [/rear delt|posterior delt/, ['back-deltoids']],
  [/shoulder|deltoid|delts|rotator/, ['front-deltoids']],
  [/upper chest|chest|pector/, ['chest']],
  [/oblique|serratus/, ['obliques']],
  [/core|abdominal|abs|lower abs/, ['abs']],
  [/hip flexor/, ['quadriceps']],
  [/groin|inner thigh|adductor/, ['adductor']],
  [/abductor/, ['abductors']],
  [/quad/, ['quadriceps']],
  [/hamstring/, ['hamstring']],
  [/glute/, ['gluteal']],
  [/soleus|calf|calves|ankle|shin|feet/, ['calves']],
  [/lower back|spine|erector/, ['lower-back']],
  [/trap/, ['trapezius']],
  [/rhomboid|upper back|middle back|lats|latissimus|back/, ['upper-back']],
  [/bicep|brachialis/, ['biceps']],
  [/tricep/, ['triceps']],
  [/forearm|wrist|grip|hand/, ['forearm']],
  [/neck|sternocleidomastoid|levator/, ['neck']],
];

export function secondaryToMap(name: string): MapMuscle[] {
  const n = name.toLowerCase();
  for (const [re, regions] of SECONDARY_RULES) if (re.test(n)) return regions;
  return [];
}

/** Opposing / complementary muscles for "complete the session" suggestions. */
export const COMPLEMENTS: Record<string, string[]> = {
  pectorals: ['upper back', 'lats'],
  'serratus anterior': ['upper back', 'pectorals'],
  delts: ['lats', 'upper back'],
  lats: ['pectorals', 'delts'],
  'upper back': ['pectorals', 'delts'],
  traps: ['delts', 'pectorals'],
  spine: ['abs', 'glutes'],
  biceps: ['triceps', 'forearms'],
  triceps: ['biceps', 'forearms'],
  forearms: ['biceps', 'triceps'],
  abs: ['spine', 'glutes'],
  quads: ['hamstrings', 'glutes'],
  hamstrings: ['quads', 'glutes'],
  glutes: ['quads', 'hamstrings'],
  adductors: ['abductors', 'glutes'],
  abductors: ['adductors', 'glutes'],
  calves: ['quads', 'hamstrings'],
  'levator scapulae': ['traps', 'upper back'],
  'cardiovascular system': ['abs', 'quads'],
};

export function titleCase(s: string): string {
  return s.replace(/(^|[\s(/-])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
}
