import React, { useState } from 'react';
import { MapPin, Menu, Phone, X } from 'lucide-react';
import { PageRoute } from '../data/gymData';
import { safeMediaUrl, useSiteConfig } from '../context/SiteConfigContext';
import { ImageWithFallback } from './ImageWithFallback';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenEnroll: (defaultCourse?: string) => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'courses', label: 'Courses' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact Us' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  onOpenEnroll,
}) => {
  const { config } = useSiteConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full shadow-xs">
      {/* Level 1: Top Utility Info Bar */}
      <div className="bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border-b border-[var(--fc-gold)]/40">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <span className="inline-flex items-center gap-1.5 opacity-90 truncate">
              <MapPin className="w-3.5 h-3.5 text-[var(--fc-gold)] shrink-0" />
              <span className="truncate">{config.brand.location}</span>
            </span>
            <a
              href={`tel:${config.brand.phone}`}
              className="inline-flex items-center gap-1.5 opacity-90 hover:text-[var(--fc-gold)] transition-colors font-mono tabular-nums whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--fc-gold)] shrink-0" />
              <span>{config.brand.phone}</span>
            </a>
          </div>
          <span className="hidden sm:inline-block font-semibold tracking-wider text-[var(--fc-gold)] whitespace-nowrap shrink-0">
            {config.brand.tagline}
          </span>
        </div>
      </div>

      {/* Level 2: Main Navigation Bar */}
      <div className="bg-[var(--fc-card)]/95 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6 lg:gap-8">
          {/* Original Logo on the Left */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-3 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fc-gold)] rounded-md py-1"
            aria-label={`${config.brand.name} Home`}
          >
            <ImageWithFallback
              src={safeMediaUrl(config.brand.logoUrl)}
              alt={`${config.brand.name} Logo`}
              className="h-11 w-auto object-contain"
              fallbackTitle="FC"
            />
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--fc-heading)] whitespace-nowrap shrink-0 uppercase">
              {config.brand.name}
            </span>
          </button>

          {/* Center Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fc-gold)] rounded-sm ${
                    isActive
                      ? 'text-[var(--fc-heading)]'
                      : 'text-[var(--fc-body)] hover:text-[var(--fc-heading)]'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[var(--fc-gold)] transition-transform duration-150 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Golden JOIN NOW Button on the Right + Mobile Hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenEnroll()}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] border border-[var(--fc-gold)] rounded-lg hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] hover:border-[var(--fc-primary)] transition-colors duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fc-gold)]"
            >
              {config.brand.ctaButtonLabel}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-neutral-200 text-[var(--fc-heading)] hover:bg-neutral-100 transition-colors"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[var(--fc-card)] border-b border-neutral-200 px-4 py-4 space-y-2 shadow-lg">
          <div className="px-3 py-1.5 text-[11px] font-bold tracking-wider text-[var(--fc-gold)]">
            {config.brand.tagline}
          </div>
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`w-full text-left px-3 py-3 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[var(--fc-primary)] text-[var(--fc-gold)]'
                      : 'text-[var(--fc-heading)] hover:bg-neutral-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="pt-2 border-t border-neutral-200 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenEnroll();
              }}
              className="w-full py-3 px-4 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors"
            >
              {config.brand.ctaButtonLabel}
            </button>
            <a
              href={`tel:${config.brand.phone}`}
              className="w-full py-2.5 px-4 text-center text-sm font-semibold text-[var(--fc-heading)] border border-neutral-300 rounded-lg hover:bg-neutral-50 tabular-nums"
            >
              Call {config.brand.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
