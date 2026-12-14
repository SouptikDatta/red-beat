import { useEffect, useMemo, useRef, useState } from 'react';
import { ExerciseCard } from '@/components/exercise/ExerciseCard';
import { DataSourceBadge } from '@/components/layout/DataSourceBadge';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Chip, EmptyState, Select } from '@/components/ui/Controls';
import { GridSkeleton, Skeleton } from '@/components/ui/Skeleton';
import { useCatalogue } from '@/hooks/useCatalogue';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useUrlState } from '@/hooks/useUrlState';
import { filterExercises, type SortKey } from '@/lib/catalogue';
import { cn, formatNumber } from '@/lib/cn';
import { BODY_PART_INFO, targetLabel, titleCase } from '@/lib/muscles';
import { BODY_PARTS, DIFFICULTIES, type BodyPart, type Difficulty } from '@/lib/types';

const PAGE = 24;
const SORTS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Photos first' },
  { value: 'relevance', label: 'Best match' },
  { value: 'name', label: 'A → Z' },
  { value: 'difficulty', label: 'Easiest first' },
];

const isBodyPart = (v: string | null): v is BodyPart =>
  !!v && (BODY_PARTS as readonly string[]).includes(v);
const isDifficulty = (v: string | null): v is Difficulty =>
  !!v && (DIFFICULTIES as readonly string[]).includes(v);

