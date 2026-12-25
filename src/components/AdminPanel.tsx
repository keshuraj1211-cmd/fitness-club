import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Cloud,
  CloudOff,
  Dumbbell,
  Eye,
  EyeOff,
  Home,
  Image as ImageIcon,
  Inbox,
  Info,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  Video,
} from 'lucide-react';
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import {
  CourseConfig,
  GalleryPhotoConfig,
  SiteColors,
  SiteConfig,
  TourChapter,
  TrainerConfig,
} from '../data/defaultSiteConfig';
import {
  GymTimingsState,
  safeMediaUrl,
  useSiteConfig,
} from '../context/SiteConfigContext';
import { db } from '../lib/firebase';
import { ImageWithFallback } from './ImageWithFallback';
import { SmartMediaVideo } from './SmartMediaVideo';

interface AdminPanelProps {
  onExitToSite: () => void;
}

type AdminStepId =
  | 'brand-colors'
  | 'home'
  | 'about'
  | 'courses'
  | 'trainers'
  | 'gallery'
  | 'contact-enquiries';

interface EnquiryRecord {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  course: string;
  message: string;
  createdAt: string;
}

const COLOR_PRESETS: { name: string; colors: SiteColors }[] = [
  {
    name: 'Original Black & Gold',
    colors: {
      primaryBlack: '#111111',
      darkSurface: '#171717',
      goldAccent: '#D4AF37',
      goldHover: '#EAD17A',
      pageBg: '#F5F5F5',
      cardBg: '#FFFFFF',
      headingColor: '#111111',
      bodyTextColor: '#4B5563',
      darkTextColor: '#FFFFFF',
    },
  },
  {
    name: 'Charcoal & Crimson',
    colors: {
      primaryBlack: '#121214',
      darkSurface: '#1E1E22',
      goldAccent: '#DC2626',
      goldHover: '#EF4444',
      pageBg: '#F4F4F5',
      cardBg: '#FFFFFF',
      headingColor: '#111827',
      bodyTextColor: '#4B5563',
      darkTextColor: '#FFFFFF',
    },
  },
  {
    name: 'Midnight Navy & Amber',
    colors: {
      primaryBlack: '#0F172A',
      darkSurface: '#1E293B',
      goldAccent: '#F59E0B',
      goldHover: '#FBBF24',
      pageBg: '#F8FAFC',
      cardBg: '#FFFFFF',
      headingColor: '#0F172A',
      bodyTextColor: '#475569',
      darkTextColor: '#FFFFFF',
    },
  },
  {
    name: 'Obsidian & Emerald',
    colors: {
      primaryBlack: '#0D1311',
      darkSurface: '#16201C',
      goldAccent: '#10B981',
      goldHover: '#34D399',
      pageBg: '#F3F6F5',
      cardBg: '#FFFFFF',
      headingColor: '#0D1311',
      bodyTextColor: '#4B5563',
      darkTextColor: '#FFFFFF',
    },
  },
];

const COLOR_FIELD_LABELS: { key: keyof SiteColors; label: string; hint: string }[] = [
  { key: 'primaryBlack', label: 'Primary Dark Background', hint: 'Header bar, hero banners, footer' },
  { key: 'darkSurface', label: 'Dark Card Surface', hint: 'Highlight boxes, dark CTA containers' },
  { key: 'goldAccent', label: 'Primary Accent / Buttons', hint: 'Buttons, borders, icons, active tabs' },
  { key: 'goldHover', label: 'Accent Hover Highlight', hint: 'Button hover highlight' },
  { key: 'pageBg', label: 'Light Page Canvas', hint: 'Section light background' },
  { key: 'cardBg', label: 'White Card / Nav Surface', hint: 'Cards and main navbar' },
  { key: 'headingColor', label: 'Light-Section Headings', hint: 'Titles on light sections' },
  { key: 'bodyTextColor', label: 'Light-Section Body Text', hint: 'Paragraphs on light sections' },
  { key: 'darkTextColor', label: 'Dark-Section Text', hint: 'Text on dark banners' },
];

