import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import catalogData from '../shared/v10AssetCatalog.json';
import {
  SURFACE_PRESETS,
  canonicalSurfaceUrl,
  normalizeCleanMockupPreset,
} from './perspectiveEngine';

export const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
const STORAGE_SYNC_AT_KEY = 'v10_mockup_composer_last_catalog_sync_at';
const STORAGE_CACHE_KEY = 'v10_mockup_composer_5d_clean_cache_v2';
const FIRESTORE_STANDARD_MOCKUPS_BASE_URL =
  'https://firestore.googleapis.com/v1/projects/ai-tools-pro-smart/databases/(default)/documents/v8_standard_mockups';
const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|avi|mkv)$/i;
const FILLED_OR_IMAGES_MOCKUP_RE =
  /\b(COLLECTION OF IMAGES|SCENIC NATURE|NATURE & SCENIC|ALPINE & VALLEY|SURREAL WORLDS|MYTHIC LANDSCAPES|IMAGINATIVE CONCEPTS|COMMERCIAL PHOTOGRAPHY|CINEMATIC STOCK|BEFORE[ -]?AFTER|FILLED|POPULATED|PREMIUM DEVICE MOCKUPS)\b/i;

function isVideoUrl(url) {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (VIDEO_EXT_RE.test(trimmed.replace(/\?.*$/, ''))) return true;
  if (trimmed.includes('/video/upload/')) return true;
  return false;
}

function extractArrayUrls(fieldVal) {
  const vals = fieldVal?.arrayValue?.values;
  if (!Array.isArray(vals)) return [];
  const out = [];
  for (const v of vals) {
    if (typeof v?.stringValue === 'string' && v.stringValue.trim()) {
      out.push(v.stringValue.trim());
    } else if (v?.mapValue?.fields) {
      const mf = v.mapValue.fields;
      if ((mf.type?.stringValue || '').toLowerCase() === 'video') continue;
      const candidate =
        mf.url?.stringValue ||
        mf.src?.stringValue ||
        mf.imageUrl?.stringValue ||
        mf.previewUrl?.stringValue ||
        mf.thumb?.stringValue ||
        '';
      if (candidate.trim()) out.push(candidate.trim());
    }
  }
  return out.filter((u) => !isVideoUrl(u));
}

function extractAllPackageGalleryUrls(f) {
  const seen = new Set();
  const out = [];
  const arrayFields = [f.primeri, f.images, f.items, f.gallery, f.thumbnails, f.previewImages, f.media];
  for (const field of arrayFields) {
    for (const u of extractArrayUrls(field)) {
      const k = canonicalSurfaceUrl(u);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(u);
    }
  }
  return out;
}

function toFastWebp(url, width = 1600) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || VIDEO_EXT_RE.test(trimmed)) return '';
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/upload/')) return trimmed;
  const clean = trimmed.replace(
    /\/upload\/(?:f_[^/]+|q_[^/]+|w_[^/]+|c_[^/]+)(?:,[^/]+)*\//,
    '/upload/'
  );
  return clean.replace('/upload/', `/upload/f_webp,q_auto:good,w_${width}/`);
}

function classifyStandardMockupDoc(fields) {
  if (fields?.published?.booleanValue === false) return null;
  const fmt = (fields?.format?.stringValue || '').toUpperCase();
  const title = (fields?.nazivEn?.stringValue || '').toUpperCase();
  const cat = (fields?.kategorijaEn?.stringValue || '').toUpperCase();
  const hay = `${fmt} | ${cat} | ${title}`;

  if (
    hay.includes('VIDEO AD') ||
    hay.includes('MOTION AD') ||
    hay.includes('.MP4') ||
    hay.includes('.WEBM')
  ) {
    return null;
  }
  // STRICT: Block 4th tab `IMAGES` (`150MP UI/UX DESIGN`) & filled `150MP PREMIUM DEVICE MOCKUPS`
  if (fmt.includes('UI/UX') || fmt.includes('IMAGES') || fmt.includes('PREMIUM DEVICE MOCKUPS')) {
    return null;
  }
  if (FILLED_OR_IMAGES_MOCKUP_RE.test(hay)) {
    return null;
  }
  if (fmt.includes('BILLBOARD')) {
    return { key: 'billboards', category: 'BILLBOARDS', surfaceType: 'billboard' };
  }
  if (fmt.includes('EXECUTIVE PLAQUES') || fmt.includes('GLASS PLAQUE')) {
    return { key: 'glassPlaques', category: 'EXECUTIVE PLAQUES', surfaceType: 'glass' };
  }
  if (fmt.includes('WALL MOCKUPS')) {
    return { key: 'walls', category: 'WALL MOCKUPS', surfaceType: 'wall' };
  }
  if (fmt.includes('STANDARD DEVICE MOCKUPS')) {
    return { key: 'deviceMockups', category: 'DEVICE SCREENS', surfaceType: 'display' };
  }
  return null;
}

