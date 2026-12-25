import React from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Dumbbell,
  HeartPulse,
  Target,
  UserCheck,
  Users,
} from 'lucide-react';
import { safeMediaUrl, useSiteConfig } from '../context/SiteConfigContext';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface AboutPageProps {
  onOpenEnroll: (defaultCourse?: string) => void;
}

const ABOUT_ICONS = {
  dumbbell: Dumbbell,
  users: Users,
  usercheck: UserCheck,
  heart: HeartPulse,
};

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenEnroll }) => {
  const { config } = useSiteConfig();
  const { brand, about, trainers } = config;

  return (
    <div>
      {/* 1. ABOUT US HERO BANNER */}
      <section className="relative bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border-b border-[var(--fc-gold)]/40 overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={safeMediaUrl(about.heroImage)}
            alt={about.heroHeading}
            className="w-full h-full object-cover opacity-35"
            fallbackTitle={brand.name}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/85 to-black/70"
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
            {about.heroHeading}
          </h1>
          <p className="text-base sm:text-xl text-neutral-200 max-w-2xl leading-relaxed">
            {about.heroSubheading}
          </p>
        </div>
      </section>

      {/* 2. WELCOME TO FITNESS CLUB SECTION */}
      <section className="py-16 lg:py-24 bg-[var(--fc-card)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-bold tracking-[0.18em] text-[var(--fc-gold)] uppercase">
                  {about.welcomeKicker}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight text-balance">
                  {about.welcomeHeading}
                </h2>
                <p className="text-base text-[var(--fc-body)] leading-relaxed">
                  {about.welcomeDescription}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {about.welcomeHighlights.map((item, idx) => (
                  <div
                    key={`${idx}-${item}`}
                    className="flex items-center gap-3 p-3.5 rounded-lg bg-[var(--fc-canvas)] border border-neutral-200"
                  >
                    <span className="w-6 h-6 rounded-md bg-[var(--fc-primary)] text-[var(--fc-gold)] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm font-semibold text-[var(--fc-heading)]">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenEnroll()}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] rounded-lg transition-colors uppercase tracking-wide"
                >
                  <span>JOIN NOW</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] lg:min-h-[430px] rounded-xl overflow-hidden border border-[var(--fc-gold)]/40 bg-[var(--fc-surface)]">
                <ImageWithFallback
                  src={safeMediaUrl(about.welcomeImage)}
                  alt={about.welcomeHeading}
                  className="w-full h-full object-cover"
                  fallbackTitle={brand.name}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR MISSION & VISION */}
      <section className="py-16 lg:py-20 bg-[var(--fc-canvas)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 sm:p-10 rounded-xl bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border border-[var(--fc-gold)]/50 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-[var(--fc-surface)] border border-[var(--fc-gold)]/50 flex items-center justify-center text-[var(--fc-gold)]">
                <Target className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fc-gold)]">
                {about.missionTitle}
              </h2>
              <p className="text-base text-neutral-200 leading-relaxed">
                {about.missionText}
              </p>
            </div>

            <div className="p-8 sm:p-10 rounded-xl bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border border-[var(--fc-gold)]/50 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-[var(--fc-surface)] border border-[var(--fc-gold)]/50 flex items-center justify-center text-[var(--fc-gold)]">
                <Compass className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fc-gold)]">
                {about.visionTitle}
              </h2>
              <p className="text-base text-neutral-200 leading-relaxed">
                {about.visionText}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MEET OUR EXPERT TRAINERS */}
      <section className="py-16 lg:py-24 bg-[var(--fc-card)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight uppercase">
              {about.trainersHeading}
            </h2>
            <p className="text-base text-[var(--fc-body)]">
              {about.trainersSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {trainers.map((trainer) => (
              <article
                key={trainer.id}
                className="bg-[var(--fc-card)] rounded-xl border-2 border-[var(--fc-gold)] shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                <div className="sm:col-span-5 min-h-[250px] bg-[var(--fc-surface)]">
                  <ImageWithFallback
                    src={safeMediaUrl(trainer.image)}
                    alt={`${trainer.name} - ${trainer.position}`}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={trainer.name}
                  />
                </div>
                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-center space-y-3">
                  <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                    {trainer.position}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fc-heading)]">
                    {trainer.name}
                  </h3>
                  <p className="text-sm text-[var(--fc-body)] leading-relaxed">
                    {trainer.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE FITNESS CLUB? */}
      <section className="py-16 lg:py-20 bg-[var(--fc-canvas)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
              Why Choose Us
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight">
              {about.whyHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {about.whyCards.map((card) => {
              const Icon = ABOUT_ICONS[card.icon] || Dumbbell;
              return (
                <div
                  key={card.id}
                  className="p-6 rounded-xl bg-[var(--fc-card)] border border-neutral-200 hover:border-[var(--fc-gold)] transition-colors space-y-3"
                >
                  <div className="w-11 h-11 rounded-lg bg-[var(--fc-primary)] text-[var(--fc-gold)] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--fc-heading)]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[var(--fc-body)] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION SECTION */}
      <section className="py-16 lg:py-20 bg-[var(--fc-primary)] text-[var(--fc-on-dark)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[var(--fc-surface)] border border-[var(--fc-gold)]/60 p-8 sm:p-14 text-center space-y-5">
            <p className="text-xs font-bold tracking-[0.2em] text-[var(--fc-gold)] uppercase">
              {brand.tagline}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[var(--fc-on-dark)] tracking-tight uppercase text-balance">
              {about.ctaHeading}
            </h2>
            <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto">
              {about.ctaSubheading}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenEnroll()}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors uppercase tracking-wide"
              >
                <span>{about.ctaBtnLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
