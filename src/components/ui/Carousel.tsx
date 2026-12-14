import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface Props {
  children: ReactNode[];
  /** Tailwind classes for each slide's width (basis). */
  slideClassName?: string;
  label: string;
  className?: string;
  /** Extra content shown left of the arrows (e.g. a link). */
  toolbar?: ReactNode;
}

/** Draggable, momentum carousel with square arrow buttons (reference style). */
export function Carousel({
  children,
  slideClassName = 'basis-[78%] sm:basis-[45%] lg:basis-[31%] xl:basis-[24%]',
  label,
  className,
  toolbar,
}: Props) {
  const [ref, api] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [progress, setProgress] = useState(0);

  const update = useCallback(() => {
    if (!api) return;
    setCanPrev(api.canScrollPrev());
    setCanNext(api.canScrollNext());
    setProgress(Math.max(0, Math.min(1, api.scrollProgress())));
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const raf = requestAnimationFrame(update);
    api.on('select', update).on('reInit', update).on('scroll', update);
    return () => {
      cancelAnimationFrame(raf);
      api.off('select', update).off('reInit', update).off('scroll', update);
    };
  }, [api, update]);

  return (
    <section aria-roledescription="carousel" aria-label={label} className={className}>
      <div ref={ref} className="overflow-hidden" data-lenis-prevent-touch>
        <div className="-ml-4 flex touch-pan-y">
          {children.map((child, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${children.length}`}
              className={cn('min-w-0 shrink-0 grow-0 pl-4', slideClassName)}
            >
              {child}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <div className="relative h-0.5 flex-1 overflow-hidden bg-line" aria-hidden>
          <div
            className="absolute inset-y-0 left-0 bg-brand transition-[width] duration-150"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
        {toolbar}
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous"
            disabled={!canPrev}
            onClick={() => api?.scrollPrev()}
            className="grid size-11 place-items-center border border-line-strong bg-surface text-ink transition-colors hover:border-ink disabled:opacity-35"
          >
            <span className="icon-[ph--arrow-left-bold] size-4" />
          </button>
          <button
            type="button"
            aria-label="Next"
            disabled={!canNext}
            onClick={() => api?.scrollNext()}
            className="grid size-11 place-items-center bg-brand text-white transition-colors hover:bg-brand-600 disabled:opacity-35"
          >
            <span className="icon-[ph--arrow-right-bold] size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
