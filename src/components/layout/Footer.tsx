import { useLenis } from 'lenis/react';
import { Link } from 'react-router';
import footerAthlete from '@/assets/images/footer-athlete.webp';
import { Logo } from '@/components/brand/Logo';
import { site } from '@/config/site';
import { DataSourceBadge } from './DataSourceBadge';
import { ThemePicker } from './ThemeToggle';

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { to: '/exercises', label: 'Exercise library' },
      { to: '/muscles', label: 'Muscle map' },
      { to: '/planner', label: 'Plan generator' },
      { to: '/workouts', label: 'My workouts' },
    ],
  },
  {
    title: 'Train',
    links: [
      { to: '/exercises?part=chest', label: 'Chest' },
      { to: '/exercises?part=back', label: 'Back' },
      { to: '/exercises?part=upper+legs', label: 'Legs' },
      { to: '/exercises?part=waist', label: 'Core' },
    ],
  },
  {
    title: 'Club',
    links: [
      { to: '/#membership', label: 'Membership' },
      { to: '/#trainers', label: 'Trainers' },
      { to: '/#stories', label: 'Member stories' },
      { to: `mailto:${site.email}`, label: 'Contact us' },
    ],
  },
];

function SocialIcon({ name }: { name: string }) {
  switch (name) {
    case 'instagram':
      return <span className="icon-[simple-icons--instagram] size-4" />;
    case 'youtube':
      return <span className="icon-[simple-icons--youtube] size-4" />;
    case 'x':
      return <span className="icon-[simple-icons--x] size-4" />;
    default:
      return <span className="icon-[simple-icons--facebook] size-4" />;
  }
}

export function Footer() {
  const lenis = useLenis();
  const toTop = () =>
    lenis ? lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="theme-dark no-print relative isolate overflow-hidden bg-night text-white">
      {/* Athlete image */}
      <div className="pointer-events-none absolute top-0 right-0 -z-10 h-[78%] w-full sm:w-[60%] lg:w-[48%]">
        <img
          src={footerAthlete}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute right-[-6%] bottom-0 h-full w-auto max-w-none object-contain object-bottom opacity-35 sm:opacity-60 lg:right-[4%] lg:opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-night via-night/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night to-transparent" />
      </div>

      <div className="relative container-x pt-20 sm:pt-28">
        <div className="max-w-xl">
          <Logo className="mb-6 h-9 w-auto text-white sm:h-11" />
          <p className="max-w-sm text-[0.82rem] leading-relaxed text-white/60 uppercase">
            Premium training, smart plans and a 1,300+ exercise library. Engineered for strength,
            designed for movement, built to last.
          </p>
          <ul className="mt-7 flex gap-2">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-brand hover:bg-brand hover:text-white"
                >
                  <SocialIcon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>

          <div className="my-10 h-px bg-white/10" />

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="mb-4 display text-xl tracking-wide">{col.title}</h2>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.to.startsWith('mailto:') ? (
                        <a
                          href={l.to}
                          className="text-[0.8rem] text-white/60 uppercase transition-colors hover:text-white"
                        >
                          {l.label}
                        </a>
                      ) : (
                        <Link
                          to={l.to}
                          className="text-[0.8rem] text-white/60 uppercase transition-colors hover:text-white"
                        >
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="my-10 h-px bg-white/10" />

          <div className="flex flex-col gap-5 text-[0.78rem] text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2">
              <span>{site.address}</span>
              <span>
                {site.phone} · {site.email}
              </span>
            </div>
            <ThemePicker className="self-start" />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 py-6 text-[0.72rem] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. Crafted by{' '}
            <a
              href={site.author.url}
              target="_blank"
              rel="noreferrer"
              className="text-white/75 underline-offset-4 hover:text-white hover:underline"
            >
              {site.author.name}
            </a>
            .
          </p>
          <DataSourceBadge />
          <button
            type="button"
            onClick={toTop}
            className="flex items-center gap-2 self-start eyebrow text-white/70 transition-colors hover:text-brand sm:self-auto"
          >
            Back to top <span className="icon-[ph--arrow-up-bold] size-3.5" />
          </button>
        </div>
      </div>

      {/* Giant smoke wordmark */}
      <div aria-hidden className="relative -mb-[0.12em] select-none">
        <p className="text-smoke pb-[0.09em] text-center display text-[22.5vw] leading-[0.8] whitespace-nowrap">
          RED BEAT
        </p>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-night/40 via-transparent to-transparent" />
      </div>
    </footer>
  );
}
