import React from 'react';
import { X } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';

interface LegalModalProps {
  type: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, onClose }) => {
  const { config } = useSiteConfig();
  if (!type) return null;

  const isPrivacy = type === 'privacy';
  const trainerNames = config.trainers.map((t) => t.name).join(' and ') || 'our trainers';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="w-full max-w-xl bg-white rounded-xl border border-neutral-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#111111] text-white flex items-center justify-between border-b-2 border-[#D4AF37]">
          <h2 id="legal-modal-title" className="font-display text-2xl font-bold uppercase tracking-wide">
            {isPrivacy ? 'Privacy Policy' : 'Terms & Membership Policy'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            aria-label="Close policy dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-neutral-700 leading-relaxed max-h-[70vh] overflow-y-auto">
          {isPrivacy ? (
            <>
              <p>
                <strong>{config.brand.name}</strong> ({config.brand.fullAddress}) collects your name, mobile number, email address, and selected training goals solely to schedule gym trials, coordinate coaching with {trainerNames}, and respond to membership inquiries.
              </p>
              <p>
                We never sell, rent, or distribute member contact details to third-party advertisers. Inquiry records are used strictly by our {config.brand.location} front desk.
              </p>
              <p>
                For any data update or removal request, call <span className="font-mono tabular-nums font-semibold">{config.brand.phone}</span> or email {config.brand.email}.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>1. Gym Conduct &amp; Safety:</strong> Members are expected to wipe down benches, re-rack weight plates after use, and follow form instructions from {trainerNames}.
              </p>
              <p>
                <strong>2. Membership &amp; Fee Policy:</strong> Monthly and quarterly program fees are non-transferable. Personal training slots must be rescheduled at least 6 hours in advance.
              </p>
              <p>
                <strong>3. Health Advisory:</strong> New members with pre-existing orthopedic or cardiac conditions must inform the head coach prior to starting high-intensity conditioning sessions.
              </p>
            </>
          )}
        </div>

        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#111111] hover:bg-[#C89F3D] hover:text-[#111111] rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
