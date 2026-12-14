import { AnimatePresence, m, useMotionValueEvent, useScroll } from 'motion/react';
import { useCallback, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { site } from '@/config/site';
import { cn } from '@/lib/cn';
import { useWorkouts } from '@/stores/workouts';
import { MobileMenu } from './MobileMenu';
import { NAV_LINKS } from './nav';
import { ThemeToggle } from './ThemeToggle';

const glass =
  'border border-white/10 bg-[#0d0d0d]/90 text-white dark:bg-[#0d0d0d]/70 shadow-[0_10px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-xl backdrop-saturate-150';

export function Navbar() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Where the burger sits, so the menu reveal grows out of it (null = closed).
  const [menuFrom, setMenuFrom] = useState<{ x: number; y: number } | null>(null);
  const menuOpen = menuFrom !== null;
  // Stable so MobileMenu's effect (scroll lock, focus) doesn't re-run on every Navbar render.
  const closeMenu = useCallback(() => setMenuFrom(null), []);
  const saved = useWorkouts((s) => s.favorites.length);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    // Hide when scrolling down past the fold, reveal on scroll up.
    setHidden((h) => (y > 320 && y > prev + 4 ? true : y < prev - 4 ? false : h));
  });

  return (
    <>
      <m.header
        className="no-print fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4"
        animate={{ y: hidden && !menuOpen ? '-120%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <a
          href="#main"
          className="sr-only rounded-full bg-brand px-4 py-2 text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <div className="container-x flex items-center justify-between gap-3">
          {/* Left: live status */}
          <div className={cn('hidden h-11 items-center gap-2.5 rounded-full px-4 xl:flex', glass)}>
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            <span className="eyebrow text-white/80">Open {site.hours}</span>
          </div>

          {/* Centre pill: logo + links */}
          <nav
            aria-label="Main"
            className={cn(
              'flex h-13 min-w-0 flex-1 items-center gap-1 rounded-full pr-1.5 pl-5 transition-[max-width] duration-500 xl:flex-none',
              glass,
              scrolled ? 'xl:max-w-[54rem]' : 'xl:max-w-[60rem]',
            )}
          >
            <Link to="/" aria-label="RED BEAT home" className="mr-auto shrink-0 py-2 xl:mr-6">
              <Logo className="h-[1.35rem] w-auto text-white sm:h-6" animated />
            </Link>
            <ul className="hidden items-center gap-0.5 lg:flex">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'relative flex h-10 items-center rounded-full px-3.5 text-[0.82rem] font-medium transition-colors',
                        isActive ? 'text-white' : 'text-white/65 hover:text-white',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <m.span
                            layoutId="nav-pill"
                            className="absolute inset-0 -z-0 rounded-full bg-white/10"
                            transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                          />
                        )}
                        <span className="relative">{l.label}</span>
                        {l.to === '/workouts' && saved > 0 && (
                          <span className="relative ml-1.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-brand px-1 font-mono text-[0.6rem] text-white">
                            {saved}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
            <ThemeToggle className="ml-1 xl:hidden" />
            <button
              type="button"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setMenuFrom({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="grid size-10 place-items-center rounded-full bg-white text-night transition-transform active:scale-95 lg:hidden"
            >
              <span className="icon-[ph--list-bold] size-5" />
            </button>
          </nav>

          {/* Right: theme + saved */}
          <div className={cn('hidden h-11 items-center gap-1 rounded-full px-1.5 xl:flex', glass)}>
            <ThemeToggle />
            <Link
              to="/workouts"
              className="flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <span className="icon-[ph--heart-straight-bold] size-4" />
              <span className="font-mono">{saved}</span>
              <span className="sr-only">saved exercises</span>
            </Link>
          </div>
        </div>
      </m.header>

      <AnimatePresence>
        {menuFrom && <MobileMenu from={menuFrom} onClose={closeMenu} />}
      </AnimatePresence>
    </>
  );
}
