import { Img } from '@/components/ui/Img';
import { cn } from '@/lib/cn';
import type { ExerciseMedia as Media } from '@/lib/types';

interface Props {
  media: Media;
  alt: string;
  className?: string;
  priority?: boolean;
}

/** ExerciseDB GIF, or the two free-exercise-db photos crossfading to suggest motion. */
export function ExerciseMedia({ media, alt, className, priority }: Props) {
  const loading = priority ? 'eager' : 'lazy';
  if (media.kind === 'gif') {
    return (
      <Img
        src={media.src}
        alt={alt}
        loading={loading}
        fetchPriority={priority ? 'high' : undefined}
        wrapperClassName={cn('size-full bg-white', className)}
        className="object-contain"
      />
    );
  }
  const [a, b] = media.frames;
  return (
    <div className={cn('relative size-full bg-white', className)}>
      <Img
        src={a}
        alt={alt}
        loading={loading}
        wrapperClassName="absolute inset-0"
        className="object-cover"
      />
      {b && (
        <Img
          src={b}
          alt=""
          aria-hidden
          loading={loading}
          wrapperClassName="absolute inset-0 frame-b"
          className="object-cover"
        />
      )}
    </div>
  );
}
