import React, { useEffect, useState } from 'react';
import { CheckCircle2, X, MessageSquare, Loader2 } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { submitPublicEnquiry } from '../lib/enquiries';

interface EnrollModalProps {
  isOpen: boolean;
  defaultCourse?: string;
  onClose: () => void;
}

export const EnrollModal: React.FC<EnrollModalProps> = ({
  isOpen,
  defaultCourse,
  onClose,
}) => {
  const { config } = useSiteConfig();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState(
    defaultCourse || config.courses[0]?.title || 'Weight Training'
  );
  const [coach, setCoach] = useState(config.trainers[0]?.name || 'Shantosh Sir');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCourse) {
      setCourse(defaultCourse);
    }
  }, [defaultCourse]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const data = await submitPublicEnquiry({
        fullName: name.trim(),
        mobile: cleanedPhone,
        email: email.trim(),
        course,
        message: `Modal Enrollment Request · Preferred Trainer: ${coach}`,
      });
      if (!data?.ok || !data.id) {
        setError(data?.error || 'Could not submit inquiry. Please call us.');
        return;
      }
      setSubmittedRef(data.id);
    } catch {
      setError('Network error while submitting. Please try WhatsApp or phone.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hello ${config.brand.name} (${config.brand.location})! My name is ${name || 'Visitor'} (${phone || 'N/A'}). I want to join ${course} with ${coach}.`
  );

  const resetAndClose = () => {
    setSubmittedRef(null);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enroll-modal-title"
    >
      <div className="relative w-full max-w-lg bg-[var(--fc-card)] rounded-xl border border-neutral-200 shadow-2xl overflow-hidden">
        <div className="bg-[var(--fc-primary)] px-6 py-5 flex items-center justify-between border-b-2 border-[var(--fc-gold)]">
          <div>
            <h2
              id="enroll-modal-title"
              className="font-display text-2xl font-bold text-[var(--fc-on-dark)] tracking-wide uppercase"
            >
              Join {config.brand.name}
            </h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              {config.brand.location} · Quick Enquiry &amp; Trial Booking
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedRef ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--fc-heading)]">
                Enrollment Inquiry Received
              </h3>
              <p className="text-sm text-[var(--fc-body)] leading-relaxed max-w-md mx-auto">
                Thank you, <span className="font-semibold text-[var(--fc-heading)]">{name}</span>. Reference:{' '}
                <span className="font-mono font-semibold">{submittedRef}</span>. Our coaching desk will call{' '}
                <span className="font-mono tabular-nums font-medium">{phone}</span> shortly.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={`https://wa.me/${config.brand.whatsappNumber}?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-gold-hover)] rounded-lg transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Confirm on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-neutral-700 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="enroll-name" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="enroll-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rahul Sharma"
                    required
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[var(--fc-gold)]"
                  />
                </div>
                <div>
                  <label htmlFor="enroll-phone" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    id="enroll-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={config.brand.phone}
                    required
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-neutral-300 rounded-lg focus:outline-none focus:border-[var(--fc-gold)]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="enroll-email" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Email Address (Optional)
                </label>
                <input
                  id="enroll-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[var(--fc-gold)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="enroll-course" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Select Program
                  </label>
                  <select
                    id="enroll-course"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[var(--fc-gold)]"
                  >
                    {config.courses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="enroll-coach" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Preferred Trainer
                  </label>
                  <select
                    id="enroll-coach"
                    value={coach}
                    onChange={(e) => setCoach(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[var(--fc-gold)]"
                  >
                    {config.trainers.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                    <option value="Any Available Trainer">Any Available Trainer</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <span className="text-xs text-neutral-500 tabular-nums">
                  Desk: {config.brand.phone}
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-[var(--fc-primary)] bg-[var(--fc-gold)] hover:bg-[var(--fc-primary)] hover:text-[var(--fc-gold)] rounded-lg transition-colors"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Submit Enquiry</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
