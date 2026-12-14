/**
 * Builds src/data/photo-matches.json: ExerciseDB id → free-exercise-db id, for exercises
 * that are the *same movement* in both datasets. Matched exercises show the unwatermarked
 * public-domain photos first and keep the ExerciseDB GIF as a fallback/animation.
 *
 * The matching is deliberately strict: a photo of the wrong exercise is worse than a watermark.
 *   1. Same equipment (after mapping free-db vocabulary onto ExerciseDB's).
 *   2. Compatible primary muscle (same target or same body part).
 *   3. Name tokens equal, or differing only by neutral words ("medium grip", "barbell"…).
 *
 * Usage:
 *   node scripts/build-photo-map.mjs [exercisedb.json] [free-exercises.json] [--report]
 * Defaults: the dev API disk cache (node_modules/.cache/redbeat-api, written by `npm run dev`)
 * and the free-exercise-db JSON from jsDelivr. No RapidAPI request is made.
 */
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src/data/photo-matches.json');
const FREE_URL = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/dist/exercises.json';

const args = process.argv.slice(2);
const report = args.includes('--report');
const [rapidArg, freeArg] = args.filter((a) => !a.startsWith('--'));

function loadRapid() {
  if (rapidArg) return JSON.parse(readFileSync(rapidArg, 'utf8'));
  const dir = join(ROOT, 'node_modules/.cache/redbeat-api');
  const files = readdirSync(dir)
    .map((f) => join(dir, f))
    .sort((a, b) => statSync(b).size - statSync(a).size);
  for (const f of files) {
    const body = JSON.parse(readFileSync(f, 'utf8'));
    const data = Array.isArray(body) ? body : (body?.body ?? body?.data);
    if (Array.isArray(data) && data.length > 500 && data[0]?.gifUrl) return data;
  }
  throw new Error('No cached ExerciseDB catalogue found: run `npm run dev` once, or pass a file.');
}

async function loadFree() {
  if (freeArg) return JSON.parse(readFileSync(freeArg, 'utf8'));
  const res = await fetch(FREE_URL);
  if (!res.ok) throw new Error(`free-exercise-db: HTTP ${res.status}`);
  return res.json();
}

/* ---------------------------------------------------------------- */

const EQUIPMENT = {
  'body only': 'body weight',
  machine: 'leverage machine',
  'e-z curl bar': 'ez barbell',
  bands: 'band',
  'exercise ball': 'stability ball',
  'foam roll': 'roller',
  kettlebells: 'kettlebell',
};

const MUSCLE = {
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

const SYNONYMS = {
  db: 'dumbbell',
  dumbbells: 'dumbbell',
  barbells: 'barbell',
  kettlebells: 'kettlebell',
  pushup: 'push up',
  pullup: 'pull up',
  situp: 'sit up',
  chinup: 'chin up',
  curls: 'curl',
  raises: 'raise',
  presses: 'press',
  rows: 'row',
  flyes: 'fly',
  flys: 'fly',
  flye: 'fly',
  extensions: 'extension',
  crunches: 'crunch',
  squats: 'squat',
  lunges: 'lunge',
  dips: 'dip',
  shrugs: 'shrug',
  kickbacks: 'kickback',
  lever: 'machine',
  ups: 'up',
  bridges: 'bridge',
  twists: 'twist',
  thrusts: 'thrust',
  swings: 'swing',
  deadlifts: 'deadlift',
};
const STOP = new Set(
  'the a an with on to and of for in exercise version v male female 1 2 3 4'.split(' '),
);
/** Words whose presence/absence does not change the movement shown. */
const NEUTRAL = new Set(
  'medium grip regular standard basic bodyweight body weight barbell dumbbell cable machine leverage kettlebell band smith'.split(
    ' ',
  ),
);

const tokens = (name) =>
  name
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .flatMap((w) => (SYNONYMS[w] ?? w).split(' '))
    .filter((w) => w && !STOP.has(w));

/** A name that spells out its kit ("Bent Over Barbell Row") must agree with the equipment. */
const KIT_WORDS = {
  barbell: 'barbell',
  dumbbell: 'dumbbell',
  cable: 'cable',
  kettlebell: 'kettlebell',
  smith: 'smith machine',
};
const namedKitAgrees = (name, equipment) =>
  tokens(name).every((t) => !(t in KIT_WORDS) || KIT_WORDS[t] === equipment);
/** …and two names that both spell out kit must name the same kit ("lever row" ≠ "barbell row"). */
const kitWords = (toks) => [...toks].filter((t) => t in KIT_WORDS || t === 'machine');
const kitConflict = (a, b) => {
  const ka = kitWords(a);
  const kb = kitWords(b);
  return ka.length > 0 && kb.length > 0 && !ka.some((t) => kb.includes(t));
};

const rawWords = (name) =>
  new Set(
    name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  );

const rapid = loadRapid();
const free = await loadFree();

const candidates = free
  .filter((f) => Array.isArray(f.images) && f.images.length > 0)
  .map((f) => {
    const eq = (f.equipment ?? 'body only').toLowerCase();
    const muscle = MUSCLE[(f.primaryMuscles?.[0] ?? '').toLowerCase()];
    return {
      id: f.id,
      name: f.name,
      equipment: EQUIPMENT[eq] ?? eq,
      target: muscle?.[0],
      bodyPart: f.category === 'cardio' ? 'cardio' : muscle?.[1],
      toks: new Set(tokens(f.name)),
      raw: rawWords(f.name),
    };
  });

const matches = {};
const lines = [];
for (const r of rapid) {
  const rt = new Set(tokens(r.name));
  const rraw = rawWords(r.name);
  let best = null;
  for (const c of candidates) {
    if (c.equipment !== r.equipment) continue;
    if (c.target !== r.target && c.bodyPart !== r.bodyPart) continue;
    if (!namedKitAgrees(c.name, r.equipment) || kitConflict(rt, c.toks)) continue;
    const diff = [...rt]
      .filter((t) => !c.toks.has(t))
      .concat([...c.toks].filter((t) => !rt.has(t)));
    if (diff.some((t) => !NEUTRAL.has(t))) continue;
    const shared = [...rt].filter((t) => c.toks.has(t) && !NEUTRAL.has(t)).length;
    if (shared === 0) continue;
    // Fewest differing words wins; ties go to the closest literal name ("3/4 sit-up" → "3/4 Sit-Up").
    const cost = diff.length * 10 - [...rraw].filter((w) => c.raw.has(w)).length;
    if (!best || cost < best.cost || (cost === best.cost && c.name.length < best.c.name.length))
      best = { c, cost };
  }
  if (best) {
    matches[r.id] = best.c.id;
    lines.push(`${best.cost > 0 ? '~' : '='} ${r.name}  →  ${best.c.name}`);
  }
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(matches, null, 0) + '\n');
if (report) console.log(lines.sort().join('\n'));
const uniqueFree = new Set(Object.values(matches)).size;
console.log(
  `ExerciseDB ${rapid.length} · free-exercise-db ${free.length} · matched ${lines.length} (${uniqueFree} distinct photo sets) → ${OUT}`,
);
