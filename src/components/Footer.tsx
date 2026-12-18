import React from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Youtube,
  MessageSquare,
  Lock,
} from 'lucide-react';
import { PageRoute } from '../data/gymData';
import { safeMediaUrl, useSiteConfig } from '../context/SiteConfigContext';
import { ImageWithFallback } from './ImageWithFallback';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onOpenLegal: (type: 'privacy' | 'terms') => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenLegal,
  onOpenAdmin,
}) => {
  const { config } = useSiteConfig();

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[var(--fc-primary)] text-neutral-300 border-t border-neutral-800">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Logo + Tagline + Social Links */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 bg-white px-3 py-1.5 rounded-md">
              <ImageWithFallback
                src={safeMediaUrl(config.brand.logoUrl)}
                alt={`${config.brand.name} Logo`}
                className="h-9 w-auto object-contain"
                fallbackTitle={config.brand.name}
              />
              <span className="font-display text-lg font-bold text-[#111111] uppercase tracking-tight">
                {config.brand.name}
              </span>
            </div>
            <p className="text-xs font-bold tracking-wider text-[var(--fc-gold)]">
              {config.brand.tagline}
            </p>
            <p className="text-sm text-neutral-400 leading-relaxed">
              {config.brand.footerBio}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={safeMediaUrl(config.brand.instagramUrl) || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-lg bg-[var(--fc-surface)] border border-neutral-800 flex items-center justify-center text-neutral-300 hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={safeMediaUrl(config.brand.facebookUrl) || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-lg bg-[var(--fc-surface)] border border-neutral-800 flex items-center justify-center text-neutral-300 hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={safeMediaUrl(config.brand.youtubeUrl) || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-lg bg-[var(--fc-surface)] border border-neutral-800 flex items-center justify-center text-neutral-300 hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${config.brand.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-lg bg-[var(--fc-surface)] border border-neutral-800 flex items-center justify-center text-neutral-300 hover:border-[var(--fc-gold)] hover:text-[var(--fc-gold)] transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-display text-base font-bold text-[var(--fc-gold)] tracking-wide uppercase mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'about', label: 'About Us' },
                  { id: 'courses', label: 'Courses' },
                  { id: 'gallery', label: 'Gallery' },
                  { id: 'contact', label: 'Contact Us' },
                ] as { id: PageRoute; label: string }[]
              ).map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(link.id)}
                    className="text-neutral-300 hover:text-[var(--fc-gold)] transition-colors text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Courses */}
          <div>
            <h3 className="font-display text-base font-bold text-[var(--fc-gold)] tracking-wide uppercase mb-4">
              Our Programs
            </h3>
            <ul className="space-y-2.5 text-sm">
              {config.courses.map((course) => (
                <li key={course.id}>
                  <button
                    type="button"
                    onClick={() => handleNav('courses')}
                    className="text-neutral-300 hover:text-[var(--fc-gold)] transition-colors text-left"
                  >
                    {course.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Details */}
          <div>
            <h3 className="font-display text-base font-bold text-[var(--fc-gold)] tracking-wide uppercase mb-4">
              Contact Details
            </h3>
            <ul className="space-y-3 text-sm text-neutral-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--fc-gold)] shrink-0 mt-0.5" />
                <span>{config.brand.fullAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[var(--fc-gold)] shrink-0" />
                <a
                  href={`tel:${config.brand.phone}`}
                  className="hover:text-[var(--fc-gold)] transition-colors tabular-nums"
                >
                  {config.brand.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[var(--fc-gold)] shrink-0" />
                <a
                  href={`mailto:${config.brand.email}`}
                  className="hover:text-[var(--fc-gold)] transition-colors break-all"
                >
                  {config.brand.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal + Admin Panel Bar */}
      <div className="border-t border-neutral-800 bg-[#0A0A0A]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>{config.brand.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[var(--fc-gold)] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-[var(--fc-gold)] transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-[var(--fc-gold)] hover:underline font-semibold"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
