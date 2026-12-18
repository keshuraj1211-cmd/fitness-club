import React from 'react';
import { safeMediaUrl } from '../context/SiteConfigContext';

interface SmartMediaVideoProps {
  url: string;
  poster?: string;
  title?: string;
  className?: string;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
}

export function getEmbedVideoUrl(rawUrl: string): string | null {
  const safe = safeMediaUrl(rawUrl);
  if (!safe || safe.startsWith('/')) return null;

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v');
        if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) {
          return `https://www.youtube.com/embed/${v}?rel=0`;
        }
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
          return `https://www.youtube.com/embed/${id}?rel=0`;
        }
      }
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/')[2];
        if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
          return `https://www.youtube.com/embed/${id}?rel=0`;
        }
      }
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}?rel=0`;
      }
    }

    if (host === 'vimeo.com') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^\d{5,15}$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export const SmartMediaVideo: React.FC<SmartMediaVideoProps> = ({
  url,
  poster,
  title = 'Fitness Club Video',
  className = 'w-full h-full object-cover',
  controls = true,
  autoPlay = false,
  muted = false,
  loop = false,
}) => {
  const safe = safeMediaUrl(url);
  if (!safe) return null;

  const embedUrl = getEmbedVideoUrl(safe);
  if (embedUrl) {
    const finalSrc = autoPlay
      ? `${embedUrl}&autoplay=1&mute=1`
      : embedUrl;
    return (
      <iframe
        src={finalSrc}
        title={title}
        className={className}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <video
      src={safe}
      poster={poster ? safeMediaUrl(poster) : undefined}
      controls={controls}
      autoPlay={autoPlay}
      muted={muted}
      loop={loop}
      playsInline
      className={className}
    />
  );
};
