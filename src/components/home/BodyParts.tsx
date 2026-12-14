import { Link } from 'react-router';
import { BodyMap } from '@/components/exercise/BodyMap';
import { ArrowTile, ButtonLink } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Reveal, RevealLines } from '@/components/ui/Reveal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCatalogue } from '@/hooks/useCatalogue';
import { formatNumber } from '@/lib/cn';
import { BODY_PART_INFO } from '@/lib/muscles';
import { BODY_PARTS, type BodyPart } from '@/lib/types';

function PartCard({ part, count, index }: { part: BodyPart; count?: number; index: number }) {
  const info = BODY_PART_INFO[part];
  return (
    <Link
      to={`/exercises?part=${encodeURIComponent(part)}`}
      className="group relative flex min-h-[19rem] flex-col justify-between overflow-hidden border-r border-b border-line p-5 transition-colors duration-300 hover:bg-surface sm:p-6"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</span>
        {count === undefined ? (
          <Skeleton className="h-4 w-12" />
        ) : (
          <span className="font-mono text-xs text-muted">
            <span className="text-ink">{formatNumber(count)}</span> moves
          </span>
        )}
      </div>

      <div className="flex justify-center py-4">
        {info.map.length > 0 ? (
          <div className="w-[4.6rem] transition-transform duration-500 ease-out group-hover:scale-105 sm:w-20">
            <BodyMap
              view={info.view}
              primary={info.map}
              label={`${info.label} highlighted on the body`}
            />
          </div>
        ) : (
          <div className="grid h-[10.5rem] place-items-center">
            <span className="relative grid size-24 place-items-center rounded-full border border-line-strong">
              <span className="absolute inset-2 animate-ping rounded-full border border-brand/40 [animation-duration:2.4s]" />
              <span className="icon-[ph--heartbeat-bold] size-10 text-brand" />
            </span>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-end justify-between gap-3">
          <h3 className="display text-[2rem] leading-none sm:text-4xl">{info.label}</h3>
          <span className="grid size-9 shrink-0 translate-y-1 place-items-center bg-brand text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
            <span className="icon-[ph--arrow-up-right-bold] size-4" />
          </span>
        </div>
        <p className="mt-2 text-[0.7rem] tracking-wide text-muted uppercase">{info.blurb}</p>
      </div>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-brand transition-transform duration-500 group-hover:scale-x-100"
      />
    </Link>
  );
}

export function BodyParts() {
  const { data } = useCatalogue();
  const counts = new Map(data?.bodyParts.map((f) => [f.value, f.count]));
  const parts: readonly BodyPart[] = data ? data.bodyParts.map((f) => f.value) : BODY_PARTS;

  return (
    <section className="border-b border-line py-20 sm:py-28" aria-labelledby="parts-title">
      <div className="container-x">
        <Eyebrow label="Train by body part" className="mb-8" />
        <div className="mb-12 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="parts-title" className="display text-[clamp(2.75rem,7vw,6rem)]">
            <RevealLines
              lines={['Pick a zone.', <span className="text-brand">Start moving.</span>]}
            />
          </h2>
          <Reveal className="flex max-w-sm flex-col gap-6">
            <p className="text-[0.8rem] leading-relaxed text-muted uppercase">
              Every exercise is tagged by body part, target muscle and equipment, with a demo and
              step-by-step cues.
            </p>
            <div className="flex items-center">
              <ButtonLink to="/exercises" size="lg">
                All exercises
              </ButtonLink>
              <ArrowTile className="size-13" />
            </div>
          </Reveal>
        </div>

        <Reveal className="grid grid-cols-2 border-t border-l border-line md:grid-cols-3 lg:grid-cols-5">
          {parts.map((part, i) => (
            <PartCard
              key={part}
              part={part}
              index={i}
              count={data ? (counts.get(part) ?? 0) : undefined}
            />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
