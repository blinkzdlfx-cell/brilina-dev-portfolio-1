import { useId, useState } from 'react';
import { Layers } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MediaImageProps {
  src?: string | null;
  alt: string;
  titleFallback?: string;
  subtitleFallback?: string;
  captionFallback?: string;
  width?: number | null;
  height?: number | null;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
}

/**
 * Renders original media assets with object-fit preservation, layout-shift aspect locking,
 * and an architectural typographic fallback when no media has been uploaded yet.
 */
export function MediaImage({
  src,
  alt,
  titleFallback,
  subtitleFallback,
  captionFallback,
  width,
  height,
  className,
  aspectClassName = 'aspect-[16/10]',
  priority = false,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);
  const patternId = useId();

  if (!src || failed) {
    return (
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex flex-col justify-between p-5 select-none',
          aspectClassName,
          className
        )}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07] dark:opacity-[0.1]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
        <div className="relative z-10 flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span className="font-medium">{subtitleFallback || 'Project Preview'}</span>
          <Layers className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
        </div>
        <div className="relative z-10 pt-6">
          <p className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {titleFallback || alt}
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
            {captionFallback || 'Architecture & implementation overview'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]',
        aspectClassName,
        className
      )}
    >
      <img
        src={src}
        alt={alt}
        width={width || undefined}
        height={height || undefined}
        loading={priority ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300"
      />
    </div>
  );
}
