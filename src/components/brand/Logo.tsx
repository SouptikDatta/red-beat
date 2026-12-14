import { MARK, WORDMARK } from './logo-geometry';

interface Props {
  className?: string;
  /** `full` = mark + wordmark, `mark` = dumbbell pulse only. */
  variant?: 'full' | 'mark';
  /** Animate the heartbeat pulse. */
  animated?: boolean;
  title?: string;
}

function Mark({ animated }: { animated?: boolean }) {
  return (
    <>
      <path
        d={MARK.pulse}
        fill="none"
        stroke="var(--color-brand)"
        strokeWidth={MARK.pulseStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={animated ? '1 1' : undefined}
        className={animated ? 'animate-ecg' : undefined}
      />
      <path d={MARK.plates} fill="currentColor" />
    </>
  );
}

/** RED BEAT logo: ink parts follow `currentColor`, the accent is always brand red. */
export function Logo({ className, variant = 'full', animated, title = 'RED BEAT' }: Props) {
  if (variant === 'mark') {
    return (
      <svg
        viewBox={`0 0 ${MARK.width} ${MARK.height}`}
        className={className}
        role="img"
        aria-label={title}
      >
        <Mark animated={animated} />
      </svg>
    );
  }
  return (
    <svg
      viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}
      className={className}
      role="img"
      aria-label={title}
    >
      <g transform={`translate(0 ${WORDMARK.markOffsetY}) scale(${WORDMARK.markScale})`}>
        <Mark animated={animated} />
      </g>
      <path d={WORDMARK.red} fill="currentColor" />
      <path d={WORDMARK.beat} fill="var(--color-brand)" />
    </svg>
  );
}
