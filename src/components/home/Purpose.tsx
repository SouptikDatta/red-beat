import { useState } from 'react';
import boxing from '@/assets/images/collage-boxing.webp';
import curl from '@/assets/images/collage-curl.webp';
import squat from '@/assets/images/collage-squat.webp';
import { ArrowTile, ButtonLink } from '@/components/ui/Button';
import { CountUp } from '@/components/ui/CountUp';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Img } from '@/components/ui/Img';
import { Modal } from '@/components/ui/Modal';
import { Reveal, RevealLines } from '@/components/ui/Reveal';
import { Skeleton } from '@/components/ui/Skeleton';
import { stories } from '@/config/site';
import { useCatalogue, useVideos } from '@/hooks/useCatalogue';
import { youtubeSearchUrl } from '@/lib/api';

const MANIFESTO_QUERY = 'how to squat with perfect form';

function RotatingBadge() {
  const text = 'Train • Recover • Move with purpose • ';
  return (
    <div className="relative grid size-56 place-items-center sm:size-64">
      {/* Crosshair guides */}
      <div aria-hidden className="absolute inset-0 rounded-full border border-line-strong" />
      <div aria-hidden className="absolute top-1/2 -left-10 h-px w-[calc(100%+5rem)] bg-line" />
      <div aria-hidden className="absolute -top-10 left-1/2 h-[calc(100%+5rem)] w-px bg-line" />
      {[0, 90, 180, 270].map((deg) => (
        <span
          key={deg}
          aria-hidden
          className="absolute top-1/2 left-1/2 h-px w-3 bg-line-strong"
          style={{ transform: `rotate(${deg}deg) translateX(7.5rem)` }}
        />
      ))}
      <svg viewBox="0 0 200 200" className="absolute size-[58%] animate-spin-slow" aria-hidden>
        <defs>
          <path id="badge-circle" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
        </defs>
        <text className="fill-ink font-mono text-[11px] tracking-[0.32em] uppercase">
          <textPath href="#badge-circle">{text + text.slice(0, 8)}</textPath>
        </text>
      </svg>
      <span className="relative grid size-16 place-items-center rounded-full border border-line-strong bg-surface">
        <span className="icon-[ph--arrow-down-bold] size-5 text-brand" />
      </span>
    </div>
  );
}

function ManifestoCard() {
  const { data, isPending } = useVideos(MANIFESTO_QUERY);
  const [open, setOpen] = useState(false);
  const video = data?.[0];
  return (
    <>
      <button
        type="button"
        onClick={() =>
          video
            ? setOpen(true)
            : window.open(youtubeSearchUrl(MANIFESTO_QUERY), '_blank', 'noopener')
        }
        className="group relative block aspect-[4/5] w-full overflow-hidden bg-night text-left"
      >
        <Img
          src={squat}
          alt="Athlete squatting with a barbell"
          wrapperClassName="absolute inset-0"
          className="object-cover grayscale transition-transform duration-1000 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/40" />
        <div className="absolute inset-x-4 top-4 flex items-center gap-4 bg-white/10 p-4 text-white backdrop-blur-md">
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-white/50 transition-colors group-hover:border-brand group-hover:bg-brand">
            <span className="icon-[ph--play-fill] size-4 translate-x-px" />
          </span>
          <span className="min-w-0">
            <span className="block font-mono text-xs font-semibold tracking-widest uppercase">
              Squat masterclass
            </span>
            {isPending ? (
              <Skeleton className="mt-1.5 h-3 w-28 bg-white/20" />
            ) : (
              <span className="mt-1 block truncate font-mono text-[0.68rem] text-white/70">
                {video ? `${video.length ?? ''} · ${video.channel}` : 'Watch on YouTube'}
              </span>
            )}
          </span>
        </div>
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={video?.title ?? 'Video'}
        hideTitle
        className="w-[min(100%-2rem,64rem)] bg-black"
      >
        {video && (
          <div className="aspect-video w-full">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="size-full"
            />
          </div>
        )}
      </Modal>
    </>
  );
}

