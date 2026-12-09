import { useState } from 'react';
import { Stethoscope } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Responsive candidates, e.g. "a-760.webp 760w, a.webp 1672w". */
  srcSet?: string;
  /** Layout hint paired with srcSet, e.g. "(min-width: 1024px) 672px, 100vw". */
  sizes?: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function ClinicImage({
  src,
  alt,
  width,
  height,
  srcSet,
  sizes,
  className = '',
  fallbackLabel,
  loading = 'lazy',
  fetchPriority,
}: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        // Keep the reserved box so a failed image cannot shift the layout.
        style={width && height ? { aspectRatio: `${width} / ${height}` } : undefined}
        className={`flex flex-col items-center justify-center gap-2 bg-surface-container-lowest border border-border-treatment text-primary p-4 text-center ${className}`}
      >
        <Stethoscope className="w-7 h-7 opacity-80" aria-hidden="true" />
        {fallbackLabel && (
          <span className="font-label text-label-md text-on-surface-variant">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
