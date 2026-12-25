import React, { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { useResolvedMediaUrl } from '../lib/mediaStorage';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading,
}) => {
  const { resolvedUrl, loading: resolvingCloud } = useResolvedMediaUrl(src);
  const [hasError, setHasError] = useState(false);

  // Reset error state whenever source changes so newly uploaded images display immediately
  useEffect(() => {
    setHasError(false);
  }, [src, resolvedUrl]);

  if (resolvingCloud) {
    return (
      <div
        className={`flex items-center justify-center bg-[#1A1A1A] text-neutral-400 animate-pulse ${className}`}
        aria-label={alt}
      />
    );
  }

  if (!resolvedUrl || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161616] to-[#262626] text-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Dumbbell className="w-8 h-8 text-[#D4AF37] mb-2" />
        <span className="font-display text-lg font-semibold tracking-wide text-white">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
