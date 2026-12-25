import React, { useState } from 'react';
import { X, Play, CheckCircle2 } from 'lucide-react';
import { safeMediaUrl, useSiteConfig } from '../context/SiteConfigContext';
import { ImageWithFallback } from './ImageWithFallback';
import { SmartMediaVideo } from './SmartMediaVideo';

interface VideoTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnroll: () => void;
}

export const VideoTourModal: React.FC<VideoTourModalProps> = ({
  isOpen,
  onClose,
  onEnroll,
}) => {
  const { config } = useSiteConfig();
  const [activeIndex, setActiveIndex] = useState(0);

  if (!isOpen) return null;

  const chapters = config.home.tourChapters;
  const safeIndex = activeIndex < chapters.length ? activeIndex : 0;
  const activeChapter = chapters[safeIndex] || chapters[0];
  const chapterVideo = safeMediaUrl(activeChapter?.videoUrl || config.home.heroVideoUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-modal-title"
    >
      <div className="w-full max-w-3xl bg-[var(--fc-primary)] text-[var(--fc-on-dark)] rounded-xl border border-neutral-800 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 flex items-center justify-between border-b border-neutral-800">
          <div>
            <h2 id="tour-modal-title" className="font-display text-2xl font-bold uppercase tracking-wide">
              Inside {config.brand.name} — {config.brand.location}
            </h2>
            <p className="text-xs text-neutral-400">Facility Video &amp; Zone Walkthrough</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            aria-label="Close walkthrough"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3">
          <div className="lg:col-span-2 relative aspect-video lg:aspect-auto lg:min-h-[340px] bg-black">
            {chapterVideo ? (
              <SmartMediaVideo
                url={chapterVideo}
                poster={activeChapter?.image}
                title={activeChapter?.title || 'Facility Tour'}
                controls
                autoPlay
                className="w-full h-full min-h-[260px] object-cover border-0"
              />
            ) : (
              <>
                <ImageWithFallback
                  src={safeMediaUrl(activeChapter?.image || '')}
                  alt={activeChapter?.title || 'Facility Tour'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6">
                  <div className="flex items-center gap-2 text-xs font-mono text-[var(--fc-gold)] mb-1">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Tour Segment · {activeChapter?.duration}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {activeChapter?.title}
                  </h3>
                  <p className="text-sm text-neutral-200 mt-1 max-w-lg">
                    {activeChapter?.desc}
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="p-5 bg-[var(--fc-surface)] flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-neutral-800">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                Select Training Zone
              </p>
              {chapters.map((chapter, idx) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    activeIndex === idx
                      ? 'bg-[#222222] border-[var(--fc-gold)] text-white'
                      : 'bg-transparent border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span>{chapter.title}</span>
                    <span className="font-mono tabular-nums text-[var(--fc-gold)]">
                      {chapter.duration}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-neutral-800 space-y-3">
              <div className="flex items-center gap-2 text-xs text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-[var(--fc-gold)] shrink-0" />
                <span>Book a free visit in {config.brand.location}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEnroll();
                }}
                className="w-full py-2.5 px-4 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors"
              >
                Schedule Free Visit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
