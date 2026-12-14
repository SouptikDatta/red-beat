import gymInterior from '@/assets/images/gear-plate.webp';
import { ArrowTile, ButtonLink } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Img } from '@/components/ui/Img';
import { Reveal, RevealLines } from '@/components/ui/Reveal';

const FEATURES = [
  {
    icon: 'icon-[ph--target-bold]',
    title: 'Goal based',
    body: 'Strength, muscle, fat loss or mobility. Splits change with your goal.',
  },
  {
    icon: 'icon-[ph--calendar-check-bold]',
    title: '2 to 6 days',
    body: 'Full body, upper / lower or push / pull / legs, picked for your week.',
  },
  {
    icon: 'icon-[ph--barbell-bold]',
    title: 'Equipment aware',
    body: 'Full gym, dumbbells only or bodyweight. Only moves you can do.',
  },
  {
    icon: 'icon-[ph--timer-bold]',
    title: 'Sets, reps & rest',
    body: 'Prescribed per exercise and level, sized to your session length.',
  },
];

export function PlannerCta() {
  return (
    <section
      className="relative border-b border-line py-20 sm:py-28"
      aria-labelledby="planner-title"
    >
      <div aria-hidden className="grid-lines absolute inset-0 container-x" />
      <div className="relative container-x">
        <Eyebrow label="Workout planner" className="mb-8" />
        <h2 id="planner-title" className="display text-[clamp(2.75rem,8vw,7rem)]">
          <RevealLines
            lines={[
              'Built for control',
              <span className="flex flex-wrap items-center gap-x-[0.2em]">
                Designed
                <span className="relative inline-block h-[0.78em] w-[1.9em] overflow-hidden rounded-full align-middle">
                  <Img
                    src={gymInterior}
                    alt=""
                    wrapperClassName="absolute inset-0"
                    className="object-cover"
                  />
                </span>
                <span className="text-brand">for strength</span>
              </span>,
            ]}
          />
        </h2>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
          <Reveal className="flex flex-col justify-between gap-8">
            <p className="max-w-sm text-[0.82rem] leading-relaxed text-muted uppercase">
              Answer five questions. Get a complete weekly plan with the right exercises, sets, reps
              and rest. Regenerate until it feels right, then save it.
            </p>
            <div className="flex items-center">
              <ButtonLink to="/planner" variant="brand" size="lg">
                Build my plan
              </ButtonLink>
              <ArrowTile className="size-13 bg-ink text-bg" />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <dl className="grid border-t border-l border-line sm:grid-cols-2">
              {FEATURES.map((f, i) => (
                <div
                  key={f.title}
                  className="group relative flex flex-col gap-3 border-r border-b border-line p-6 transition-colors hover:bg-surface"
                >
                  <div className="flex items-center justify-between">
                    <span className={`${f.icon} size-6 text-brand`} />
                    <span className="font-mono text-xs text-muted">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <dt className="mt-4 display text-3xl">{f.title}</dt>
                  <dd className="text-sm leading-relaxed text-muted">{f.body}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
