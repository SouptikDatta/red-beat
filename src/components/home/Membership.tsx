import { ArrowTile, ButtonLink } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Reveal, RevealLines } from '@/components/ui/Reveal';
import { plans, site } from '@/config/site';
import { cn, formatNumber } from '@/lib/cn';

export function Membership() {
  return (
    <section
      id="membership"
      className="theme-dark noise relative isolate scroll-mt-24 overflow-hidden bg-night py-20 text-white sm:py-28"
      aria-labelledby="plans-title"
    >
      <div
        aria-hidden
        className="absolute -top-40 -left-40 -z-10 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(215_20_26/0.28),transparent)]"
      />
      <div className="container-x">
        <Eyebrow label="Membership" invert className="mb-8" />
        <div className="mb-14 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="plans-title" className="display text-[clamp(2.75rem,7vw,6rem)]">
            <RevealLines
              lines={['Pick your pace.', <span className="text-brand-400">Keep the beat.</span>]}
            />
          </h2>
          <Reveal className="max-w-sm text-[0.8rem] leading-relaxed text-white/60 uppercase">
            No joining fee. Pause anytime. Open daily {site.hours}.
            <span className="mt-2 block text-[0.68rem] text-white/35">
              Sample pricing for this demo
            </span>
          </Reveal>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.08} className="h-full">
              <article
                className={cn(
                  'relative flex h-full flex-col border p-7 transition-transform duration-500 hover:-translate-y-1 sm:p-8',
                  p.featured
                    ? 'border-brand bg-brand text-white shadow-[0_30px_80px_-30px_rgb(215_20_26/0.8)]'
                    : 'border-white/12 bg-white/[0.03]',
                )}
              >
                {p.featured && (
                  <span className="absolute top-6 right-6 rounded-full bg-white px-3 py-1 font-mono text-[0.62rem] font-semibold tracking-widest text-brand uppercase">
                    Most popular
                  </span>
                )}
                <h3 className="display text-4xl">{p.name}</h3>
                <p className={cn('mt-2 text-sm', p.featured ? 'text-white/85' : 'text-white/60')}>
                  {p.blurb}
                </p>
                <p className="mt-8 flex items-baseline gap-2">
                  <span className="display text-6xl">
                    {site.currency}
                    {formatNumber(p.price)}
                  </span>
                  <span
                    className={cn(
                      'font-mono text-xs uppercase',
                      p.featured ? 'text-white/75' : 'text-white/50',
                    )}
                  >
                    / {p.period}
                  </span>
                </p>
                <ul
                  className={cn(
                    'mt-8 flex flex-col gap-3 border-t pt-6 text-sm',
                    p.featured ? 'border-white/25' : 'border-white/12',
                  )}
                >
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <span
                        className={cn(
                          'mt-0.5 icon-[ph--check-bold] size-4 shrink-0',
                          p.featured ? 'text-white' : 'text-brand-400',
                        )}
                      />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center pt-10">
                  <ButtonLink
                    to="/planner"
                    variant={p.featured ? 'inverse' : 'outline'}
                    size="lg"
                    className={cn(
                      'flex-1',
                      !p.featured &&
                        'border-white/25 text-white hover:border-white hover:text-white',
                    )}
                  >
                    Start {p.name}
                  </ButtonLink>
                  <ArrowTile className={cn('size-13', p.featured && 'bg-night')} />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
