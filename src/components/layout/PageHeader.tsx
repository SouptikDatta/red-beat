import type { ReactNode } from 'react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { RevealLines } from '@/components/ui/Reveal';
import { cn } from '@/lib/cn';

interface Props {
  eyebrow: string;
  title: ReactNode[];
  /** Index of the title line to colour red. */
  accentLine?: number;
  description?: ReactNode;
  aside?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/** Header band for inner pages: grid lines, eyebrow, big staggered display title. */
export function PageHeader({
  eyebrow,
  title,
  accentLine = title.length - 1,
  description,
  aside,
  className,
  children,
}: Props) {
  return (
    <header
      className={cn(
        'relative overflow-hidden border-b border-line pt-32 pb-10 sm:pt-40 sm:pb-14',
        className,
      )}
    >
      <div aria-hidden className="grid-lines absolute inset-0 container-x opacity-70" />
      <div className="relative container-x">
        <Eyebrow label={eyebrow} className="mb-6" />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="display text-[clamp(3rem,9vw,7.5rem)]">
            <RevealLines
              lines={title.map((line, i) => (
                <span key={i} className={i === accentLine ? 'text-brand' : undefined}>
                  {line}
                </span>
              ))}
            />
          </h1>
          {(description || aside) && (
            <div className="flex max-w-md flex-col gap-5 lg:pb-3">
              {description && (
                <p className="text-[0.82rem] leading-relaxed text-muted uppercase">{description}</p>
              )}
              {aside}
            </div>
          )}
        </div>
        {children}
      </div>
    </header>
  );
}
