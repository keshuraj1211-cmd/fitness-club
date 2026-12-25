import React, { useState } from 'react';
import {
  ArrowRight,
  Dumbbell,
  Flame,
  Phone,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { PageRoute } from '../data/gymData';
import { safeMediaUrl, useSiteConfig } from '../context/SiteConfigContext';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface CoursesPageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenEnroll?: (defaultCourse?: string) => void;
}

type CourseFilter =
  | 'All Programs'
  | 'Weight Training'
  | 'Personal Training'
  | 'Strength Training'
  | 'Weight Loss & Fitness'
  | 'Cardio Training';

const FILTER_TABS: CourseFilter[] = [
  'All Programs',
  'Weight Training',
  'Personal Training',
  'Strength Training',
  'Weight Loss & Fitness',
  'Cardio Training',
];

const WHY_ICONS = {
  users: Users,
  dumbbell: Dumbbell,
  usercheck: UserCheck,
  flame: Flame,
};

export const CoursesPage: React.FC<CoursesPageProps> = ({ onNavigate, onOpenEnroll }) => {
  const { config } = useSiteConfig();
  const { brand, coursesPage, courses, trainers } = config;
  const [selectedFilter, setSelectedFilter] =
    useState<CourseFilter>('All Programs');

  const filteredPrograms =
    selectedFilter === 'All Programs'
      ? courses
      : courses.filter((p) => p.category === selectedFilter);

  const goToContact = () => {
    onNavigate('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. COURSES HERO BANNER */}
      <section className="relative bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border-b border-[var(--fc-gold)]/40 overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={safeMediaUrl(coursesPage.heroImage)}
            alt={coursesPage.heroHeading}
            className="w-full h-full object-cover opacity-35"
            fallbackTitle={brand.name}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/85 to-black/65"
          />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 py-20 lg:py-28 space-y-4">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-10 bg-[var(--fc-gold)]" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-bold tracking-[0.2em] text-[var(--fc-gold)] uppercase">
              {brand.name} · {brand.location}
            </p>
          </div>
          <h1
            className="font-display font-extrabold text-[var(--fc-on-dark)] tracking-tight uppercase text-balance"
            style={{ fontSize: 'clamp(2.5rem, 4.5vw, 4rem)' }}
          >
            {coursesPage.heroHeading}
          </h1>
          <p className="text-base sm:text-xl text-neutral-200 max-w-2xl leading-relaxed">
            {coursesPage.heroSubheading}
          </p>
        </div>
      </section>

      {/* 2. COURSE CATEGORIES & CARDS */}
      <section className="py-16 lg:py-24 bg-[var(--fc-canvas)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-2 text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
              {brand.tagline}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight uppercase">
              {coursesPage.sectionHeading}
            </h2>
            <p className="text-base text-[var(--fc-body)]">
              {coursesPage.sectionSubheading}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Fitness Program Categories"
            className="flex flex-wrap items-center justify-center gap-2.5"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = selectedFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedFilter(tab)}
                  className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[var(--fc-primary)] text-[var(--fc-gold)] border-[var(--fc-gold)]'
                      : 'bg-[var(--fc-card)] text-[var(--fc-heading)] border-neutral-300 hover:border-[var(--fc-gold)]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPrograms.map((course) => (
              <article
                key={course.id}
                className="group bg-[var(--fc-card)] rounded-xl border border-[var(--fc-gold)]/60 hover:border-[var(--fc-gold)] shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-[var(--fc-surface)] overflow-hidden">
                    <ImageWithFallback
                      src={safeMediaUrl(course.image)}
                      alt={course.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      fallbackTitle={course.title}
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <h3 className="font-display text-xl font-bold text-[var(--fc-heading)] tracking-tight">
                      {course.title}
                    </h3>
                    <p className="text-sm text-[var(--fc-body)] leading-relaxed">
                      {course.description}
                    </p>
                    {(course.fees || course.duration || course.schedule) && (
                      <div className="pt-2 border-t border-neutral-100 text-xs text-[var(--fc-body)] flex flex-wrap gap-x-3 gap-y-1">
                        {course.duration && <span>{course.duration}</span>}
                        {course.fees && <span className="font-semibold text-[var(--fc-heading)]">{course.fees}</span>}
                        {course.schedule && <span>{course.schedule}</span>}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <button
                    type="button"
                    onClick={() => (onOpenEnroll ? onOpenEnroll(course.title) : goToContact())}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] rounded-lg transition-colors uppercase tracking-wide"
                  >
                    <span>JOIN NOW</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE FITNESS CLUB? */}
      <section className="py-16 lg:py-20 bg-[var(--fc-card)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
              The Fitness Club Advantage
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight uppercase">
              {coursesPage.whyHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {coursesPage.whyCards.map((item) => {
              const Icon = WHY_ICONS[item.icon] || Users;
              return (
                <div
                  key={item.id}
                  className="p-6 rounded-xl bg-[var(--fc-canvas)] border border-neutral-200 hover:border-[var(--fc-gold)] transition-colors space-y-3"
                >
                  <div className="w-11 h-11 rounded-lg bg-[var(--fc-primary)] text-[var(--fc-gold)] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--fc-heading)]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--fc-body)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. MEET OUR TRAINERS */}
      <section className="py-16 lg:py-20 bg-[var(--fc-canvas)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
              Our Coaching Team
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight uppercase">
              {coursesPage.trainersHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {trainers.map((trainer) => (
              <article
                key={trainer.id}
                className="bg-[var(--fc-card)] rounded-xl border-2 border-[var(--fc-gold)] shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                <div className="sm:col-span-5 min-h-[240px] bg-[var(--fc-surface)]">
                  <ImageWithFallback
                    src={safeMediaUrl(trainer.image)}
                    alt={`${trainer.name} - ${trainer.position}`}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={trainer.name}
                  />
                </div>
                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-center space-y-2.5">
                  <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                    {trainer.position}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fc-heading)]">
                    {trainer.name}
                  </h3>
                  <p className="text-sm text-[var(--fc-body)]">
                    {brand.name} · {brand.location}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION SECTION */}
      <section className="py-16 lg:py-20 bg-[var(--fc-primary)] text-[var(--fc-on-dark)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[var(--fc-surface)] border border-[var(--fc-gold)]/60 p-8 sm:p-14 text-center space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[var(--fc-gold)] uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{brand.tagline}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[var(--fc-on-dark)] tracking-tight uppercase text-balance">
              {coursesPage.ctaHeading}
            </h2>
            <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto">
              {coursesPage.ctaSubheading}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
              <button
                type="button"
                onClick={goToContact}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors uppercase tracking-wide"
              >
                <span>JOIN NOW</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goToContact}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold text-[var(--fc-on-dark)] bg-[var(--fc-primary)] border border-[var(--fc-gold)]/70 hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] rounded-lg transition-colors uppercase tracking-wide"
              >
                <span>CONTACT US</span>
              </button>
              <a
                href={`tel:${brand.phone}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 text-sm font-semibold text-neutral-200 hover:text-[var(--fc-gold)] transition-colors font-mono tabular-nums"
              >
                <Phone className="w-4 h-4 text-[var(--fc-gold)]" />
                <span>{brand.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
