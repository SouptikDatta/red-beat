import { m, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import heroAthlete from '@/assets/images/hero-athlete.webp';
import heroAthleteSm from '@/assets/images/hero-athlete-sm.webp';
import { Logo } from '@/components/brand/Logo';
import { ExerciseMedia } from '@/components/exercise/ExerciseMedia';
import { ArrowTile, ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCatalogue } from '@/hooks/useCatalogue';
import { targetLabel } from '@/lib/muscles';
import { exerciseOfTheDay } from '@/lib/recommend';
import { EcgLine } from './EcgLine';

const EASE = [0.16, 1, 0.3, 1] as const;

function ExerciseOfTheDay() {
  const { data } = useCatalogue();
  const ex = data ? exerciseOfTheDay(data) : undefined;
  return (
    <div className="group relative flex items-center gap-4 p-4 sm:gap-5 sm:p-5">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-full border border-white/10 bg-white sm:size-28">
        {ex ? (
          <ExerciseMedia media={ex.media} alt={ex.name} priority />
        ) : (
          <Skeleton className="size-full" />
        )}
        <span className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-brand text-white shadow-lg">
          <span className="icon-[ph--plus-bold] size-3.5" />
        </span>
      </div>
      <div className="min-w-0">
        <p className="mb-2 eyebrow text-white/50">Exercise of the day</p>
        {ex ? (
          <>
            <Link
              to={`/exercises/${encodeURIComponent(ex.id)}`}
              className="line-clamp-2 text-base leading-tight font-bold uppercase [font-stretch:85%] after:absolute after:inset-0 hover:text-brand-400"
            >
              {ex.name}
            </Link>
            <p className="mt-1.5 text-xs text-white/60 uppercase">
              {targetLabel(ex.target)} · {ex.equipment}
            </p>
            <p className="mt-2 font-display text-lg text-brand-400 uppercase">{ex.difficulty}</p>
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-40 bg-white/10" />
            <Skeleton className="h-3 w-24 bg-white/10" />
          </div>
        )}
      </div>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const athleteY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const wordY = useTransform(scrollYProgress, [0, 1], ['0%', '38%']);
  const wordScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  return (
    <section
      ref={ref}
      className="theme-dark noise relative isolate overflow-hidden bg-night text-white"
    >
      {/* Ambient light */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -bottom-1/3 left-1/2 h-[80%] w-[120%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(215_20_26/0.32),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(255_255_255/0.06),transparent_60%)]" />
      </div>

      <h1 className="sr-only">RED BEAT: feel the beat, own every rep. Train with purpose.</h1>

      <div className="relative container-x flex min-h-[max(100svh,760px)] flex-col pt-24 sm:pt-28 lg:min-h-[max(100svh,860px)]">
        {/* Giant smoke wordmark */}
        <m.div aria-hidden style={{ y: wordY, scale: wordScale }} className="relative select-none">
          <m.p
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: EASE }}
            className="text-smoke text-center display text-[24.5vw] leading-[0.8] tracking-[-0.012em] whitespace-nowrap lg:text-[min(21.5vw,320px)]"
          >
            RED BEAT
          </m.p>
          <EcgLine className="absolute inset-x-0 top-[46%] -z-10 h-[38%] w-full text-brand/50" />
        </m.div>

        {/* Athlete cutout overlapping the wordmark */}
        <m.div
          aria-hidden
          style={{ y: athleteY }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[60%] justify-center sm:h-[68%] lg:h-[76%] lg:justify-end lg:pr-[6%]"
        >
          <m.img
            src={heroAthlete}
            srcSet={`${heroAthleteSm} 900w, ${heroAthlete} 1600w`}
            sizes="(min-width: 1024px) 55vw, 100vw"
            alt=""
            fetchPriority="high"
            decoding="async"
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.15, ease: EASE }}
            className="h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_30px_60px_rgb(0_0_0/0.6)]"
          />
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-night via-night/80 to-transparent lg:h-1/3 lg:via-night/70" />
        </m.div>

        {/* Content grid */}
        <div className="relative z-20 mt-auto grid grid-cols-1 border-white/10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)_4.5rem] lg:border-t lg:border-l">
          <m.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5, ease: EASE }}
            className="order-3 border-white/10 bg-night/40 backdrop-blur-md max-lg:mt-4 max-lg:border lg:order-none lg:border-r lg:border-b lg:bg-transparent lg:backdrop-blur-none"
          >
            <ExerciseOfTheDay />
          </m.div>

          <div className="order-1 flex flex-col justify-end pb-6 lg:order-none lg:row-span-2 lg:border-r lg:border-white/10 lg:px-10 lg:pb-10">
            <p className="display text-[clamp(3rem,7.4vw,6.6rem)] whitespace-nowrap text-white [text-shadow:0_4px_40px_rgb(0_0_0/0.45)]">
              <span className="block overflow-hidden">
                <m.span
                  className="block"
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
                >
                  Feel the beat.
                </m.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <m.span
                  className="flex items-center gap-[0.18em]"
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.45, ease: EASE }}
                >
                  Own every
                  <span className="inline-grid h-[0.62em] w-[1.25em] place-items-center rounded-full border-2 border-white/70 px-[0.12em]">
                    <Logo variant="mark" animated className="h-[0.36em] w-auto text-white" />
                  </span>
                  rep
                </m.span>
              </span>
            </p>
          </div>

          <div className="order-4 hidden lg:order-none lg:row-span-2 lg:flex lg:flex-col lg:items-center lg:justify-between lg:border-b lg:border-white/10 lg:py-6">
            <span className="eyebrow text-white/60 [writing-mode:vertical-rl]">
              Scroll to explore
            </span>
            <span className="flex flex-col items-center text-brand">
              <span className="icon-[ph--caret-double-down-bold] size-5 animate-bounce" />
            </span>
            <div aria-hidden className="flex flex-col gap-1.5">
              {Array.from({ length: 14 }, (_, i) => (
                <span
                  key={i}
                  className={i % 5 === 0 ? 'h-px w-4 bg-white/50' : 'h-px w-2 bg-white/25'}
                />
              ))}
            </div>
          </div>

          <m.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6, ease: EASE }}
            className="order-2 flex flex-col gap-5 pb-2 lg:order-none lg:border-r lg:border-b lg:border-white/10 lg:p-6"
          >
            <p className="max-w-xs text-[0.78rem] leading-relaxed text-white/70 uppercase">
              1,300+ exercises, an interactive muscle map and plans built around you. Every rep, on
              purpose.
            </p>
            <div className="flex items-center">
              <ButtonLink to="/exercises" variant="inverse" size="lg">
                Explore exercises
              </ButtonLink>
              <ArrowTile className="size-13" />
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
}
