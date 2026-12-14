import { useLenis } from 'lenis/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Visually hide the title (still announced to screen readers). */
  hideTitle?: boolean;
  children: ReactNode;
  className?: string;
}

/** Accessible modal built on <dialog>: focus trap, Esc to close, click backdrop to close. */
export function Modal({ open, onClose, title, hideTitle, children, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
      lenis?.stop();
    } else if (!open && dlg.open) {
      dlg.close();
    }
    if (!open) lenis?.start();
  }, [open, lenis]);

  useEffect(() => () => lenis?.start(), [lenis]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      data-lenis-prevent
      className={cn(
        'm-auto max-h-[90dvh] w-[min(100%-2rem,42rem)] overflow-auto border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm open:animate-fade-in',
        className,
      )}
    >
      {open && (
        <div className="relative">
          <div
            className={cn(
              'flex items-center justify-between gap-4 border-b border-line px-5 py-4',
              hideTitle && 'sr-only',
            )}
          >
            <h2 className="display text-2xl">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-brand"
          >
            <span className="icon-[ph--x-bold] size-4" />
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