const STEPS: {
  id: AdminStepId;
  num: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'brand-colors', num: '01', label: 'Brand & Color Design', icon: Palette },
  { id: 'home', num: '02', label: 'Home Page & Video', icon: Home },
  { id: 'about', num: '03', label: 'About Us Page', icon: Info },
  { id: 'courses', num: '04', label: 'Courses Page', icon: Dumbbell },
  { id: 'trainers', num: '05', label: 'Trainers', icon: Users },
  { id: 'gallery', num: '06', label: 'Gallery Photos & Videos', icon: ImageIcon },
  { id: 'contact-enquiries', num: '07', label: 'Contact, Timings & Leads', icon: Inbox },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({ onExitToSite }) => {
  const {
    config,
    timings: liveTimings,
    adminToken,
    adminUsername,
    firebaseUser,
    cloudConnected,
    cloudSyncError,
    setAdminSession,
    clearAdminSession,
    connectCloudSync,
    disconnectCloudSync,
    applyThemeColors,
    saveConfig,
    resetConfig,
    saveTimings,
    uploadMedia,
  } = useSiteConfig();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [ownerEmail, setOwnerEmail] = useState('keshuraj.1211@gmail.com');
  const [emailDeliveryConfigured, setEmailDeliveryConfigured] = useState(false);
  const [hasPasswordLogin, setHasPasswordLogin] = useState(false);
  const [googleOwnerAuthAvailable, setGoogleOwnerAuthAvailable] = useState(true);

  const [authMode, setAuthMode] = useState<'email-code' | 'password-login'>('email-code');
  const [codeSentNotice, setCodeSentNotice] = useState('');

  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [googleAuthLoading, setGoogleAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeStep, setActiveStep] = useState<AdminStepId>('brand-colors');
  const [draft, setDraft] = useState<SiteConfig>(config);
  const draftInitializedRef = useRef(false);
  const latestDraftRef = useRef<SiteConfig>(config);
  const dirtyRef = useRef(false);
  const autoSaveTimerRef = useRef<number | null>(null);

  const [autoSaveState, setAutoSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveNotice, setSaveNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [connectingCloud, setConnectingCloud] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  const [timings, setTimings] = useState<GymTimingsState>(liveTimings);
  const [savingTimings, setSavingTimings] = useState(false);

  // Sync draft only on first mount/load so user keystrokes are never overwritten
  useEffect(() => {
    if (!draftInitializedRef.current) {
      setDraft(config);
      latestDraftRef.current = config;
      draftInitializedRef.current = true;
    }
  }, [config]);

  useEffect(() => {
    setTimings(liveTimings);
  }, [liveTimings]);

  useEffect(() => {
    let mounted = true;
    fetch('/api/admin/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.ok) {
          if (typeof data.ownerEmail === 'string' && data.ownerEmail) {
            setOwnerEmail(data.ownerEmail);
          }
          setEmailDeliveryConfigured(Boolean(data.emailDeliveryConfigured));
          const hasPass = Boolean(data.hasPasswordLogin);
          setHasPasswordLogin(hasPass);
          setAuthMode(hasPass ? 'password-login' : 'email-code');
          setGoogleOwnerAuthAvailable(data.googleOwnerAuthAvailable !== false);
        }
      })
      .catch(() => {
        // Ignore initial probe errors
      })
      .finally(() => {
        if (mounted) setCheckingStatus(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  const persistNow = useCallback(
    async (targetDraft: SiteConfig, explicitToast?: string): Promise<boolean> => {
      if (!adminToken && !cloudConnected) return false;
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      setAutoSaveState('saving');
      const result = await saveConfig(targetDraft);
      if (result.ok) {
        dirtyRef.current = false;
        setAutoSaveState('saved');
        if (explicitToast) {
          setSaveNotice({ type: 'ok', text: explicitToast });
        }
        return true;
      } else {
        setAutoSaveState('error');
        setSaveNotice({ type: 'err', text: result.error || 'Auto-save failed.' });
        return false;
      }
    },
    [adminToken, cloudConnected, saveConfig]
  );

  // Core helper: updates draft, applies live theme colors immediately, and auto-saves!
  const updateDraft = useCallback(
    (updater: (prev: SiteConfig) => SiteConfig, immediate = false) => {
      const next = updater(latestDraftRef.current);
      latestDraftRef.current = next;
      dirtyRef.current = true;
      setDraft(next);
      applyThemeColors(next.colors);

      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }

      if (immediate) {
        void persistNow(next);
      } else {
        setAutoSaveState('saving');
        autoSaveTimerRef.current = window.setTimeout(() => {
          void persistNow(latestDraftRef.current);
        }, 550);
      }
    },
    [applyThemeColors, persistNow]
  );

  const loadAdminExtras = useCallback(async () => {
    if (!adminToken && !cloudConnected) return;
    setLoadingEnquiries(true);
    try {
      const merged = new Map<string, EnquiryRecord>();

      if (cloudConnected) {
        try {
          const q = query(
            collection(db, 'enquiries'),
            orderBy('createdAt', 'desc'),
            limit(50)
          );
          const snap = await getDocs(q);
          snap.forEach((docSnap) => {
            const d = docSnap.data() as Record<string, unknown>;
            merged.set(docSnap.id, {
              id: docSnap.id,
              fullName: String(d.fullName || ''),
              mobile: String(d.mobile || ''),
              email: String(d.email || ''),
              course: String(d.course || ''),
              message: String(d.message || ''),
              createdAt: '',
            });
          });
        } catch (err) {
          console.warn('Could not read cloud enquiries:', err);
        }
      }

      if (adminToken) {
        const enqRes = await fetch('/api/admin/enquiries', {
          headers: { Authorization: `Bearer ${adminToken}` },
        }).catch(() => null);
        if (enqRes?.ok) {
          const enqData = (await enqRes.json()) as {
            ok?: boolean;
            enquiries?: EnquiryRecord[];
          };
          if (enqData.ok && Array.isArray(enqData.enquiries)) {
            for (const item of enqData.enquiries) {
              if (!merged.has(item.id)) {
                merged.set(item.id, item);
              }
            }
          }
        }
      }

      setEnquiries(Array.from(merged.values()));
    } finally {
      setLoadingEnquiries(false);
    }
  }, [adminToken, cloudConnected]);

  useEffect(() => {
    if ((adminToken || cloudConnected) && activeStep === 'contact-enquiries') {
      void loadAdminExtras();
    }
  }, [adminToken, cloudConnected, activeStep, loadAdminExtras]);

  const handleRequestEmailPassword = async () => {
    const trimmedUser = usernameInput.trim();
    if (trimmedUser.length < 3) {
      setAuthError('Please enter a User ID (minimum 3 characters) first.');
      return;
    }
    setAuthError('');
    setCodeSentNotice('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/request-email-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmedUser }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        sentToMasked?: string;
        expiresMinutes?: number;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        setAuthError(data?.error || 'Unable to generate and send password email.');
        return;
      }

      setCodeSentNotice(
        `Auto-generated password sent to ${data.sentToMasked || ownerEmail}. Check your inbox and enter that password below (valid for ${data.expiresMinutes || 10} minutes).`
      );
      setPasswordInput('');
    } catch {
      setAuthError('Network error while requesting password email.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint =
        authMode === 'email-code' ? '/api/admin/verify-email-code' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        token?: string;
        username?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.token) {
        setAuthError(data?.error || 'Authentication failed.');
        return;
      }

      setHasPasswordLogin(true);
      setAdminSession(data.token, data.username || usernameInput.trim());
      setPasswordInput('');
      setCodeSentNotice('');
      setDraft(config);
      latestDraftRef.current = config;
      draftInitializedRef.current = true;
    } catch {
      setAuthError('Network error while connecting to server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOwnerGoogleUnlock = async () => {
    setAuthError('');
    setGoogleAuthLoading(true);
    try {
      const cloudRes = await connectCloudSync();
      if (!cloudRes.ok || !cloudRes.idToken) {
        setAuthError(cloudRes.error || 'Google sign-in cancelled or failed.');
        return;
      }

      const verifyRes = await fetch('/api/admin/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: cloudRes.idToken }),
      });
      const verifyData = (await verifyRes.json().catch(() => null)) as {
        ok?: boolean;
        token?: string;
        username?: string;
        error?: string;
      } | null;

      if (!verifyRes.ok || !verifyData?.ok || !verifyData.token) {
        await disconnectCloudSync();
        setAuthError(
          verifyData?.error ||
            `Access denied. Only verified owner (${ownerEmail}) can unlock Admin Panel.`
        );
        return;
      }

      setAdminSession(verifyData.token, verifyData.username || ownerEmail);
      setDraft(config);
      latestDraftRef.current = config;
      draftInitializedRef.current = true;
    } catch {
      setAuthError('Network error while verifying owner Google account.');
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  const handleConnectCloud = async () => {
    setConnectingCloud(true);
    setSaveNotice(null);
    const res = await connectCloudSync();
    setConnectingCloud(false);
    if (res.ok) {
      // Immediately push current draft & timings to permanent cloud storage
      await persistNow(
        latestDraftRef.current,
        'Permanent Cloud Sync activated! All edits now auto-save permanently across devices.'
      );
      await saveTimings(timings);
    } else {
      setSaveNotice({
        type: 'err',
        text: res.error || 'Could not connect Google Cloud Sync.',
      });
    }
  };

  const handleExitToWebsite = async () => {
    if (dirtyRef.current || autoSaveTimerRef.current) {
      await persistNow(latestDraftRef.current);
    }
    onExitToSite();
  };

  const handleSaveAll = async () => {
    setSaveNotice(null);
    await persistNow(
      latestDraftRef.current,
      cloudConnected
        ? 'All changes saved permanently to live website & cloud!'
        : 'All changes published to live website!'
    );
  };

  const handleResetAll = async () => {
    setSaveNotice(null);
    setAutoSaveState('saving');
    const result = await resetConfig();
    if (result.ok) {
      dirtyRef.current = false;
      draftInitializedRef.current = false;
      setAutoSaveState('saved');
      setSaveNotice({ type: 'ok', text: 'Website restored to default Fitness Club design.' });
    } else {
      setAutoSaveState('error');
      setSaveNotice({ type: 'err', text: result.error || 'Failed to reset.' });
    }
  };

  const handleFileUpload = async (
    file: File | undefined,
    fieldKey: string,
    applyUrlToDraft: (prev: SiteConfig, url: string) => SiteConfig
  ) => {
    if (!file) return;
    setUploadingField(fieldKey);
    setSaveNotice(null);
    const res = await uploadMedia(file);
    setUploadingField(null);
    if (res.ok && res.url) {
      const uploadedUrl = res.url;
      updateDraft((prev) => applyUrlToDraft(prev, uploadedUrl), true);
      setSaveNotice({
        type: 'ok',
        text: res.notice || 'Media uploaded and automatically saved to live website!',
      });
    } else {
      setSaveNotice({ type: 'err', text: res.error || 'Upload failed.' });
    }
  };

  const handleSaveTimings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTimings(true);
    try {
      const res = await saveTimings(timings);
      if (res.ok) {
        setSaveNotice({ type: 'ok', text: 'Gym timings saved to live website.' });
      } else {
        setSaveNotice({ type: 'err', text: res.error || 'Failed to update timings.' });
      }
    } finally {
      setSavingTimings(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (adminToken) {
      await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => null);
    }
    if (cloudConnected) {
      try {
        await deleteDoc(doc(db, 'enquiries', id));
      } catch {
        // Ignore if not present in cloud
      }
    }
    setEnquiries((prev) => prev.filter((item) => item.id !== id));
  };

  // RENDER OWNER-LOCKED ADMIN ACCESS SCREEN IF UNAUTHENTICATED
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-lg bg-[#171717] rounded-2xl border border-[#D4AF37]/60 shadow-2xl overflow-hidden">
          <div className="px-6 py-5 bg-[#111111] border-b border-neutral-800 flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#D4AF37] text-[#111111] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold uppercase tracking-wide">
                Owner-Locked Admin Panel
              </h1>
              <p className="text-xs text-neutral-400 truncate">
                Protected by email verification:{' '}
                <span className="text-[#D4AF37] font-semibold">{ownerEmail}</span>
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {checkingStatus ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-neutral-400">
                <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
                <span>Checking admin security status...</span>
              </div>
            ) : (
              <>
                <div className="p-3.5 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/35 text-xs text-[#EAD17A] leading-relaxed flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span>
                    Admin access strictly locked hai. Jab tak{' '}
                    <strong className="text-white">{ownerEmail}</strong> par aaya auto-generated
                    password verify nahi hoga (ya owner Google account verify nahi hoga), Admin
                    Panel open nahi hoga.
                  </span>
                </div>

                {/* Mode Switcher */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#111111] border border-neutral-800">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('email-code');
                      setAuthError('');
                    }}
                    className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                      authMode === 'email-code'
                        ? 'bg-[#D4AF37] text-[#111111]'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Email Auto-Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('password-login');
                      setAuthError('');
                    }}
                    className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                      authMode === 'password-login'
                        ? 'bg-[#D4AF37] text-[#111111]'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Existing ID Login
                  </button>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-950/60 border border-red-500/60 text-xs text-red-200 leading-relaxed"
                  >
                    {authError}
                  </div>
                )}

                {codeSentNotice && (
                  <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-xs text-emerald-200 leading-relaxed flex items-start gap-2">
                    <Mail className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{codeSentNotice}</span>
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-user-id"
                      className="block text-xs font-semibold text-neutral-300 mb-1.5"
                    >
                      {authMode === 'email-code'
                        ? 'Create / Enter User ID (Password will be emailed)'
                        : 'Admin User ID'}
                    </label>
                    <input
                      id="admin-user-id"
                      type="text"
                      required
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="e.g. Harsh 1234"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#111111] text-white border border-neutral-700 rounded-lg focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  {authMode === 'email-code' && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        disabled={authLoading}
                        onClick={() => void handleRequestEmailPassword()}
                        className="w-full py-2.5 px-4 text-xs font-bold text-[#D4AF37] bg-[#111111] hover:bg-neutral-900 border border-[#D4AF37]/70 rounded-lg transition-colors flex items-center justify-center gap-2"
                      >
                        {authLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Mail className="w-4 h-4" />
                        )}
                        <span>Generate & Send Password to {ownerEmail}</span>
                      </button>
                      {!emailDeliveryConfigured && (
                        <p className="text-[11px] text-amber-300/90 leading-relaxed">
                          Note: Auto-email bhejne ke liye server Secrets me{' '}
                          <code className="text-white">RESEND_API_KEY</code> ya{' '}
                          <code className="text-white">SMTP_USER</code> +{' '}
                          <code className="text-white">SMTP_PASS</code> (Gmail App Password) add
                          karein — ya neeche 1-click{' '}
                          <strong className="text-white">Owner Google Sign-In</strong> se turant
                          unlock karein.
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold text-neutral-300 mb-1.5"
                    >
                      {authMode === 'email-code'
                        ? `Auto-Generated Password (sent to ${ownerEmail})`
                        : 'Password'}
                    </label>
                    <div className="relative">
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder={
                          authMode === 'email-code'
                            ? 'Enter password received on email'
                            : 'Enter Admin Password'
                        }
                        className="w-full px-3.5 py-2.5 pr-10 text-sm bg-[#111111] text-white border border-neutral-700 rounded-lg focus:outline-none focus:border-[#D4AF37]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 px-4 text-sm font-bold text-[#111111] bg-[#D4AF37] hover:bg-[#EAD17A] rounded-lg transition-colors uppercase tracking-wide flex items-center justify-center gap-2"
                  >
                    {authLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <KeyRound className="w-4 h-4" />
                    )}
                    <span>
                      {authMode === 'email-code'
                        ? 'Verify Emailed Password & Open Admin'
                        : 'Sign In to Admin Panel'}
                    </span>
                  </button>

                  {authMode === 'password-login' && !hasPasswordLogin && (
                    <p className="text-[11px] text-neutral-400 text-center">
                      No saved password yet — switch to{' '}
                      <button
                        type="button"
                        onClick={() => setAuthMode('email-code')}
                        className="text-[#D4AF37] font-semibold hover:underline"
                      >
                        Email Auto-Password
                      </button>{' '}
                      or use Owner Google Sign-In below.
                    </p>
                  )}
                </form>

                {googleOwnerAuthAvailable && (
                  <div className="pt-4 border-t border-neutral-800 space-y-2.5">
                    <p className="text-[11px] text-neutral-400 text-center uppercase tracking-wider font-semibold">
                      Or Instant Owner Verification
                    </p>
                    <button
                      type="button"
                      disabled={googleAuthLoading}
                      onClick={() => void handleOwnerGoogleUnlock()}
                      className="w-full py-2.5 px-4 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-[#D4AF37] rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      {googleAuthLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                      )}
                      <span>Sign In as Owner with Google ({ownerEmail})</span>
                    </button>
                  </div>
                )}
              </>
            )}

            <div className="pt-3 border-t border-neutral-800 text-center">
              <button
                type="button"
                onClick={onExitToSite}
                className="text-xs font-semibold text-neutral-400 hover:text-[#D4AF37] transition-colors"
              >
                ← Back to Live Website
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#111111] flex flex-col">
      {/* Admin Top Toolbar */}
      <header className="sticky top-0 z-40 bg-[#111111] text-white border-b border-[#D4AF37]/50">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#D4AF37] text-[#111111] flex items-center justify-center shrink-0 font-bold">
              FC
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-lg font-bold tracking-wide uppercase truncate">
                  Website Admin Studio
                </h1>
                {autoSaveState === 'saving' && (
                  <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-amber-500/20 text-amber-300 rounded">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Auto-saving...
                  </span>
                )}
                {autoSaveState === 'saved' && (
                  <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 rounded">
                    <CheckCircle2 className="w-3 h-3" />
                    Saved Live
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-400 truncate">
                Admin: <span className="text-[#D4AF37] font-semibold">{adminUsername}</span>
                {cloudConnected && firebaseUser?.email ? (
                  <span className="text-emerald-400"> · Cloud Synced ({firebaseUser.email})</span>
                ) : null}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleExitToWebsite()}
              className="px-3.5 py-2 text-xs font-semibold text-neutral-200 border border-neutral-700 hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-lg transition-colors whitespace-nowrap"
            >
              View Live Website
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              disabled={autoSaveState === 'saving'}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-neutral-300 border border-neutral-700 hover:border-red-400 hover:text-red-300 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={autoSaveState === 'saving'}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#111111] bg-[#D4AF37] hover:bg-[#EAD17A] rounded-lg transition-colors whitespace-nowrap"
            >
              {autoSaveState === 'saving' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save Now</span>
            </button>
            <button
              type="button"
              onClick={clearAdminSession}
              className="p-2 text-neutral-400 hover:text-white rounded-lg border border-neutral-800"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Permanent Cloud Sync Banner */}
      <div
        className={`px-4 py-2.5 border-b text-xs ${
          cloudConnected
            ? 'bg-emerald-950 text-emerald-100 border-emerald-800'
            : 'bg-[#1D1A10] text-[#F5DE8C] border-[#D4AF37]/40'
        }`}
      >
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {cloudConnected ? (
              <Cloud className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <CloudOff className="w-4 h-4 text-[#D4AF37] shrink-0" />
            )}
            <span>
              {cloudConnected
                ? `Permanent Cloud Database Active (${firebaseUser?.email}) — Har change automatic website par aur cloud me permanently save ho raha hai.`
                : 'Auto-Save Active: Abhi edits current server par save ho rahe hain. Restarts aur Shared URL par hamesha save rakhne ke liye 1-click Google Cloud Sync connect karein.'}
            </span>
          </div>
          {cloudConnected ? (
            <button
              type="button"
              onClick={() => void disconnectCloudSync()}
              className="text-[11px] font-semibold text-emerald-300 hover:underline self-start sm:self-auto shrink-0"
            >
              Switch Google Account
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleConnectCloud()}
              disabled={connectingCloud}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-[#D4AF37] text-[#111111] hover:bg-[#EAD17A] rounded-md self-start sm:self-auto shrink-0"
            >
              {connectingCloud && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Connect Permanent Cloud Sync (Google)</span>
            </button>
          )}
        </div>
        {cloudSyncError && (
          <p className="max-w-[1400px] mx-auto text-[11px] text-red-300 mt-1">
            {cloudSyncError}
          </p>
        )}
      </div>

      {/* Save Notice Banner */}
      {saveNotice && (
        <div
          className={`px-4 py-2 text-center text-xs font-semibold border-b ${
            saveNotice.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            {saveNotice.type === 'ok' && <CheckCircle2 className="w-4 h-4" />}
            {saveNotice.text}
          </span>
        </div>
      )}

      {/* Main Step-by-Step Layout */}
      <div className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Step Navigation Sidebar */}
        <aside className="lg:col-span-3 bg-white rounded-xl border border-neutral-200 p-3 space-y-1 lg:sticky lg:top-24">
          <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Step-by-Step Website Editor
          </p>
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isActive = activeStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-left text-xs sm:text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#111111] text-[#D4AF37]'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span className="font-mono text-[11px] opacity-70">{step.num}</span>
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{step.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Step Content Editor */}
        <section className="lg:col-span-9 space-y-6">
          {/* STEP 1: BRAND & COLOR DESIGN */}
          {activeStep === 'brand-colors' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold">
                      Step 01. Color Design Anywhere
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Pick a theme preset or customize any exact color—changes apply and auto-save immediately across all 5 pages.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({ ...prev, colors: preset.colors }), true)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-neutral-300 rounded-lg hover:border-[#111111]"
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-neutral-300"
                          style={{ backgroundColor: preset.colors.goldAccent }}
                        />
                        <span>{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {COLOR_FIELD_LABELS.map((cf) => (
                    <div
                      key={cf.key}
                      className="p-3.5 rounded-lg border border-neutral-200 bg-[#F9F9F8] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor={`color-${cf.key}`} className="text-xs font-bold text-[#111111]">
                          {cf.label}
                        </label>
                        <input
                          id={`color-${cf.key}`}
                          type="color"
                          value={draft.colors[cf.key]}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              colors: { ...prev.colors, [cf.key]: e.target.value },
                            }))
                          }
                          className="w-8 h-8 rounded cursor-pointer border border-neutral-300 bg-white"
                        />
                      </div>
                      <input
                        type="text"
                        value={draft.colors[cf.key]}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            colors: { ...prev.colors, [cf.key]: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-mono border border-neutral-300 rounded bg-white"
                      />
                      <p className="text-[11px] text-neutral-500">{cf.hint}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold border-b border-neutral-100 pb-3">
                  Brand, Header, Social &amp; Footer Info
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="Gym Name"
                    value={draft.brand.name}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, name: v } }))
                    }
                  />
                  <TextInput
                    label="Tagline"
                    value={draft.brand.tagline}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, tagline: v } }))
                    }
                  />
                  <TextInput
                    label="Header Short Location"
                    value={draft.brand.location}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, location: v } }))
                    }
                  />
                  <TextInput
                    label="Full Address"
                    value={draft.brand.fullAddress}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, fullAddress: v } }))
                    }
                  />
                  <TextInput
                    label="Mobile Number"
                    value={draft.brand.phone}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, phone: v } }))
                    }
                  />
                  <TextInput
                    label="WhatsApp Number (with 91)"
                    value={draft.brand.whatsappNumber}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, whatsappNumber: v } }))
                    }
                  />
                  <TextInput
                    label="Email"
                    value={draft.brand.email}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, email: v } }))
                    }
                  />
                  <TextInput
                    label="Header CTA Button Label"
                    value={draft.brand.ctaButtonLabel}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, ctaButtonLabel: v } }))
                    }
                  />
                  <TextInput
                    label="Instagram URL"
                    value={draft.brand.instagramUrl}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, instagramUrl: v } }))
                    }
                  />
                  <TextInput
                    label="Facebook URL"
                    value={draft.brand.facebookUrl}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, facebookUrl: v } }))
                    }
                  />
                  <TextInput
                    label="YouTube URL"
                    value={draft.brand.youtubeUrl}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, brand: { ...p.brand, youtubeUrl: v } }))
                    }
                  />
                </div>

                <MediaPicker
                  label="Logo Image"
                  value={draft.brand.logoUrl}
                  accept="image/*"
                  uploading={uploadingField === 'brand-logo'}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, brand: { ...p.brand, logoUrl: v } }))
                  }
                  onUpload={(f) =>
                    handleFileUpload(f, 'brand-logo', (p, url) => ({
                      ...p,
                      brand: { ...p.brand, logoUrl: url },
                    }))
                  }
                />

                <TextArea
                  label="Footer Description"
                  value={draft.brand.footerBio}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, brand: { ...p.brand, footerBio: v } }))
                  }
                />
                <TextInput
                  label="Footer Copyright Text"
                  value={draft.brand.copyrightText}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, brand: { ...p.brand, copyrightText: v } }))
                  }
                />
              </div>
            </div>
          )}

          {/* STEP 2: HOME PAGE & VIDEO */}
          {activeStep === 'home' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold border-b border-neutral-100 pb-3">
                  Step 02. Home Hero Banner &amp; Video
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="Small Heading"
                    value={draft.home.heroSmallHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, heroSmallHeading: v } }))
                    }
                  />
                  <TextInput
                    label="Main Hero Heading"
                    value={draft.home.heroMainHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, heroMainHeading: v } }))
                    }
                  />
                </div>
                <TextArea
                  label="Hero Subheading"
                  value={draft.home.heroSubheading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, home: { ...p.home, heroSubheading: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="Primary Button Text"
                    value={draft.home.heroPrimaryBtn}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, heroPrimaryBtn: v } }))
                    }
                  />
                  <TextInput
                    label="Secondary Button Text"
                    value={draft.home.heroSecondaryBtn}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, heroSecondaryBtn: v } }))
                    }
                  />
                  <TextInput
                    label="Hero Image Caption Title"
                    value={draft.home.heroImageCaptionTitle}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        home: { ...p.home, heroImageCaptionTitle: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Hero Image Caption Subtitle"
                    value={draft.home.heroImageCaptionSub}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        home: { ...p.home, heroImageCaptionSub: v },
                      }))
                    }
                  />
                </div>

                <MediaPicker
                  label="Hero Right Side Image"
                  value={draft.home.heroImage}
                  accept="image/*"
                  uploading={uploadingField === 'home-hero-img'}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, home: { ...p.home, heroImage: v } }))
                  }
                  onUpload={(f) =>
                    handleFileUpload(f, 'home-hero-img', (p, url) => ({
                      ...p,
                      home: { ...p.home, heroImage: url },
                    }))
                  }
                />

                <MediaPicker
                  label="Hero Video (Upload MP4/WebM/MOV or Paste YouTube / MP4 Link)"
                  value={draft.home.heroVideoUrl}
                  accept="video/*,.mp4,.webm,.mov,.m4v"
                  isVideo
                  uploading={uploadingField === 'home-hero-vid'}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, home: { ...p.home, heroVideoUrl: v } }))
                  }
                  onUpload={(f) =>
                    handleFileUpload(f, 'home-hero-vid', (p, url) => ({
                      ...p,
                      home: { ...p.home, heroVideoUrl: url },
                    }))
                  }
                />
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <h3 className="font-display text-xl font-bold">
                  4 Highlight Boxes
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {draft.home.highlights.map((hl, idx) => (
                    <div key={hl.id} className="p-4 rounded-lg border border-neutral-200 space-y-2.5">
                      <TextInput
                        label={`Highlight ${idx + 1} Title`}
                        value={hl.title}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.home.highlights];
                            next[idx] = { ...next[idx], title: v };
                            return { ...p, home: { ...p.home, highlights: next } };
                          })
                        }
                      />
                      <TextArea
                        label="Description"
                        value={hl.desc}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.home.highlights];
                            next[idx] = { ...next[idx], desc: v };
                            return { ...p, home: { ...p.home, highlights: next } };
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <h3 className="font-display text-xl font-bold">
                  Home Section Headings &amp; Why Choose Us Points
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="Trainers Kicker"
                    value={draft.home.trainersKicker}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, trainersKicker: v } }))
                    }
                  />
                  <TextInput
                    label="Trainers Heading"
                    value={draft.home.trainersHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, trainersHeading: v } }))
                    }
                  />
                  <TextInput
                    label="Courses Kicker"
                    value={draft.home.coursesKicker}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, coursesKicker: v } }))
                    }
                  />
                  <TextInput
                    label="Courses Heading"
                    value={draft.home.coursesHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, coursesHeading: v } }))
                    }
                  />
                  <TextInput
                    label="Gallery Kicker"
                    value={draft.home.galleryKicker}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, galleryKicker: v } }))
                    }
                  />
                  <TextInput
                    label="Gallery Heading"
                    value={draft.home.galleryHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, galleryHeading: v } }))
                    }
                  />
                </div>
                <TextArea
                  label="Trainers Subheading"
                  value={draft.home.trainersSubheading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, home: { ...p.home, trainersSubheading: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
                  <TextInput
                    label="Why Choose Kicker"
                    value={draft.home.whyKicker}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, whyKicker: v } }))
                    }
                  />
                  <TextInput
                    label="Why Choose Heading"
                    value={draft.home.whyHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, whyHeading: v } }))
                    }
                  />
                </div>
                <TextArea
                  label="Why Choose Description"
                  value={draft.home.whyDesc}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, home: { ...p.home, whyDesc: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {draft.home.whyPoints.map((pt, idx) => (
                    <div key={pt.id} className="p-3.5 rounded-lg border border-neutral-200 space-y-2">
                      <TextInput
                        label={`Point ${idx + 1} Title`}
                        value={pt.title}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.home.whyPoints];
                            next[idx] = { ...next[idx], title: v };
                            return { ...p, home: { ...p.home, whyPoints: next } };
                          })
                        }
                      />
                      <TextArea
                        label="Point Description"
                        value={pt.desc}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.home.whyPoints];
                            next[idx] = { ...next[idx], desc: v };
                            return { ...p, home: { ...p.home, whyPoints: next } };
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-xl font-bold">
                    Home Call-To-Action &amp; Video Tour Chapters
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft(
                        (p) => ({
                          ...p,
                          home: {
                            ...p.home,
                            tourChapters: [
                              ...p.home.tourChapters,
                              {
                                id: `chap-${Date.now()}`,
                                title: `0${p.home.tourChapters.length + 1}. Gym Walkthrough`,
                                duration: '1:00',
                                image: p.home.heroImage,
                                videoUrl: '',
                                desc: 'Tour zone description...',
                              } as TourChapter,
                            ],
                          },
                        }),
                        true
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#D4AF37] text-[#111111] rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Chapter</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="CTA Heading"
                    value={draft.home.ctaHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, ctaHeading: v } }))
                    }
                  />
                  <TextInput
                    label="CTA Button Label"
                    value={draft.home.ctaBtnLabel}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, home: { ...p.home, ctaBtnLabel: v } }))
                    }
                  />
                </div>
                <TextArea
                  label="CTA Subheading"
                  value={draft.home.ctaSubheading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, home: { ...p.home, ctaSubheading: v } }))
                  }
                />

                <div className="pt-2 space-y-3">
                  <p className="text-xs font-bold text-neutral-600 uppercase">
                    Watch Video Modal Chapters
                  </p>
                  {draft.home.tourChapters.map((ch, idx) => (
                    <div key={ch.id} className="p-4 rounded-lg border border-neutral-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#B59224]">
                          Chapter #{idx + 1}
                        </span>
                        {draft.home.tourChapters.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft(
                                (p) => ({
                                  ...p,
                                  home: {
                                    ...p.home,
                                    tourChapters: p.home.tourChapters.filter(
                                      (item) => item.id !== ch.id
                                    ),
                                  },
                                }),
                                true
                              )
                            }
                            className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <TextInput
                          label="Chapter Title"
                          value={ch.title}
                          onChange={(v) =>
                            updateDraft((p) => {
                              const next = [...p.home.tourChapters];
                              next[idx] = { ...next[idx], title: v };
                              return { ...p, home: { ...p.home, tourChapters: next } };
                            })
                          }
                        />
                        <TextInput
                          label="Duration Label"
                          value={ch.duration}
                          onChange={(v) =>
                            updateDraft((p) => {
                              const next = [...p.home.tourChapters];
                              next[idx] = { ...next[idx], duration: v };
                              return { ...p, home: { ...p.home, tourChapters: next } };
                            })
                          }
                        />
                      </div>
                      <TextArea
                        label="Chapter Description"
                        value={ch.desc}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.home.tourChapters];
                            next[idx] = { ...next[idx], desc: v };
                            return { ...p, home: { ...p.home, tourChapters: next } };
                          })
                        }
                      />
                      <MediaPicker
                        label="Chapter Cover Photo"
                        value={ch.image}
                        accept="image/*"
                        uploading={uploadingField === `tour-img-${ch.id}`}
                        onChange={(v) =>
                          updateDraft((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              tourChapters: p.home.tourChapters.map((c) =>
                                c.id === ch.id ? { ...c, image: v } : c
                              ),
                            },
                          }))
                        }
                        onUpload={(f) =>
                          handleFileUpload(f, `tour-img-${ch.id}`, (p, url) => ({
                            ...p,
                            home: {
                              ...p.home,
                              tourChapters: p.home.tourChapters.map((c) =>
                                c.id === ch.id ? { ...c, image: url } : c
                              ),
                            },
                          }))
                        }
                      />
                      <MediaPicker
                        label="Chapter Video (MP4/WebM/MOV Upload or YouTube/MP4 URL)"
                        value={ch.videoUrl}
                        accept="video/*,.mp4,.webm,.mov,.m4v"
                        isVideo
                        uploading={uploadingField === `tour-vid-${ch.id}`}
                        onChange={(v) =>
                          updateDraft((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              tourChapters: p.home.tourChapters.map((c) =>
                                c.id === ch.id ? { ...c, videoUrl: v } : c
                              ),
                            },
                          }))
                        }
                        onUpload={(f) =>
                          handleFileUpload(f, `tour-vid-${ch.id}`, (p, url) => ({
                            ...p,
                            home: {
                              ...p.home,
                              tourChapters: p.home.tourChapters.map((c) =>
                                c.id === ch.id ? { ...c, videoUrl: url } : c
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: ABOUT US PAGE */}
          {activeStep === 'about' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-5">
              <h2 className="font-display text-2xl font-bold border-b border-neutral-100 pb-3">
                Step 03. About Us Page Editor
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Hero Heading"
                  value={draft.about.heroHeading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, heroHeading: v } }))
                  }
                />
                <TextInput
                  label="Hero Subheading"
                  value={draft.about.heroSubheading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, heroSubheading: v } }))
                  }
                />
              </div>

              <MediaPicker
                label="About Hero Banner Image"
                value={draft.about.heroImage}
                accept="image/*"
                uploading={uploadingField === 'about-hero'}
                onChange={(v) =>
                  updateDraft((p) => ({ ...p, about: { ...p.about, heroImage: v } }))
                }
                onUpload={(f) =>
                  handleFileUpload(f, 'about-hero', (p, url) => ({
                    ...p,
                    about: { ...p.about, heroImage: url },
                  }))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Welcome Small Heading"
                  value={draft.about.welcomeKicker}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, welcomeKicker: v } }))
                  }
                />
                <TextInput
                  label="Welcome Main Heading"
                  value={draft.about.welcomeHeading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, welcomeHeading: v } }))
                  }
                />
              </div>

              <TextArea
                label="Welcome Description"
                value={draft.about.welcomeDescription}
                onChange={(v) =>
                  updateDraft((p) => ({ ...p, about: { ...p.about, welcomeDescription: v } }))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {draft.about.welcomeHighlights.map((hl, idx) => (
                  <TextInput
                    key={idx}
                    label={`Welcome Highlight #${idx + 1}`}
                    value={hl}
                    onChange={(v) =>
                      updateDraft((p) => {
                        const next = [...p.about.welcomeHighlights];
                        next[idx] = v;
                        return { ...p, about: { ...p.about, welcomeHighlights: next } };
                      })
                    }
                  />
                ))}
              </div>

              <MediaPicker
                label="Welcome Right Side Gym Interior Image"
                value={draft.about.welcomeImage}
                accept="image/*"
                uploading={uploadingField === 'about-welcome'}
                onChange={(v) =>
                  updateDraft((p) => ({ ...p, about: { ...p.about, welcomeImage: v } }))
                }
                onUpload={(f) =>
                  handleFileUpload(f, 'about-welcome', (p, url) => ({
                    ...p,
                    about: { ...p.about, welcomeImage: url },
                  }))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <TextInput
                  label="Mission Title"
                  value={draft.about.missionTitle}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, missionTitle: v } }))
                  }
                />
                <TextInput
                  label="Vision Title"
                  value={draft.about.visionTitle}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, visionTitle: v } }))
                  }
                />
                <TextArea
                  label="Our Mission Text"
                  value={draft.about.missionText}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, missionText: v } }))
                  }
                />
                <TextArea
                  label="Our Vision Text"
                  value={draft.about.visionText}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, visionText: v } }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
                <TextInput
                  label="Trainers Section Heading"
                  value={draft.about.trainersHeading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, trainersHeading: v } }))
                  }
                />
                <TextInput
                  label="Trainers Section Subheading"
                  value={draft.about.trainersSubheading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, trainersSubheading: v } }))
                  }
                />
                <TextInput
                  label="Why Choose Section Heading"
                  value={draft.about.whyHeading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, whyHeading: v } }))
                  }
                />
                <TextInput
                  label="CTA Button Label"
                  value={draft.about.ctaBtnLabel}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, ctaBtnLabel: v } }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {draft.about.whyCards.map((card, idx) => (
                  <div key={card.id} className="p-3.5 rounded-lg border border-neutral-200 space-y-2">
                    <TextInput
                      label={`About Advantage #${idx + 1} Title`}
                      value={card.title}
                      onChange={(v) =>
                        updateDraft((p) => {
                          const next = [...p.about.whyCards];
                          next[idx] = { ...next[idx], title: v };
                          return { ...p, about: { ...p.about, whyCards: next } };
                        })
                      }
                    />
                    <TextArea
                      label="Description"
                      value={card.desc}
                      onChange={(v) =>
                        updateDraft((p) => {
                          const next = [...p.about.whyCards];
                          next[idx] = { ...next[idx], desc: v };
                          return { ...p, about: { ...p.about, whyCards: next } };
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="About CTA Heading"
                  value={draft.about.ctaHeading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, ctaHeading: v } }))
                  }
                />
                <TextInput
                  label="About CTA Subheading"
                  value={draft.about.ctaSubheading}
                  onChange={(v) =>
                    updateDraft((p) => ({ ...p, about: { ...p.about, ctaSubheading: v } }))
                  }
                />
              </div>
            </div>
          )}

          {/* STEP 4: COURSES PAGE */}
          {activeStep === 'courses' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold border-b border-neutral-100 pb-3">
                  Step 04. Courses Page Banner &amp; Headings
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="Courses Hero Heading"
                    value={draft.coursesPage.heroHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        coursesPage: { ...p.coursesPage, heroHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Courses Hero Subheading"
                    value={draft.coursesPage.heroSubheading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        coursesPage: { ...p.coursesPage, heroSubheading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Programs Section Heading"
                    value={draft.coursesPage.sectionHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        coursesPage: { ...p.coursesPage, sectionHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Programs Section Subheading"
                    value={draft.coursesPage.sectionSubheading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        coursesPage: { ...p.coursesPage, sectionSubheading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Why Train Heading"
                    value={draft.coursesPage.whyHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        coursesPage: { ...p.coursesPage, whyHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Trainers Section Heading"
                    value={draft.coursesPage.trainersHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        coursesPage: { ...p.coursesPage, trainersHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Courses CTA Heading"
                    value={draft.coursesPage.ctaHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        coursesPage: { ...p.coursesPage, ctaHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Courses CTA Subheading"
                    value={draft.coursesPage.ctaSubheading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        coursesPage: { ...p.coursesPage, ctaSubheading: v },
                      }))
                    }
                  />
                </div>
                <MediaPicker
                  label="Courses Hero Background Image"
                  value={draft.coursesPage.heroImage}
                  accept="image/*"
                  uploading={uploadingField === 'courses-hero'}
                  onChange={(v) =>
                    updateDraft((p) => ({
                      ...p,
                      coursesPage: { ...p.coursesPage, heroImage: v },
                    }))
                  }
                  onUpload={(f) =>
                    handleFileUpload(f, 'courses-hero', (p, url) => ({
                      ...p,
                      coursesPage: { ...p.coursesPage, heroImage: url },
                    }))
                  }
                />
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-xl font-bold">
                    Manage Fitness Courses ({draft.courses.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft(
                        (p) => ({
                          ...p,
                          courses: [
                            ...p.courses,
                            {
                              id: `course-${Date.now()}`,
                              number: String(p.courses.length + 1).padStart(2, '0'),
                              category: 'General Fitness',
                              title: 'NEW FITNESS PROGRAM',
                              description: 'Describe this training program...',
                              image: p.courses[0]?.image || '',
                              duration: '',
                              fees: '',
                              schedule: '',
                            } as CourseConfig,
                          ],
                        }),
                        true
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#111111] bg-[#D4AF37] rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Course</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.courses.map((course, idx) => (
                    <div
                      key={course.id}
                      className="p-4 rounded-xl border border-neutral-200 bg-[#F9F9F8] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#B59224]">
                          Course #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft(
                              (p) => ({
                                ...p,
                                courses: p.courses.filter((c) => c.id !== course.id),
                              }),
                              true
                            )
                          }
                          className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <TextInput
                          label="Course Name"
                          value={course.title}
                          onChange={(v) =>
                            updateDraft((p) => {
                              const next = [...p.courses];
                              next[idx] = { ...next[idx], title: v };
                              return { ...p, courses: next };
                            })
                          }
                        />
                        <div>
                          <label className="block text-xs font-semibold text-neutral-700 mb-1">
                            Filter Category
                          </label>
                          <select
                            value={course.category}
                            onChange={(e) =>
                              updateDraft(
                                (p) => {
                                  const next = [...p.courses];
                                  next[idx] = {
                                    ...next[idx],
                                    category: e.target.value as CourseConfig['category'],
                                  };
                                  return { ...p, courses: next };
                                },
                                true
                              )
                            }
                            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                          >
                            <option value="Weight Training">Weight Training</option>
                            <option value="Personal Training">Personal Training</option>
                            <option value="Strength Training">Strength Training</option>
                            <option value="Weight Loss & Fitness">Weight Loss &amp; Fitness</option>
                            <option value="Cardio Training">Cardio Training</option>
                            <option value="General Fitness">General Fitness</option>
                          </select>
                        </div>
                      </div>
                      <TextArea
                        label="Course Description"
                        value={course.description}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.courses];
                            next[idx] = { ...next[idx], description: v };
                            return { ...p, courses: next };
                          })
                        }
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <TextInput
                          label="Duration (Optional)"
                          value={course.duration}
                          placeholder="e.g. 12 Weeks"
                          onChange={(v) =>
                            updateDraft((p) => {
                              const next = [...p.courses];
                              next[idx] = { ...next[idx], duration: v };
                              return { ...p, courses: next };
                            })
                          }
                        />
                        <TextInput
                          label="Fees (Optional)"
                          value={course.fees}
                          placeholder="e.g. ₹1,500 / mo"
                          onChange={(v) =>
                            updateDraft((p) => {
                              const next = [...p.courses];
                              next[idx] = { ...next[idx], fees: v };
                              return { ...p, courses: next };
                            })
                          }
                        />
                        <TextInput
                          label="Batch Timing (Optional)"
                          value={course.schedule}
                          placeholder="e.g. Morning & Evening"
                          onChange={(v) =>
                            updateDraft((p) => {
                              const next = [...p.courses];
                              next[idx] = { ...next[idx], schedule: v };
                              return { ...p, courses: next };
                            })
                          }
                        />
                      </div>
                      <MediaPicker
                        label="Course Card Photo"
                        value={course.image}
                        accept="image/*"
                        uploading={uploadingField === `course-${course.id}`}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.courses];
                            next[idx] = { ...next[idx], image: v };
                            return { ...p, courses: next };
                          })
                        }
                        onUpload={(f) =>
                          handleFileUpload(f, `course-${course.id}`, (p, url) => ({
                            ...p,
                            courses: p.courses.map((c) =>
                              c.id === course.id ? { ...c, image: url } : c
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: TRAINERS */}
          {activeStep === 'trainers' && (
            <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-neutral-100 pb-3">
                <div>
                  <h2 className="font-display text-2xl font-bold">
                    Step 05. Manage Trainers
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Update Shantosh Sir, Harsh Sir, or upload their real photographs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft(
                      (p) => ({
                        ...p,
                        trainers: [
                          ...p.trainers,
                          {
                            id: `trainer-${Date.now()}`,
                            name: 'New Trainer',
                            position: 'Fitness Trainer',
                            bio: 'Trainer introduction...',
                            specialty: '',
                            image: p.trainers[0]?.image || '',
                          } as TrainerConfig,
                        ],
                      }),
                      true
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#111111] bg-[#D4AF37] rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Trainer</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.trainers.map((trainer, idx) => (
                  <div
                    key={trainer.id}
                    className="p-4 rounded-xl border border-neutral-200 bg-[#F9F9F8] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg font-bold">{trainer.name}</span>
                      {draft.trainers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft(
                              (p) => ({
                                ...p,
                                trainers: p.trainers.filter((t) => t.id !== trainer.id),
                              }),
                              true
                            )
                          }
                          className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextInput
                        label="Trainer Name"
                        value={trainer.name}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.trainers];
                            next[idx] = { ...next[idx], name: v };
                            return { ...p, trainers: next };
                          })
                        }
                      />
                      <TextInput
                        label="Position / Designation"
                        value={trainer.position}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.trainers];
                            next[idx] = { ...next[idx], position: v };
                            return { ...p, trainers: next };
                          })
                        }
                      />
                    </div>
                    <TextInput
                      label="Training Focus / Specialty"
                      value={trainer.specialty}
                      onChange={(v) =>
                        updateDraft((p) => {
                          const next = [...p.trainers];
                          next[idx] = { ...next[idx], specialty: v };
                          return { ...p, trainers: next };
                        })
                      }
                    />
                    <TextArea
                      label="Short Biography"
                      value={trainer.bio}
                      onChange={(v) =>
                        updateDraft((p) => {
                          const next = [...p.trainers];
                          next[idx] = { ...next[idx], bio: v };
                          return { ...p, trainers: next };
                        })
                      }
                    />
                    <MediaPicker
                      label="Trainer Photograph"
                      value={trainer.image}
                      accept="image/*"
                      uploading={uploadingField === `trainer-${trainer.id}`}
                      onChange={(v) =>
                        updateDraft((p) => {
                          const next = [...p.trainers];
                          next[idx] = { ...next[idx], image: v };
                          return { ...p, trainers: next };
                        })
                      }
                      onUpload={(f) =>
                        handleFileUpload(f, `trainer-${trainer.id}`, (p, url) => ({
                          ...p,
                          trainers: p.trainers.map((t) =>
                            t.id === trainer.id ? { ...t, image: url } : t
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: GALLERY PHOTOS & VIDEOS */}
          {activeStep === 'gallery' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold border-b border-neutral-100 pb-3">
                  Step 06. Gallery Banner &amp; Headings
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="Hero Heading"
                    value={draft.galleryPage.heroHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        galleryPage: { ...p.galleryPage, heroHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Hero Subheading"
                    value={draft.galleryPage.heroSubheading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        galleryPage: { ...p.galleryPage, heroSubheading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Gallery Section Heading"
                    value={draft.galleryPage.sectionHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        galleryPage: { ...p.galleryPage, sectionHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Gallery Section Subheading"
                    value={draft.galleryPage.sectionSubheading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        galleryPage: { ...p.galleryPage, sectionSubheading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Gallery CTA Heading"
                    value={draft.galleryPage.ctaHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        galleryPage: { ...p.galleryPage, ctaHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Gallery CTA Button"
                    value={draft.galleryPage.ctaBtnLabel}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        galleryPage: { ...p.galleryPage, ctaBtnLabel: v },
                      }))
                    }
                  />
                </div>
                <MediaPicker
                  label="Gallery Hero Background Image"
                  value={draft.galleryPage.heroImage}
                  accept="image/*"
                  uploading={uploadingField === 'gallery-hero'}
                  onChange={(v) =>
                    updateDraft((p) => ({
                      ...p,
                      galleryPage: { ...p.galleryPage, heroImage: v },
                    }))
                  }
                  onUpload={(f) =>
                    handleFileUpload(f, 'gallery-hero', (p, url) => ({
                      ...p,
                      galleryPage: { ...p.galleryPage, heroImage: url },
                    }))
                  }
                />
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-xl font-bold">
                    Gallery Photos &amp; Videos ({draft.gallery.length})
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(
                          (p) => ({
                            ...p,
                            gallery: [
                              {
                                id: `gal-${Date.now()}`,
                                title: 'New Gym Photo',
                                category: 'Gym Interior',
                                caption: 'Describe this gym photo...',
                                mediaType: 'image',
                                image: p.gallery[0]?.image || '',
                                videoUrl: '',
                                aspectClass: 'aspect-[4/3]',
                              } as GalleryPhotoConfig,
                              ...p.gallery,
                            ],
                          }),
                          true
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#111111] bg-[#D4AF37] hover:bg-[#EAD17A] rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(
                          (p) => ({
                            ...p,
                            gallery: [
                              {
                                id: `gal-${Date.now()}`,
                                title: 'New Gym Video',
                                category: 'Workouts',
                                caption: 'Describe this workout video...',
                                mediaType: 'video',
                                image: '',
                                videoUrl: '',
                                aspectClass: 'aspect-[16/10]',
                              } as GalleryPhotoConfig,
                              ...p.gallery,
                            ],
                          }),
                          true
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#D4AF37] bg-[#111111] border border-[#D4AF37] hover:bg-neutral-900 rounded-lg"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Add Video</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {draft.gallery.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border border-neutral-200 bg-[#F9F9F8] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#B59224]">
                          Item #{idx + 1} · {item.mediaType.toUpperCase()}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft(
                              (p) => ({
                                ...p,
                                gallery: p.gallery.filter((g) => g.id !== item.id),
                              }),
                              true
                            )
                          }
                          className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <TextInput
                          label="Title"
                          value={item.title}
                          onChange={(v) =>
                            updateDraft((p) => {
                              const next = [...p.gallery];
                              next[idx] = { ...next[idx], title: v };
                              return { ...p, gallery: next };
                            })
                          }
                        />
                        <div>
                          <label className="block text-xs font-semibold text-neutral-700 mb-1">
                            Category
                          </label>
                          <select
                            value={item.category}
                            onChange={(e) =>
                              updateDraft(
                                (p) => {
                                  const next = [...p.gallery];
                                  next[idx] = {
                                    ...next[idx],
                                    category: e.target.value as GalleryPhotoConfig['category'],
                                  };
                                  return { ...p, gallery: next };
                                },
                                true
                              )
                            }
                            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                          >
                            <option value="Gym Interior">Gym Interior</option>
                            <option value="Workouts">Workouts</option>
                            <option value="Events">Events</option>
                            <option value="Our Members">Our Members</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-neutral-700 mb-1">
                            Media Type
                          </label>
                          <select
                            value={item.mediaType}
                            onChange={(e) =>
                              updateDraft(
                                (p) => {
                                  const next = [...p.gallery];
                                  next[idx] = {
                                    ...next[idx],
                                    mediaType: e.target.value as 'image' | 'video',
                                  };
                                  return { ...p, gallery: next };
                                },
                                true
                              )
                            }
                            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                          >
                            <option value="image">Image</option>
                            <option value="video">Video</option>
                          </select>
                        </div>
                      </div>

                      <TextInput
                        label="Caption"
                        value={item.caption}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.gallery];
                            next[idx] = { ...next[idx], caption: v };
                            return { ...p, gallery: next };
                          })
                        }
                      />

                      <MediaPicker
                        label={item.mediaType === 'video' ? 'Poster / Thumbnail Image' : 'Photo'}
                        value={item.image}
                        accept="image/*"
                        uploading={uploadingField === `gal-img-${item.id}`}
                        onChange={(v) =>
                          updateDraft((p) => {
                            const next = [...p.gallery];
                            next[idx] = { ...next[idx], image: v };
                            return { ...p, gallery: next };
                          })
                        }
                        onUpload={(f) =>
                          handleFileUpload(f, `gal-img-${item.id}`, (p, url) => ({
                            ...p,
                            gallery: p.gallery.map((g) =>
                              g.id === item.id ? { ...g, image: url } : g
                            ),
                          }))
                        }
                      />

                      {item.mediaType === 'video' && (
                        <MediaPicker
                          label="Gallery Video (Upload MP4/WebM/MOV or Paste YouTube / MP4 Link)"
                          value={item.videoUrl}
                          accept="video/*,.mp4,.webm,.mov,.m4v"
                          isVideo
                          uploading={uploadingField === `gal-vid-${item.id}`}
                          onChange={(v) =>
                            updateDraft((p) => ({
                              ...p,
                              gallery: p.gallery.map((g) =>
                                g.id === item.id ? { ...g, mediaType: 'video', videoUrl: v } : g
                              ),
                            }))
                          }
                          onUpload={(f) =>
                            handleFileUpload(f, `gal-vid-${item.id}`, (p, url) => ({
                              ...p,
                              gallery: p.gallery.map((g) =>
                                g.id === item.id ? { ...g, mediaType: 'video', videoUrl: url } : g
                              ),
                            }))
                          }
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: CONTACT US, TIMINGS & ENQUIRIES */}
          {activeStep === 'contact-enquiries' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold border-b border-neutral-100 pb-3">
                  Step 07. Contact Us Page Text &amp; Map
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextInput
                    label="Contact Hero Heading"
                    value={draft.contactPage.heroHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, heroHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Contact Hero Subheading"
                    value={draft.contactPage.heroSubheading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, heroSubheading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Info Section Heading"
                    value={draft.contactPage.infoHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, infoHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Info Section Subheading"
                    value={draft.contactPage.infoSubheading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, infoSubheading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Form Heading"
                    value={draft.contactPage.formHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, formHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Form Subheading"
                    value={draft.contactPage.formSubheading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, formSubheading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="WhatsApp Card Heading"
                    value={draft.contactPage.whatsappHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, whatsappHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="WhatsApp Button Label"
                    value={draft.contactPage.whatsappBtnLabel}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, whatsappBtnLabel: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Map Section Heading"
                    value={draft.contactPage.mapHeading}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, mapHeading: v },
                      }))
                    }
                  />
                  <TextInput
                    label="Google Map Search Query"
                    value={draft.contactPage.mapQuery}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        contactPage: { ...p.contactPage, mapQuery: v },
                      }))
                    }
                  />
                </div>
                <MediaPicker
                  label="Contact Hero Image"
                  value={draft.contactPage.heroImage}
                  accept="image/*"
                  uploading={uploadingField === 'contact-hero'}
                  onChange={(v) =>
                    updateDraft((p) => ({
                      ...p,
                      contactPage: { ...p.contactPage, heroImage: v },
                    }))
                  }
                  onUpload={(f) =>
                    handleFileUpload(f, 'contact-hero', (p, url) => ({
                      ...p,
                      contactPage: { ...p.contactPage, heroImage: url },
                    }))
                  }
                />
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#D4AF37]" />
                  <h3 className="font-display text-xl font-bold">
                    Gym Timings (Visit Fitness Club)
                  </h3>
                </div>
                <form
                  onSubmit={handleSaveTimings}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Mon–Sat Open
                    </label>
                    <input
                      type="time"
                      value={timings.weekdaysOpen}
                      onChange={(e) =>
                        setTimings((t) => ({ ...t, weekdaysOpen: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Mon–Sat Close
                    </label>
                    <input
                      type="time"
                      value={timings.weekdaysClose}
                      onChange={(e) =>
                        setTimings((t) => ({ ...t, weekdaysClose: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Sunday Open
                    </label>
                    <input
                      type="time"
                      value={timings.sundayOpen}
                      onChange={(e) =>
                        setTimings((t) => ({ ...t, sundayOpen: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Sunday Close
                    </label>
                    <input
                      type="time"
                      value={timings.sundayClose}
                      onChange={(e) =>
                        setTimings((t) => ({ ...t, sundayClose: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-4">
                    <button
                      type="submit"
                      disabled={savingTimings}
                      className="px-5 py-2 text-xs font-bold text-[#111111] bg-[#D4AF37] rounded-lg hover:bg-[#EAD17A]"
                    >
                      {savingTimings ? 'Saving...' : 'Save Gym Timings'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold">
                    Submitted Membership Enquiries ({enquiries.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => void loadAdminExtras()}
                    className="text-xs font-semibold text-[#B59224] hover:underline"
                  >
                    Refresh
                  </button>
                </div>

                {loadingEnquiries ? (
                  <p className="text-sm text-neutral-500 py-4">Loading enquiries...</p>
                ) : enquiries.length === 0 ? (
                  <p className="text-sm text-neutral-500 py-4">
                    No customer enquiries submitted yet. Enquiries from the Contact Us page and Join Now modal appear here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="p-4 rounded-lg border border-neutral-200 bg-[#F9F9F8] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm">{enq.fullName}</span>
                            <span className="text-xs font-mono text-neutral-500">
                              {enq.id}
                            </span>
                            <span className="text-xs font-semibold text-[#B59224]">
                              {enq.course}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-600 font-mono tabular-nums">
                            {enq.mobile}
                            {enq.email ? ` · ${enq.email}` : ''}
                          </p>
                          {enq.message && (
                            <p className="text-xs text-neutral-700 pt-1">{enq.message}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={`tel:${enq.mobile}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#111111] text-white rounded-md"
                          >
                            <Phone className="w-3 h-3" />
                            <span>Call</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleDeleteEnquiry(enq.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                            aria-label={`Delete enquiry ${enq.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

const TextInput: React.FC<{
  label: string;
  value: string;
  placeholder?: string;
  onChange: (val: string) => void;
}> = ({ label, value, placeholder, onChange }) => (
  <div>
    <label className="block text-xs font-semibold text-neutral-700 mb-1">
      {label}
    </label>
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[#D4AF37]"
    />
  </div>
);

const TextArea: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
}> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-xs font-semibold text-neutral-700 mb-1">
      {label}
    </label>
    <textarea
      rows={3}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[#D4AF37]"
    />
  </div>
);

const MediaPicker: React.FC<{
  label: string;
  value: string;
  accept: string;
  isVideo?: boolean;
  uploading: boolean;
  onChange: (val: string) => void;
  onUpload: (file: File | undefined) => void;
}> = ({ label, value, accept, isVideo, uploading, onChange, onUpload }) => (
  <div className="space-y-1.5">
    <label className="block text-xs font-semibold text-neutral-700">{label}</label>
    <div className="flex flex-col sm:flex-row gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          isVideo
            ? 'Paste YouTube / Vimeo / MP4 URL or upload video'
            : 'Paste image URL or upload photo'
        }
        className="flex-1 px-3 py-2 text-xs font-mono border border-neutral-300 rounded-lg bg-white focus:outline-none focus:border-[#D4AF37]"
      />
      <label
        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-[#111111] bg-[#D4AF37] hover:bg-[#EAD17A] rounded-lg whitespace-nowrap shrink-0 ${
          uploading ? 'opacity-65 cursor-wait' : 'cursor-pointer'
        }`}
      >
        {uploading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : isVideo ? (
          <Video className="w-3.5 h-3.5" />
        ) : (
          <Upload className="w-3.5 h-3.5" />
        )}
        <span>{uploading ? 'Uploading...' : isVideo ? 'Upload Video' : 'Upload Photo'}</span>
        <input
          type="file"
          accept={accept}
          disabled={uploading}
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            e.target.value = '';
            onUpload(picked);
          }}
        />
      </label>
    </div>
    {safeMediaUrl(value) && !isVideo && (
      <ImageWithFallback
        src={safeMediaUrl(value)}
        alt={label}
        className="h-16 w-24 object-cover rounded border border-neutral-200 mt-1"
        fallbackTitle="IMG"
      />
    )}
    {safeMediaUrl(value) && isVideo && (
      <div className="h-24 w-44 rounded border border-neutral-200 overflow-hidden bg-black mt-1">
        <SmartMediaVideo
          url={value}
          title={label}
          controls
          muted
          className="w-full h-full object-cover border-0"
        />
      </div>
    )}
  </div>
);
