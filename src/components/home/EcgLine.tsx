/** A full-width heartbeat trace that draws itself on a loop. */
export function EcgLine({ className }: { className?: string }) {
  const d =
    'M0 50 H300 L318 38 L332 50 H360 L380 8 L402 92 L420 50 H450 L462 42 L474 50 H760 L778 38 L792 50 H820 L840 8 L862 92 L880 50 H910 L922 42 L934 50 H1200';
  return (
    <svg viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden className={className}>
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.25}
        strokeWidth={1.2}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        strokeDasharray="0.18 0.82"
        className="animate-[ecg-run_3.2s_linear_infinite]"
      />
    </svg>
  );
}