function parseFirestoreCleanMockups(docs) {
  const results = [];
  const seen = new Set();

  for (const doc of docs || []) {
    const f = doc.fields || {};
    const docId = doc.name?.split('/').pop() || 'bundle';
    const bucket = classifyStandardMockupDoc(f);
    if (!bucket) continue;

    const bundleTitle = (f.nazivEn?.stringValue || 'V10 Mockup Bundle').trim();
    const bundleCategory = (f.kategorijaEn?.stringValue || '').trim();
    const bundleVolume = (f.volTitle?.stringValue || f.volume?.stringValue || '').trim();
    const bundlePrice = (
      f.cena?.stringValue ||
      (f.price?.doubleValue != null ? String(f.price.doubleValue) : '') ||
      ''
    ).trim();

    // STRICT: NEVER pull pre-composited previewUrl / coverImage showcase banners
    const cover = f.previewUrl?.stringValue || '';
    const coverImage = f.coverImage?.stringValue || '';
    const coverKeys = new Set([canonicalSurfaceUrl(cover), canonicalSurfaceUrl(coverImage)].filter(Boolean));

    const primeri = extractAllPackageGalleryUrls(f);

    const cleanTitle =
      bundleTitle.replace(/^150MP\s+/i, '').replace(/^V10\s+/i, '').trim() || bundleTitle;
    const bundleLabel =
      bundleVolume && !cleanTitle.toUpperCase().includes(bundleVolume.toUpperCase())
        ? `${cleanTitle} · ${bundleVolume}`
        : cleanTitle;

    let thumbIdx = 0;
    for (const rawUrl of primeri) {
      const key = canonicalSurfaceUrl(rawUrl);
      if (!key || coverKeys.has(key) || seen.has(key)) continue;
      seen.add(key);

      const src = toFastWebp(rawUrl, 1600);
      const thumb = toFastWebp(rawUrl, 480);
      if (!src) continue;
      thumbIdx += 1;

      results.push(
        normalizeCleanMockupPreset({
          id: `live-${bucket.key.slice(0, 4)}-${docId.slice(0, 10).toLowerCase()}-${thumbIdx}`,
          label: `${cleanTitle} #${String(thumbIdx).padStart(2, '0')}`,
          bundle: bundleLabel,
          bundleId: docId,
          bundleCategory,
          bundlePrice: bundlePrice || undefined,
          category: bucket.category,
          categoryKey: bucket.key,
          surfaceType: bucket.surfaceType,
          src,
          thumb,
          source: 'firestore-live',
          stockRoute: '/standard-mockup',
          isCleanBlank: true,
          isStockVault: true,
        })
      );
    }
  }

  return results;
}

function readStoredNumber(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function readStoredDynamicItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => normalizeCleanMockupPreset(item)).filter((item) => Boolean(item?.src));
  } catch {
    return [];
  }
}

/**
 * Automated 5-Day Live Catalog Refresh Hook (`useFiveDayMockupCatalogSync`)
 * - Tracks `lastCatalogSyncAt` in localStorage (`FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000`).
 * - Whenever 5 days have elapsed (or when triggered manually via `syncNow()`),
 *   fetches live Firestore `v8_standard_mockups`, filters out pre-composited demo
 *   showcase hero covers, and merges any newly published clean Billboard Mockups,
 *   Wall Mockups, and Glass Plaques + bundle purchase metadata into Studio #5.
 */
