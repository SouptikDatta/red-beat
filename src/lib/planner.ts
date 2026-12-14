import type { CatalogueIndex } from './catalogue';
import { isCompound } from './recommend';
import { hashString, mulberry32 } from './random';
import type { Difficulty, Exercise } from './types';

export type Goal = 'strength' | 'muscle' | 'fat-loss' | 'mobility';
export type Access = 'gym' | 'dumbbells' | 'bodyweight';

export interface PlannerInput {
  goal: Goal;
  level: Difficulty;
  days: number; // 2–6
  access: Access;
  minutes: number; // 30 | 45 | 60 | 75
  seed: number;
}

export interface PlanItem {
  exercise: Exercise;
  sets: number;
  reps: string;
  restSec: number;
}

export interface PlanDay {
  name: string;
  focus: string;
  targets: string[];
  items: PlanItem[];
  minutes: number;
}

export interface Plan {
  splitName: string;
  days: PlanDay[];
  tips: string[];
}

interface DayTemplate {
  name: string;
  focus: string;
  slots: string[];
}

const T: Record<string, DayTemplate> = {
  push: {
    name: 'Push',
    focus: 'Chest · Shoulders · Triceps',
    slots: [
      'pectorals',
      'delts',
      'pectorals',
      'triceps',
      'delts',
      'triceps',
      'serratus anterior',
      'abs',
    ],
  },
  pull: {
    name: 'Pull',
    focus: 'Back · Biceps',
    slots: ['lats', 'upper back', 'biceps', 'lats', 'traps', 'biceps', 'forearms', 'spine'],
  },
  legs: {
    name: 'Legs',
    focus: 'Quads · Hamstrings · Glutes',
    slots: ['quads', 'hamstrings', 'glutes', 'quads', 'calves', 'abs', 'adductors', 'abductors'],
  },
  upper: {
    name: 'Upper',
    focus: 'Chest · Back · Arms',
    slots: ['pectorals', 'lats', 'delts', 'upper back', 'biceps', 'triceps', 'abs', 'traps'],
  },
  lower: {
    name: 'Lower',
    focus: 'Legs · Core',
    slots: ['quads', 'glutes', 'hamstrings', 'calves', 'abs', 'spine', 'abductors', 'adductors'],
  },
  fullA: {
    name: 'Full body A',
    focus: 'Squat · Press · Pull',
    slots: ['quads', 'pectorals', 'lats', 'hamstrings', 'delts', 'abs', 'biceps', 'calves'],
  },
  fullB: {
    name: 'Full body B',
    focus: 'Hinge · Row · Press',
    slots: ['glutes', 'upper back', 'pectorals', 'quads', 'triceps', 'abs', 'calves', 'delts'],
  },
  fullC: {
    name: 'Full body C',
    focus: 'Lunge · Pull · Core',
    slots: ['hamstrings', 'lats', 'delts', 'quads', 'abs', 'biceps', 'triceps', 'glutes'],
  },
  mobA: {
    name: 'Mobility flow A',
    focus: 'Hips · Spine · Core',
    slots: ['glutes', 'spine', 'hamstrings', 'abs', 'quads', 'adductors', 'calves', 'abductors'],
  },
  mobB: {
    name: 'Mobility flow B',
    focus: 'Shoulders · Back · Core',
    slots: ['delts', 'upper back', 'pectorals', 'abs', 'lats', 'traps', 'spine', 'triceps'],
  },
};

export function chooseSplit(input: Pick<PlannerInput, 'goal' | 'level' | 'days'>) {
  const days = Math.min(6, Math.max(2, Math.round(input.days)));
  if (input.goal === 'mobility') {
    return {
      name: 'Mobility & core',
      days: Array.from({ length: days }, (_, i) => (i % 2 ? 'mobB' : 'mobA')),
    };
  }
  switch (days) {
    case 2:
      return { name: 'Full body', days: ['fullA', 'fullB'] };
    case 3:
      return input.level === 'beginner' || input.goal === 'fat-loss'
        ? { name: 'Full body', days: ['fullA', 'fullB', 'fullC'] }
        : { name: 'Push · Pull · Legs', days: ['push', 'pull', 'legs'] };
    case 4:
      return { name: 'Upper · Lower', days: ['upper', 'lower', 'upper', 'lower'] };
    case 5:
      return { name: 'PPL + Upper · Lower', days: ['push', 'pull', 'legs', 'upper', 'lower'] };
    default:
      return {
        name: 'Push · Pull · Legs ×2',
        days: ['push', 'pull', 'legs', 'push', 'pull', 'legs'],
      };
  }
}

const ACCESS_RULES: Record<Access, RegExp> = {
  gym: /.*/,
  dumbbells: /^(dumbbell|body weight|band|resistance band|stability ball)/,
  bodyweight: /^(body weight|band|resistance band|stability ball|roller)/,
};

const LEVELS: Record<Difficulty, { allowed: Difficulty[]; preferred: Difficulty[] }> = {
  beginner: { allowed: ['beginner', 'intermediate'], preferred: ['beginner'] },
  intermediate: { allowed: ['beginner', 'intermediate'], preferred: ['intermediate'] },
  advanced: {
    allowed: ['beginner', 'intermediate', 'advanced'],
    preferred: ['advanced', 'intermediate'],
  },
};

const STRENGTH_CATS = new Set(['strength', 'plyometrics']);
const MOBILITY_CATS = new Set(['stretching', 'mobility', 'balance', 'rehabilitation']);