export function Purpose() {
  const { data } = useCatalogue();
  const stats = [
    { value: data?.exercises.length ?? 1300, label: 'Exercises with demos', suffix: '+' },
    { value: data?.targets.length ?? 19, label: 'Target muscles' },
    { value: data?.equipment.length ?? 30, label: 'Equipment types' },
    { value: data?.bodyParts.length ?? 10, label: 'Body regions' },
  ];
  const quote = stories[0];

  return (
    <section className="relative border-b border-line" aria-labelledby="purpose-title">
      <div aria-hidden className="grid-lines absolute inset-0 container-x" />
      <div className="relative container-x py-20 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-4">
          <h2 id="purpose-title" className="display text-[clamp(3rem,8vw,7rem)] lg:col-span-3">
            <RevealLines
              lines={[
                'Where movement',
                <span className="block pl-[12%] text-brand">meets purpose</span>,
              ]}
            />
          </h2>
          <Reveal className="flex flex-col gap-6 lg:pt-4">
            <p className="text-[0.8rem] leading-relaxed text-muted uppercase">
              We combine focused training, quality equipment and daily movement to help you get
              stronger, stay active and progress at your pace.
            </p>
            <div className="flex items-center">
              <ButtonLink
                to="/muscles"
                variant="solid"
                size="lg"
                className="dark:bg-white dark:text-night"
              >
                Learn more
              </ButtonLink>
              <ArrowTile className="size-13" />
            </div>
          </Reveal>
        </div>

        <Eyebrow label="2026 essentials" className="mt-16 mb-10 lg:mt-20" />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Reveal className="flex flex-col justify-between gap-6">
            <div className="relative aspect-[3/4] overflow-hidden bg-night">
              <Img
                src={boxing}
                alt="Boxer throwing a jab in a dark gym"
                wrapperClassName="absolute inset-0"
                className="object-cover transition-transform duration-1000 hover:scale-105"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col items-center gap-10 lg:col-span-2 lg:px-6">
            <RotatingBadge />
            <div className="w-full max-w-sm">
              <ManifestoCard />
            </div>
          </Reveal>

          <Reveal delay={0.2} className="flex flex-col gap-6">
            <div className="relative overflow-hidden bg-brand p-6 text-white">
              <svg
                aria-hidden
                viewBox="0 0 80 100"
                className="absolute top-5 right-5 h-24 w-auto text-white/35"
              >
                <path
                  d="M8 4h64M8 96h64M14 4c0 30 52 30 52 46S14 66 14 96M66 4c0 30-52 30-52 46s52 16 52 46"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              <p className="display text-5xl">
                <CountUp value={150} /> min
              </p>
              <p className="mt-1 font-semibold uppercase">Weekly movement</p>
              <p className="mt-6 max-w-[14rem] text-[0.7rem] leading-relaxed text-white/80 uppercase">
                Minimum moderate activity recommended for adults by the WHO
              </p>
              <div className="relative mt-6 aspect-[4/3] overflow-hidden">
                <Img
                  src={curl}
                  alt="Athlete curling a dumbbell"
                  wrapperClassName="absolute inset-0"
                  className="object-cover"
                />
              </div>
            </div>
            <figure className="flex flex-col gap-4 px-2">
              <span aria-hidden className="display text-5xl leading-none text-brand">
                “
              </span>
              <blockquote className="text-lg leading-snug font-semibold uppercase [font-stretch:90%]">
                I quit chasing motivation. Now I just show up.
              </blockquote>
              <figcaption className="border-t border-line pt-3 font-mono text-xs text-brand uppercase">
                {quote.name}
              </figcaption>
            </figure>
          </Reveal>
        </div>

        <dl className="mt-16 grid grid-cols-2 border-t border-l border-line lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="border-r border-b border-line p-5 sm:p-7">
              <dt className="order-2 eyebrow text-muted">{s.label}</dt>
              <dd className="mt-3 display text-[clamp(2.5rem,5vw,4rem)]">
                <CountUp value={s.value} suffix={s.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