export function useFiveDayMockupCatalogSync({ onSynced } = {}) {
  const staticSyncIso = catalogData?.cleanStandardMockups?.syncedAt || catalogData?.generatedAt || '';
  const staticSyncMs = staticSyncIso ? Date.parse(staticSyncIso) || 0 : 0;

  const [lastCatalogSyncAt, setLastCatalogSyncAt] = useState(() => {
    const stored = readStoredNumber(STORAGE_SYNC_AT_KEY);
    return stored || staticSyncMs || 0;
  });
  const [liveDiscovered, setLiveDiscovered] = useState(() => readStoredDynamicItems());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [newOffersCount, setNewOffersCount] = useState(0);
  const syncingRef = useRef(false);

  const staticKeySet = useMemo(
    () => new Set(SURFACE_PRESETS.map((s) => canonicalSurfaceUrl(s.src))),
    []
  );

  const surfaces = useMemo(() => {
    const seen = new Set();
    const merged = [];

    // Put newly discovered live clean mockups first (tagged `isNewOffer: true`) so new offers appear immediately
    for (const item of liveDiscovered) {
      const key = canonicalSurfaceUrl(item.src);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push({
        ...item,
        isNewOffer: !staticKeySet.has(key),
      });
    }

    for (const preset of SURFACE_PRESETS) {
      const key = canonicalSurfaceUrl(preset.src);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push(preset);
    }

    return merged;
  }, [liveDiscovered, staticKeySet]);

  const syncNow = useCallback(
    async ({ manual = false } = {}) => {
      if (syncingRef.current) return null;
      syncingRef.current = true;
      setIsSyncing(true);
      setSyncError('');
      try {
        const allDocs = [];
        let pageToken = '';
        let pages = 0;
        do {
          const url = `${FIRESTORE_STANDARD_MOCKUPS_BASE_URL}?pageSize=300${
            pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''
          }`;
          const res = await fetch(url, {
            signal: AbortSignal.timeout(15000),
          });
          if (!res.ok) throw new Error(`Catalog HTTP ${res.status}`);
          const json = await res.json();
          allDocs.push(...(json.documents || []));
          pageToken = json.nextPageToken || '';
          pages += 1;
        } while (pageToken && pages < 15);
        const freshClean = parseFirestoreCleanMockups(allDocs);

        const newlyAdded = freshClean.filter((item) => !staticKeySet.has(canonicalSurfaceUrl(item.src)));
        const now = Date.now();

        setLiveDiscovered(newlyAdded);
        setNewOffersCount(newlyAdded.length);
        setLastCatalogSyncAt(now);

        try {
          window.localStorage.setItem(STORAGE_SYNC_AT_KEY, String(now));
          window.localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(newlyAdded));
        } catch {
          // Ignore storage quota errors in private browsing
        }

        const summary = {
          totalLive: freshClean.length,
          newlyDiscovered: newlyAdded.length,
          syncedAt: now,
          manual,
        };
        if (onSynced) onSynced(summary);
        return summary;
      } catch (err) {
        const msg = err?.message || 'Catalog sync offline';
        setSyncError(msg);
        return null;
      } finally {
        syncingRef.current = false;
        setIsSyncing(false);
      }
    },
    [onSynced, staticKeySet]
  );

  // Automatic 5-day elapsed check on studio mount
  useEffect(() => {
    const stored = readStoredNumber(STORAGE_SYNC_AT_KEY);
    const effectiveLast = stored || staticSyncMs || 0;
    const elapsed = Date.now() - effectiveLast;
    if (!effectiveLast || elapsed >= FIVE_DAYS_MS) {
      const timer = window.setTimeout(() => {
        syncNow({ manual: false });
      }, 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [staticSyncMs, syncNow]);

  const [nextSyncInDays, setNextSyncInDays] = useState(5);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!lastCatalogSyncAt) {
        setNextSyncInDays(0);
        return;
      }
      const remaining = Math.max(0, lastCatalogSyncAt + FIVE_DAYS_MS - Date.now());
      setNextSyncInDays(Math.max(0, Math.ceil(remaining / (24 * 60 * 60 * 1000))));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [lastCatalogSyncAt]);

  return {
    surfaces,
    isSyncing,
    syncError,
    lastCatalogSyncAt,
    nextSyncInDays,
    newOffersCount,
    syncNow,
  };
}
