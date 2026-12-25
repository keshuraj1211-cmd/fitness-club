import React from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Dumbbell,
  ExternalLink,
  HeartPulse,
  MapPin,
  MessageSquare,
  Phone,
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PageRoute } from '../data/gymData';
import { safeMediaUrl, useSiteConfig } from '../context/SiteConfigContext';
import { ImageWithFallback } from '../components/ImageWithFallback';
import {
  SmartMediaVideo,
  getEmbedVideoUrl,
  getVideoThumbnailFallback,
} from '../components/SmartMediaVideo';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenEnroll: (defaultCourse?: string) => void;
  onOpenTour: () => void;
}

const HIGHLIGHT_ICONS = {
  dumbbell: Dumbbell,
  users: Users,
  award: Award,
  heart: HeartPulse,
};

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenEnroll,
  onOpenTour,
}) => {
  const { config } = useSiteConfig();
  const { brand, home, trainers, courses, gallery } = config;

  const mapQuery = encodeURIComponent(config.contactPage.mapQuery || brand.fullAddress);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border-b border-neutral-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Side */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs sm:text-sm font-bold tracking-[0.2em] text-[var(--fc-gold)] uppercase">
                {home.heroSmallHeading}
              </p>

              <h1
                className="font-display font-extrabold tracking-tight text-[var(--fc-on-dark)] leading-[1.08] uppercase text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4.3vw, 3.75rem)' }}
              >
                {home.heroMainHeading}
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-xl">
                {home.heroSubheading}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenEnroll()}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 uppercase tracking-wide"
                >
                  <span>{home.heroPrimaryBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenTour}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-[var(--fc-on-dark)] bg-[var(--fc-surface)] border border-[var(--fc-gold)]/60 hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 uppercase tracking-wide"
                >
                  <Play className="w-4 h-4 fill-current text-[var(--fc-gold)]" />
                  <span>{home.heroSecondaryBtn}</span>
                </button>
              </div>
            </div>

            {/* Right Side */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[440px] rounded-xl overflow-hidden border border-[var(--fc-gold)]/40 bg-[var(--fc-surface)]">
                {safeMediaUrl(home.heroVideoUrl) ? (
                  <SmartMediaVideo
                    url={home.heroVideoUrl}
                    poster={home.heroImage}
                    title={home.heroMainHeading}
                    controls={false}
                    autoPlay
                    muted
                    loop
                    className="w-full h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[440px] object-cover border-0"
                  />
                ) : (
                  <ImageWithFallback
                    src={safeMediaUrl(home.heroImage)}
                    alt={home.heroMainHeading}
                    className="w-full h-full object-cover"
                    fallbackTitle={brand.name}
                  />
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-6">
                  <p className="text-xs font-bold tracking-wider text-[var(--fc-gold)] uppercase">
                    {home.heroImageCaptionTitle}
                  </p>
                  <p className="text-sm text-neutral-200 mt-1">
                    {home.heroImageCaptionSub}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GYM HIGHLIGHTS SECTION */}
      <section className="bg-[var(--fc-surface)] text-[var(--fc-on-dark)] py-14 border-b border-neutral-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {home.highlights.map((item) => {
              const Icon = HIGHLIGHT_ICONS[item.icon] || Dumbbell;
              return (
                <div
                  key={item.id}
                  className="p-6 rounded-xl bg-[var(--fc-primary)] border border-neutral-800 hover:border-[var(--fc-gold)]/70 transition-colors space-y-3"
                >
                  <div className="w-11 h-11 rounded-lg bg-[var(--fc-surface)] border border-[var(--fc-gold)]/40 flex items-center justify-center text-[var(--fc-gold)]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-[var(--fc-on-dark)]">
                    {item.title}
                  </h2>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. TRAINER INTRODUCTION */}
      <section className="py-16 lg:py-24 bg-[var(--fc-card)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12 space-y-2">
            <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
              {home.trainersKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight">
              {home.trainersHeading}
            </h2>
            <p className="text-sm sm:text-base text-[var(--fc-body)]">
              {home.trainersSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {trainers.map((trainer) => (
              <article
                key={trainer.id}
                className="bg-[var(--fc-canvas)] rounded-xl border border-neutral-200 overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                <div className="sm:col-span-5 min-h-[260px] bg-[var(--fc-surface)]">
                  <ImageWithFallback
                    src={safeMediaUrl(trainer.image)}
                    alt={`${trainer.name} at ${brand.name}`}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={trainer.name}
                  />
                </div>
                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                      {trainer.position}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[var(--fc-heading)]">
                      {trainer.name}
                    </h3>
                    <p className="text-sm text-[var(--fc-body)] leading-relaxed">
                      {trainer.bio}
                    </p>
                    {trainer.specialty && (
                      <p className="text-xs font-semibold text-[var(--fc-heading)] pt-1">
                        Focus: {trainer.specialty}
                      </p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-neutral-200">
                    <button
                      type="button"
                      onClick={() => onOpenEnroll('PERSONAL TRAINING')}
                      className="text-xs font-bold text-[var(--fc-heading)] hover:text-[var(--fc-gold)] uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Train with {trainer.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED COURSES */}
      <section className="py-16 lg:py-24 bg-[var(--fc-canvas)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                {home.coursesKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight">
                {home.coursesHeading}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate('courses');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 text-sm font-bold text-[var(--fc-heading)] hover:text-[var(--fc-gold)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore Course Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <article
                key={course.id}
                className="bg-[var(--fc-card)] rounded-xl border border-neutral-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-[var(--fc-surface)] overflow-hidden">
                    <ImageWithFallback
                      src={safeMediaUrl(course.image)}
                      alt={course.title}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      fallbackTitle={course.title}
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span className="font-mono font-semibold text-[var(--fc-gold)] tabular-nums">
                        {course.number}
                      </span>
                      {course.fees && (
                        <span className="font-mono font-semibold text-[var(--fc-heading)]">
                          {course.fees}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-bold text-[var(--fc-heading)]">
                      {course.title}
                    </h3>
                    <p className="text-sm text-[var(--fc-body)] leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenEnroll(course.title)}
                    className="w-full py-2.5 px-4 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] rounded-lg transition-colors uppercase tracking-wide"
                  >
                    JOIN NOW
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE FITNESS CLUB? */}
      <section className="py-16 lg:py-24 bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border-b border-neutral-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                {home.whyKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-on-dark)] tracking-tight text-balance">
                {home.whyHeading}
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                {home.whyDesc}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors uppercase tracking-wide"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Learn About Us</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {home.whyPoints.map((point, index) => (
                <div
                  key={point.id}
                  className={`p-5 rounded-xl bg-[var(--fc-surface)] border border-neutral-800 space-y-2 ${
                    index === home.whyPoints.length - 1 && home.whyPoints.length % 2 === 1
                      ? 'sm:col-span-2'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[var(--fc-gold)] shrink-0" />
                    <h3 className="font-display text-lg font-bold text-[var(--fc-on-dark)]">
                      {point.title}
                    </h3>
                  </div>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {point.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. GALLERY PREVIEW */}
      <section className="py-16 lg:py-24 bg-[var(--fc-card)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                {home.galleryKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight">
                {home.galleryHeading}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                onNavigate('gallery');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-[var(--fc-heading)] border-2 border-[var(--fc-heading)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] rounded-lg transition-colors whitespace-nowrap shrink-0 uppercase tracking-wide"
            >
              <span>{home.galleryBtnLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate('gallery');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group text-left rounded-xl overflow-hidden border border-neutral-200 bg-[var(--fc-canvas)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fc-gold)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[var(--fc-surface)]">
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
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackTitle={item.title}
                    />
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-bold text-[var(--fc-heading)]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--fc-body)] mt-1">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION */}
      <section className="bg-[var(--fc-primary)] text-[var(--fc-on-dark)] py-16 lg:py-20 border-b border-neutral-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[var(--fc-surface)] border border-[var(--fc-gold)]/60 p-8 sm:p-12 text-center space-y-5">
            <p className="text-xs font-bold tracking-[0.2em] text-[var(--fc-gold)] uppercase">
              {brand.tagline}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[var(--fc-on-dark)] tracking-tight uppercase text-balance">
              {home.ctaHeading}
            </h2>
            <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto">
              {home.ctaSubheading}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenEnroll()}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors uppercase tracking-wide"
              >
                <span>{home.ctaBtnLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CONTACT PREVIEW */}
      <section className="py-16 lg:py-24 bg-[var(--fc-canvas)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 bg-[var(--fc-card)] p-8 rounded-xl border border-neutral-200 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                  Visit Us Today
                </p>
                <h2 className="font-display text-3xl font-bold text-[var(--fc-heading)]">
                  {brand.name}
                </h2>

                <div className="space-y-4 text-sm pt-2">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[var(--fc-gold)] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[var(--fc-heading)]">Location</p>
                      <p className="text-[var(--fc-body)]">{brand.fullAddress}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[var(--fc-gold)] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[var(--fc-heading)]">Mobile Number</p>
                      <a
                        href={`tel:${brand.phone}`}
                        className="font-mono tabular-nums font-semibold text-[var(--fc-heading)] hover:text-[var(--fc-gold)]"
                      >
                        {brand.phone}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('contact');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex-1 py-3 px-4 text-xs sm:text-sm font-bold text-[var(--fc-on-dark)] bg-[var(--fc-primary)] hover:bg-[var(--fc-surface)] rounded-lg transition-colors uppercase tracking-wide"
                >
                  Contact Us
                </button>
                <a
                  href={`https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(`Hello ${brand.name}! I would like to enquire about joining.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors uppercase tracking-wide"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[var(--fc-card)] rounded-xl border border-neutral-200 overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--fc-heading)]">
                    {brand.fullAddress}
                  </h3>
                  <p className="text-xs text-[var(--fc-body)]">
                    Google Maps Location
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--fc-heading)] hover:text-[var(--fc-gold)] whitespace-nowrap"
                >
                  <span>Open Map</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="flex-1 min-h-[280px] bg-neutral-100">
                <iframe
                  title={`${brand.name} Location Map`}
                  src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full min-h-[280px] border-0"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
