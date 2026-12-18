/* eslint-disable react-refresh/only-export-components */
import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Crown, Filter, RefreshCw, Search, Sparkles, X } from 'lucide-react';
import catalogData from './v10AssetCatalog.json';

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|avi|mkv)(?:[?#].*)?$/i;
const FIRESTORE_PROJECT = 'ai-tools-pro-smart';
const LIVE_CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Safely normalize and encode any V10 stock asset URL (local relative path or remote CDN URL).
 * Returns empty string for invalid, empty, or video URLs so zero broken entries enter thumbnail grids.
 */
export function normalizeV10AssetUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || VIDEO_EXT_RE.test(trimmed) || trimmed.includes('/video/upload/')) return '';
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed.replace(/\s+/g, '%20'));
      if (parsed.hostname.includes('res.cloudinary.com')) {
        parsed.pathname = parsed.pathname.replace(/\/upload\/+/g, '/upload/');
      }
      return parsed.toString();
    } catch {
      return '';
    }
  }

  // Relative local asset path inside public/
  const cleanRel = trimmed.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!cleanRel || cleanRel.includes('..')) return '';
  const encodedSegments = cleanRel.split('/').map((seg) => {
    try {
      return encodeURIComponent(decodeURIComponent(seg));
    } catch {
      return encodeURIComponent(seg);
    }
  });
  return `/${encodedSegments.join('/')}`;
}

export function canonicalV10AssetKey(url) {
  if (!url || typeof url !== 'string') return '';
  const s = url.trim();
  if (s.includes('res.cloudinary.com') && s.includes('/upload/')) {
    return s
      .replace(/\/upload\/(?:f_[^/]+|q_[^/]+|w_[^/]+|c_[^/]+)(?:,[^/]+)*\//, '/upload/')
      .replace(/\?.*$/, '')
      .toLowerCase();
  }
  return s.replace(/\?.*$/, '').toLowerCase();
}

function toCloudinaryWebp(url, width = 1200) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || VIDEO_EXT_RE.test(trimmed) || trimmed.includes('/video/upload/')) return '';
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/upload/')) return trimmed;
  const clean = trimmed.replace(
    /\/upload\/(?:f_[^/]+|q_[^/]+|w_[^/]+|c_[^/]+)(?:,[^/]+)*\//,
    '/upload/'
  );
  return clean.replace('/upload/', `/upload/f_webp,q_auto:good,w_${width}/`);
}

export function normalizeV10AssetItem(item) {
  if (!item || typeof item !== 'object') return null;
  const src = normalizeV10AssetUrl(item.src || item.thumb);
  if (!src) return null;
  const thumb = normalizeV10AssetUrl(item.thumb) || src;
  return {
    ...item,
    src,
    thumb,
  };
}

