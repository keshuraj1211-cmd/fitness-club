import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc, deleteDoc } from 'firebase/firestore';
import { DEFAULT_SITE_CONFIG, SiteColors, SiteConfig } from '../data/defaultSiteConfig';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';
import {
  isCloudMediaUrl,
  uploadImageToCloud,
  uploadVideoToCloud,
} from '../lib/mediaStorage';

export interface GymTimingsState {
  weekdaysOpen: string;
  weekdaysClose: string;
  sundayOpen: string;
  sundayClose: string;
}

interface SiteConfigContextValue {
  config: SiteConfig;
  loadingConfig: boolean;
  timings: GymTimingsState;
  adminToken: string | null;
  adminUsername: string | null;
  firebaseUser: User | null;
  authReady: boolean;
  cloudConnected: boolean;
  cloudSyncError: string;
  setAdminSession: (token: string, username: string) => void;
  clearAdminSession: () => void;
  connectCloudSync: () => Promise<{
    ok: boolean;
    idToken?: string;
    email?: string | null;
    error?: string;
  }>;
  disconnectCloudSync: () => Promise<void>;
  applyThemeColors: (colors: SiteColors) => void;
  saveConfig: (
    nextConfig: SiteConfig
  ) => Promise<{ ok: boolean; savedToCloud?: boolean; error?: string }>;
  resetConfig: () => Promise<{ ok: boolean; error?: string }>;
  saveTimings: (
    nextTimings: GymTimingsState
  ) => Promise<{ ok: boolean; savedToCloud?: boolean; error?: string }>;
  uploadMedia: (file: File) => Promise<{
    ok: boolean;
    url?: string;
    savedToCloud?: boolean;
    notice?: string;
    error?: string;
  }>;
}

const DEFAULT_TIMINGS: GymTimingsState = {
  weekdaysOpen: '',
  weekdaysClose: '',
  sundayOpen: '',
  sundayClose: '',
};

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

function mergeConfig(base: SiteConfig, override: Partial<SiteConfig> | null): SiteConfig {
  if (!override || typeof override !== 'object') return base;
  return {
    brand: { ...base.brand, ...(override.brand || {}) },
    colors: { ...base.colors, ...(override.colors || {}) },
    home: {
      ...base.home,
      ...(override.home || {}),
      highlights: Array.isArray(override.home?.highlights)
        ? override.home.highlights
        : base.home.highlights,
      whyPoints: Array.isArray(override.home?.whyPoints)
        ? override.home.whyPoints
        : base.home.whyPoints,
      tourChapters: Array.isArray(override.home?.tourChapters)
        ? override.home.tourChapters
        : base.home.tourChapters,
    },
    about: {
      ...base.about,
      ...(override.about || {}),
      welcomeHighlights: Array.isArray(override.about?.welcomeHighlights)
        ? override.about.welcomeHighlights
        : base.about.welcomeHighlights,
      whyCards: Array.isArray(override.about?.whyCards)
        ? override.about.whyCards
        : base.about.whyCards,
    },
    coursesPage: {
      ...base.coursesPage,
      ...(override.coursesPage || {}),
      whyCards: Array.isArray(override.coursesPage?.whyCards)
        ? override.coursesPage.whyCards
        : base.coursesPage.whyCards,
    },
    galleryPage: { ...base.galleryPage, ...(override.galleryPage || {}) },
    contactPage: { ...base.contactPage, ...(override.contactPage || {}) },
    trainers: Array.isArray(override.trainers) ? override.trainers : base.trainers,
    courses: Array.isArray(override.courses) ? override.courses : base.courses,
    gallery: Array.isArray(override.gallery) ? override.gallery : base.gallery,
  };
}

export function safeMediaUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (isCloudMediaUrl(trimmed)) {
    return trimmed;
  }
  if (
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/uploads/')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function isValidHexColor(val: string): boolean {
  return /^#[0-9A-Fa-f]{3,8}$/.test((val || '').trim());
}

