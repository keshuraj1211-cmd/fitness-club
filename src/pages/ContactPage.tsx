import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Save,
  Users,
} from 'lucide-react';
import {
  GymTimingsState,
  safeMediaUrl,
  useSiteConfig,
} from '../context/SiteConfigContext';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { submitPublicEnquiry } from '../lib/enquiries';

interface ContactPageProps {
  onOpenEnroll?: () => void;
  onOpenAdmin?: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  onOpenEnroll,
  onOpenAdmin,
}) => {
  const {
    config,
    timings: liveTimings,
    saveTimings,
    adminToken,
    cloudConnected,
  } = useSiteConfig();
  const { brand, contactPage, courses, trainers } = config;

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState(courses[0]?.title || 'Weight Training');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    id: string;
    fullName: string;
    mobile: string;
    course: string;
  } | null>(null);

  const [timings, setTimings] = useState<GymTimingsState>(liveTimings);
  const [editingTimings, setEditingTimings] = useState(false);
  const [savingTimings, setSavingTimings] = useState(false);
  const [timingsNotice, setTimingsNotice] = useState('');

  useEffect(() => {
    setTimings(liveTimings);
  }, [liveTimings]);

  useEffect(() => {
    if (courses.length > 0 && !courses.some((c) => c.title === course)) {
      setCourse(courses[0].title);
    }
  }, [courses, course]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedMobile = mobile.replace(/\D/g, '');

    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedMobile)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    try {
      const result = await submitPublicEnquiry({
        fullName: fullName.trim(),
        mobile: cleanedMobile,
        email: email.trim(),
        course,
        message: message.trim(),
      });

      if (!result.ok || !result.id) {
        setFormError(
          result.error ||
            `Unable to submit your enquiry right now. Please call ${brand.phone}.`
        );
        return;
      }

      setSubmittedResult({
        id: result.id,
        fullName: fullName.trim(),
        mobile: cleanedMobile,
        course,
      });
      setFullName('');
      setMobile('');
      setEmail('');
      setMessage('');
    } catch {
      setFormError(
        'Network error while sending your enquiry. Please try again or contact us on WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveTimings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken && !cloudConnected) {
      setTimingsNotice('Please sign in via Admin Panel to save gym timings.');
      return;
    }
    setSavingTimings(true);
    setTimingsNotice('');
    try {
      const res = await saveTimings(timings);
      if (!res.ok) {
        setTimingsNotice(res.error || 'Please sign in again to save timings.');
        return;
      }
      setEditingTimings(false);
      setTimingsNotice('Gym timings updated.');
    } catch {
      setTimingsNotice('Network error while saving timings.');
    } finally {
      setSavingTimings(false);
    }
  };

  const whatsappDirectUrl = `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${brand.name} (${brand.location})! I would like to enquire about gym membership and classes.`
  )}`;

  const mapQuery = encodeURIComponent(contactPage.mapQuery || brand.fullAddress);

  const scrollToForm = () => {
    if (onOpenEnroll) {
      onOpenEnroll();
      return;
    }
    const el = document.getElementById('contact-enquiry-form');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. CONTACT HERO BANNER */}
      <section className="relative bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border-b border-[var(--fc-gold)]/40 overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={safeMediaUrl(contactPage.heroImage)}
            alt={contactPage.heroHeading}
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
            {contactPage.heroHeading}
          </h1>
          <p className="text-base sm:text-xl text-neutral-200 max-w-2xl leading-relaxed">
            {contactPage.heroSubheading}
          </p>
        </div>
      </section>

      {/* 2. CONTACT INFORMATION SECTION */}
      <section className="py-16 lg:py-20 bg-[var(--fc-card)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
              {brand.tagline}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight uppercase">
              {contactPage.infoHeading}
            </h2>
            <p className="text-base text-[var(--fc-body)]">
              {contactPage.infoSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-7 rounded-xl bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border border-[var(--fc-gold)]/60 hover:border-[var(--fc-gold)] transition-all duration-200 hover:-translate-y-0.5 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-[var(--fc-surface)] border border-[var(--fc-gold)]/50 flex items-center justify-center text-[var(--fc-gold)]">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                  Our Location
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--fc-on-dark)]">
                  Visit Our Gym
                </h3>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {brand.fullAddress}
                </p>
              </div>
            </div>

            <div className="p-7 rounded-xl bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border border-[var(--fc-gold)]/60 hover:border-[var(--fc-gold)] transition-all duration-200 hover:-translate-y-0.5 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-[var(--fc-surface)] border border-[var(--fc-gold)]/50 flex items-center justify-center text-[var(--fc-gold)]">
                <Phone className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                  Call Us
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--fc-on-dark)]">
                  Call Us Today
                </h3>
                <p className="pt-0.5">
                  <a
                    href={`tel:${brand.phone}`}
                    className="font-mono text-lg font-bold text-[var(--fc-on-dark)] hover:text-[var(--fc-gold)] transition-colors tabular-nums"
                  >
                    {brand.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="p-7 rounded-xl bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border border-[var(--fc-gold)]/60 hover:border-[var(--fc-gold)] transition-all duration-200 hover:-translate-y-0.5 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-[var(--fc-surface)] border border-[var(--fc-gold)]/50 flex items-center justify-center text-[var(--fc-gold)]">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                  Our Trainers
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--fc-on-dark)]">
                  Meet Our Trainers
                </h3>
                <ul className="text-sm text-neutral-300 space-y-1 pt-0.5">
                  {trainers.map((t) => (
                    <li key={t.id}>{t.name}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CONTACT ENQUIRY FORM & WHATSAPP SECTION */}
      <section
        id="contact-enquiry-form"
        className="py-16 lg:py-24 bg-[var(--fc-canvas)] border-b border-neutral-200"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[var(--fc-card)] p-7 sm:p-10 rounded-xl border border-[var(--fc-gold)]/60 shadow-sm">
              {submittedResult ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="font-display text-3xl font-bold text-[var(--fc-heading)]">
                    Enquiry Submitted Successfully
                  </h2>
                  <p className="text-sm text-[var(--fc-body)] max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-[var(--fc-heading)]">{submittedResult.fullName}</strong>. Your enquiry for{' '}
                    <strong className="text-[var(--fc-heading)]">{submittedResult.course}</strong> has been recorded (Ref:{' '}
                    <span className="font-mono font-semibold text-[var(--fc-heading)]">{submittedResult.id}</span>). Our team will call{' '}
                    <span className="font-mono tabular-nums font-semibold">{submittedResult.mobile}</span> soon.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmittedResult(null)}
                      className="px-6 py-2.5 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] rounded-lg transition-colors uppercase tracking-wide"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="space-y-1.5">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fc-heading)] uppercase">
                      {contactPage.formHeading}
                    </h2>
                    <p className="text-sm text-[var(--fc-body)]">
                      {contactPage.formSubheading}
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="px-4 py-3 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enquiry-full-name"
                        className="block text-xs font-semibold text-[var(--fc-heading)] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="enquiry-full-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[var(--fc-gold)] focus:ring-1 focus:ring-[var(--fc-gold)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-mobile"
                        className="block text-xs font-semibold text-[var(--fc-heading)] mb-1.5"
                      >
                        Mobile Number *
                      </label>
                      <input
                        id="enquiry-mobile"
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[var(--fc-gold)] focus:ring-1 focus:ring-[var(--fc-gold)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="block text-xs font-semibold text-[var(--fc-heading)] mb-1.5"
                      >
                        Email Address (Optional)
                      </label>
                      <input
                        id="enquiry-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[var(--fc-gold)] focus:ring-1 focus:ring-[var(--fc-gold)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-course"
                        className="block text-xs font-semibold text-[var(--fc-heading)] mb-1.5"
                      >
                        Interested Course
                      </label>
                      <select
                        id="enquiry-course"
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[var(--fc-gold)] focus:ring-1 focus:ring-[var(--fc-gold)]"
                      >
                        {courses.map((opt) => (
                          <option key={opt.id} value={opt.title}>
                            {opt.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-message"
                      className="block text-xs font-semibold text-[var(--fc-heading)] mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your fitness goals or any questions..."
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[var(--fc-gold)] focus:ring-1 focus:ring-[var(--fc-gold)]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] disabled:opacity-60 rounded-lg transition-colors uppercase tracking-wide"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>SENDING...</span>
                      </>
                    ) : (
                      <>
                        <span>SEND ENQUIRY</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="p-8 rounded-xl bg-[var(--fc-primary)] text-[var(--fc-on-dark)] border border-[var(--fc-gold)]/60 space-y-4">
                <div className="w-12 h-12 rounded-lg bg-[var(--fc-surface)] border border-[var(--fc-gold)]/50 flex items-center justify-center text-[var(--fc-gold)]">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[var(--fc-on-dark)] uppercase">
                  {contactPage.whatsappHeading}
                </h2>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {contactPage.whatsappSubheading}
                </p>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors uppercase tracking-wide"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{contactPage.whatsappBtnLabel}</span>
                </a>
              </div>

              <div className="p-7 rounded-xl bg-[var(--fc-card)] border border-neutral-200 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-5 h-5 text-[var(--fc-gold)]" />
                    <h2 className="font-display text-xl font-bold text-[var(--fc-heading)] uppercase">
                      {contactPage.timingsHeading}
                    </h2>
                  </div>
                  {adminToken || cloudConnected ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTimings((prev) => !prev);
                        setTimingsNotice('');
                      }}
                      className="text-xs font-bold text-[var(--fc-gold)] hover:text-[var(--fc-heading)] uppercase tracking-wider"
                    >
                      {editingTimings ? 'Cancel' : 'Edit Timings'}
                    </button>
                  ) : (
                    onOpenAdmin && (
                      <button
                        type="button"
                        onClick={onOpenAdmin}
                        className="text-xs font-bold text-[var(--fc-gold)] hover:text-[var(--fc-heading)] uppercase tracking-wider"
                      >
                        Edit via Admin
                      </button>
                    )
                  )}
                </div>

                {timingsNotice && (
                  <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-1.5">
                    {timingsNotice}
                  </p>
                )}

                {editingTimings && (adminToken || cloudConnected) ? (
                  <form onSubmit={handleSaveTimings} className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[var(--fc-heading)]">
                        Monday to Saturday
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="mon-sat-open" className="block text-[11px] text-neutral-500 mb-1">
                            Opening Time
                          </label>
                          <input
                            id="mon-sat-open"
                            type="time"
                            value={timings.weekdaysOpen}
                            onChange={(e) =>
                              setTimings((prev) => ({
                                ...prev,
                                weekdaysOpen: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg focus:outline-none focus:border-[var(--fc-gold)]"
                          />
                        </div>
                        <div>
                          <label htmlFor="mon-sat-close" className="block text-[11px] text-neutral-500 mb-1">
                            Closing Time
                          </label>
                          <input
                            id="mon-sat-close"
                            type="time"
                            value={timings.weekdaysClose}
                            onChange={(e) =>
                              setTimings((prev) => ({
                                ...prev,
                                weekdaysClose: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg focus:outline-none focus:border-[var(--fc-gold)]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[var(--fc-heading)]">Sunday</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="sun-open" className="block text-[11px] text-neutral-500 mb-1">
                            Opening Time
                          </label>
                          <input
                            id="sun-open"
                            type="time"
                            value={timings.sundayOpen}
                            onChange={(e) =>
                              setTimings((prev) => ({
                                ...prev,
                                sundayOpen: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg focus:outline-none focus:border-[var(--fc-gold)]"
                          />
                        </div>
                        <div>
                          <label htmlFor="sun-close" className="block text-[11px] text-neutral-500 mb-1">
                            Closing Time
                          </label>
                          <input
                            id="sun-close"
                            type="time"
                            value={timings.sundayClose}
                            onChange={(e) =>
                              setTimings((prev) => ({
                                ...prev,
                                sundayClose: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg focus:outline-none focus:border-[var(--fc-gold)]"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingTimings}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] rounded-lg transition-colors uppercase tracking-wide"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingTimings ? 'Saving...' : 'Save Timings'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="divide-y divide-neutral-200 text-sm">
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="font-semibold text-[var(--fc-heading)]">
                        Monday to Saturday
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--fc-body)]">
                        {timings.weekdaysOpen && timings.weekdaysClose
                          ? `${timings.weekdaysOpen} – ${timings.weekdaysClose}`
                          : 'To be updated'}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="font-semibold text-[var(--fc-heading)]">Sunday</span>
                      <span className="font-mono text-xs tabular-nums text-[var(--fc-body)]">
                        {timings.sundayOpen && timings.sundayClose
                          ? `${timings.sundayOpen} – ${timings.sundayClose}`
                          : 'To be updated'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. GOOGLE MAPS SECTION */}
      <section className="py-16 bg-[var(--fc-card)] border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[var(--fc-gold)] uppercase tracking-wider">
                {brand.fullAddress}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fc-heading)] tracking-tight uppercase">
                {contactPage.mapHeading}
              </h2>
            </div>

            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] rounded-lg transition-colors whitespace-nowrap shrink-0 uppercase tracking-wide"
            >
              <span>GET DIRECTIONS</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="rounded-xl border border-[var(--fc-gold)]/60 overflow-hidden bg-neutral-100 h-[360px]">
            <iframe
              title={`${brand.name} Map`}
              src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* 5. FINAL CALL TO ACTION */}
      <section className="py-16 lg:py-20 bg-[var(--fc-primary)] text-[var(--fc-on-dark)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[var(--fc-surface)] border border-[var(--fc-gold)]/60 p-8 sm:p-14 text-center space-y-5">
            <p className="text-xs font-bold tracking-[0.2em] text-[var(--fc-gold)] uppercase">
              {brand.tagline}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[var(--fc-on-dark)] tracking-tight uppercase text-balance">
              {contactPage.ctaHeading}
            </h2>
            <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto">
              {contactPage.ctaSubheading}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors uppercase tracking-wide"
              >
                <span>{contactPage.ctaBtnLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
