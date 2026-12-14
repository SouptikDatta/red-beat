import { useLenis } from 'lenis/react';
import { m } from 'motion/react';
import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { site } from '@/config/site';
import { cn } from '@/lib/cn';
import { NAV_LINKS } from './nav';
import { ThemePicker } from './ThemeToggle';

export function MobileMenu({
  from,
  onClose,
}: {
  from: { x: number; y: number };
  onClose: () => void;
}) {
  const at = `at ${from.x}px ${from.y}px`;
  const lenis = useLenis();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    lenis?.stop();
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [lenis, onClose]);

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      // Solid background, no backdrop-filter: blurring the page under a clip-path
      // that changes every frame is what made the menu flicker on phones.
      className="theme-dark fixed inset-0 z-[60] flex transform-gpu flex-col overflow-y-auto overscroll-contain bg-night will-change-[clip-path]"
      initial={{ clipPath: `circle(0px ${at})` }}
      animate={{ clipPath: `circle(150vmax ${at})` }}
      exit={{ clipPath: `circle(0px ${at})`, transition: { duration: 0.4, ease: [0.7, 0, 0.84, 0] } }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      data-lenis-prevent
    >
      <div className="container-x flex h-20 items-center justify-between pt-3">
        <Logo className="h-6 w-auto text-white" />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="grid size-11 place-items-center rounded-full bg-white text-night"
        >
          <span className="icon-[ph--x-bold] size-5" />
        </button>
      </div>

      <nav aria-label="Mobile" className="container-x flex-1 py-8">
        <ul className="flex flex-col">
          {NAV_LINKS.map((l, i) => (
            <m.li
              key={l.to}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="border-b border-white/10"
            >
              <NavLink
                to={l.to}
                end={l.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center justify-between py-4 display text-[clamp(2.6rem,11vw,4.5rem)] transition-colors',
                    isActive ? 'text-brand' : 'text-white hover:text-brand',
                  )
                }
              >
                {l.label}
                <span className="icon-[ph--arrow-up-right-bold] size-7 opacity-40 transition-all group-hover:opacity-100" />
              </NavLink>
            </m.li>
          ))}
        </ul>
      </nav>

      <div className="container-x flex flex-col gap-5 pb-10 text-sm text-white/60">
        <ThemePicker className="self-start" />
        <p>
          Open daily {site.hours} · {site.address}
        </p>
      </div>
    </m.div>
  );
}
