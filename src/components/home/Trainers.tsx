import { Eyebrow } from '@/components/ui/Eyebrow';
import { Img } from '@/components/ui/Img';
import { Reveal, RevealLines } from '@/components/ui/Reveal';
import { trainers } from '@/config/site';

export function Trainers() {
  return (
    <section
      id="trainers"
      className="scroll-mt-24 border-b border-line py-20 sm:py-28"
      aria-labelledby="trainers-title"
    >
      <div className="container-x">
        <Eyebrow label="Coaches" className="mb-8" />
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="trainers-title" className="display text-[clamp(2.75rem,7vw,6rem)]">
            <RevealLines
              lines={['Coached by', <span className="text-brand">people who lift</span>]}
            />
          </h2>
          <Reveal className="max-w-sm text-[0.8rem] leading-relaxed text-muted uppercase">
            Certified coaches on the floor every day, to check your form and adjust your plan.
          </Reveal>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {trainers.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.07}>
              <article className="group relative">
                <div className="relative aspect-[3/4] overflow-hidden bg-night">
                  <Img
                    src={t.image}
                    alt={`${t.name}, ${t.role}`}
                    wrapperClassName="absolute inset-0"
                    className="object-cover grayscale transition-[filter,transform] duration-700 ease-out group-hover:scale-[1.04] group-hover:grayscale-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-transparent" />
                  <span className="absolute top-3 left-3 font-mono text-xs text-white/70">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-1.5 sm:inset-x-4 sm:bottom-4">
                    {t.focus.map((f) => (
                      <span
                        key={f}
                        className="rounded-full bg-white/15 px-2.5 py-1 text-[0.65rem] font-medium text-white backdrop-blur"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-brand transition-transform duration-500 group-hover:scale-x-100"
                  />
                </div>
                <h3 className="mt-4 display text-2xl sm:text-3xl">{t.name}</h3>
                <p className="mt-1 eyebrow text-brand">{t.role}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
