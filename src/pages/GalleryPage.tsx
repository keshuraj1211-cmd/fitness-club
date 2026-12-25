import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Expand, Play, X } from 'lucide-react';
import { safeMediaUrl, useSiteConfig } from '../context/SiteConfigContext';
import { ImageWithFallback } from '../components/ImageWithFallback';
import {
  SmartMediaVideo,
  getEmbedVideoUrl,
  getVideoThumbnailFallback,
} from '../components/SmartMediaVideo';

interface GalleryPageProps {
  onOpenEnroll: () => void;
}

type GalleryCategory =
  | 'All'
  | 'Gym Interior'
  | 'Workouts'
  | 'Events'
  | 'Our Members';

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Gym Interior',
  'Workouts',
  'Events',
  'Our Members',
];

const INITIAL_VISIBLE_COUNT = 9;

export const GalleryPage: React.FC<GalleryPageProps> = ({ onOpenEnroll }) => {
  const { config } = useSiteConfig();
  const { brand, galleryPage, gallery } = config;
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE_COUNT);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredPhotos =
    activeCategory === 'All'
      ? gallery
      : gallery.filter((item) => item.category === activeCategory);

  const visiblePhotos = filteredPhotos.slice(0, visibleCount);
  const hasMorePhotos = visiblePhotos.length < filteredPhotos.length;

  const handleCategoryChange = (category: GalleryCategory) => {
    setActiveCategory(category);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
    setLightboxIndex(null);
  };

  const handlePrev = () => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  };

  const handleNext = () => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredPhotos.length
    );
  };

  useEffect(() => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    const total = filteredPhotos.length;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft')
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
      if (e.key === 'ArrowRight')
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % total));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  const activePhoto =
    lightboxIndex !== null ? filteredPhotos[lightboxIndex] : null;

  return (
    <div>
      {/* 1. GALLERY HERO BANNER */}
      <section className="relative bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border-b border-[var(--fc-gold)]/40 overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={safeMediaUrl(galleryPage.heroImage)}
            alt={galleryPage.heroHeading}
            className="w-full h-full object-cover opacity-35"
            fallbackTitle={brand.name}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/85 to-black/65"
          />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 py-20 lg:py-28 space-y-4">
          <p className="text-xs sm:text-sm font-bold tracking-[0.2em] text-[var(--fc-gold)] uppercase">
            {brand.name} · {brand.location}
          </p>
          <h1
            className="font-display font-extrabold text-[var(--fc-on-dark)] tracking-tight uppercase text-balance"
            style={{ fontSize: 'clamp(2.5rem, 4.5vw, 4rem)' }}
          >
            {galleryPage.heroHeading}
          </h1>
          <p className="text-base sm:text-xl text-neutral-200 max-w-2xl leading-relaxed">
            {galleryPage.heroSubheading}
          </p>
        </div>
      </section>

      {/* 2. OUR GALLERY SECTION */}
      <section className="py-16 lg:py-24 bg-[var(--fc-canvas)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                {brand.tagline}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight uppercase">
                {galleryPage.sectionHeading}
              </h2>
              <p className="text-base text-[var(--fc-body)]">
                {galleryPage.sectionSubheading}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Gallery Categories"
              className="flex flex-wrap items-center gap-2"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(category)}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[var(--fc-primary)] text-[var(--fc-gold)] border-[var(--fc-gold)]'
                        : 'bg-[var(--fc-card)] text-[var(--fc-heading)] border-neutral-300 hover:border-[var(--fc-gold)]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. MASONRY-STYLE GALLERY GRID */}
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
            {visiblePhotos.map((item, idx) => (
              <div key={item.id} className="break-inside-avoid mb-6">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative w-full text-left rounded-xl overflow-hidden border border-[var(--fc-gold)]/60 hover:border-[var(--fc-gold)] bg-[var(--fc-surface)] shadow-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fc-gold)]"
                >
                  <div className={`relative ${item.aspectClass} w-full overflow-hidden`}>
                    {item.mediaType === 'video' &&
                    safeMediaUrl(item.videoUrl) &&
                    !getEmbedVideoUrl(item.videoUrl) ? (
                      <SmartMediaVideo
                        url={item.videoUrl}
                        poster={item.image}
                        title={item.title}
                        controls={false}
                        muted
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    ) : (
                      <ImageWithFallback
                        src={
                          safeMediaUrl(item.image) ||
                          (item.mediaType === 'video'
                            ? getVideoThumbnailFallback(item.videoUrl)
                            : '')
                        }
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        fallbackTitle={item.title}
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200"
                    />

                    <div className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-black/80 border border-[var(--fc-gold)]/60 text-[var(--fc-gold)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      {item.mediaType === 'video' ? (
                        <Play className="w-4 h-4 fill-current" />
                      ) : (
                        <Expand className="w-4 h-4" />
                      )}
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-5 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-200">
                      <p className="text-[11px] font-bold tracking-wider text-[var(--fc-gold)] uppercase">
                        {item.category}
                      </p>
                      <h3 className="font-display text-lg font-bold text-white mt-0.5">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>

          {hasMorePhotos && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount(filteredPhotos.length)}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] border border-[var(--fc-gold)] rounded-lg transition-colors uppercase tracking-wide"
              >
                <span>VIEW MORE PHOTOS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 5. CALL TO ACTION SECTION */}
      <section className="py-16 lg:py-20 bg-[var(--fc-primary)] text-[var(--fc-on-dark)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[var(--fc-surface)] border border-[var(--fc-gold)]/60 p-8 sm:p-14 text-center space-y-5">
            <p className="text-xs font-bold tracking-[0.2em] text-[var(--fc-gold)] uppercase">
              {brand.tagline}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[var(--fc-on-dark)] tracking-tight uppercase text-balance">
              {galleryPage.ctaHeading}
            </h2>
            <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto">
              {galleryPage.ctaSubheading}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenEnroll}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors uppercase tracking-wide"
              >
                <span>{galleryPage.ctaBtnLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. IMAGE/VIDEO LIGHTBOX MODAL */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-lg bg-[var(--fc-surface)] border border-neutral-700 text-white hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] flex items-center justify-center transition-colors z-10"
            aria-label="Close lightbox"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg bg-[var(--fc-surface)]/90 border border-neutral-700 text-white hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] flex items-center justify-center transition-colors z-10"
            aria-label="Previous item"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="w-full max-w-4xl bg-[var(--fc-primary)] rounded-xl border border-[var(--fc-gold)]/60 overflow-hidden shadow-2xl">
            <div className="max-h-[72vh] aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
              {activePhoto.mediaType === 'video' && safeMediaUrl(activePhoto.videoUrl) ? (
                <SmartMediaVideo
                  url={activePhoto.videoUrl}
                  poster={activePhoto.image}
                  title={activePhoto.title}
                  controls
                  autoPlay
                  className="w-full h-full max-h-[72vh] border-0"
                />
              ) : (
                <ImageWithFallback
                  src={safeMediaUrl(activePhoto.image)}
                  alt={activePhoto.title}
                  className="w-full h-full max-h-[72vh] object-contain"
                  fallbackTitle={activePhoto.title}
                />
              )}
            </div>
            <div className="px-6 py-4 bg-[var(--fc-surface)] border-t border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-[var(--fc-gold)] uppercase">
                  {activePhoto.category}
                </p>
                <h3 className="font-display text-lg font-bold text-white">
                  {activePhoto.title}
                </h3>
                <p className="text-xs text-neutral-300 mt-0.5">
                  {activePhoto.caption}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-neutral-400 shrink-0">
                {lightboxIndex + 1} / {filteredPhotos.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg bg-[var(--fc-surface)]/90 border border-neutral-700 text-white hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] flex items-center justify-center transition-colors z-10"
            aria-label="Next item"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
};
