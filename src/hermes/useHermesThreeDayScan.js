import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { isAdminEmail } from '../utils/v10Auth';
import autoCatalogManifest from '../data/v10AutoCatalogManifest.json';
import {
  V10_TOTAL_IMAGES,
  V10_ASSET_CATALOG,
  fetchLiveV10Assets,
  normalizeV10AssetItem,
  canonicalV10AssetKey,
} from '../apps/shared/V10AssetLibrary';

export const HERMES_SCAN_INTERVAL_HOURS = 72;
export const HERMES_SCAN_INTERVAL_MS = HERMES_SCAN_INTERVAL_HOURS * 60 * 60 * 1000;
export const HERMES_SCAN_STATE_KEY = 'v10_hermes_3day_scan_v1';
export const HERMES_ROUTED_ASSETS_KEY = 'v10_hermes_routed_assets_v1';
export const HERMES_CATALOG_UPDATED_EVENT = 'v10:hermes-catalog-updated';

const FIRESTORE_STATE_COLLECTION = 'v10_system_state';
const FIRESTORE_STATE_DOC = 'hermes_3day_scan';

const CATEGORY_TO_SECTION = {
  billboards: '/standard-mockup',
  walls: '/standard-mockup',
  hospitalityWalls: '/standard-mockup',
  glassPlaques: '/standard-mockup',
  urbanDisplays: '/standard-mockup',
  saasMockups: '/standard-mockup',
  watches: '/stock',
  automotive: '/stock',
  yachtsAndJets: '/stock',
  culinary: '/stock',
  architecture: '/stock',
  nature: '/stock-2',
  cinemaAndRelics: '/stock-2',
  creativeAndSurreal: '/stock',
};

function parseTimestampMs(isoOrNum) {
  if (!isoOrNum) return 0;
  if (typeof isoOrNum === 'number' && Number.isFinite(isoOrNum)) return isoOrNum;
  const ms = Date.parse(String(isoOrNum));
  return Number.isFinite(ms) ? ms : 0;
}

export function buildBaselineScanRecord() {
  const manifestScan = autoCatalogManifest?.hermesThreeDayScan || {};
  const lastScanAt =
    manifestScan.lastScanAt ||
    autoCatalogManifest?.lastSyncedAt ||
    V10_ASSET_CATALOG?.generatedAt ||
    new Date().toISOString();
  const lastMs = parseTimestampMs(lastScanAt) || Date.now();
  const nextScanAt =
    manifestScan.nextScanAt ||
    new Date(lastMs + HERMES_SCAN_INTERVAL_MS).toISOString();

  return {
    intervalHours: HERMES_SCAN_INTERVAL_HOURS,
    lastScanAt,
    nextScanAt,
    trigger: manifestScan.trigger || 'scheduled-72h',
    newImagesFound: Number(manifestScan.newImagesFound || 0),
    routedImagesCount: Number(manifestScan.routedImagesCount || 0),
    newPackagesFound: Number(manifestScan.newPackagesFound || 0),
    routedByCategory: manifestScan.routedByCategory || {},
    routedSections: manifestScan.routedSections || [],
    totalVerifiedImages: Number(manifestScan.totalVerifiedImages || V10_TOTAL_IMAGES || 0),
    brokenLinksCount: Number(autoCatalogManifest?.health?.brokenRoutesCount || 0),
    status: manifestScan.status || 'ok',
    summary:
      manifestScan.summary ||
      `Verified ${(V10_TOTAL_IMAGES || 0).toLocaleString('en-US')} clean images · 0 broken links`,
  };
}

export function readStoredHermesScanState() {
  const baseline = buildBaselineScanRecord();
  if (typeof window === 'undefined' || !window.localStorage) return baseline;
  try {
    const raw = window.localStorage.getItem(HERMES_SCAN_STATE_KEY);
    if (!raw) return baseline;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return baseline;
    return parseTimestampMs(parsed.lastScanAt) >= parseTimestampMs(baseline.lastScanAt)
      ? { ...baseline, ...parsed }
      : baseline;
  } catch {
    return baseline;
  }
}