export default function Exercises() {
  usePageTitle('Exercise library');
  const { data, isPending, isError, refetch, isRefetching } = useCatalogue();
  const [params, update] = useUrlState();

  const q = params.get('q') ?? '';
  const part = isBodyPart(params.get('part')) ? (params.get('part') as BodyPart) : null;
  const target = params.get('target');
  const equip = params.get('equip');
  const level = isDifficulty(params.get('level')) ? (params.get('level') as Difficulty) : null;
  const sortParam = params.get('sort') as SortKey | null;
  const sort: SortKey = SORTS.some((s) => s.value === sortParam)
    ? sortParam!
    : q
      ? 'relevance'
      : 'featured';

  // Search box: local state, debounced into the URL. Follows the URL on back/forward.
  const [text, setText] = useState(q);
  const [syncedQ, setSyncedQ] = useState(q);
  if (q !== syncedQ) {
    setSyncedQ(q);
    if (q !== text.trim()) setText(q);
  }
  useEffect(() => {
    const v = text.trim();
    if (v === q) return;
    const t = window.setTimeout(() => update({ q: v || null }), 220);
    return () => window.clearTimeout(t);
  }, [text, q, update]);

  // "/" focuses search.
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === '/' && !/input|textarea|select/i.test(el.tagName) && !el.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(
    () =>
      data
        ? filterExercises(data, {
            q,
            bodyPart: part,
            target,
            equipment: equip,
            difficulty: level,
            sort,
          })
        : [],
    [data, q, part, target, equip, level, sort],
  );

  // Pagination resets whenever the filters change.
  const signature = `${q}|${part}|${target}|${equip}|${level}|${sort}`;
  const [limit, setLimit] = useState(PAGE);
  const [limitSig, setLimitSig] = useState(signature);
  if (limitSig !== signature) {
    setLimitSig(signature);
    setLimit(PAGE);
  }
  const shown = results.slice(0, limit);

  // Target options narrow to the chosen body part.
  const targetOptions = useMemo(() => {
    if (!data) return [];
    const pool = part ? (data.byBodyPart.get(part) ?? []) : data.exercises;
    const counts = new Map<string, number>();
    for (const ex of pool) counts.set(ex.target, (counts.get(ex.target) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => targetLabel(a[0]).localeCompare(targetLabel(b[0])));
  }, [data, part]);

  const activeCount = [q, part, target, equip, level].filter(Boolean).length;
  const reset = () => {
    setText('');
    update({}, { reset: true });
  };

  const activeTags = [
    q && { key: 'q', label: `“${q}”`, clear: () => (setText(''), update({ q: null })) },
    part && {
      key: 'part',
      label: BODY_PART_INFO[part].label,
      clear: () => update({ part: null, target: null }),
    },
    target && { key: 'target', label: targetLabel(target), clear: () => update({ target: null }) },
    equip && { key: 'equip', label: titleCase(equip), clear: () => update({ equip: null }) },
    level && { key: 'level', label: titleCase(level), clear: () => update({ level: null }) },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  return (
    <>
      <PageHeader
        eyebrow="Exercise library"
        title={['Find your', 'next move']}
        description={
          data
            ? `${formatNumber(data.exercises.length)} exercises with demos, target muscles and step-by-step instructions.`
            : 'Exercises with demos, target muscles and step-by-step instructions.'
        }
        aside={<DataSourceBadge className="text-muted" />}
      />

      <div className="container-x py-8 sm:py-10">
        {/* Search + sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="relative flex-1">
            <span className="sr-only">Search exercises</span>
            <span className="pointer-events-none absolute top-1/2 left-4 icon-[ph--magnifying-glass-bold] size-5 -translate-y-1/2 text-muted" />
            <input
              ref={inputRef}
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Search 'squat', 'cable', 'glutes'…"
              autoComplete="off"
              enterKeyHint="search"
              className="h-14 w-full border border-line-strong bg-surface pr-24 pl-12 text-base transition-colors outline-none placeholder:text-muted/70 hover:border-ink focus-visible:border-brand [&::-webkit-search-cancel-button]:hidden"
            />
            {text ? (
              <button
                type="button"
                onClick={() => (setText(''), update({ q: null }))}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <span className="icon-[ph--x-bold] size-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 border border-line-strong px-2 py-0.5 font-mono text-xs text-muted sm:block">
                /
              </kbd>
            )}
          </label>
          <Select
            label="Sort"
            value={sort}
            onChange={(e) => update({ sort: e.target.value })}
            className="sm:w-48"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>

        {/* Body parts */}
        <div
          className="-mx-[clamp(1rem,4vw,2.5rem)] mt-6 no-scrollbar flex gap-2 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pb-1"
          role="group"
          aria-label="Body part"
        >
          <Chip
            active={!part}
            onClick={() => update({ part: null, target: null })}
            count={data?.exercises.length}
          >
            All
          </Chip>
          {(data?.bodyParts ?? BODY_PARTS.map((value) => ({ value, count: undefined }))).map(
            (f) => (
              <Chip
                key={f.value}
                active={part === f.value}
                count={f.count}
                onClick={() => update({ part: part === f.value ? null : f.value, target: null })}
              >
                {BODY_PART_INFO[f.value].label}
              </Chip>
            ),
          )}
        </div>

        {/* Refinements */}
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
          <Select
            label="Target muscle"
            value={target ?? ''}
            onChange={(e) => update({ target: e.target.value || null })}
            disabled={!data}
          >
            <option value="">All muscles</option>
            {targetOptions.map(([t, n]) => (
              <option key={t} value={t}>
                {targetLabel(t)} ({n})
              </option>
            ))}
          </Select>
          <Select
            label="Equipment"
            value={equip ?? ''}
            onChange={(e) => update({ equip: e.target.value || null })}
            disabled={!data}
          >
            <option value="">Any equipment</option>
            {data?.equipment.map((f) => (
              <option key={f.value} value={f.value}>
                {f.value} ({f.count})
              </option>
            ))}
          </Select>
          <Select
            label="Difficulty"
            value={level ?? ''}
            onChange={(e) => update({ level: e.target.value || null })}
          >
            <option value="">Any level</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
          <Button
            variant="outline"
            onClick={reset}
            disabled={activeCount === 0}
            className="self-end"
          >
            <span className="icon-[ph--arrow-counter-clockwise-bold] size-4" /> Reset
          </Button>
        </div>

        {/* Summary */}
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-5">
          <p className="font-mono text-xs text-muted uppercase" aria-live="polite">
            {data ? (
              <>
                <span className="text-ink">{formatNumber(results.length)}</span>{' '}
                {results.length === 1 ? 'exercise' : 'exercises'}
              </>
            ) : (
              <Skeleton className="inline-block h-3 w-24 align-middle" />
            )}
          </p>
          {activeTags.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={t.clear}
              className="inline-flex h-7 items-center gap-1.5 rounded-full bg-brand/10 pr-2 pl-3 text-xs font-medium text-brand transition-colors hover:bg-brand hover:text-white dark:bg-brand/20 dark:text-brand-400 dark:hover:text-white"
              aria-label={`Remove filter ${t.label}`}
            >
              {t.label}
              <span className="icon-[ph--x-bold] size-3" />
            </button>
          ))}
          {isRefetching && <span className="eyebrow text-muted">Refreshing…</span>}
        </div>

        {/* Results */}
        <div className="mt-6">
          {isPending ? (
            <GridSkeleton count={8} />
          ) : isError ? (
            <EmptyState
              icon={<span className="icon-[ph--wifi-slash-bold] size-7" />}
              title="Can’t load exercises"
              action={
                <Button variant="brand" onClick={() => refetch()}>
                  Try again
                </Button>
              }
            >
              Check your connection and try again. Saved workouts are still available offline.
            </EmptyState>
          ) : results.length === 0 ? (
            <EmptyState
              icon={<span className="icon-[ph--magnifying-glass-bold] size-7" />}
              title="No matches"
              action={
                <Button variant="brand" onClick={reset}>
                  Clear filters
                </Button>
              }
            >
              Nothing matches those filters. Try a broader search, or another muscle or piece of
              equipment.
            </EmptyState>
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {shown.map((ex, i) => (
                  <li
                    key={ex.id}
                    className={cn(i >= limit - PAGE && limit > PAGE && 'animate-fade-in')}
                  >
                    <ExerciseCard exercise={ex} priority={i < 4} />
                  </li>
                ))}
              </ul>
              {results.length > shown.length && (
                <div className="mt-12 flex flex-col items-center gap-4">
                  <div className="h-0.5 w-48 overflow-hidden bg-line" aria-hidden>
                    <div
                      className="h-full bg-brand"
                      style={{ width: `${(shown.length / results.length) * 100}%` }}
                    />
                  </div>
                  <p className="font-mono text-xs text-muted uppercase">
                    Showing {formatNumber(shown.length)} of {formatNumber(results.length)}
                  </p>
                  <Button variant="solid" size="lg" onClick={() => setLimit((l) => l + PAGE)}>
                    Load more <span className="icon-[ph--arrow-down-bold] size-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
