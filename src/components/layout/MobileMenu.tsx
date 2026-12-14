import { useLenis } from 'lenis/react';
import { m } from 'motion/react';
import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { site } from '@/config/site';
import { cn } from '@/lib/cn';
import { NAV_LINKS } from './nav';
import { ThemePicker } from './ThemeToggle';

export function MobileMenu({ onClose }: { onClose: () => void }) {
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
      className="theme-dark fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-night/97 backdrop-blur-xl"
      initial={{ clipPath: 'circle(0% at 92% 4%)' }}
      animate={{ clipPath: 'circle(150% at 92% 4%)' }}
      exit={{ clipPath: 'circle(0% at 92% 4%)' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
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