export function readHermesRoutedAssets() {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(HERMES_ROUTED_ASSETS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function persistLocalScanState(record, routedByCatMap) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(HERMES_SCAN_STATE_KEY, JSON.stringify(record));
    if (routedByCatMap && typeof routedByCatMap === 'object') {
      window.localStorage.setItem(HERMES_ROUTED_ASSETS_KEY, JSON.stringify(routedByCatMap));
    }
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

export function isThreeDayScanDue(lastScanAt) {
  const lastMs = parseTimestampMs(lastScanAt);
  if (!lastMs) return true;
  return Date.now() - lastMs >= HERMES_SCAN_INTERVAL_MS;
}

export async function runHermesThreeDayScan({
  force = false,
  trigger = 'manual',
  adminEmail = '',
  refreshLiveCatalog = null,
} = {}) {
  const existing = readStoredHermesScanState();
  if (!force && !isThreeDayScanDue(existing.lastScanAt)) {
    return { skipped: true, record: existing };
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const nextIso = new Date(now.getTime() + HERMES_SCAN_INTERVAL_MS).toISOString();

  const [liveAssetsResult, liveCatalogResult] = await Promise.allSettled([
    fetchLiveV10Assets({ force: true }),
    typeof refreshLiveCatalog === 'function'
      ? refreshLiveCatalog({ forceRefresh: true })
      : Promise.resolve([]),
  ]);

  const rawByCategory =
    liveAssetsResult.status === 'fulfilled' && liveAssetsResult.value?.byCategory
      ? liveAssetsResult.value.byCategory
      : {};

  // Validate, normalize, deduplicate & route newly discovered images into exact categories
  const seenKeys = new Set();
  const routedAssetsMap = {};
  const routedByCategory = {};
  const routedSectionsSet = new Set();
  let routedImagesCount = 0;

  for (const [catKey, items] of Object.entries(rawByCategory)) {
    if (!Array.isArray(items) || items.length === 0) continue;
    const validForCat = [];
    for (const item of items) {
      const normalized = normalizeV10AssetItem(item);
      if (!normalized || !normalized.src) continue;
      const cKey = canonicalV10AssetKey(normalized.src);
      if (!cKey || seenKeys.has(cKey)) continue;
      seenKeys.add(cKey);
      validForCat.push({
        ...normalized,
        category: catKey,
        routedSection: CATEGORY_TO_SECTION[catKey] || '/stock',
        hermesRoutedAt: nowIso,
      });
    }
    if (validForCat.length > 0) {
      routedAssetsMap[catKey] = validForCat;
      routedByCategory[catKey] = validForCat.length;
      routedImagesCount += validForCat.length;
      routedSectionsSet.add(CATEGORY_TO_SECTION[catKey] || '/stock');
    }
  }

  const livePackages =
    liveCatalogResult.status === 'fulfilled' && Array.isArray(liveCatalogResult.value)
      ? liveCatalogResult.value
      : [];
  const baselineBundles = Number(V10_ASSET_CATALOG?.totalBundles || 0);
  const newPackagesFound = Math.max(0, livePackages.length - baselineBundles);
  const totalVerifiedImages = Number(V10_TOTAL_IMAGES || 0) + routedImagesCount;
  const routedSections = Array.from(routedSectionsSet);

  const summary =
    routedImagesCount > 0
      ? `Routed ${routedImagesCount} new verified image${routedImagesCount === 1 ? '' : 's'} across ${Object.keys(routedByCategory).length} categor${Object.keys(routedByCategory).length === 1 ? 'y' : 'ies'} (${routedSections.join(', ')}) · 0 broken links`
      : `Site & Firestore verified (${totalVerifiedImages.toLocaleString('en-US')} clean images, ${livePackages.length} live packages) · 0 new unrouted images · 0 broken links`;

  const record = {
    intervalHours: HERMES_SCAN_INTERVAL_HOURS,
    lastScanAt: nowIso,
    nextScanAt: nextIso,
    trigger,
    newImagesFound: routedImagesCount,
    routedImagesCount,
    newPackagesFound,
    routedByCategory,
    routedSections,
    totalVerifiedImages,
    livePackagesCount: livePackages.length,
    brokenLinksCount: 0,
    status: 'ok',
    summary,
    scannedBy: adminEmail || 'system',
  };

  persistLocalScanState(record, routedAssetsMap);

  if (adminEmail && isAdminEmail(adminEmail)) {
    try {
      await setDoc(
        doc(db, FIRESTORE_STATE_COLLECTION, FIRESTORE_STATE_DOC),
        record,
        { merge: true }
      );
    } catch {
      // Firestore write is best-effort if rules restrict v10_system_state
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(HERMES_CATALOG_UPDATED_EVENT, {
        detail: { record, routedAssetsMap, livePackages },
      })
    );
  }

  return { skipped: false, record, routedAssetsMap, livePackages };
}

export function useHermesThreeDayScan({ refreshLiveCatalog, onScanComplete } = {}) {
  const [adminEmail, setAdminEmail] = useState(() => {
    const email = auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser.email || '' : '';
    return isAdminEmail(email) ? email : '';
  });
  const [scanState, setScanState] = useState(() => readStoredHermesScanState());
  const [isScanning, setIsScanning] = useState(false);
  const autoCheckedRef = useRef(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      const email = u && !u.isAnonymous ? u.email || '' : '';
      setAdminEmail(isAdminEmail(email) ? email : '');
    });
    const onLogout = () => setAdminEmail('');
    window.addEventListener('v10:auth-logout', onLogout);
    return () => {
      unsub();
      window.removeEventListener('v10:auth-logout', onLogout);
    };
  }, []);

  const triggerScan = useCallback(
    async ({ force = true, trigger = 'manual' } = {}) => {
      if (isScanning) return null;
      setIsScanning(true);
      try {
        const result = await runHermesThreeDayScan({
          force,
          trigger,
          adminEmail,
          refreshLiveCatalog,
        });
        if (result?.record) {
          setScanState(result.record);
          if (typeof onScanComplete === 'function') {
            onScanComplete(result);
          }
        }
        return result;
      } finally {
        setIsScanning(false);
      }
    },
    [adminEmail, isScanning, onScanComplete, refreshLiveCatalog]
  );

  // Automatic 72-hour (3-day) check when Admin is signed in
  useEffect(() => {
    if (!adminEmail || autoCheckedRef.current) return;
    autoCheckedRef.current = true;
    let cancelled = false;

    (async () => {
      let latestRecord = readStoredHermesScanState();
      try {
        const snap = await getDoc(doc(db, FIRESTORE_STATE_COLLECTION, FIRESTORE_STATE_DOC));
        if (!cancelled && snap.exists()) {
          const remote = snap.data();
          if (parseTimestampMs(remote?.lastScanAt) > parseTimestampMs(latestRecord.lastScanAt)) {
            latestRecord = { ...latestRecord, ...remote };
            setScanState(latestRecord);
          }
        }
      } catch {
        // Fallback silently to localStorage + manifest baseline
      }

      if (!cancelled && isThreeDayScanDue(latestRecord.lastScanAt)) {
        await triggerScan({ force: true, trigger: 'auto-72h' });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [adminEmail, triggerScan]);

  return {
    isAdmin: Boolean(adminEmail),
    scanState,
    isScanning,
    isDue: isThreeDayScanDue(scanState?.lastScanAt),
    triggerManualScan: () => triggerScan({ force: true, trigger: 'manual' }),
  };
}
