import { useState } from 'react';
import { Stethoscope } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ClinicImage({ src, alt, className = '', fallbackLabel }: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-surface-variant text-primary p-4 text-center ${className}`}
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
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
