import React from 'react';
import { safeMediaUrl } from '../context/SiteConfigContext';
import { useResolvedMediaUrl } from '../lib/mediaStorage';

interface SmartMediaVideoProps {
  url: string;
  poster?: string;
  title?: string;
  className?: string;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  const safe = safeMediaUrl(rawUrl);
  if (!safe || safe.startsWith('/') || safe.startsWith('media://')) return null;

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v');
        if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) return v;
      }
      if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/')[2];
        if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) return id;
      }
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) return id;
    }
  } catch {
    return null;
  }
  return null;
}

export function getEmbedVideoUrl(rawUrl: string): string | null {
  const safe = safeMediaUrl(rawUrl);
  if (!safe || safe.startsWith('/') || safe.startsWith('media://')) return null;

  const ytId = extractYouTubeVideoId(safe);
  if (ytId) {
    return `https://www.youtube.com/embed/${ytId}?rel=0`;
  }

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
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

export function getVideoThumbnailFallback(rawUrl: string): string {
  const ytId = extractYouTubeVideoId(rawUrl);
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }
  return '';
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
  preload = 'metadata',
}) => {
  const safe = safeMediaUrl(url);
  const { resolvedUrl: resolvedVideo, loading } = useResolvedMediaUrl(safe);
  const { resolvedUrl: resolvedPoster } = useResolvedMediaUrl(poster ? safeMediaUrl(poster) : '');

  if (!safe) return null;

  const embedUrl = getEmbedVideoUrl(safe);
  if (embedUrl) {
    const ytId = extractYouTubeVideoId(safe);
    const embedObj = new URL(embedUrl);
    if (autoPlay) {
      embedObj.searchParams.set('autoplay', '1');
      embedObj.searchParams.set('mute', '1');
      if (!ytId) {
        embedObj.searchParams.set('muted', '1');
      }
    }
    if (loop) {
      embedObj.searchParams.set('loop', '1');
      if (ytId) {
        embedObj.searchParams.set('playlist', ytId);
      }
    }
    return (
      <iframe
        src={embedObj.toString()}
        title={title}
        className={className}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  if (loading) {
    return (
      <div
        className={`flex items-center justify-center bg-[#111111] text-neutral-400 text-xs ${className}`}
      >
        Loading video...
      </div>
    );
  }

  if (!resolvedVideo) return null;

  return (
    <video
      src={resolvedVideo}
      poster={resolvedPoster || undefined}
      controls={controls}
      autoPlay={autoPlay}
      muted={muted}
      loop={loop}
      preload={preload}
      playsInline
      className={className}
    />
  );
};
