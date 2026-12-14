import { useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Skeleton } from './Skeleton';

interface Props extends ImgHTMLAttributes<HTMLImageElement> {
  /** Classes for the wrapper (size/aspect). The <img> fills it. */
  wrapperClassName?: string;
  /** Shown if the image fails. */
  fallback?: ReactNode;
}

/** Image with shimmer placeholder, fade-in on load and graceful failure. */
export function Img({
  wrapperClassName,
  className,
  fallback,
  onLoad,
  onError,
  loading = 'lazy',
  ...rest
}: Props) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  return (
    <div className={cn('relative overflow-hidden', wrapperClassName)}>
      {state === 'loading' && <Skeleton className="absolute inset-0" />}
      {state === 'error' ? (
        (fallback ?? (
          <div className="absolute inset-0 grid place-items-center bg-surface-2 text-muted">
            <span className="icon-[ph--image-broken] size-8" />
          </div>
        ))
      ) : (
        <img
          loading={loading}
          decoding="async"
          className={cn(
            'size-full transition-opacity duration-500',
            state === 'loaded' ? 'opacity-100' : 'opacity-0',
            className,
          )}
          onLoad={(e) => {
            setState('loaded');
            onLoad?.(e);
          }}
          onError={(e) => {
            setState('error');
            onError?.(e);
          }}
          {...rest}
        />
      )}
    </div>
  );
}
