import { useState, type ReactNode } from 'react';
import { Img } from '@/components/ui/Img';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useVideos } from '@/hooks/useCatalogue';
import { youtubeSearchUrl } from '@/lib/api';
import { cn } from '@/lib/cn';
import type { Video } from '@/lib/types';

interface Props {
  query: string;
  title?: ReactNode;
  limit?: number;
  className?: string;
}

function VideoCard({ video, onPlay }: { video: Video; onPlay: () => void }) {
  return (
    <button type="button" onClick={onPlay} className="group flex flex-col gap-3 text-left">
      <div className="relative aspect-video overflow-hidden bg-surface-2">
        <Img
          src={video.thumbnail}
          alt=""
          wrapperClassName="absolute inset-0"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur transition-all duration-300 group-hover:scale-110 group-hover:border-brand group-hover:bg-brand">
          <span className="icon-[ph--play-fill] size-5 translate-x-px" />
        </span>
        {video.length && (
          <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[0.65rem] text-white">
            {video.length}
          </span>
        )}
      </div>
      <div>
        <p className="line-clamp-2 text-sm leading-snug font-semibold transition-colors group-hover:text-brand">
          {video.title}
        </p>
        <p className="mt-1 text-xs text-muted">
          {video.channel}
          {video.views && ` · ${video.views}`}
        </p>
      </div>
    </button>
  );
}

/** YouTube suggestions with an in-page player (privacy-enhanced embed). */
export function VideoSection({ query, title, limit = 3, className }: Props) {
  const { data, isPending, isError } = useVideos(query);
  const [playing, setPlaying] = useState<Video | null>(null);
  const videos = (data ?? []).slice(0, limit);
  const gridCols = limit >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section className={className} aria-label="Video tutorials">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        {title}
        <a
          href={youtubeSearchUrl(query)}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 eyebrow text-muted transition-colors hover:text-brand"
        >
          <span className="icon-[simple-icons--youtube] size-4 text-[#ff0033]" /> More on YouTube
        </a>
      </div>

      {isPending ? (
        <div
          className={cn('grid grid-cols-1 gap-6', gridCols)}
          role="status"
          aria-label="Loading videos"
        >
          {Array.from({ length: limit }, (_, i) => (
            <div key={i} className="flex flex-col gap-3">
              <Skeleton className="aspect-video w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : isError || videos.length === 0 ? (
        <a
          href={youtubeSearchUrl(query)}
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between gap-6 border border-line bg-surface p-6 transition-colors hover:border-brand"
        >
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-full bg-[#ff0033] text-white">
              <span className="icon-[ph--play-fill] size-6" />
            </span>
            <div>
              <p className="font-semibold">Watch “{query}” on YouTube</p>
              <p className="text-sm text-muted">
                Video suggestions are resting right now. Open the search directly.
              </p>
            </div>
          </div>
          <span className="icon-[ph--arrow-up-right-bold] size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
        </a>
      ) : (
        <div className={cn('grid grid-cols-1 gap-x-6 gap-y-8', gridCols)}>
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} onPlay={() => setPlaying(v)} />
          ))}
        </div>
      )}

      <Modal
        open={!!playing}
        onClose={() => setPlaying(null)}
        title={playing?.title ?? 'Video'}
        hideTitle
        className="w-[min(100%-2rem,64rem)] bg-black"
      >
        {playing && (
          <div className="aspect-video w-full">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&rel=0&modestbranding=1`}
              title={playing.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="size-full"
            />
          </div>
        )}
      </Modal>
    </section>
  );
}
