import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Img } from '@/components/ui/Img';
import { Reveal, RevealLines } from '@/components/ui/Reveal';
import { stories } from '@/config/site';
import { cn } from '@/lib/cn';

export function Testimonials() {
  const [i, setI] = useState(0);
  const story = stories[i];
  const go = (d: number) => setI((v) => (v + d + stories.length) % stories.length);

  return (
    <section
      id="stories"
      className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28"
      aria-labelledby="stories-title"
    >
      <div className="container-x">
        <Eyebrow label="Member stories" className="mb-8" />
        <h2 id="stories-title" className="display text-[clamp(2.75rem,8vw,7rem)]">
          <RevealLines
            lines={['Our community', <span className="pl-[8%] text-brand">their stories</span>]}
          />
        </h2>

        <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden bg-night sm:aspect-square lg:aspect-[4/5]">
              <AnimatePresence initial={false}>
                <m.div
                  key={story.name}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0"
                >
                  <Img
                    src={story.image}
                    alt={story.name}
                    wrapperClassName="absolute inset-0"
                    className="object-cover"
                  />
                </m.div>
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/80 to-transparent p-5 pt-20 text-white">
                <div>
                  <p className="display text-3xl">{story.stat}</p>
                  <p className="mt-1 eyebrow text-white/60">Result</p>
                </div>
                <p className="font-mono text-xs text-white/60">
                  {String(i + 1).padStart(2, '0')} / {String(stories.length).padStart(2, '0')}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col justify-between gap-10">
            <span aria-hidden className="icon-[ph--quotes-fill] size-14 text-brand" />
            <AnimatePresence mode="wait">
              <m.figure
                key={story.name}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                aria-live="polite"
              >
                <blockquote className="text-[clamp(1.35rem,2.6vw,2.15rem)] leading-[1.2] font-semibold tracking-tight uppercase [font-stretch:85%]">
                  {story.quote}
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4 border-t border-line pt-5">
                  <span className="display text-2xl">{story.name}</span>
                  <span className="eyebrow text-muted">{story.role}</span>
                </figcaption>
              </m.figure>
            </AnimatePresence>

            <div className="flex items-center justify-between gap-4">
              <div className="flex gap-2" role="tablist" aria-label="Stories">
                {stories.map((s, j) => (
                  <button
                    key={s.name}
                    type="button"
                    role="tab"
                    aria-selected={j === i}
                    aria-label={`Story ${j + 1}: ${s.name}`}
                    onClick={() => setI(j)}
                    className={cn(
                      'h-1 rounded-full transition-all duration-500',
                      j === i ? 'w-12 bg-brand' : 'w-6 bg-line-strong hover:bg-muted',
                    )}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous story"
                  onClick={() => go(-1)}
                  className="grid size-12 place-items-center border border-line-strong transition-colors hover:border-ink"
                >
                  <span className="icon-[ph--arrow-left-bold] size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next story"
                  onClick={() => go(1)}
                  className="grid size-12 place-items-center bg-brand text-white transition-colors hover:bg-brand-600"
                >
                  <span className="icon-[ph--arrow-right-bold] size-4" />
                </button>
              </div>
            </div>
            <p className="eyebrow text-muted/70">Sample stories for this demo</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
