import { Img } from '@/components/ui/Img';
import { cn } from '@/lib/cn';
import type { ExerciseMedia as Media } from '@/lib/types';

export type MediaView = 'photos' | 'animation';

interface Props {
  media: Media;
  alt: string;
  className?: string;
  priority?: boolean;
  /** For media with both photos and a GIF; photos by default. */
  view?: MediaView;
}

function Gif({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  return (
    <Img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      wrapperClassName="absolute inset-0 bg-white"
      className="object-contain"
    />
  );
}

/**
 * Unwatermarked start/finish photos crossfading to suggest motion; the ExerciseDB GIF when
 * there are no photos, when they fail to load, or when the animation view is chosen.
 */
export function ExerciseMedia({ media, alt, className, priority, view = 'photos' }: Props) {
  const loading = priority ? 'eager' : 'lazy';
  const gif = media.kind === 'gif' ? media.src : media.gif;

  if (media.kind === 'gif' || (view === 'animation' && gif)) {
    return (
      <div className={cn('relative size-full bg-white', className)}>
        <Gif key={gif} src={gif!} alt={alt} priority={priority} />
      </div>
    );
  }

  const [a, b] = media.frames;
  return (
    <div className={cn('relative size-full bg-white', className)}>
      <Img
        key={a}
        src={a}
        alt={alt}
        loading={loading}
        fetchPriority={priority ? 'high' : undefined}
        wrapperClassName="absolute inset-0"
        className="object-cover"
        fallback={gif ? <Gif src={gif} alt={alt} priority={priority} /> : undefined}
      />
      {b && (
        <Img
          key={b}
          src={b}
          alt=""
          aria-hidden
          loading={loading}
          wrapperClassName="absolute inset-0 frame-b"
          className="object-cover"
          fallback={<></>}
        />
      )}
    </div>
  );
}
