import { AnimatePresence, m } from 'motion/react';
import { useNavigation } from 'react-router';
import { useToasts } from '@/stores/toast';

/** Thin red progress bar while a lazy route chunk loads. */
export function RouteProgress() {
  const nav = useNavigation();
  return (
    <AnimatePresence>
      {nav.state !== 'idle' && (
        <m.div
          className="fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-brand shadow-[0_0_12px_rgb(215_20_26)]"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 0.85, transition: { duration: 2.5, ease: [0.1, 0.8, 0.2, 1] } }}
          exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.3 } }}
        />
      )}
    </AnimatePresence>
  );
}

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex flex-col items-center gap-2 px-4"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <m.button
            key={t.id}
            layout
            type="button"
            onClick={() => dismiss(t.id)}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/10 bg-[#111]/95 py-2.5 pr-5 pl-2.5 text-sm text-white shadow-2xl backdrop-blur"
          >
            <span className="grid size-7 place-items-center rounded-full bg-brand">
              {t.icon === 'heart' && <span className="icon-[ph--heart-straight-fill] size-3.5" />}
              {t.icon === 'link' && <span className="icon-[ph--link-bold] size-3.5" />}
              {t.icon === 'info' && <span className="icon-[ph--info-bold] size-3.5" />}
              {t.icon === 'check' && <span className="icon-[ph--check-bold] size-3.5" />}
            </span>
            {t.message}
          </m.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