export function humanizeCategoryKey(key) {
  return String(key || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const KNOWN_CATEGORY_META = [
  { key: 'creativeAndSurreal', label: 'Creative & AI Vault', short: 'Creative & AI Vault' },
  { key: 'diamondsAndGold', label: 'Diamonds & Gold', short: 'Diamonds & Gold' },
  { key: 'watches', label: 'Watches & Horology', short: 'Watches' },
  { key: 'automotive', label: 'Auto & Supercars', short: 'Auto & Supercars' },
  { key: 'saasMockups', label: 'Devices & SaaS', short: 'Devices & SaaS' },
  { key: 'homeTech', label: 'Home Tech', short: 'Home Tech' },
  { key: 'yachtsAndJets', label: 'Aviation & Yachts', short: 'Aviation & Yachts' },
  { key: 'architecture', label: 'Architecture & Villas', short: 'Architecture' },
  { key: 'culinary', label: 'Michelin Culinary', short: 'Culinary' },
  { key: 'cinemaAndRelics', label: 'Ancient & Cinema', short: 'Ancient & Cinema' },
  { key: 'nature', label: 'Nature & Macro', short: 'Nature & Macro' },
  { key: 'glassPlaques', label: 'Glass Plaques', short: 'Plaques' },
  { key: 'billboards', label: 'Billboards', short: 'Billboards' },
  { key: 'walls', label: 'Architectural Walls', short: 'Walls' },
  { key: 'hospitalityWalls', label: 'Hospitality & Lounges', short: 'Hospitality' },
  { key: 'urbanDisplays', label: 'Urban Displays', short: 'Urban OOH' },
];

const KNOWN_META_BY_KEY = new Map(KNOWN_CATEGORY_META.map((m) => [m.key, m]));

export function buildDynamicCategoryMeta(categoriesMap) {
  const keys = Object.keys(categoriesMap || {});
  const seen = new Set();
  const out = [];

  for (const m of KNOWN_CATEGORY_META) {
    if ((categoriesMap?.[m.key]?.length || 0) > 0) {
      out.push(m);
      seen.add(m.key);
    }
  }

  for (const key of keys) {
    if (seen.has(key)) continue;
    if ((categoriesMap?.[key]?.length || 0) > 0) {
      const label = humanizeCategoryKey(key);
      out.push({ key, label, short: label });
      seen.add(key);
    }
  }

  return out;
}

export const V10_ASSET_CATALOG = catalogData;

const rawCategories = catalogData?.categories || {};
export const V10_CATEGORIES = Object.fromEntries(
  Object.entries(rawCategories).map(([key, list]) => [
    key,
    Array.isArray(list) ? list.map(normalizeV10AssetItem).filter(Boolean) : [],
  ])
);

export const V10_COUNTS = Object.fromEntries(
  Object.entries(V10_CATEGORIES).map(([key, list]) => [key, list.length])
);

export const V10_CATEGORY_META = buildDynamicCategoryMeta(V10_CATEGORIES);

export const ALL_V10_ASSETS = (() => {
  const seen = new Set();
  const out = [];
  const orderedKeys = [
    ...V10_CATEGORY_META.map((m) => m.key),
    ...Object.keys(V10_CATEGORIES).filter((k) => !V10_CATEGORY_META.some((m) => m.key === k)),
  ];
  for (const key of orderedKeys) {
    for (const item of V10_CATEGORIES[key] || []) {
      const k = canonicalV10AssetKey(item.src);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(item);
    }
  }
  return out;
})();

export const V10_TOTAL_IMAGES = ALL_V10_ASSETS.length;

const AD_CAMPAIGN_BLOCKED_CATEGORIES = new Set([
  'billboards',
  'walls',
  'hospitalityWalls',
  'glassPlaques',
  'urbanDisplays',
  'saasMockups',
  'deviceMockups',
]);

const AD_CAMPAIGN_BLOCKED_TEXT_RE =
  /\b(laptop|macbook|ipad|digital\s*tablet|menu\s*tablet|tablet\s*mockup|tablet\s*screen|macbook\s*&\s*tablet|phygital\s*menu\s*tablet|iphone|smartphone|phone\s*mockup|monitor|ultrawide|triple-screen|multi-device|device\s*mockup|device\s*suite|device\s*stage|saas\s*stage|saas\s*mockup|workspace\s*trio|desktop\s*screen|clean\s*blank|billboard|bilbord|street\s*poster|totem\s*mockup|mockup\s*suite|wall\s*mockup|plaque|plakat|glass\s*display)\b/i;

const AD_CAMPAIGN_BLOCKED_PATH_RE =
  /^\/(?:(?:6|12|14)\.jpeg|16\.png|magnific_|mocup_|red_?\d_mocup|bilboard|bilbord|bil_\d|wall(?:_\d|1_2)?\.|glass_\d|pague\.|vertical_4\.)/i;

/**
 * Strict clean-scene filter for Ad Campaign Engine:
 * Strips all laptop/MacBook/iPad/tablet/iPhone/monitor device mockups, street/billboard/totem/wall/plaque
 * mockups, and pre-framed surfaces so ONLY clean commercial campaign photography remains.
 */
export function isAdCampaignCleanScene(item) {
  if (!item || !item.src) return false;
  if (item.isCleanBlank) return false;
  if (AD_CAMPAIGN_BLOCKED_CATEGORIES.has(item.category)) return false;
  const hay = `${item.label || ''} ${item.bundle || ''} ${item.bundleCategory || ''} ${item.category || ''}`;
  if (AD_CAMPAIGN_BLOCKED_TEXT_RE.test(hay)) return false;
  if (AD_CAMPAIGN_BLOCKED_PATH_RE.test(String(item.src || ''))) return false;
  return true;
}

export const V10_CLEAN_CAMPAIGN_SCENES = ALL_V10_ASSETS.filter(isAdCampaignCleanScene);
export const V10_CLEAN_CAMPAIGN_COUNT = V10_CLEAN_CAMPAIGN_SCENES.length;
export const V10_CLEAN_MOCKUP_COUNT = catalogData?.cleanStandardMockups?.counts?.total || 0;
export const V10_CLEAN_MOCKUP_COUNTS = catalogData?.cleanStandardMockups?.counts || {
  billboards: 0,
  walls: 0,
  glassPlaques: 0,
  deviceMockups: 0,
  total: 0,
};

const ASSET_BY_SRC = new Map();
for (const item of ALL_V10_ASSETS) {
  if (item?.src) ASSET_BY_SRC.set(item.src, item);
  if (item?.thumb) ASSET_BY_SRC.set(item.thumb, item);
}

export function findV10AssetBySrc(src) {
  if (!src || typeof src !== 'string') return null;
  return ASSET_BY_SRC.get(src) || null;
}

export function isV10StockPreviewSrc(src) {
  if (!src || typeof src !== 'string') return false;
  if (src.startsWith('data:') || src.startsWith('blob:')) return false;
  if (src.includes('res.cloudinary.com')) return true;
  return ASSET_BY_SRC.has(src);
}

export function getCategoryAssets(keys, categoriesSource = V10_CATEGORIES) {
  if (!keys || keys === 'all') {
    if (categoriesSource === V10_CATEGORIES) return ALL_V10_ASSETS;
    const seen = new Set();
    const out = [];
    for (const list of Object.values(categoriesSource || {})) {
      for (const item of list || []) {
        const k = canonicalV10AssetKey(item?.src);
        if (!k || seen.has(k)) continue;
        seen.add(k);
        out.push(item);
      }
    }
    return out;
  }
  const list = Array.isArray(keys) ? keys : [keys];
  const seen = new Set();
  const out = [];
  for (const k of list) {
    for (const item of categoriesSource?.[k] || []) {
      const ck = canonicalV10AssetKey(item?.src);
      if (!ck || seen.has(ck)) continue;
      seen.add(ck);
      out.push(item);
    }
  }
  return out;
}

// ============================================================================
// LIVE FIRESTORE HYDRATION (ZERO-REBUILD AUTO-DISCOVERY OF NEW BUNDLES)
// ============================================================================
const LIVE_BUNDLE_COLLECTIONS = [
  { name: 'v8_stock_paketi', stockRoute: '/stock', kind: 'stock1' },
  { name: 'v8_stock2_paketi', stockRoute: '/stock-2', kind: 'stock2' },
  { name: 'v8_standard_mockups', stockRoute: '/standard-mockup', kind: 'mockups' },
  { name: 'v8_products', stockRoute: '/products', kind: 'products' },
  { name: 'enhancer_gallery', stockRoute: '/enhancer', kind: 'enhancer' },
  { name: 'v8_showroom_baza', stockRoute: '/showroom', kind: 'showroom' },
];

function classifyLiveDoc(colName, f) {
  const title = f.nazivEn?.stringValue || f.title?.stringValue || '';
  const cat = f.kategorijaEn?.stringValue || f.category?.stringValue || '';
  const fmt = f.format?.stringValue || '';
  const vol = f.volTitle?.stringValue || f.volume?.stringValue || '';
  const hay = `${fmt} | ${cat} | ${title} | ${vol}`.toUpperCase();

  if (
    hay.includes('VIDEO AD') ||
    hay.includes('MOTION AD') ||
    hay.includes('.MP4') ||
    hay.includes('.WEBM')
  ) {
    return null;
  }

  if (colName === 'enhancer_gallery') return 'creativeAndSurreal';

  if (colName === 'v8_showroom_baza') {
    const type = (f.type?.stringValue || '').toLowerCase();
    if (type === 'video') return null;
    if (hay.includes('CULINARY') || hay.includes('FRUIT') || hay.includes('FOOD')) return 'culinary';
    if (hay.includes('ARCHITECTURE') || hay.includes('SPACE')) return 'architecture';
    if (hay.includes('ROMAN') || hay.includes('CINEMA')) return 'cinemaAndRelics';
    if (hay.includes('MARINE') || hay.includes('UNDERWATER') || hay.includes('NATURE')) return 'nature';
    if (hay.includes('AUTO')) return 'automotive';
    return 'creativeAndSurreal';
  }

  if (colName === 'v8_standard_mockups') {
    if (hay.includes('PLAQUE') || hay.includes('GLASS DISPLAY')) return 'glassPlaques';
    if (hay.includes('URBAN BILLBOARD') || hay.includes('MEGA-SCALE')) return 'urbanDisplays';
    if (hay.includes('BILLBOARD')) return 'billboards';
    if (hay.includes('HOSPITALITY') || hay.includes('LOUNGE')) return 'hospitalityWalls';
    if (hay.includes('WALL MOCKUP') || hay.includes('ARCHITECTURAL WALL')) return 'walls';
    if (
      hay.includes('DEVICE') ||
      hay.includes('SAAS') ||
      hay.includes('TECH') ||
      hay.includes('HOME TECH') ||
      hay.includes('FINTECH')
    ) {
      return 'saasMockups';
    }
    if (hay.includes('NATURE') || hay.includes('ALPINE') || hay.includes('SCENIC')) return 'nature';
    if (hay.includes('SURREAL') || hay.includes('MYTHIC') || hay.includes('FANTASY')) return 'creativeAndSurreal';
    if (hay.includes('ARCHITECTURE')) return 'architecture';
    return 'walls';
  }

  if (colName === 'v8_stock2_paketi') {
    if (hay.includes('ARCHITECTURE') || hay.includes('INTERIOR') || hay.includes('REAL ESTATE')) return 'architecture';
    if (hay.includes('LANDSCAPE') || hay.includes('NATURE') || hay.includes('MACRO') || hay.includes('ALPINE')) return 'nature';
    return 'cinemaAndRelics';
  }

  if (hay.includes('WATCH') || hay.includes('HOROLOG') || hay.includes('TOURBILLON')) return 'watches';
  if (hay.includes('AUTO') || hay.includes('CARBON') || hay.includes('DRIFT') || hay.includes('SUPERCAR')) return 'automotive';
  if (hay.includes('HOME TECH') || hay.includes('LUXURY TECH') || hay.includes('SMART-HOME') || hay.includes('SAAS') || hay.includes('DEVICE')) return 'saasMockups';
  if (hay.includes('YACHT') || hay.includes('JET') || hay.includes('AVIATION') || hay.includes('MARITIME')) return 'yachtsAndJets';
  if (hay.includes('GASTRONOMY') || hay.includes('CULINARY') || hay.includes('MICHELIN') || hay.includes('FOOD') || hay.includes('BEVERAGE') || hay.includes('COCKTAIL')) return 'culinary';
  if (hay.includes('HOSPITALITY') || hay.includes('BOUTIQUE HOTEL')) return 'architecture';
  if (hay.includes('VILLA') || hay.includes('REAL ESTATE') || hay.includes('INTERIOR') || hay.includes('PENTHOUSE') || hay.includes('ARCHITECTURE')) {
    if (hay.includes('JOAILLERIE') || hay.includes('GEMSTONE') || hay.includes('DIAMOND')) return 'creativeAndSurreal';
    return 'architecture';
  }
  if (hay.includes('IMPERIAL') || hay.includes('CINEMA')) return 'cinemaAndRelics';
  if (hay.includes('NATURE') || hay.includes('ALPINE')) return 'nature';
  return 'creativeAndSurreal';
}

function extractFirestoreArrayStrings(fieldVal) {
  const vals = fieldVal?.arrayValue?.values;
  if (!Array.isArray(vals)) return [];
  const out = [];
  for (const v of vals) {
    if (typeof v?.stringValue === 'string' && v.stringValue.trim()) {
      out.push(v.stringValue.trim());
    } else if (v?.mapValue?.fields) {
      const mf = v.mapValue.fields;
      if ((mf.type?.stringValue || '').toLowerCase() === 'video') continue;
      const u =
        mf.url?.stringValue ||
        mf.src?.stringValue ||
        mf.imageUrl?.stringValue ||
        mf.previewUrl?.stringValue ||
        mf.thumb?.stringValue ||
        '';
      if (u.trim()) out.push(u.trim());
    }
  }
  return out;
}

function extractAllLivePackageUrls(f) {
  return [
    ...extractFirestoreArrayStrings(f.primeri),
    ...extractFirestoreArrayStrings(f.images),
    ...extractFirestoreArrayStrings(f.items),
    ...extractFirestoreArrayStrings(f.gallery),
    ...extractFirestoreArrayStrings(f.thumbnails),
    ...extractFirestoreArrayStrings(f.previewImages),
    ...extractFirestoreArrayStrings(f.media),
  ].filter(Boolean);
}

let cachedLiveHydration = null;
let cachedLiveFetchedAt = 0;
let liveHydrationPromise = null;

export async function fetchLiveV10Assets({ force = false } = {}) {
  const now = Date.now();
  if (!force && cachedLiveHydration && now - cachedLiveFetchedAt < LIVE_CACHE_TTL_MS) {
    return cachedLiveHydration;
  }
  if (!force && liveHydrationPromise) return liveHydrationPromise;

  liveHydrationPromise = (async () => {
    const byCategory = {};
    const existingKeys = new Set(ALL_V10_ASSETS.map((a) => canonicalV10AssetKey(a.src)).filter(Boolean));
    let addedCount = 0;

    try {
      const fetches = await Promise.allSettled(
        LIVE_BUNDLE_COLLECTIONS.map(async (col) => {
          const allDocs = [];
          let pageToken = '';
          let pages = 0;
          do {
            const url = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/(default)/documents/${col.name}?pageSize=300${
              pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''
            }`;
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = controller ? setTimeout(() => controller.abort(), 9000) : null;
            try {
              const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
              if (!res.ok) break;
              const json = await res.json();
              const docs = json.documents || [];
              for (const doc of docs) allDocs.push({ doc, col });
              pageToken = json.nextPageToken || '';
              pages += 1;
            } finally {
              if (timer) clearTimeout(timer);
            }
          } while (pageToken && pages < 10);
          return allDocs;
        })
      );

      for (const result of fetches) {
        if (result.status !== 'fulfilled') continue;
        for (const { doc, col } of result.value) {
          const f = doc.fields || {};
          if (f.published?.booleanValue === false) continue;

          const catKey = classifyLiveDoc(col.name, f);
          if (!catKey) continue;

          const docId = doc.name?.split('/').pop() || 'live';
          const rawTitle = (
            f.nazivEn?.stringValue ||
            f.title?.stringValue ||
            f.name?.stringValue ||
            'V10 Live Vault'
          )
            .replace(/^150MP\s+/i, '')
            .trim();
          const bundleCategory = (f.kategorijaEn?.stringValue || f.category?.stringValue || '').trim();

          let rawUrls = [];
          if (col.kind === 'mockups') {
            const isMockupSurface = AD_CAMPAIGN_BLOCKED_CATEGORIES.has(catKey);
            const coverSet = new Set(
              [canonicalV10AssetKey(f.previewUrl?.stringValue), canonicalV10AssetKey(f.coverImage?.stringValue)].filter(Boolean)
            );
            const galleryUrls = extractAllLivePackageUrls(f);
            rawUrls = isMockupSurface
              ? galleryUrls.filter((u) => !coverSet.has(canonicalV10AssetKey(u)))
              : [f.previewUrl?.stringValue, f.coverImage?.stringValue, ...galleryUrls].filter(Boolean);
          } else if (col.kind === 'enhancer') {
            rawUrls = [
              f.afterUrl?.stringValue,
              f.enhancedUrl?.stringValue,
              f.imageUrl?.stringValue,
              f.url?.stringValue,
              f.previewUrl?.stringValue,
              ...extractAllLivePackageUrls(f),
            ].filter(Boolean);
          } else if (col.kind === 'products' || col.kind === 'showroom') {
            rawUrls = [
              f.url?.stringValue,
              f.imageUrl?.stringValue,
              f.previewUrl?.stringValue,
              f.coverImage?.stringValue,
              ...extractAllLivePackageUrls(f),
            ].filter(Boolean);
          } else {
            rawUrls = [
              f.previewUrl?.stringValue,
              f.coverImage?.stringValue,
              f.imageUrl?.stringValue,
              f.img?.stringValue,
              ...extractAllLivePackageUrls(f),
            ].filter(Boolean);
          }

          let idx = 0;
          for (const raw of rawUrls) {
            const cKey = canonicalV10AssetKey(raw);
            if (!cKey || existingKeys.has(cKey)) continue;
            const src = toCloudinaryWebp(raw, 1200);
            const thumb = toCloudinaryWebp(raw, 480);
            const isMockupSurface = col.kind === 'mockups' && AD_CAMPAIGN_BLOCKED_CATEGORIES.has(catKey);
            const item = normalizeV10AssetItem({
              id: `live-${col.kind}-${docId.slice(0, 12)}-${++idx}`,
              label: idx === 1 ? `${rawTitle} — Live` : `${rawTitle} #${String(idx).padStart(2, '0')}`,
              bundle: rawTitle,
              bundleCategory: bundleCategory || (col.kind === 'enhancer' ? '10X Prompt Enhancer' : 'Live Vault'),
              category: catKey,
              src,
              thumb,
              source: 'firestore',
              collection: col.name,
              stockRoute: col.stockRoute,
              isStockVault: true,
              isLiveHydrated: true,
              ...(isMockupSurface ? { isCleanBlank: true } : {}),
            });
            if (!item) continue;
            existingKeys.add(cKey);
            if (!byCategory[catKey]) byCategory[catKey] = [];
            byCategory[catKey].push(item);
            ASSET_BY_SRC.set(item.src, item);
            ASSET_BY_SRC.set(item.thumb, item);
            addedCount += 1;
          }
        }
      }
    } catch {
      // Offline / network blocked: silently rely on verified static catalog
    }

    const payload = { byCategory, addedCount, syncedAt: new Date().toISOString() };
    cachedLiveHydration = payload;
    cachedLiveFetchedAt = Date.now();
    liveHydrationPromise = null;
    return payload;
  })();

  return liveHydrationPromise;
}

function getSourceBucket(item) {
  if (!item) return { key: 'local', label: 'Local Archive' };
  const col = item.collection || '';
  if (col === 'v8_stock_paketi' || item.stockRoute === '/stock') return { key: 'col:v8_stock_paketi', label: 'Stock Vault I (/stock)' };
  if (col === 'v8_stock2_paketi' || item.stockRoute === '/stock-2') return { key: 'col:v8_stock2_paketi', label: 'Stock Vault II (/stock-2)' };
  if (col === 'v8_standard_mockups' || item.stockRoute === '/standard-mockup') return { key: 'col:v8_standard_mockups', label: 'Standard Mockups (/standard-mockup)' };
  if (col === 'v10_projects') return { key: 'col:v10_projects', label: 'UI/UX Vault (v10_projects)' };
  if (col === 'enhancer_gallery') return { key: 'col:enhancer_gallery', label: '10X Enhancer Gallery' };
  if (col === 'v8_products') return { key: 'col:v8_products', label: 'Flagship Products (v8_products)' };
  if (item.source === 'local') return { key: 'src:local', label: 'Local Verified Archive' };
  return { key: 'src:firestore', label: 'Firestore Cloud Vault' };
}

/**
 * Compact, unobtrusive B2B upsell badge/link pointing to /stock in a new tab.
 * Shown whenever a user works with a V10 /stock .webp preview asset inside a studio.
 */
export function V10StockMasterBadge({ src, asset, className = '', compact = false }) {
  const matched = asset || findV10AssetBySrc(src);
  const visible = Boolean(matched || isV10StockPreviewSrc(src));
  if (!visible) return null;

  const bundleTitle = matched?.bundle ? ` · ${matched.bundle}` : '';

  return (
    <a
      href="/stock"
      target="_blank"
      rel="noopener noreferrer"
      data-v10-stock-upsell="true"
      title={`License 150MP uncompressed print master & commercial rights${bundleTitle}`}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 hover:bg-amber-400 hover:text-black text-amber-300 transition-colors shrink-0 ${
        compact ? 'px-2 py-1 text-[9px]' : 'px-2.5 py-1.5 text-[10px]'
      } font-black uppercase tracking-wider ${className}`}
    >
      <Crown className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span className="truncate">UNLOCK 150MP PRINT MASTER →</span>
      <ArrowUpRight className="w-3 h-3 shrink-0 opacity-80" />
    </a>
  );
}

/**
 * Searchable, categorized, live-hydrated V10 Asset Library Picker for all V10 browser studios.
 * - Always opens on `ALL (<full verified count>)` with every populated category pill dynamically exposed.
 * - Renders 24 cards per initial batch in a responsive multi-row scrollable grid with +48 More & Show All controls.
 * - Includes Search + Source/Bundle Filter Dropdown + automatic non-blocking Firestore live hydration.
 */
export function V10AssetPicker({
  title = 'V10 /stock & Vault Image Archive',
  groups,
  selectedSrc = '',
  onSelect,
  itemFilter = null,
  pageSize = 24,
  columns = 4,
  compact = false,
  showUpsell = true,
  className = '',
}) {
  const effectivePageSize = Math.max(24, Number(pageSize) || 24);

  const [liveData, setLiveData] = useState(() => cachedLiveHydration);
  const [syncingLive, setSyncingLive] = useState(false);

  useEffect(() => {
    let active = true;
    fetchLiveV10Assets().then((res) => {
      if (active && res) setLiveData(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleManualRefresh = useCallback(async () => {
    setSyncingLive(true);
    try {
      const res = await fetchLiveV10Assets({ force: true });
      if (res) setLiveData(res);
    } finally {
      setSyncingLive(false);
    }
  }, []);

  // Merge static verified catalog with any newly hydrated live Firestore assets
  const mergedCategories = useMemo(() => {
    const out = {};
    const allKeys = new Set([
      ...Object.keys(V10_CATEGORIES),
      ...Object.keys(liveData?.byCategory || {}),
    ]);
    for (const key of allKeys) {
      const base = V10_CATEGORIES[key] || [];
      const extra = liveData?.byCategory?.[key] || [];
      out[key] = extra.length ? [...extra, ...base] : base;
    }
    return out;
  }, [liveData]);

  const dynamicCategoryMeta = useMemo(
    () => buildDynamicCategoryMeta(mergedCategories),
    [mergedCategories]
  );

  const resolvedGroups = useMemo(() => {
    if (Array.isArray(groups) && groups.length > 0) {
      const hasAll = groups.some((g) => g.id === 'all');
      if (hasAll) return groups;
      const groupKeys = [...new Set(groups.flatMap((g) => g.keys || []))];
      return [
        { id: 'all', label: 'ALL', keys: groupKeys.length ? groupKeys : null },
        ...groups,
      ];
    }
    return [
      { id: 'all', label: 'ALL', keys: null },
      ...dynamicCategoryMeta.map((m) => ({
        id: m.key,
        label: KNOWN_META_BY_KEY.get(m.key)?.short || m.short,
        keys: [m.key],
      })),
    ];
  }, [groups, dynamicCategoryMeta]);

  const [activeGroupId, setActiveGroupId] = useState('all');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [sourceFilter, setSourceFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(effectivePageSize);
  const [failedIds, setFailedIds] = useState(() => new Set());
  const [fallbackIds, setFallbackIds] = useState(() => new Set());

  const handleThumbError = useCallback(
    (item) => {
      if (item.thumb && item.src && item.thumb !== item.src && !fallbackIds.has(item.id)) {
        setFallbackIds((prev) => {
          const next = new Set(prev);
          next.add(item.id);
          return next;
        });
        return;
      }
      setFailedIds((prev) => {
        if (prev.has(item.id)) return prev;
        const next = new Set(prev);
        next.add(item.id);
        return next;
      });
    },
    [fallbackIds]
  );

  const groupCounts = useMemo(() => {
    const map = {};
    for (const g of resolvedGroups) {
      const items = g.keys
        ? getCategoryAssets(g.keys, mergedCategories)
        : getCategoryAssets('all', mergedCategories);
      map[g.id] = items.filter(
        (item) => item && !failedIds.has(item.id) && (!itemFilter || itemFilter(item))
      ).length;
    }
    return map;
  }, [resolvedGroups, mergedCategories, failedIds, itemFilter]);

  const visibleGroups = useMemo(
    () => resolvedGroups.filter((g) => g.id === 'all' || (groupCounts[g.id] ?? 0) > 0),
    [resolvedGroups, groupCounts]
  );

  const activeGroup = visibleGroups.find((g) => g.id === activeGroupId) || visibleGroups[0];

  const pool = useMemo(() => {
    const raw =
      !activeGroup || activeGroup.id === 'all'
        ? activeGroup?.keys
          ? getCategoryAssets(activeGroup.keys, mergedCategories)
          : getCategoryAssets('all', mergedCategories)
        : getCategoryAssets(activeGroup.keys, mergedCategories);
    return raw.filter((item) => item && !failedIds.has(item.id) && (!itemFilter || itemFilter(item)));
  }, [activeGroup, mergedCategories, failedIds, itemFilter]);

  // Build Source + Bundle filter options dynamically for the active category pool
  const filterOptions = useMemo(() => {
    const sourceMap = new Map();
    const bundleMap = new Map();

    for (const item of pool) {
      const sb = getSourceBucket(item);
      const curS = sourceMap.get(sb.key) || { key: sb.key, label: sb.label, count: 0 };
      curS.count += 1;
      sourceMap.set(sb.key, curS);

      if (item.bundle) {
        const bk = `bundle:${item.bundle}`;
        const curB = bundleMap.get(bk) || { key: bk, label: item.bundle, count: 0 };
        curB.count += 1;
        bundleMap.set(bk, curB);
      }
    }

    const sources = [...sourceMap.values()].sort((a, b) => b.count - a.count);
    const bundles = [...bundleMap.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    return { sources, bundles };
  }, [pool]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return pool.filter((item) => {
      if (sourceFilter !== 'all') {
        if (sourceFilter.startsWith('bundle:')) {
          const targetBundle = sourceFilter.slice(7);
          if ((item.bundle || '') !== targetBundle) return false;
        } else {
          const sb = getSourceBucket(item);
          if (sb.key !== sourceFilter) return false;
        }
      }
      if (!q) return true;
      const hay = `${item.label || ''} ${item.bundle || ''} ${item.bundleCategory || ''} ${item.category || ''} ${item.collection || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [pool, deferredQuery, sourceFilter]);

  const shown = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - shown.length);

  const gridColsClass =
    columns === 2
      ? 'grid-cols-2'
      : columns >= 6
      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
      : columns === 4
      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
      : 'grid-cols-2 sm:grid-cols-3';

  const totalCatalogCount = groupCounts.all ?? V10_TOTAL_IMAGES;
  const hasActiveFilters = Boolean(query.trim() || sourceFilter !== 'all');

  return (
    <div className={`space-y-2.5 min-w-0 ${className}`} data-v10-asset-picker="true">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 min-w-0 flex-wrap">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{title}</span>
          <span
            data-v10-asset-count="true"
            className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-zinc-200 border border-white/10 shrink-0"
          >
            {filtered.length.toLocaleString()}
            {filtered.length !== totalCatalogCount ? ` / ${totalCatalogCount.toLocaleString()}` : ''} assets
          </span>
          {liveData?.addedCount > 0 && (
            <span className="text-[8.5px] font-black px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 shrink-0">
              +{liveData.addedCount} LIVE
            </span>
          )}
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={syncingLive}
            title="Hydrate newest Firestore bundles live"
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-bold text-zinc-300 hover:text-white cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${syncingLive ? 'animate-spin text-cyan-400' : 'text-cyan-400'}`} />
            <span>Sync</span>
          </button>
        </div>
        {showUpsell && <V10StockMasterBadge src={selectedSrc} compact />}
      </div>

      {/* Category Filter Pills (ALL first + Every Populated Category) */}
      {visibleGroups.length > 1 && (
        <div className="flex flex-wrap gap-1" data-v10-category-pills="true">
          {visibleGroups.map((g) => {
            const count = groupCounts[g.id] ?? 0;
            const active = g.id === activeGroup?.id;
            return (
              <button
                key={g.id}
                type="button"
                data-v10-category-pill={g.id}
                onClick={() => {
                  setActiveGroupId(g.id);
                  setSourceFilter('all');
                  setVisibleCount(effectivePageSize);
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-black border-amber-300 shadow-sm'
                    : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {g.label} <span className="opacity-75">({count.toLocaleString()})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search Input + Source / Bundle Filter Dropdown */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
        <div className="relative sm:col-span-7">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(effectivePageSize);
            }}
            placeholder="Search scenes, bundles, vaults (e.g. Watch, Jet, Culinary, Obsidian, SaaS)..."
            className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-black/50 border border-white/10 text-[11px] text-white placeholder:text-zinc-500 focus:border-amber-400 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setVisibleCount(effectivePageSize);
              }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative sm:col-span-5 flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0">
            <Filter className="w-3 h-3 text-amber-400/80 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setVisibleCount(effectivePageSize);
              }}
              aria-label="Filter by source or bundle"
              className="w-full pl-7 pr-2 py-1.5 rounded-lg bg-black/60 border border-white/10 text-[10.5px] font-bold text-zinc-200 focus:border-amber-400 outline-none cursor-pointer truncate"
            >
              <option value="all">All Sources &amp; Bundles ({pool.length.toLocaleString()})</option>
              {filterOptions.sources.length > 1 && (
                <optgroup label="── Sources & Collections">
                  {filterOptions.sources.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label} ({s.count.toLocaleString()})
                    </option>
                  ))}
                </optgroup>
              )}
              {filterOptions.bundles.length > 0 && (
                <optgroup label="── Specific Bundles">
                  {filterOptions.bundles.map((b) => (
                    <option key={b.key} value={b.key}>
                      {b.label} ({b.count})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSourceFilter('all');
                setVisibleCount(effectivePageSize);
              }}
              className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-zinc-300 hover:text-white shrink-0 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Responsive Multi-Row Scrollable Thumbnail Grid (24+ cards per batch) */}
      {shown.length === 0 ? (
        <div className="py-8 text-center rounded-xl bg-black/40 border border-white/10 text-xs text-zinc-400">
          No scenes match the current search or bundle filter.
        </div>
      ) : (
        <div
          className={`grid ${gridColsClass} gap-1.5 ${
            columns >= 4 ? 'max-h-[420px]' : 'max-h-[340px]'
          } overflow-y-auto pr-1`}
        >
          {shown.map((item) => {
            const isSelected = selectedSrc === item.src;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect?.(item)}
                title={`${item.label} — ${item.bundle || item.category}`}
                className={`group relative rounded-lg overflow-hidden border text-left transition-all cursor-pointer bg-black/60 ${
                  isSelected
                    ? 'border-amber-400 ring-1 ring-amber-400/60'
                    : 'border-white/10 hover:border-amber-400/60'
                }`}
              >
                <div className={compact ? 'aspect-[16/10] w-full overflow-hidden bg-[#070a11]' : 'aspect-[4/3] w-full overflow-hidden bg-[#070a11]'}>
                  <img
                    src={fallbackIds.has(item.id) ? item.src : item.thumb || item.src}
                    alt={item.label}
                    loading="lazy"
                    decoding="async"
                    crossOrigin={/^https?:\/\//i.test(item.thumb || item.src) ? 'anonymous' : undefined}
                    onError={() => handleThumbError(item)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="px-1.5 py-1 bg-[#0b0e16]/95 border-t border-white/5">
                  <div className="text-[9px] font-bold text-zinc-200 truncate">{item.label}</div>
                  <div className="text-[8px] text-zinc-500 truncate">{item.bundle}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Batch Pagination Bar (Show More Scenes + Show All in Category) */}
      {remaining > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 48)}
            className="flex-1 min-w-[180px] py-1.5 px-3 rounded-lg bg-amber-400/15 hover:bg-amber-400 hover:text-black border border-amber-400/35 text-[10.5px] font-black uppercase tracking-wider text-amber-300 transition-colors cursor-pointer"
          >
            Show More Scenes (+48 · {remaining.toLocaleString()} left)
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(filtered.length)}
            className="py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-[10.5px] font-black uppercase tracking-wider text-zinc-200 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            Show All ({filtered.length.toLocaleString()})
          </button>
        </div>
      )}
    </div>
  );
}
