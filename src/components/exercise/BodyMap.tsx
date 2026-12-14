import { ANTERIOR, POSTERIOR, type MapMuscle } from '@/lib/bodyMapData';
import { cn } from '@/lib/cn';
import { MAP_LABELS, MAP_TO_TARGETS, type MapView } from '@/lib/muscles';

interface Props {
  view: MapView;
  /** Highlighted strongly (primary muscles / selection). */
  primary?: MapMuscle[];
  /** Highlighted softly (secondary muscles). */
  secondary?: MapMuscle[];
  /** Makes regions focusable buttons. */
  onSelect?: (muscle: MapMuscle) => void;
  className?: string;
  label?: string;
}

/** Front/back anatomical map. Interactive regions are keyboard accessible. */
export function BodyMap({ view, primary = [], secondary = [], onSelect, className, label }: Props) {
  const regions = view === 'front' ? ANTERIOR : POSTERIOR;
  const p = new Set(primary);
  const s = new Set(secondary);

  return (
    <svg
      viewBox="-2 -2 104 224"
      role={onSelect ? 'group' : 'img'}
      aria-label={label ?? `${view === 'front' ? 'Front' : 'Back'} body map`}
      className={cn('h-auto w-full overflow-visible', className)}
    >
      {regions.map((r, idx) => {
        const clickable = !!onSelect && !!MAP_TO_TARGETS[r.muscle];
        const state = p.has(r.muscle) ? 'primary' : s.has(r.muscle) ? 'secondary' : 'idle';
        const fill = cn(
          'transition-[fill] duration-300',
          state === 'primary' && 'fill-brand',
          state === 'secondary' && 'fill-brand/40',
          state === 'idle' && 'fill-ink/[0.13] dark:fill-ink/[0.16]',
          clickable &&
            state !== 'primary' &&
            'group-hover/m:fill-brand/65 group-focus-visible/m:fill-brand/65',
        );
        const polys = r.polygons.map((pts, i) => (
          <polygon
            key={i}
            points={pts}
            className={fill}
            stroke="var(--bg)"
            strokeWidth={0.6}
            strokeLinejoin="round"
          />
        ));
        if (!clickable) return <g key={`${r.muscle}-${idx}`}>{polys}</g>;
        const name = MAP_LABELS[r.muscle] ?? r.muscle;
        return (
          <g
            key={`${r.muscle}-${idx}`}
            role="button"
            tabIndex={0}
            aria-label={name}
            aria-pressed={state === 'primary'}
            onClick={() => onSelect(r.muscle)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(r.muscle);
              }
            }}
            className="group/m cursor-pointer outline-none"
          >
            <title>{name}</title>
            {polys}
          </g>
        );
      })}
    </svg>
  );
}
