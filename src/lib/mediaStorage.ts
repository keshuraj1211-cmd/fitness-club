import { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

const CLOUD_MEDIA_PREFIX = 'media://';
const CLOUD_MEDIA_ID_RE = /^[a-zA-Z0-9_-]{4,80}$/;
const MAX_IMAGE_DATA_URL_LEN = 850_000;
const CHUNK_CHAR_SIZE = 600_000; // ~450 KB binary per Firestore chunk doc
const MAX_CLOUD_VIDEO_BYTES = 5_000_000; // ~5 MB max for permanent chunked cloud video

// In-memory resolved cache so every image/video loads once per tab session
const resolvedCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

export function isCloudMediaUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed.startsWith(CLOUD_MEDIA_PREFIX)) return false;
  const id = trimmed.slice(CLOUD_MEDIA_PREFIX.length);
  return CLOUD_MEDIA_ID_RE.test(id);
}

export function extractCloudMediaId(url: string): string | null {
  if (!isCloudMediaUrl(url)) return null;
  return url.trim().slice(CLOUD_MEDIA_PREFIX.length);
}

function makeMediaId(kind: 'img' | 'vid'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${kind}_${Date.now().toString(36)}_${rand}`;
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(blob);
  });
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode image.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Optimizes an uploaded image so it always fits cleanly inside a single Firestore
 * mediaAssets document (< 850 KB base64) while staying crisp across phones & desktops.
 */
async function compressImageToDataUrl(
  file: File
): Promise<{ dataUrl: string; mimeType: string; approxBytes: number }> {
  // Keep small animated GIFs or already-compact WebP/JPEG as-is if they fit
  if (file.type === 'image/gif' && file.size <= 550_000) {
    const direct = await readBlobAsDataUrl(file);
    if (direct.length <= MAX_IMAGE_DATA_URL_LEN) {
      return { dataUrl: direct, mimeType: 'image/gif', approxBytes: file.size };
    }
  }

  try {
    const img = await loadImageFromFile(file);
    const strategies: { maxDim: number; quality: number; mime: string }[] = [
      { maxDim: 1280, quality: 0.82, mime: 'image/webp' },
      { maxDim: 1280, quality: 0.72, mime: 'image/jpeg' },
      { maxDim: 1024, quality: 0.68, mime: 'image/jpeg' },
      { maxDim: 800, quality: 0.6, mime: 'image/jpeg' },
    ];

    for (const s of strategies) {
      const scale = Math.min(1, s.maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
      const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      if (s.mime === 'image/jpeg') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL(s.mime, s.quality);
      if (dataUrl.startsWith(`data:${s.mime};base64,`) && dataUrl.length <= MAX_IMAGE_DATA_URL_LEN) {
        const approxBytes = Math.round((dataUrl.length * 3) / 4);
        return { dataUrl, mimeType: s.mime, approxBytes };
      }
    }
  } catch {
    // Fall through to raw check
  }

  const raw = await readBlobAsDataUrl(file);
  if (raw.length <= MAX_IMAGE_DATA_URL_LEN) {
    return {
      dataUrl: raw,
      mimeType: file.type || 'image/jpeg',
      approxBytes: Math.round((raw.length * 3) / 4),
    };
  }
  throw new Error('Image is too large to optimize for cloud storage.');
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const step = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += step) {
    const slice = bytes.subarray(i, i + step);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function uploadImageToCloud(file: File): Promise<string> {
  if (!auth.currentUser) {
    throw new Error('Cloud sync not connected.');
  }
  const { dataUrl, mimeType, approxBytes } = await compressImageToDataUrl(file);
  const mediaId = makeMediaId('img');
  await setDoc(doc(db, 'mediaAssets', mediaId), {
    mimeType,
    kind: 'image',
    dataUrl,
    chunkCount: 0,
    sizeBytes: Math.max(1, approxBytes),
    createdAt: serverTimestamp(),
  });
  const refUrl = `${CLOUD_MEDIA_PREFIX}${mediaId}`;
  resolvedCache.set(refUrl, dataUrl);
  return refUrl;
}

export async function uploadVideoToCloud(file: File): Promise<string> {
  if (!auth.currentUser) {
    throw new Error('Cloud sync not connected.');
  }
  if (file.size > MAX_CLOUD_VIDEO_BYTES) {
    throw new Error('Video exceeds 5 MB permanent cloud limit.');
  }
  const mimeType =
    file.type && /^video\/[a-zA-Z0-9.+-]+$/.test(file.type)
      ? file.type
      : 'video/mp4';

  const buffer = await file.arrayBuffer();
  const fullBase64 = arrayBufferToBase64(buffer);
  const chunkCount = Math.ceil(fullBase64.length / CHUNK_CHAR_SIZE);
  if (chunkCount < 1 || chunkCount > 12) {
    throw new Error('Video exceeds chunk count limit for cloud storage.');
  }

  const mediaId = makeMediaId('vid');
  // Create parent metadata document first (required by Firestore Master Gate rules)
  await setDoc(doc(db, 'mediaAssets', mediaId), {
    mimeType,
    kind: 'video',
    chunkCount,
    sizeBytes: Math.max(1, file.size),
    createdAt: serverTimestamp(),
  });

  // Upload ordered chunks
  for (let i = 0; i < chunkCount; i++) {
    const start = i * CHUNK_CHAR_SIZE;
    const chunkData = fullBase64.slice(start, start + CHUNK_CHAR_SIZE);
    await setDoc(doc(db, 'mediaAssets', mediaId, 'chunks', `chunk_${i}`), {
      index: i,
      data: chunkData,
    });
  }

  const refUrl = `${CLOUD_MEDIA_PREFIX}${mediaId}`;
  const blobUrl = URL.createObjectURL(new Blob([buffer], { type: mimeType }));
  resolvedCache.set(refUrl, blobUrl);
  return refUrl;
}

export async function resolveCloudMediaUrl(rawUrl: string): Promise<string> {
  const trimmed = (rawUrl || '').trim();
  const mediaId = extractCloudMediaId(trimmed);
  if (!mediaId) return trimmed;

  const cached = resolvedCache.get(trimmed);
  if (cached) return cached;

  const inflight = inflightCache.get(trimmed);
  if (inflight) return inflight;

  const task = (async () => {
    try {
      const metaSnap = await getDoc(doc(db, 'mediaAssets', mediaId));
      if (!metaSnap.exists()) return '';
      const meta = metaSnap.data() as {
        mimeType?: string;
        kind?: 'image' | 'video';
        dataUrl?: string;
        chunkCount?: number;
      };

      if (meta.dataUrl && typeof meta.dataUrl === 'string') {
        resolvedCache.set(trimmed, meta.dataUrl);
        return meta.dataUrl;
      }

      const chunkCount = typeof meta.chunkCount === 'number' ? meta.chunkCount : 0;
      if (chunkCount <= 0 || chunkCount > 12) return '';

      const chunkSnaps = await Promise.all(
        Array.from({ length: chunkCount }, (_, i) =>
          getDoc(doc(db, 'mediaAssets', mediaId, 'chunks', `chunk_${i}`))
        )
      );

      let combined = '';
      for (const snap of chunkSnaps) {
        if (!snap.exists()) return '';
        const chunk = snap.data() as { data?: string };
        if (typeof chunk.data !== 'string') return '';
        combined += chunk.data;
      }

      const bytes = base64ToUint8Array(combined);
      const mime = meta.mimeType || (meta.kind === 'video' ? 'video/mp4' : 'image/jpeg');
      const blobUrl = URL.createObjectURL(new Blob([bytes.buffer as ArrayBuffer], { type: mime }));
      resolvedCache.set(trimmed, blobUrl);
      return blobUrl;
    } catch (err) {
      console.warn('Could not load cloud media asset:', mediaId, err);
      return '';
    } finally {
      inflightCache.delete(trimmed);
    }
  })();

  inflightCache.set(trimmed, task);
  return task;
}

export function useResolvedMediaUrl(rawUrl: string): {
  resolvedUrl: string;
  loading: boolean;
} {
  const trimmed = (rawUrl || '').trim();
  const isCloud = isCloudMediaUrl(trimmed);
  const [resolvedUrl, setResolvedUrl] = useState<string>(() => {
    if (!isCloud) return trimmed;
    return resolvedCache.get(trimmed) || '';
  });
  const [loading, setLoading] = useState<boolean>(() => {
    if (!isCloud) return false;
    return !resolvedCache.has(trimmed);
  });

  useEffect(() => {
    let active = true;
    if (!isCloud) {
      setResolvedUrl(trimmed);
      setLoading(false);
      return;
    }

    const cached = resolvedCache.get(trimmed);
    if (cached) {
      setResolvedUrl(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    setResolvedUrl('');
    void resolveCloudMediaUrl(trimmed).then((url) => {
      if (!active) return;
      setResolvedUrl(url);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [trimmed, isCloud]);

  return { resolvedUrl, loading };
}