export function prescribe(goal: Goal, level: Difficulty, compound: boolean) {
  let p: { sets: number; reps: string; restSec: number };
  switch (goal) {
    case 'strength':
      p = compound
        ? { sets: 5, reps: '3–5', restSec: 180 }
        : { sets: 3, reps: '6–8', restSec: 120 };
      break;
    case 'muscle':
      p = compound
        ? { sets: 4, reps: '6–10', restSec: 120 }
        : { sets: 3, reps: '10–12', restSec: 75 };
      break;
    case 'fat-loss':
      p = { sets: 3, reps: '12–15', restSec: 45 };
      break;
    case 'mobility':
      p = { sets: 2, reps: '30–45 s', restSec: 20 };
      break;
  }
  if (level === 'beginner') p.sets = Math.max(2, p.sets - 1);
  return p;
}

const WARM_UP = 8 * 60;
const FINISHER = 9 * 60;
const workSeconds = (goal: Goal) => (goal === 'mobility' ? 40 : 45);
/** Seconds one prescribed exercise takes: work + rest for every set. */
const itemSeconds = (goal: Goal, p: { sets: number; restSec: number }) =>
  p.sets * (workSeconds(goal) + p.restSec);
const MIN_ITEMS = 3;

const TIPS: Record<Goal, string[]> = {
  strength: [
    'Warm up with 2–3 lighter ramp-up sets before your first heavy lift.',
    'Add a little weight when you hit the top of the rep range on every set.',
    'Rest fully between heavy sets, because quality reps build strength.',
  ],
  muscle: [
    'Finish most sets 1–2 reps short of failure, with controlled tempo.',
    'Aim for 10–20 hard sets per muscle per week, spread across sessions.',
    'Prioritise protein and sleep: growth happens between workouts.',
  ],
  'fat-loss': [
    'Keep rest short and move briskly between exercises to keep heart rate up.',
    'Pair training with a modest calorie deficit and 7–10k daily steps.',
    'Keep lifting heavy-ish to hold on to muscle while you lean out.',
  ],
  mobility: [
    'Move slowly and breathe out as you ease deeper into each position.',
    'Never force a stretch into pain; aim for gentle, progressive range.',
    'Short daily sessions beat one long session per week.',
  ],
};

export function generatePlan(index: CatalogueIndex, input: PlannerInput): Plan {
  const rand = mulberry32(hashString(JSON.stringify(input)));
  const split = chooseSplit(input);
  const accessOk = (ex: Exercise) => ACCESS_RULES[input.access].test(ex.equipment);
  const level = LEVELS[input.level];
  // Fill each session up to the chosen length (warm-up and fat-loss finisher included).
  const budget = input.minutes * 60 * 1.05 - WARM_UP - (input.goal === 'fat-loss' ? FINISHER : 0);
  const usedThisWeek = new Set<string>();

  const pickFor = (target: string, wantCompound: boolean, usedToday: Set<string>) => {
    const base = (index.byTarget.get(target) ?? []).filter(
      (ex) => accessOk(ex) && level.allowed.includes(ex.difficulty) && !usedToday.has(ex.id),
    );
    const byCat =
      input.goal === 'mobility'
        ? [
            ...base.filter((e) => MOBILITY_CATS.has(e.category)),
            ...base.filter((e) => e.category === 'strength' && e.equipment === 'body weight'),
          ]
        : base.filter((e) => STRENGTH_CATS.has(e.category));
    if (byCat.length === 0) return undefined;

    // Rank into tiers: fresh this week > preferred level > compound-ness match.
    const tierScore = (e: Exercise) =>
      (usedThisWeek.has(e.id) ? 0 : 4) +
      (level.preferred.includes(e.difficulty) ? 2 : 0) +
      (isCompound(e) === wantCompound ? 1 : 0);
    const best = Math.max(...byCat.map(tierScore));
    const top = byCat.filter((e) => tierScore(e) === best);
    return top[Math.floor(rand() * top.length)];
  };

  const days: PlanDay[] = split.days.map((key) => {
    const tpl = T[key];
    const usedToday = new Set<string>();
    const items: PlanItem[] = [];
    let used = 0;
    for (const [i, target] of tpl.slots.entries()) {
      const ex = pickFor(target, i < 2, usedToday);
      if (!ex) continue;
      const p = prescribe(input.goal, input.level, isCompound(ex));
      const cost = itemSeconds(input.goal, p);
      if (items.length >= MIN_ITEMS && used + cost > budget) break;
      used += cost;
      usedToday.add(ex.id);
      usedThisWeek.add(ex.id);
      items.push({ exercise: ex, ...p });
    }
    // Compound lifts first.
    items.sort((a, b) => Number(isCompound(b.exercise)) - Number(isCompound(a.exercise)));

    if (input.goal === 'fat-loss') {
      const cardio = (index.byBodyPart.get('cardio') ?? []).filter(
        (e) => accessOk(e) && !usedToday.has(e.id),
      );
      if (cardio.length) {
        const ex = cardio[Math.floor(rand() * cardio.length)];
        items.push({ exercise: ex, sets: 1, reps: '8–10 min', restSec: 0 });
      }
    }

    const seconds = items.reduce(
      (sum, it) => sum + (it.reps.includes('min') ? FINISHER : itemSeconds(input.goal, it)),
      WARM_UP,
    );
    return {
      name: tpl.name,
      focus: tpl.focus,
      targets: [...new Set(items.map((it) => it.exercise.target))],
      items,
      minutes: Math.round(seconds / 60 / 5) * 5,
    };
  });

  return { splitName: split.name, days, tips: TIPS[input.goal] };
}