function prepareFirestorePayload(cfg: SiteConfig) {
  const fallbackColors = DEFAULT_SITE_CONFIG.colors;
  const cleanColors: SiteColors = {
    primaryBlack: isValidHexColor(cfg.colors.primaryBlack)
      ? cfg.colors.primaryBlack.trim()
      : fallbackColors.primaryBlack,
    darkSurface: isValidHexColor(cfg.colors.darkSurface)
      ? cfg.colors.darkSurface.trim()
      : fallbackColors.darkSurface,
    goldAccent: isValidHexColor(cfg.colors.goldAccent)
      ? cfg.colors.goldAccent.trim()
      : fallbackColors.goldAccent,
    goldHover: isValidHexColor(cfg.colors.goldHover)
      ? cfg.colors.goldHover.trim()
      : fallbackColors.goldHover,
    pageBg: isValidHexColor(cfg.colors.pageBg)
      ? cfg.colors.pageBg.trim()
      : fallbackColors.pageBg,
    cardBg: isValidHexColor(cfg.colors.cardBg)
      ? cfg.colors.cardBg.trim()
      : fallbackColors.cardBg,
    headingColor: isValidHexColor(cfg.colors.headingColor)
      ? cfg.colors.headingColor.trim()
      : fallbackColors.headingColor,
    bodyTextColor: isValidHexColor(cfg.colors.bodyTextColor)
      ? cfg.colors.bodyTextColor.trim()
      : fallbackColors.bodyTextColor,
    darkTextColor: isValidHexColor(cfg.colors.darkTextColor)
      ? cfg.colors.darkTextColor.trim()
      : fallbackColors.darkTextColor,
  };

  const cleanBrand = {
    ...cfg.brand,
    name: (cfg.brand.name || '').trim() || DEFAULT_SITE_CONFIG.brand.name,
  };

  return {
    brand: cleanBrand,
    colors: cleanColors,
    home: cfg.home,
    about: cfg.about,
    coursesPage: cfg.coursesPage,
    galleryPage: cfg.galleryPage,
    contactPage: cfg.contactPage,
    trainers: cfg.trainers.slice(0, 25),
    courses: cfg.courses.slice(0, 40),
    gallery: cfg.gallery.slice(0, 80),
  };
}

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [timings, setTimings] = useState<GymTimingsState>(DEFAULT_TIMINGS);
  const [loadingConfig, setLoadingConfig] = useState(true);
  // Session token held strictly in JS memory
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState('');

  const applyThemeColors = useCallback((colors: SiteColors) => {
    const root = document.documentElement;
    if (isValidHexColor(colors.primaryBlack))
      root.style.setProperty('--fc-primary', colors.primaryBlack);
    if (isValidHexColor(colors.darkSurface))
      root.style.setProperty('--fc-surface', colors.darkSurface);
    if (isValidHexColor(colors.goldAccent))
      root.style.setProperty('--fc-gold', colors.goldAccent);
    if (isValidHexColor(colors.goldHover))
      root.style.setProperty('--fc-gold-hover', colors.goldHover);
    if (isValidHexColor(colors.pageBg))
      root.style.setProperty('--fc-canvas', colors.pageBg);
    if (isValidHexColor(colors.cardBg))
      root.style.setProperty('--fc-card', colors.cardBg);
    if (isValidHexColor(colors.headingColor))
      root.style.setProperty('--fc-heading', colors.headingColor);
    if (isValidHexColor(colors.bodyTextColor))
      root.style.setProperty('--fc-body', colors.bodyTextColor);
    if (isValidHexColor(colors.darkTextColor))
      root.style.setProperty('--fc-on-dark', colors.darkTextColor);
  }, []);

  // Track Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Initial server fallback read + Live Firestore real-time subscription
  useEffect(() => {
    let mounted = true;
    let hasFirestoreData = false;

    fetch('/api/site-config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && !hasFirestoreData && data?.ok && data.config) {
          setConfig(mergeConfig(DEFAULT_SITE_CONFIG, data.config));
        }
      })
      .catch(() => {
        // Fallback safely
      })
      .finally(() => {
        if (mounted) setLoadingConfig(false);
      });

    fetch('/api/timings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.ok && data.timings) {
          setTimings(data.timings);
        }
      })
      .catch(() => {
        // Fallback safely
      });

    const siteDocPath = 'siteContent/live';
    const unsubscribeSite = onSnapshot(
      doc(db, 'siteContent', 'live'),
      (snap) => {
        if (!mounted) return;
        if (snap.exists()) {
          hasFirestoreData = true;
          const raw = snap.data() as Partial<SiteConfig>;
          setConfig(mergeConfig(DEFAULT_SITE_CONFIG, raw));
        }
        setLoadingConfig(false);
      },
      (error) => {
        console.warn('Firestore siteContent sync error:', error.message);
      }
    );

    const unsubscribeTimings = onSnapshot(
      doc(db, 'gymTimings', 'hours'),
      (snap) => {
        if (!mounted) return;
        if (snap.exists()) {
          const raw = snap.data() as Partial<GymTimingsState>;
          setTimings({
            weekdaysOpen: raw.weekdaysOpen || '',
            weekdaysClose: raw.weekdaysClose || '',
            sundayOpen: raw.sundayOpen || '',
            sundayClose: raw.sundayClose || '',
          });
        }
      },
      (error) => {
        console.warn(`Firestore ${siteDocPath} timings sync error:`, error.message);
      }
    );

    return () => {
      mounted = false;
      unsubscribeSite();
      unsubscribeTimings();
    };
  }, []);

  useEffect(() => {
    applyThemeColors(config.colors);
  }, [config.colors, applyThemeColors]);

  const setAdminSession = useCallback((token: string, username: string) => {
    setAdminToken(token);
    setAdminUsername(username);
  }, []);

  const clearAdminSession = useCallback(() => {
    setAdminToken(null);
    setAdminUsername(null);
  }, []);

  const connectCloudSync = useCallback(async (): Promise<{
    ok: boolean;
    idToken?: string;
    email?: string | null;
    error?: string;
  }> => {
    setCloudSyncError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      return { ok: true, idToken, email: result.user.email };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in with Google.';
      setCloudSyncError(message);
      return { ok: false, error: message };
    }
  }, []);

  const disconnectCloudSync = useCallback(async (): Promise<void> => {
    await signOut(auth);
  }, []);

  const saveConfig = useCallback(
    async (
      nextConfig: SiteConfig
    ): Promise<{ ok: boolean; savedToCloud?: boolean; error?: string }> => {
      if (!adminToken && !auth.currentUser) {
        return { ok: false, error: 'Please sign in as admin first.' };
      }

      const sanitizedPayload = prepareFirestorePayload(nextConfig);
      const mergedNext: SiteConfig = {
        ...nextConfig,
        brand: sanitizedPayload.brand,
        colors: sanitizedPayload.colors,
      };

      // Update live UI state immediately
      setConfig(mergedNext);

      let serverOk = false;
      let serverError = '';
      if (adminToken) {
        try {
          const res = await fetch('/api/admin/site-config', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ config: mergedNext }),
          });
          const data = (await res.json().catch(() => null)) as {
            ok?: boolean;
            error?: string;
          } | null;
          if (res.ok && data?.ok) {
            serverOk = true;
          } else {
            if (res.status === 401) clearAdminSession();
            serverError = data?.error || 'Failed to save to local server.';
          }
        } catch {
          serverError = 'Network error while saving to server.';
        }
      }

      let savedToCloud = false;
      if (auth.currentUser) {
        const path = 'siteContent/live';
        try {
          await setDoc(doc(db, 'siteContent', 'live'), {
            ...sanitizedPayload,
            updatedAt: serverTimestamp(),
          });
          savedToCloud = true;
          setCloudSyncError('');
        } catch (error) {
          const msg =
            error instanceof Error ? error.message : 'Cloud sync permission denied.';
          setCloudSyncError(msg);
          try {
            handleFirestoreError(error, OperationType.WRITE, path);
          } catch {
            // Surface clean error below if server also failed
          }
          if (!serverOk) {
            return {
              ok: false,
              savedToCloud: false,
              error:
                'Cloud sync permission denied. Please connect with your admin Google account.',
            };
          }
        }
      }

      if (!serverOk && !savedToCloud) {
        return { ok: false, savedToCloud: false, error: serverError || 'Save failed.' };
      }

      return { ok: true, savedToCloud };
    },
    [adminToken, clearAdminSession]
  );

  const resetConfig = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    if (!adminToken && !auth.currentUser) {
      return { ok: false, error: 'Please sign in as admin first.' };
    }
    if (adminToken) {
      try {
        const res = await fetch('/api/admin/reset-config', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (!res.ok && res.status === 401) {
          clearAdminSession();
        }
      } catch {
        // Ignore if server unavailable
      }
    }
    if (auth.currentUser) {
      try {
        await deleteDoc(doc(db, 'siteContent', 'live'));
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.DELETE, 'siteContent/live');
        } catch {
          return { ok: false, error: 'Failed to reset cloud configuration.' };
        }
      }
    }
    setConfig(DEFAULT_SITE_CONFIG);
    return { ok: true };
  }, [adminToken, clearAdminSession]);

  const saveTimings = useCallback(
    async (
      nextTimings: GymTimingsState
    ): Promise<{ ok: boolean; savedToCloud?: boolean; error?: string }> => {
      if (!adminToken && !auth.currentUser) {
        return { ok: false, error: 'Please sign in as admin first.' };
      }

      setTimings(nextTimings);
      let serverOk = false;

      if (adminToken) {
        try {
          const res = await fetch('/api/timings', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify(nextTimings),
          });
          if (res.ok) serverOk = true;
        } catch {
          // Continue to cloud save
        }
      }

      let savedToCloud = false;
      if (auth.currentUser) {
        try {
          await setDoc(doc(db, 'gymTimings', 'hours'), {
            weekdaysOpen: nextTimings.weekdaysOpen.trim().slice(0, 40),
            weekdaysClose: nextTimings.weekdaysClose.trim().slice(0, 40),
            sundayOpen: nextTimings.sundayOpen.trim().slice(0, 40),
            sundayClose: nextTimings.sundayClose.trim().slice(0, 40),
            updatedAt: serverTimestamp(),
          });
          savedToCloud = true;
        } catch (error) {
          try {
            handleFirestoreError(error, OperationType.WRITE, 'gymTimings/hours');
          } catch {
            if (!serverOk) {
              return { ok: false, error: 'Failed to save timings to cloud.' };
            }
          }
        }
      }

      return { ok: serverOk || savedToCloud, savedToCloud };
    },
    [adminToken]
  );

  const uploadMedia = useCallback(
    async (
      file: File
    ): Promise<{
      ok: boolean;
      url?: string;
      savedToCloud?: boolean;
      notice?: string;
      error?: string;
    }> => {
      if (!adminToken && !auth.currentUser) {
        return { ok: false, error: 'Please sign in as admin first.' };
      }
      if (file.size > 35 * 1024 * 1024) {
        return { ok: false, error: 'File must be under 35 MB.' };
      }

      const fileExt = (file.name.split('.').pop() || '').toLowerCase();
      const isImage =
        file.type.startsWith('image/') ||
        ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'].includes(fileExt);
      const isVideo =
        file.type.startsWith('video/') ||
        ['mp4', 'webm', 'mov', 'm4v'].includes(fileExt);

      // 1. Permanent Cloud Upload for Images & Videos <= 5 MB when Cloud Sync is connected
      if (auth.currentUser) {
        if (isImage) {
          try {
            const cloudUrl = await uploadImageToCloud(file);
            return {
              ok: true,
              url: cloudUrl,
              savedToCloud: true,
              notice: 'Photo permanently saved to cloud — visible on all browsers & phones!',
            };
          } catch (cloudErr) {
            console.warn('Cloud image upload fallback to server:', cloudErr);
          }
        } else if (isVideo && file.size <= 5_000_000) {
          try {
            const cloudUrl = await uploadVideoToCloud(file);
            return {
              ok: true,
              url: cloudUrl,
              savedToCloud: true,
              notice: 'Video permanently saved to cloud — plays on all browsers & phones!',
            };
          } catch (cloudErr) {
            console.warn('Cloud video upload fallback to server:', cloudErr);
          }
        }
      }

      // 2. Fallback / Large Video Server Binary Upload (up to 35 MB)
      if (!adminToken) {
        return {
          ok: false,
          error: isVideo
            ? 'Video is larger than 5 MB for direct cloud storage. Paste a YouTube/Vimeo/MP4 link or compress under 5 MB.'
            : 'Please connect Google Cloud Sync or sign in again to upload.',
        };
      }

      try {
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${adminToken}`,
            'Content-Type': 'application/octet-stream',
            'X-Mime-Type': file.type || 'application/octet-stream',
            'X-File-Ext': fileExt,
          },
          body: file,
        });
        const payload = (await res.json().catch(() => null)) as {
          ok?: boolean;
          url?: string;
          error?: string;
        } | null;
        if (!res.ok || !payload?.ok || !payload.url) {
          return { ok: false, error: payload?.error || 'Upload failed.' };
        }
        const notice = isVideo && file.size > 5_000_000
          ? 'Video uploaded to live server (over 5 MB). For permanent playback across all restarts & Shared URL, use a YouTube/Vimeo/MP4 link or clip under 5 MB.'
          : auth.currentUser
            ? 'Media uploaded and saved to live website.'
            : 'Media uploaded to current server. Connect Google Cloud Sync to save permanently on all browsers.';
        return { ok: true, url: payload.url, savedToCloud: false, notice };
      } catch {
        return { ok: false, error: 'Network error during upload.' };
      }
    },
    [adminToken]
  );

  return (
    <SiteConfigContext.Provider
      value={{
        config,
        loadingConfig,
        timings,
        adminToken,
        adminUsername,
        firebaseUser,
        authReady,
        cloudConnected: Boolean(firebaseUser),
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
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
};

export function useSiteConfig(): SiteConfigContextValue {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error('useSiteConfig must be used inside SiteConfigProvider');
  }
  return ctx;
}
