import { m, type HTMLMotionProps, type Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const EASE = [0.16, 1, 0.3, 1] as const;

interface Props extends HTMLMotionProps<'div'> {
  delay?: number;
  y?: number;
}

/** Fades + lifts its children into view once, on scroll. */
export function Reveal({ delay = 0, y = 28, children, ...rest }: Props) {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </m.div>
  );
}

const group: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const line: Variants = {
  hidden: { y: '105%' },
  show: { y: 0, transition: { duration: 1, ease: EASE } },
};

/**
 * Display headline whose lines slide up from a mask, staggered.
 * The viewport is observed on the (unclipped) wrapper: the masked lines themselves
 * are fully clipped before they animate, so they would never count as "in view".
 */
export function RevealLines({ lines, className }: { lines: ReactNode[]; className?: string }) {
  return (
    <m.span
      className={cn('block', className)}
      variants={group}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    >
      {lines.map((content, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <m.span className="block" variants={line}>
            {content}
          </m.span>
        </span>
      ))}
    </m.span>
  );
}
