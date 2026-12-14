import { cn } from '@/lib/cn';

function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('size-5 shrink-0', className)}>
      <path
        d="M12 1.5 14 10l8.5 2-8.5 2-2 8.5L10 14l-8.5-2L10 10z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Infinite red ticker band ("BUILD STRENGTH ✦ STAY ACTIVE …"). */
export function Marquee({
  words,
  className,
  reverse,
}: {
  words: readonly string[];
  className?: string;
  reverse?: boolean;
}) {
  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden>
      {words.map((w) => (
        <span key={w} className="flex items-center gap-8">
          <span className="display text-[clamp(1.6rem,3.2vw,2.6rem)] leading-none">{w}</span>
          <Star className="text-white/80" />
        </span>
      ))}
    </div>
  );
  return (
    <div
      className={cn(
        'relative flex overflow-hidden bg-brand py-4 text-white select-none',
        className,
      )}
    >
      <p className="sr-only">{words.join(', ')}</p>
      <div
        className="flex w-max animate-marquee hover:[animation-play-state:paused]"
        style={reverse ? { animationDirection: 'reverse' } : undefined}
      >
        {row}
        {row}
      </div>
    </div>
  );
}

export { Star };
