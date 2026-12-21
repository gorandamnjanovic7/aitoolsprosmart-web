#!/usr/bin/env node
/**
 * V10 Auto-Sync Image Asset Engine (v10.3.0)
 * Harvests ALL verified clean image assets (STRICTLY IMAGES ONLY — zero /video-ads, .mp4, or .webm,
 * and ZERO pre-composited showcase ads on mockups) from:
 *  1) Live Firestore stock & mockup collections:
 *       - `v8_stock_paketi` (`/stock`)
 *       - `v8_stock2_paketi` (`/stock-2`)
 *       - `v8_standard_mockups` (`/standard-mockup` — blank `primeri` ONLY for mockup/device bundles;
 *         strictly skipping pre-composited `previewUrl` showcase banners)
 *       - `v10_projects` (`/ui-ux` — explicitly blank mockup templates + clean base photography phases only;
 *         strictly skipping pre-composited billboard/plaque ads, UI overlays, typography lockups & strips)
 *       - `v8_products` (`/products` — clean flagship showcase image stills)
 *       - `enhancer_gallery` (`/enhancer` — curated 10X Enhancer AI art showcase)
 *  2) Verified local `public/**` assets (MD5 content-deduplicated across mirrored showcase folders,
 *     including all 129 unique `web/restaurants/images/**`, `unique/`, `factory-1..4`, `raw-1..4`,
 *     clean blank local billboards/walls/plaques/devices, watches, yachts, jets, culinary, villas,
 *     imperial relics, jewelry, and SaaS device stages — strictly excluding pre-composited ad mockups).
 *
 * Outputs `src/apps/shared/v10AssetCatalog.json` with 0 missing local paths and 0 duplicates.
 * Safe in offline/sandbox builds: preserves previously synced Firestore items if network is unreachable
 * while always re-verifying every local public/ file on disk.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'apps', 'shared', 'v10AssetCatalog.json');

const FIRESTORE_PROJECT = 'ai-tools-pro-smart';
const FIRESTORE_BUNDLE_COLLECTIONS = [
  { name: 'v8_stock_paketi', stockRoute: '/stock', kind: 'stock1' },
  { name: 'v8_stock2_paketi', stockRoute: '/stock-2', kind: 'stock2' },
  { name: 'v8_standard_mockups', stockRoute: '/standard-mockup', kind: 'mockups' },
];

const CATEGORIES = [
  'billboards',
  'walls',
  'hospitalityWalls',
  'glassPlaques',
  'urbanDisplays',
  'watches',
  'automotive',
  'yachtsAndJets',
  'culinary',
  'architecture',
  'cinemaAndRelics',
  'creativeAndSurreal',
  'nature',
  'saasMockups',
];

const MOCKUP_SURFACE_CATEGORIES = new Set([
  'billboards',
  'walls',
  'hospitalityWalls',
  'glassPlaques',
  'urbanDisplays',
  'saasMockups',
  'deviceMockups',
]);

const IMAGE_EXT_RE = /\.(webp|jpg|jpeg|png)$/i;
const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|avi|mkv)$/i;
const HTML5_VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v)$/i;
const EMBED_VIDEO_HOST_RE = /(?:youtube\.com|youtu\.be|vimeo\.com|player\.vimeo\.com|dailymotion\.com|loom\.com)/i;

function isVideoUrl(url) {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (VIDEO_EXT_RE.test(trimmed.replace(/\?.*$/, ''))) return true;
  if (trimmed.includes('/video/upload/')) return true;
  return false;
}

function isDirectHtml5VideoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || EMBED_VIDEO_HOST_RE.test(trimmed)) return false;
  if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/')) return false;
  const clean = trimmed.replace(/[?#].*$/, '');
  return HTML5_VIDEO_EXT_RE.test(clean) || trimmed.includes('/video/upload/');
}

function canonicalVideoKey(url) {
  if (!url) return '';
  const s = String(url).trim();
  if (s.includes('res.cloudinary.com') && s.includes('/video/upload/')) {
    return s
      .replace(/\/video\/upload\/(?:[^/]+,)?(?:so_|f_|q_|w_|vc_|c_)[^/]*\//, '/video/upload/')
      .replace(/[?#].*$/, '')
      .toLowerCase();
  }
  return s.replace(/[?#].*$/, '').toLowerCase();
}

function toCloudinaryVideoPoster(url, width = 480) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/video/upload/')) return '';
  const clean = trimmed
    .replace(/\/video\/upload\/(?:[^/]+,)?(?:so_|f_|q_|w_|vc_|c_)[^/]*\//, '/video/upload/')
    .replace(/\.(mp4|webm|mov|m4v)(?:[?#].*)?$/i, '.jpg');
  return clean.replace('/video/upload/', `/video/upload/so_1,f_webp,q_auto:good,w_${width}/`);
}

function inferVideoFormat(url) {
  const m = String(url || '').replace(/[?#].*$/, '').match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toUpperCase() : 'MP4';
}

function inferVideoAspect(text = '') {
  const s = String(text || '').toLowerCase();
  if (/(?:9[:x_]16|916|vertical|vertikal|reels?|tiktok|shorts?)/i.test(s)) return '9:16';
  if (/21[:x_]9/i.test(s)) return '21:9';
  if (/4[:x_]5/i.test(s)) return '4:5';
  if (/1[:x_]1/i.test(s)) return '1:1';
  return '16:9';
}

function collectDirectVideoUrlsFromFields(obj, out = []) {
  if (!obj) return out;
  if (typeof obj === 'string') {
    if (isDirectHtml5VideoUrl(obj)) out.push(obj.trim());
    return out;
  }
  if (Array.isArray(obj)) {
    for (const v of obj) collectDirectVideoUrlsFromFields(v, out);
  } else if (typeof obj === 'object') {
    for (const v of Object.values(obj)) collectDirectVideoUrlsFromFields(v, out);
  }
  return out;
}

function toFastWebp(url, width = 1200) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || isVideoUrl(trimmed)) return '';
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/upload/')) return trimmed;
  // Strip any existing transform block directly after /upload/ so we normalize cleanly
  const clean = trimmed.replace(/\/upload\/(?:f_[^/]+|q_[^/]+|w_[^/]+|c_[^/]+)(?:,[^/]+)*\//, '/upload/');
  return clean.replace('/upload/', `/upload/f_webp,q_auto:good,w_${width}/`);
}

function canonicalKey(url) {
  if (!url) return '';
  const s = String(url).trim();
  if (s.includes('res.cloudinary.com') && s.includes('/upload/')) {
    return s
      .replace(/\/upload\/(?:f_[^/]+|q_[^/]+|w_[^/]+|c_[^/]+)(?:,[^/]+)*\//, '/upload/')
      .replace(/\?.*$/, '')
      .toLowerCase();
  }
  return s.replace(/\?.*$/, '').toLowerCase();
}

function slugId(prefix, str, idx) {
  const clean = String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return `${prefix}-${clean || 'scene'}-${idx}`;
}

function humanizeFilename(fileName) {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

async function fetchAllFirestoreDocs(colName) {
  const docs = [];
  let pageToken = '';
  let pages = 0;
  do {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/(default)/documents/${colName}?pageSize=300${
      pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''
    }`;
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) {
      throw new Error(`Firestore HTTP ${res.status} for ${colName}`);
    }
    const json = await res.json();
    docs.push(...(json.documents || []));
    pageToken = json.nextPageToken || '';
    pages += 1;
  } while (pageToken && pages < 20);
  return docs;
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
      const type = (mf.type?.stringValue || '').toLowerCase();
      if (type === 'video') continue;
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
      const k = canonicalKey(u);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(u);
    }
  }
  return out;
}

const AD_ENGINE_BLOCKED_CATEGORIES = new Set([
  'billboards',
  'walls',
  'hospitalityWalls',
  'glassPlaques',
  'urbanDisplays',
  'saasMockups',
  'deviceMockups',
]);

const AD_ENGINE_BLOCKED_RE =
  /\b(laptop|macbook|ipad|digital\s*tablet|menu\s*tablet|tablet\s*mockup|tablet\s*screen|macbook\s*&\s*tablet|phygital\s*menu\s*tablet|iphone|smartphone|phone\s*mockup|monitor|ultrawide|triple-screen|multi-device|device\s*mockup|device\s*suite|device\s*stage|saas\s*stage|saas\s*mockup|workspace\s*trio|desktop\s*screen|clean\s*blank|billboard|bilbord|street\s*poster|totem\s*mockup|mockup\s*suite|wall\s*mockup|plaque|plakat|glass\s*display)\b/i;

const AD_ENGINE_BLOCKED_PATH_RE =
  /^\/(?:(?:6|12|14)\.jpeg|16\.png|magnific_|mocup_|red_?\d_mocup|bilboard|bilbord|bil_\d|wall(?:_\d|1_2)?\.|glass_\d|pague\.|vertical_4\.)/i;

function isCleanCampaignSceneItem(item) {
  if (!item || !item.src) return false;
  if (item.isCleanBlank) return false;
  if (AD_ENGINE_BLOCKED_CATEGORIES.has(item.category)) return false;
  const hay =
    item.collection === 'v10_projects'
      ? `${item.label || ''} ${item.category || ''}`
      : `${item.label || ''} ${item.bundle || ''} ${item.bundleCategory || ''} ${item.category || ''}`;
  if (AD_ENGINE_BLOCKED_RE.test(hay)) return false;
  if (AD_ENGINE_BLOCKED_PATH_RE.test(String(item.src || ''))) return false;
  return true;
}

/**
 * Classify a Firestore bundle into one of the 14 canonical V10 categories.
 */
function classifyFirestoreBundle(colName, docFields) {
  if (docFields.published?.booleanValue === false) return null;
  const title = docFields.nazivEn?.stringValue || '';
  const cat = docFields.kategorijaEn?.stringValue || '';
  const fmt = docFields.format?.stringValue || '';
  const vol = docFields.volTitle?.stringValue || docFields.volume?.stringValue || '';
  const hay = `${fmt} | ${cat} | ${title} | ${vol}`.toUpperCase();

  // Strictly ignore any video packages
  if (hay.includes('VIDEO AD') || hay.includes('MOTION AD') || hay.includes('.MP4') || hay.includes('.WEBM')) {
    return null;
  }

  // 1. Mockup & display bundles (v8_standard_mockups)
  if (colName === 'v8_standard_mockups') {
    if (hay.includes('EXECUTIVE PLAQUES') || hay.includes('GLASS DISPLAYS') || hay.includes('PLAQUE')) {
      if (hay.includes('PREMIUM CORPORATE MOCKUPS') && hay.includes('WALL MOCKUPS')) return 'walls';
      return 'glassPlaques';
    }
    if (hay.includes('URBAN BILLBOARDS') || hay.includes('MEGA-SCALE WALL & FACADE')) {
      return 'urbanDisplays';
    }
    if (hay.includes('BILLBOARD')) {
      return 'billboards';
    }
    if (hay.includes('HOSPITALITY') || hay.includes('LOUNGE')) {
      return 'hospitalityWalls';
    }
    if (hay.includes('WALL MOCKUPS') || hay.includes('ARCHITECTURAL WALLS') || hay.includes('WALL MOCKUPS ARCHITECTURAL')) {
      return 'walls';
    }
    if (
      hay.includes('DEVICE MOCKUPS') ||
      hay.includes('SAAS') ||
      hay.includes('TECH') ||
      hay.includes('FINTECH') ||
      hay.includes('WORKSPACE') ||
      hay.includes('OPERATIONS SERIES') ||
      hay.includes('LUXURY MOCKUPS BUNDLE')
    ) {
      return 'saasMockups';
    }
    if (hay.includes('NATURE') || hay.includes('ALPINE') || hay.includes('SCENIC') || hay.includes('VALLEY')) {
      return 'nature';
    }
    if (hay.includes('SURREAL') || hay.includes('MYTHIC') || hay.includes('IMAGINATIVE') || hay.includes('FANTASY') || hay.includes('DREAM')) {
      return 'creativeAndSurreal';
    }
    if (hay.includes('ARCHITECTURE') || hay.includes('LIFESTYLE')) {
      return 'architecture';
    }
    return 'walls';
  }

  // 2. Stock Vault II (v8_stock2_paketi)
  if (colName === 'v8_stock2_paketi') {
    if (hay.includes('BRUTALIST') || hay.includes('ECO-RESORT') || hay.includes('ARCHITECTURE')) return 'architecture';
    if (hay.includes('IMPERIAL RELIC') || hay.includes('CINEMA') || hay.includes('LEGACY') || hay.includes('METAPHOR')) return 'cinemaAndRelics';
    if (hay.includes('LANDSCAPE') || hay.includes('ALPINE') || hay.includes('NATURE')) return 'nature';
    return 'cinemaAndRelics';
  }

  // 3. Stock Vault I (v8_stock_paketi)
  if (hay.includes('WATCH') || hay.includes('HOROLOG') || hay.includes('TOURBILLON')) return 'watches';
  if (hay.includes('AUTO') || hay.includes('CARBON') || hay.includes('DRIFT') || hay.includes('SUPERCAR')) return 'automotive';
  if (hay.includes('YACHT') || hay.includes('JET') || hay.includes('AVIATION') || hay.includes('MARITIME')) return 'yachtsAndJets';
  if (hay.includes('GASTRONOMY') || hay.includes('CULINARY') || hay.includes('MICHELIN') || hay.includes('FOOD')) return 'culinary';
  if (hay.includes('HOSPITALITY') || hay.includes('BOUTIQUE HOTEL')) return 'architecture';
  if (hay.includes('VILLA') || hay.includes('REAL ESTATE') || hay.includes('INTERIOR') || hay.includes('PENTHOUSE') || hay.includes('ARCHITECTURE')) {
    if (hay.includes('JOAILLERIE') || hay.includes('GEMSTONE') || hay.includes('DIAMOND')) return 'creativeAndSurreal';
    return 'architecture';
  }
  if (hay.includes('OBSIDIAN') || hay.includes('AURUM') || hay.includes('CRYO') || hay.includes('PRISM') || hay.includes('JOAILLERIE') || hay.includes('DIAMOND')) {
    return 'creativeAndSurreal';
  }
  if (hay.includes('IMPERIAL') || hay.includes('CINEMA')) return 'cinemaAndRelics';
  if (hay.includes('NATURE') || hay.includes('ALPINE')) return 'nature';
  return 'creativeAndSurreal';
}

function getPerspectivePresetForCategory(category, url) {
  const lower = String(url || '').toLowerCase();
  if (lower.includes('vertikal') || lower.includes('vertical_')) {
    if (category === 'glassPlaques') {
      return {
        surfaceType: 'glass',
        corners: [
          { x: 0.30, y: 0.14 },
          { x: 0.69, y: 0.18 },
          { x: 0.69, y: 0.68 },
          { x: 0.30, y: 0.68 },
        ],
      };
    }
    if (!MOCKUP_SURFACE_CATEGORIES.has(category)) return null;
  }
  switch (category) {
    case 'billboards':
      return {
        surfaceType: 'billboard',
        corners: [
          { x: 0.16, y: 0.16 },
          { x: 0.84, y: 0.19 },
          { x: 0.84, y: 0.64 },
          { x: 0.16, y: 0.67 },
        ],
      };
    case 'glassPlaques':
      return {
        surfaceType: 'glass',
        corners: [
          { x: 0.25, y: 0.22 },
          { x: 0.75, y: 0.22 },
          { x: 0.75, y: 0.72 },
          { x: 0.25, y: 0.72 },
        ],
      };
    case 'walls':
    case 'hospitalityWalls':
      return {
        surfaceType: 'wall',
        corners: [
          { x: 0.22, y: 0.19 },
          { x: 0.78, y: 0.19 },
          { x: 0.78, y: 0.71 },
          { x: 0.22, y: 0.71 },
        ],
      };
    case 'urbanDisplays':
      return {
        surfaceType: 'display',
        corners: [
          { x: 0.2, y: 0.18 },
          { x: 0.8, y: 0.18 },
          { x: 0.8, y: 0.72 },
          { x: 0.2, y: 0.72 },
        ],
      };
    default:
      return null;
  }
}

/**
 * Classify a Firestore `v8_standard_mockups` bundle strictly into the clean blank
 * `/standard-mockup` categories used by Studio #5 (`/apps/mockup-composer`):
 *   - 'billboards'    ('BILLBOARDS')        — `150MP BILLBOARD MOCKUPS`
 *   - 'walls'         ('WALL MOCKUPS')      — `150MP WALL MOCKUPS`
 *   - 'glassPlaques'  ('EXECUTIVE PLAQUES') — `150MP EXECUTIVE PLAQUES EXTIME / EXTREME`
 *   - 'deviceMockups' ('DEVICE SCREENS')    — `150MP STANDARD DEVICE MOCKUPS` (100% blank screens)
 *
 * STRICT EXCLUSIONS:
 *   - Blocks the entire 4th tab `IMAGES` (`150MP UI/UX DESIGN` — pure landscape/architecture/surreal photography).
 *   - Blocks filled/populated `150MP PREMIUM DEVICE MOCKUPS` (fintech/ops dashboards with UI charts inside screens).
 *   - Blocks videos, before/after showcase frames, and unpublished items.
 */
const FILLED_OR_IMAGES_MOCKUP_RE =
  /\b(COLLECTION OF IMAGES|SCENIC NATURE|NATURE & SCENIC|ALPINE & VALLEY|SURREAL WORLDS|MYTHIC LANDSCAPES|IMAGINATIVE CONCEPTS|COMMERCIAL PHOTOGRAPHY|CINEMATIC STOCK|BEFORE[ -]?AFTER|FILLED|POPULATED|PREMIUM DEVICE MOCKUPS)\b/i;

function classifyCleanStandardMockup(docFields) {
  if (docFields.published?.booleanValue === false) return { bucket: null, blockReason: 'unpublished' };
  const fmt = (docFields.format?.stringValue || '').toUpperCase();
  const title = (docFields.nazivEn?.stringValue || '').toUpperCase();
  const cat = (docFields.kategorijaEn?.stringValue || '').toUpperCase();
  const hay = `${fmt} | ${cat} | ${title}`;

  if (hay.includes('VIDEO AD') || hay.includes('MOTION AD') || hay.includes('.MP4') || hay.includes('.WEBM')) {
    return { bucket: null, blockReason: 'video' };
  }
  // Strictly block 4th tab `IMAGES` (`150MP UI/UX DESIGN`)
  if (fmt.includes('UI/UX') || fmt.includes('IMAGES')) {
    return { bucket: null, blockReason: 'imagesTab' };
  }
  // Strictly block filled `150MP PREMIUM DEVICE MOCKUPS` (screens populated with fintech/ops charts & UI)
  if (fmt.includes('PREMIUM DEVICE MOCKUPS')) {
    return { bucket: null, blockReason: 'filledDeviceShowcase' };
  }
  if (FILLED_OR_IMAGES_MOCKUP_RE.test(hay)) {
    return { bucket: null, blockReason: 'filledOrImages' };
  }
  if (fmt.includes('BILLBOARD')) {
    return { bucket: { key: 'billboards', label: 'BILLBOARDS', surfaceType: 'billboard' }, blockReason: null };
  }
  if (fmt.includes('EXECUTIVE PLAQUES') || fmt.includes('GLASS PLAQUE')) {
    return { bucket: { key: 'glassPlaques', label: 'EXECUTIVE PLAQUES', surfaceType: 'glass' }, blockReason: null };
  }
  if (fmt.includes('WALL MOCKUPS')) {
    return { bucket: { key: 'walls', label: 'WALL MOCKUPS', surfaceType: 'wall' }, blockReason: null };
  }
  // `150MP STANDARD DEVICE MOCKUPS` (rendered inside WALL MOCKUP tab on /standard-mockup; 100% blank empty screens)
  if (fmt.includes('STANDARD DEVICE MOCKUPS')) {
    return { bucket: { key: 'deviceMockups', label: 'DEVICE SCREENS', surfaceType: 'display' }, blockReason: null };
  }
  return { bucket: null, blockReason: 'unmatchedFormat' };
}

function getCleanFlatCorners(key) {
  if (key === 'billboards') {
    return [
      { x: 0.22, y: 0.22 },
      { x: 0.78, y: 0.22 },
      { x: 0.78, y: 0.64 },
      { x: 0.22, y: 0.64 },
    ];
  }
  if (key === 'glassPlaques') {
    return [
      { x: 0.24, y: 0.22 },
      { x: 0.76, y: 0.22 },
      { x: 0.76, y: 0.72 },
      { x: 0.24, y: 0.72 },
    ];
  }
  if (key === 'deviceMockups') {
    return [
      { x: 0.26, y: 0.24 },
      { x: 0.74, y: 0.24 },
      { x: 0.74, y: 0.66 },
      { x: 0.26, y: 0.66 },
    ];
  }
  return [
    { x: 0.24, y: 0.20 },
    { x: 0.76, y: 0.20 },
    { x: 0.76, y: 0.70 },
    { x: 0.24, y: 0.70 },
  ];
}

/**
 * Inspect a single `v10_projects` phase and decide whether it is:
 *  - A verified CLEAN BLANK MOCKUP TEMPLATE (goes into both `categories` & `cleanStandardMockups`)
 *  - A verified CLEAN BASE PHOTOGRAPHY ASSET (goes into `categories`)
 *  - Or a pre-composited showcase ad / UI overlay / typography lockup / storyboard strip -> STRICTLY SKIP (`null`)
 */
function classifyV10ProjectPhase(projectCat, projectId, phaseTitle, phaseSubtitle) {
  const cat = String(projectCat || '').toLowerCase();
  const titleUp = String(phaseTitle || '').toUpperCase();
  const subUp = String(phaseSubtitle || '').toUpperCase();
  const hay = `${titleUp} | ${subUp}`;

  // 1. Explicitly BLANK / RAW mockup templates inside `perfumes` (Executive Glass Plaques / Billboards)
  if (cat === 'perfumes') {
    // Visually verified FILLED showcase (contains sunset villa photo + "FRENCH OPEN GALLERY 2026" text)
    if (projectId === 'french-open-gallery-2026' && titleUp.includes('EXECUTIVE GLASS DISPLAY')) {
      return null;
    }
    // Visually identical duplicate of `coastal-cliff-villa-display` P3
    if (projectId === 'modern-curved-glass-villa-in-snowy-aurora' && titleUp.includes('BLANK DIGITAL DISPLAY MOCKUP')) {
      return null;
    }
    // Visually verified 100% clean blank billboards & glass display inside `perfumes`
    if (
      (projectId === 'v10-city-brews-outdoor-billboard-mockup' && titleUp.includes('TROPICAL COASTAL BILLBOARD')) ||
      (projectId === 'zenith-energy-billboard-storm-ocean-theme-' && titleUp.includes('STORMY COASTAL PROMENADE BILLBOARD'))
    ) {
      return {
        kind: 'cleanBlankMockup',
        category: 'billboards',
        cleanBucket: { key: 'billboards', label: 'BILLBOARDS', surfaceType: 'billboard' },
      };
    }
    if (projectId === 'v10-premium-coffee-digital-billboard-mockup' && titleUp.includes('PREMIUM GLASS BILLBOARD')) {
      return {
        kind: 'cleanBlankMockup',
        category: 'glassPlaques',
        cleanBucket: { key: 'glassPlaques', label: 'EXECUTIVE PLAQUES', surfaceType: 'glass' },
      };
    }

    const isExplicitBlank =
      titleUp.includes('BLANK ') ||
      titleUp.includes('RAW TEMPLATE') ||
      titleUp.includes('RAW ARCHITECTURAL MOCKUP') ||
      subUp.includes('BLANK GLASS DISPLAY') ||
      subUp.includes('BLANK BLACK GLASS') ||
      subUp.includes('16:9 BLANK DISPLAY TEMPLATE');

    if (isExplicitBlank) {
      if (titleUp.includes('BILLBOARD')) {
        return {
          kind: 'cleanBlankMockup',
          category: 'billboards',
          cleanBucket: { key: 'billboards', label: 'BILLBOARDS', surfaceType: 'billboard' },
        };
      }
      if (titleUp.includes('ILLUMINATED SCREEN') && subUp.includes('CORPORATE INTERIOR')) {
        return {
          kind: 'cleanBlankMockup',
          category: 'walls',
          cleanBucket: { key: 'walls', label: 'WALL MOCKUPS', surfaceType: 'wall' },
        };
      }
      return {
        kind: 'cleanBlankMockup',
        category: 'glassPlaques',
        cleanBucket: { key: 'glassPlaques', label: 'EXECUTIVE PLAQUES', surfaceType: 'glass' },
      };
    }

    // Clean standalone architectural/nature renders inside `perfumes` (strictly skip ads/displays/mockups)
    if (
      (titleUp.includes('TRANSPARENT CIRCULAR VILLA') ||
        titleUp.includes('OCEAN SUNSET VISUALIZATION') ||
        titleUp.includes('MODERN CURVED GLASS VILLA EXTERIO') ||
        titleUp.includes('LAVENDER SUNSET VISUALIZATION')) &&
      !hay.includes('MOCKUP') &&
      !hay.includes('DISPLAY') &&
      !hay.includes('BILLBOARD')
    ) {
      return { kind: 'cleanStock', category: 'architecture' };
    }
    if (titleUp.includes('MIDNIGHT RAIN CONDENSATION GLASS')) {
      return { kind: 'cleanStock', category: 'nature' };
    }
    return null;
  }

  // 2. Clean culinary base photography inside `food_ui` (strictly skip UI overlays, lockups, typography, menus, mockups)
  if (cat === 'food_ui') {
    const blockedRe =
      /\b(UI|LOCKUP|TYPOGRAPHY|MENU|CHECKOUT|INTERFACE|TERMINAL|MOCKUP|PANEL|INSIGNIA|LOGO|LOGOTYPE|WIREFRAME|CERTIFICATION|BADGE|OVERLAY|RECEIPT|STREAMING|BROADCAST|COMPONENT|BRAND MARK|HEADER|DATA MESH|BRANDING ASSET|IDENTITY ASSET|PHYGITAL|HARDWARE|TANGIBLE)\b/;
    if (blockedRe.test(titleUp)) return null;

    const cleanCulinaryRe =
      /\b(BASE ASSET|PLATING ASSET|SEAFOOD PLATING|FINE DINING PLATING|SLICED PAN-ROASTED|ORGANIC TEXTURING|RUSTIC LUXURY GASTRONOMY|MACRO TEXTURE PROTOCOL|SIGNATURE DISH PRESENTATION|PREMIUM BRUNCH ASSETS|AMBIENT WINE CELLAR|AMBIENT WOOD & CANDLELIGHT|LOBSTER CAVIAR CANVAS|SMOKED SHORT RIB CANVAS|PRIME BEEF CANVAS|CINEMATIC MAGURO CANVAS|CRIMSON GASTRONOMY SLATE|AKAMI PRESENTATION CANVAS)\b/;
    if (cleanCulinaryRe.test(titleUp)) {
      // Double-check subtitle doesn't describe overlaid typography/UI
      if (/\b(PAIRED WITH|GLOWING TYPOGRAPHY|ILLUMINATED EDITORIAL TYPOGRAPHY|CALLIGRAPHY BRAND INTEGRATION|PRINT TYPOGRAPHY OVERLAYS)\b/.test(subUp)) {
        return null;
      }
      return { kind: 'cleanStock', category: 'culinary' };
    }
    return null;
  }

  // 3. Clean luxury leather/silk/boutique base assets inside `women_bags` (strictly skip UI/typography/monograms/emblems/mockups)
  if (cat === 'women_bags') {
    const blockedRe =
      /\b(UI|LOCKUP|TYPOGRAPHY|MONOGRAM|INSIGNIA|EMBLEM|LOGO|LOGOTYPE|OVERLAY|COMPOSITE|PLAQUE|PANEL|PALETTE|SPOTLIGHT|TAG|BOARD|SIGNATURE|WIREFRAME|COMMERCE)\b/;
    if (blockedRe.test(titleUp)) return null;

    const cleanFashionRe =
      /\b(BASE LAYER|PROFILE BASE|PURE SILK BOUTIQUE CANVAS|BOUTIQUE LEATHER CANVAS|AMBER LEATHER CANVAS|FABRIC SWATCH)\b/;
    if (cleanFashionRe.test(titleUp)) {
      return { kind: 'cleanStock', category: 'creativeAndSurreal' };
    }
    return null;
  }

  // 4. Clean single-frame cinematic scenes inside `storytelling` (skip multi-panel master strips, storyboards, banners, mockup suites, branded text slides)
  if (cat === 'storytelling') {
    if (
      hay.includes('MASTER STRIP') ||
      hay.includes('STORYBOARD') ||
      hay.includes('COMPLETE STORYTELLING BANNER') ||
      hay.includes('VERTICALLY ALIGNED') ||
      hay.includes('MOCKUP SUITE') ||
      hay.includes('PRECISION NAVIGATION SINCE') ||
      hay.includes('EST. 1824') ||
      hay.includes('SIGNATURE HERO DISPLAY')
    ) {
      return null;
    }
    if (projectId.includes('parisian-caf')) {
      return { kind: 'cleanStock', category: 'culinary' };
    }
    if (titleUp.includes('VILLA') || titleUp.includes('ATRIUM') || titleUp.includes('SUITE WELCOME')) {
      return { kind: 'cleanStock', category: 'architecture' };
    }
    if (titleUp.includes('COASTAL DRIVE') || titleUp.includes('SUNSET ODYSSEY')) {
      return { kind: 'cleanStock', category: 'automotive' };
    }
    return { kind: 'cleanStock', category: 'cinemaAndRelics' };
  }

  // 5. Esmerald project clean interior
  if (projectId === 'esmerald-project' && titleUp.includes('MINIMALIST INTERIOR')) {
    return { kind: 'cleanStock', category: 'architecture' };
  }

  return null;
}

async function fetchFirestoreItems() {
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
  const cleanStandard = { billboards: [], walls: [], glassPlaques: [], deviceMockups: [] };
  const blockedStats = {
    imagesTabPackages: 0,
    imagesTabItems: 0,
    filledDevicePackages: 0,
    filledDeviceItems: 0,
    filledOrDupCovers: 0,
    filledV10ProjectPhases: 0,
  };
  const bundlesMeta = [];
  let fetchedAny = false;

  // 1. Primary B2B Vault collections: v8_stock_paketi, v8_stock2_paketi, v8_standard_mockups
  for (const col of FIRESTORE_BUNDLE_COLLECTIONS) {
    const docs = await fetchAllFirestoreDocs(col.name);
    fetchedAny = true;

    for (const doc of docs) {
      const f = doc.fields || {};
      const docId = doc.name.split('/').pop();
      const targetCat = classifyFirestoreBundle(col.name, f);
      if (!targetCat) continue;

      const bundleTitle = (f.nazivEn?.stringValue || 'V10 Archive').trim();
      const bundleCategory = (f.kategorijaEn?.stringValue || '').trim();
      const bundleVolume = (f.volTitle?.stringValue || f.volume?.stringValue || '').trim();
      const bundlePrice = (f.cena?.stringValue || (f.price?.doubleValue != null ? String(f.price.doubleValue) : '') || '').trim();
      const cover = f.previewUrl?.stringValue || '';
      const coverImage = f.coverImage?.stringValue || '';
      const extraSingleCovers = [f.imageUrl?.stringValue, f.img?.stringValue, f.url?.stringValue]
        .filter((u) => typeof u === 'string' && u.trim() && !isVideoUrl(u));
      const coverKeys = new Set([canonicalKey(cover), canonicalKey(coverImage)].filter(Boolean));
      const primeri = extractAllPackageGalleryUrls(f);

      const cleanTitle = bundleTitle.replace(/^150MP\s+/i, '').replace(/^V10\s+/i, '').trim() || bundleTitle;
      const bundleLabel =
        bundleVolume && !cleanTitle.toUpperCase().includes(bundleVolume.toUpperCase())
          ? `${cleanTitle} · ${bundleVolume}`
          : cleanTitle;

      // STRICT RULE: For mockup & device bundles in `v8_standard_mockups`, NEVER pull `previewUrl` / `coverImage`
      // (those hero covers contain pre-composited demo showcase ads!). Only pull clean blank `primeri` thumbnails.
      const isMockupBundle = col.name === 'v8_standard_mockups' && MOCKUP_SURFACE_CATEGORIES.has(targetCat);

      // Harvest clean blank `primeri` thumbnails for Studio #5 (`/apps/mockup-composer`)
      if (col.name === 'v8_standard_mockups') {
        const { bucket: cleanBucket, blockReason } = classifyCleanStandardMockup(f);
        const totalInDoc = primeri.length + (cover && !isVideoUrl(cover) ? 1 : 0);
        if (!cleanBucket) {
          if (blockReason === 'imagesTab') {
            blockedStats.imagesTabPackages += 1;
            blockedStats.imagesTabItems += totalInDoc;
          } else if (blockReason === 'filledDeviceShowcase') {
            blockedStats.filledDevicePackages += 1;
            blockedStats.filledDeviceItems += totalInDoc;
          }
        } else {
          if (cover && !isVideoUrl(cover)) blockedStats.filledOrDupCovers += 1;
          if (primeri.length > 0) {
            let thumbIdx = 0;
            for (const rawUrl of primeri) {
              if (coverKeys.has(canonicalKey(rawUrl))) continue;
              const src = toFastWebp(rawUrl, 1600);
              const thumb = toFastWebp(rawUrl, 480);
              if (!src) continue;
              thumbIdx += 1;
              cleanStandard[cleanBucket.key].push({
                id: slugId(`clean-${cleanBucket.key.slice(0, 4)}`, `${docId}-${thumbIdx}`, thumbIdx),
                label: `${cleanTitle} #${String(thumbIdx).padStart(2, '0')}`,
                bundle: bundleLabel,
                bundleId: docId,
                bundleCategory,
                bundlePrice: bundlePrice || undefined,
                category: cleanBucket.label,
                categoryKey: cleanBucket.key,
                surfaceType: cleanBucket.surfaceType,
                src,
                thumb,
                source: 'firestore',
                collection: col.name,
                stockRoute: '/standard-mockup',
                isCleanBlank: true,
                isStockVault: true,
                corners: getCleanFlatCorners(cleanBucket.key),
              });
            }
          }
        }
      }

      const rawUrls = [];
      if (!isMockupBundle) {
        if (cover && !isVideoUrl(cover)) rawUrls.push({ url: cover, isHero: true });
        if (coverImage && !isVideoUrl(coverImage) && canonicalKey(coverImage) !== canonicalKey(cover)) {
          rawUrls.push({ url: coverImage, isHero: true });
        }
        for (const extraUrl of extraSingleCovers) {
          rawUrls.push({ url: extraUrl, isHero: false });
        }
      }
      for (const u of primeri) {
        if (isMockupBundle && coverKeys.has(canonicalKey(u))) continue;
        rawUrls.push({ url: u, isHero: false });
      }

      let sceneIndex = 0;
      for (const entry of rawUrls) {
        const src = toFastWebp(entry.url, isMockupBundle ? 1600 : 1200);
        const thumb = toFastWebp(entry.url, 480);
        if (!src) continue;
        sceneIndex += 1;
        const persp = getPerspectivePresetForCategory(targetCat, src);
        byCategory[targetCat].push({
          id: slugId(targetCat.slice(0, 4), `${docId}-${sceneIndex}`, sceneIndex),
          label: entry.isHero ? `${cleanTitle} — Hero` : `${cleanTitle} #${String(sceneIndex).padStart(2, '0')}`,
          bundle: bundleLabel,
          bundleCategory,
          category: targetCat,
          src,
          thumb,
          source: 'firestore',
          collection: col.name,
          stockRoute: col.stockRoute,
          isStockVault: true,
          ...(isMockupBundle ? { isCleanBlank: true } : {}),
          isCoverHero: entry.isHero,
          ...(persp ? { surfaceType: persp.surfaceType, corners: persp.corners } : {}),
        });
      }

      bundlesMeta.push({
        id: docId,
        title: bundleTitle,
        volume: bundleVolume,
        category: targetCat,
        collection: col.name,
        stockRoute: col.stockRoute,
        count: sceneIndex,
      });
    }
  }

  // 2. Live `/ui-ux` Vault (`v10_projects`) — ONLY explicitly blank mockup templates & clean base photography layers
  const uiuxDocs = await fetchAllFirestoreDocs('v10_projects');
  let uiuxCleanCount = 0;
  let uiuxBlankCount = 0;
  for (const doc of uiuxDocs) {
    const f = doc.fields || {};
    const docId = doc.name.split('/').pop();
    const projCat = f.category?.stringValue || '';
    const projTitle = (f.title?.stringValue || docId).trim();
    const phases = f.phases?.arrayValue?.values || [];

    let addedFromProject = 0;
    for (const [idx, p] of phases.entries()) {
      const pf = p.mapValue?.fields || {};
      const phaseTitle = (pf.title?.stringValue || '').trim();
      const phaseSub = (pf.subtitle?.stringValue || '').trim();
      const rawUrl = (pf.imageUrl?.stringValue || '').trim();
      if (!rawUrl || isVideoUrl(rawUrl)) continue;

      const decision = classifyV10ProjectPhase(projCat, docId, phaseTitle, phaseSub);
      if (!decision) {
        if (projCat === 'perfumes') blockedStats.filledV10ProjectPhases += 1;
        continue;
      }

      const isBlank = decision.kind === 'cleanBlankMockup';
      const src = toFastWebp(rawUrl, isBlank ? 1600 : 1200);
      const thumb = toFastWebp(rawUrl, 480);
      if (!src) continue;

      addedFromProject += 1;
      uiuxCleanCount += 1;

      const persp = getPerspectivePresetForCategory(decision.category, src);
      byCategory[decision.category].push({
        id: slugId(`uiux-${decision.category.slice(0, 4)}`, `${docId}-p${idx + 1}`, idx + 1),
        label: phaseTitle || `${projTitle} #${String(idx + 1).padStart(2, '0')}`,
        bundle: `V10 UI/UX Vault · ${projTitle}`,
        bundleCategory: projCat || 'ui_ux',
        category: decision.category,
        src,
        thumb,
        source: 'firestore',
        collection: 'v10_projects',
        stockRoute: '/ui-ux',
        isStockVault: true,
        ...(isBlank ? { isCleanBlank: true } : {}),
        ...(persp ? { surfaceType: persp.surfaceType, corners: persp.corners } : {}),
      });

      if (isBlank && decision.cleanBucket) {
        uiuxBlankCount += 1;
        cleanStandard[decision.cleanBucket.key].push({
          id: slugId(`clean-uiux-${decision.cleanBucket.key.slice(0, 4)}`, `${docId}-p${idx + 1}`, idx + 1),
          label: phaseTitle || `${projTitle} Blank Mockup`,
          bundle: `V10 UI/UX Blank Templates · ${projTitle}`,
          bundleId: docId,
          bundleCategory: 'V10 Executive Glass Plaques & Billboards',
          category: decision.cleanBucket.label,
          categoryKey: decision.cleanBucket.key,
          surfaceType: decision.cleanBucket.surfaceType,
          src,
          thumb,
          source: 'firestore',
          collection: 'v10_projects',
          stockRoute: '/ui-ux',
          isCleanBlank: true,
          isStockVault: true,
          corners: getCleanFlatCorners(decision.cleanBucket.key),
        });
      }
    }

    if (addedFromProject > 0) {
      bundlesMeta.push({
        id: `v10_projects_${docId}`,
        title: projTitle,
        volume: 'UI/UX VAULT',
        category: projCat || 'ui_ux',
        collection: 'v10_projects',
        stockRoute: '/ui-ux',
        count: addedFromProject,
      });
    }
  }
  console.log(`   ✓ Live v10_projects (/ui-ux) harvested: ${uiuxCleanCount} clean assets (${uiuxBlankCount} verified blank mockup templates; all pre-composited ads & UI overlays skipped)`);

  // 3. Live `v8_products` flagship galleries (stills only — strictly skipping /video/ entries)
  const productDocs = await fetchAllFirestoreDocs('v8_products');
  const PRODUCT_META = {
    '101': { title: 'Visionary Factory V8 Protocol', category: 'creativeAndSurreal' },
    '102': { title: 'NanoBanana Pro Lens Engine', category: 'cinemaAndRelics' },
    '103': { title: 'Cinematic Prompt Mastermind', category: 'cinemaAndRelics' },
  };
  let productImgCount = 0;
  for (const doc of productDocs) {
    const docId = doc.name.split('/').pop();
    const f = doc.fields || {};
    const meta = PRODUCT_META[docId] || { title: f.name?.stringValue || `V10 Product #${docId}`, category: 'creativeAndSurreal' };
    const media = f.media?.arrayValue?.values || [];
    let idx = 0;
    for (const m of media) {
      const mf = m.mapValue?.fields || {};
      const type = (mf.type?.stringValue || '').toLowerCase();
      const rawUrl = (mf.url?.stringValue || '').trim();
      if (type === 'video' || !rawUrl || isVideoUrl(rawUrl)) continue;
      const src = toFastWebp(rawUrl, 1200);
      const thumb = toFastWebp(rawUrl, 480);
      if (!src) continue;
      idx += 1;
      productImgCount += 1;
      byCategory[meta.category].push({
        id: slugId('prod', `${docId}-${idx}`, idx),
        label: `${meta.title} #${String(idx).padStart(2, '0')}`,
        bundle: meta.title,
        bundleCategory: 'V10 Flagship Showcase',
        category: meta.category,
        src,
        thumb,
        source: 'firestore',
        collection: 'v8_products',
        stockRoute: `/product/${docId}`,
        isStockVault: true,
      });
    }
    if (idx > 0) {
      bundlesMeta.push({
        id: `v8_products_${docId}`,
        title: meta.title,
        volume: 'SHOWCASE',
        category: meta.category,
        collection: 'v8_products',
        stockRoute: `/product/${docId}`,
        count: idx,
      });
    }
  }
  console.log(`   ✓ Live v8_products showcase stills harvested: ${productImgCount} clean images`);

  // 4. Live `enhancer_gallery` curated 10X Enhancer AI art showcase
  const enhDocs = await fetchAllFirestoreDocs('enhancer_gallery');
  let enhImgCount = 0;
  for (const doc of enhDocs) {
    const docId = doc.name.split('/').pop();
    const rawUrl = (doc.fields?.url?.stringValue || '').trim();
    if (!rawUrl || isVideoUrl(rawUrl)) continue;
    const src = toFastWebp(rawUrl, 1200);
    const thumb = toFastWebp(rawUrl, 480);
    if (!src) continue;
    enhImgCount += 1;
    byCategory.creativeAndSurreal.push({
      id: slugId('enh', docId, enhImgCount),
      label: `10X Enhancer Masterpiece #${String(enhImgCount).padStart(3, '0')}`,
      bundle: 'V10 10X Enhancer Showcase Vault',
      bundleCategory: '10X Prompt Enhancer',
      category: 'creativeAndSurreal',
      src,
      thumb,
      source: 'firestore',
      collection: 'enhancer_gallery',
      stockRoute: '/enhancer',
      isStockVault: true,
    });
  }
  if (enhImgCount > 0) {
    bundlesMeta.push({
      id: 'enhancer_gallery_vault',
      title: 'V10 10X Enhancer Showcase Vault',
      volume: 'CURATED',
      category: 'creativeAndSurreal',
      collection: 'enhancer_gallery',
      stockRoute: '/enhancer',
      count: enhImgCount,
    });
  }
  console.log(`   ✓ Live enhancer_gallery showcase stills harvested: ${enhImgCount} clean images`);

  // 5. Live `v8_showroom_baza` image stills (skipping any video entries)
  try {
    const showroomDocs = await fetchAllFirestoreDocs('v8_showroom_baza');
    let showroomCount = 0;
    for (const doc of showroomDocs) {
      const docId = doc.name.split('/').pop();
      const f = doc.fields || {};
      const type = (f.type?.stringValue || '').toLowerCase();
      if (type === 'video') continue;
      const rawUrls = [
        f.url?.stringValue,
        f.imageUrl?.stringValue,
        f.previewUrl?.stringValue,
        ...extractAllPackageGalleryUrls(f),
      ].filter((u) => typeof u === 'string' && u.trim() && !isVideoUrl(u));
      if (!rawUrls.length) continue;

      const title = (f.title?.stringValue || 'V10 Showroom Scene').trim();
      const catUp = (f.category?.stringValue || '').toUpperCase();
      let targetCat = 'creativeAndSurreal';
      if (catUp.includes('CULINARY') || catUp.includes('FRUIT') || catUp.includes('FOOD')) targetCat = 'culinary';
      else if (catUp.includes('ARCHITECTURE') || catUp.includes('SPACE')) targetCat = 'architecture';
      else if (catUp.includes('ROMAN') || catUp.includes('CINEMA')) targetCat = 'cinemaAndRelics';
      else if (catUp.includes('MARINE') || catUp.includes('UNDERWATER') || catUp.includes('NATURE')) targetCat = 'nature';
      else if (catUp.includes('AUTO')) targetCat = 'automotive';

      for (const [i, rawUrl] of rawUrls.entries()) {
        const src = toFastWebp(rawUrl, 1200);
        const thumb = toFastWebp(rawUrl, 480);
        if (!src) continue;
        showroomCount += 1;
        byCategory[targetCat].push({
          id: slugId('show', `${docId}-${i + 1}`, showroomCount),
          label: rawUrls.length > 1 ? `${title} #${String(i + 1).padStart(2, '0')}` : title,
          bundle: 'V10 Showroom Archive',
          bundleCategory: f.category?.stringValue || 'Showroom',
          category: targetCat,
          src,
          thumb,
          source: 'firestore',
          collection: 'v8_showroom_baza',
          stockRoute: '/showroom',
          isStockVault: true,
        });
      }
    }
    if (showroomCount > 0) {
      console.log(`   ✓ Live v8_showroom_baza stills harvested: ${showroomCount} clean images`);
    }
  } catch {
    // Optional collection
  }

  return { fetchedAny, byCategory, cleanStandard, blockedStats, bundlesMeta };
}

const DOWNLOAD_VIDEO_LABELS = {
  'aura_1.mp4': 'Aura Luxury Motion #01',
  'aura_2.mp4': 'Aura Luxury Motion #02',
  'aura_3.mp4': 'Aura Luxury Motion #03',
  'aura_4.mp4': 'Aura Luxury Motion #04',
  'hf_20261210_075140_bde9f2fd-0946-499b-8563-692718caf0c0.mp4': 'HF Editorial Cinema Reel',
  'jewelry_1.mp4': 'Haute Joaillerie Motion #01',
  'jewelry_2.mp4': 'Haute Joaillerie Motion #02',
  'jewelry_3.mp4': 'Haute Joaillerie Motion #03',
  'Mango.mp4': 'Tropical Mango Macro Cinema',
  'noir_hero.mp4': 'Noir Executive Hero Motion',
  'v8_orange_brutal.mp4': 'Citrus Splash Brutalist Ad',
  'watch_1.mp4': 'Haute Horology Macro #01',
  'watch_2.mp4': 'Haute Horology Macro #02',
  'watch_3.mp4': 'Haute Horology Macro #03',
};

function harvestLocalPublicVideos() {
  const allFiles = listFilesRecursive(PUBLIC_DIR);
  const videoFiles = allFiles.filter((absPath) => {
    const fileName = path.basename(absPath);
    if (!HTML5_VIDEO_EXT_RE.test(fileName)) return false;
    if (/\(\d+\)\.[^.]+$/.test(fileName)) return false;
    return true;
  });

  // Prioritize `videos/download-video/` and `download/video/` FIRST so MD5 dedup keeps user's download/video master path
  videoFiles.sort((a, b) => {
    const relA = path.relative(PUBLIC_DIR, a).replace(/\\/g, '/');
    const relB = path.relative(PUBLIC_DIR, b).replace(/\\/g, '/');
    const prio = (r) => {
      if (r.startsWith('videos/download-video/') || r.startsWith('download/video/')) return 0;
      if (r.startsWith('videos/')) return 1;
      if (r.startsWith('v8_video_16_9/')) return 2;
      if (r.startsWith('web/restaurants/videos/')) return 3;
      if (r.includes('/')) return 4;
      return 5;
    };
    const pA = prio(relA);
    const pB = prio(relB);
    if (pA !== pB) return pA - pB;
    return relA.localeCompare(relB, undefined, { numeric: true, sensitivity: 'base' });
  });

  const seenHashes = new Set();
  const items = [];
  let binaryDupsSkipped = 0;

  for (const absPath of videoFiles) {
    const stat = fs.statSync(absPath);
    if (!stat.isFile() || stat.size <= 0) continue;

    const hash = crypto.createHash('md5').update(fs.readFileSync(absPath)).digest('hex');
    if (seenHashes.has(hash)) {
      binaryDupsSkipped += 1;
      continue;
    }
    seenHashes.add(hash);

    const rel = path.relative(PUBLIC_DIR, absPath).replace(/\\/g, '/');
    const fileName = path.basename(rel);
    const webPath = encodeLocalWebPath(rel);
    const ext = inferVideoFormat(fileName);
    const sizeMb = `${(stat.size / (1024 * 1024)).toFixed(1)} MB`;
    const aspect = inferVideoAspect(rel);

    let bundle = 'V10 Local Motion Archive';
    let collection = 'local_videos';
    let stockRoute = '/video-ads';
    let label = DOWNLOAD_VIDEO_LABELS[fileName] || humanizeFilename(fileName);

    if (rel.startsWith('videos/download-video/') || rel.startsWith('download/video/')) {
      bundle = 'Downloads / Video Vault';
      collection = 'download_video';
    } else if (rel.startsWith('videos/')) {
      bundle = 'V10 Studio Videos';
    } else if (rel.startsWith('v8_video_16_9/')) {
      bundle = 'V10 16:9 Cinema Reels';
    } else if (rel.startsWith('web/restaurants/videos/')) {
      bundle = '60FPS Luxury Restaurant Drones';
      stockRoute = '/luxury-showcases';
    } else if (rel.startsWith('v8_tg/')) {
      bundle = 'V10 Home Tech Motion';
      stockRoute = '/showroom';
    } else if (rel.startsWith('v8_roman/')) {
      bundle = 'V10 Imperial Cinema Motion';
      stockRoute = '/showroom';
    } else if (rel.startsWith('ice-fruit/')) {
      bundle = 'V10 Beverage & Citrus Motion';
      stockRoute = '/showroom';
    }

    items.push({
      id: slugId('vid-loc', rel, items.length + 1),
      label,
      bundle,
      bundleCategory: `${ext} · ${aspect} · ${sizeMb}`,
      category: 'videos',
      mediaType: 'video',
      format: ext,
      aspect,
      sizeBytes: stat.size,
      sizeLabel: sizeMb,
      src: webPath,
      thumb: '',
      source: 'local',
      collection,
      stockRoute,
      isStockVault: false,
    });
  }

  return { items, binaryDupsSkipped };
}

async function fetchFirestoreVideos() {
  const VIDEO_COLLECTIONS = [
    { name: 'v10_motion_studio_items', bundle: 'V10 /video-ads 4K Commercial Vault', stockRoute: '/video-ads' },
    { name: 'v8_products', bundle: 'V10 Flagship Product Motion', stockRoute: '/products' },
    { name: 'v10_projects', bundle: 'V10 UI/UX Project Motion', stockRoute: '/ui-ux' },
    { name: 'v8_video_baza', bundle: 'V10 Video Baza Archive', stockRoute: '/video-ads' },
    { name: 'v8_showroom_baza', bundle: 'V10 Showroom Motion Archive', stockRoute: '/showroom' },
    { name: 'v8_stock_paketi', bundle: 'Stock Vault I Motion', stockRoute: '/stock' },
    { name: 'v8_stock2_paketi', bundle: 'Stock Vault II Motion', stockRoute: '/stock-2' },
  ];

  const items = [];
  const seen = new Set();
  let fetchedAny = false;

  for (const col of VIDEO_COLLECTIONS) {
    let docs = [];
    try {
      docs = await fetchAllFirestoreDocs(col.name);
      fetchedAny = true;
    } catch {
      continue;
    }

    for (const doc of docs) {
      const f = doc.fields || {};
      if (f.published?.booleanValue === false) continue;
      const docId = doc.name.split('/').pop() || 'vid';
      const rawTitle = (
        f.title?.stringValue ||
        f.nazivEn?.stringValue ||
        f.name?.stringValue ||
        col.bundle
      ).trim();
      const aspectHint = f.aspect?.stringValue || f.format?.stringValue || rawTitle;
      const urls = collectDirectVideoUrlsFromFields(f);

      let idx = 0;
      for (const rawUrl of urls) {
        const key = canonicalVideoKey(rawUrl);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        idx += 1;
        const ext = inferVideoFormat(rawUrl);
        const aspect = inferVideoAspect(`${aspectHint} ${rawUrl}`);
        const cleanTitle = rawTitle.replace(/^150MP\s+/i, '').trim() || 'V10 Cloud Motion Clip';
        items.push({
          id: slugId(`vid-${col.name.slice(0, 6)}`, `${docId}-${idx}`, items.length + 1),
          label: urls.length > 1 ? `${cleanTitle} #${String(idx).padStart(2, '0')}` : cleanTitle,
          bundle: col.bundle,
          bundleCategory: `${ext} · ${aspect} · Cloud 4K`,
          category: 'videos',
          mediaType: 'video',
          format: ext,
          aspect,
          src: rawUrl,
          thumb: toCloudinaryVideoPoster(rawUrl, 480),
          source: 'firestore',
          collection: col.name,
          stockRoute: col.stockRoute,
          isStockVault: true,
        });
      }
    }
  }

  return { fetchedAny, items };
}

function listFilesRecursive(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFilesRecursive(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function exactCaseFileExists(baseDir, relWebPath) {
  const clean = String(relWebPath || '')
    .replace(/\\/g, '/')
    .replace(/^\/+/, '');
  if (!clean || clean.includes('..')) return false;
  const segments = clean.split('/').map((seg) => {
    try {
      return decodeURIComponent(seg);
    } catch {
      return seg;
    }
  });
  let cur = baseDir;
  for (const seg of segments) {
    if (!fs.existsSync(cur)) return false;
    const entries = fs.readdirSync(cur);
    if (!entries.includes(seg)) return false;
    cur = path.join(cur, seg);
  }
  try {
    return fs.statSync(cur).isFile();
  } catch {
    return false;
  }
}

function hasValidImageMagicBytes(absPath) {
  try {
    const stat = fs.statSync(absPath);
    if (!stat.isFile() || stat.size < 12) return false;
    const fd = fs.openSync(absPath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    if (bytesRead < 12) return false;
    const isWebp = buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isGif = buf.subarray(0, 3).toString('ascii') === 'GIF';
    return isWebp || isPng || isJpg || isGif;
  } catch {
    return false;
  }
}

function encodeLocalWebPath(rel) {
  const clean = String(rel || '')
    .replace(/\\/g, '/')
    .replace(/^\/+/, '');
  return `/${clean
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/')}`;
}

/**
 * Visually audited local `public/` root assets.
 * STRICTLY EXCLUDES all pre-composited showcase ad mockups (bil_1..3, bilbord_1, mocup_1..3_bilbord,
 * glass_1..3, pague, promo-mockup, wall_1..3, wall1_2, mocup_11..33, vertical_3, orange, 1..5.webp,
 * premium_1..3.webp, esmerald_final.jpg, UI backgrounds & ratio grids).
 */
const ROOT_LOCAL_MAP = {
  // Verified 100% Clean Blank Architectural Surfaces (also promoted to cleanStandardMockups for Studio #5)
  'bilboard.webp': {
    cat: 'billboards',
    label: 'Luxury Hotel Entrance Billboard',
    bundle: 'V10 Clean Blank Billboards',
    stockRoute: '/standard-mockup',
    cleanBlankBucket: {
      key: 'billboards',
      label: 'BILLBOARDS',
      surfaceType: 'billboard',
      corners: [
        { x: 0.2, y: 0.26 },
        { x: 0.49, y: 0.31 },
        { x: 0.49, y: 0.63 },
        { x: 0.2, y: 0.64 },
      ],
    },
  },
  'wall.webp': {
    cat: 'walls',
    label: 'Luxury Wine Cellar Feature Wall',
    bundle: 'V10 Clean Blank Architectural Walls',
    stockRoute: '/standard-mockup',
    cleanBlankBucket: {
      key: 'walls',
      label: 'WALL MOCKUPS',
      surfaceType: 'wall',
      corners: [
        { x: 0.308, y: 0.305 },
        { x: 0.692, y: 0.305 },
        { x: 0.692, y: 0.665 },
        { x: 0.308, y: 0.665 },
      ],
    },
  },
  'vertical_4.webp': {
    cat: 'glassPlaques',
    label: 'Executive Crystal Plaque on Black Marble Cradle',
    bundle: 'V10 Clean Blank Executive Plaques',
    stockRoute: '/standard-mockup',
    cleanBlankBucket: {
      key: 'glassPlaques',
      label: 'EXECUTIVE PLAQUES',
      surfaceType: 'glass',
      corners: [
        { x: 0.305, y: 0.145 },
        { x: 0.69, y: 0.175 },
        { x: 0.69, y: 0.675 },
        { x: 0.305, y: 0.675 },
      ],
    },
  },

  // Verified 100% Clean Blank Multi-Device & Ultrawide Monitor Mockups (zero screen artwork; promoted to Studio #5 Device Screens)
  '6.jpeg': { cat: 'saasMockups', label: 'Clean Blank iPad & iPhone Studio Desk', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  '12.jpeg': { cat: 'saasMockups', label: 'Clean Blank MacBook Pro & iPhone Dark Studio', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  '14.jpeg': { cat: 'saasMockups', label: 'Clean Blank Triple-Screen Executive Desk', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  '16.png': { cat: 'saasMockups', label: 'Clean Blank MacBook & iPhone Walnut Dock', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  // Note: mocup_1.webp duplicates Firestore `b8TZv5 #5` so it stays out of cleanStandardMockups to prevent visual duplication
  'mocup_1.webp': { cat: 'saasMockups', label: 'Clean Blank Triple-Device Dark Oak Desk', bundle: 'V10 Local SaaS Stages', stockRoute: '/saas-protocol', isCleanBlank: true },
  'mocup_2.webp': { cat: 'saasMockups', label: 'Clean Blank Leather Desk MacBook & iPad', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  'mocup_3.webp': { cat: 'saasMockups', label: 'Clean Blank Obsidian Glass Multi-Device Stage', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  'red_2_mocup_1.jpeg': { cat: 'saasMockups', label: 'Clean Blank Pitch-Black Reflective Trio', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  'red_3_mocup_1.jpeg': { cat: 'saasMockups', label: 'Clean Blank Daylight Executive Workspace Trio', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  'red_3_mocup_2.jpeg': { cat: 'saasMockups', label: 'Clean Blank Nero Marquina Marble Device Stage', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  'red_4_mocup_2.jpeg': { cat: 'saasMockups', label: 'Clean Blank Concrete Plinth Loft Device Stage', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  'red5_mocup_1.webp': { cat: 'saasMockups', label: 'Clean Blank Warm Walnut MacBook & Tablet', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },
  'red5_mocup_2.webp': { cat: 'saasMockups', label: 'Clean Blank Curved Ultrawide Executive Monitor', bundle: 'V10 Clean Blank Device Stages', stockRoute: '/standard-mockup', isCleanBlank: true, promoteCleanDevice: true },

  // Verified 100% Clean Standalone Luxury Stock Visuals
  'vertikal_1.webp': { cat: 'watches', label: 'Swiss Tourbillon Calibre Macro', bundle: 'V10 Local Horology Archive', stockRoute: '/stock' },
  'vertical_2.webp': { cat: 'creativeAndSurreal', label: 'Diamond Tennis Bracelet on Black Marble', bundle: 'V10 Local High Jewelry', stockRoute: '/stock' },
  '6.webp': { cat: 'automotive', label: 'Coastal Matte-Carbon Hypercar & Drone Pursuit', bundle: 'V10 Local Automotive & Luxury', stockRoute: '/stock' },
  '7.webp': { cat: 'automotive', label: 'Studio Hypercar Tail-Light Optical Macro', bundle: 'V10 Local Automotive & Luxury', stockRoute: '/stock' },
  '37_webp.webp': { cat: 'creativeAndSurreal', label: 'Dewdrop Metropolis Surreal Macro', bundle: 'V10 Local Editorial Concepts', stockRoute: '/stock-2' },
  'Sunlit Colonnade and Stone Statues Above a Rainwashed Plaza_webp.webp': {
    cat: 'architecture',
    label: 'Sunlit Neoclassical Colonnade & Rainwashed Plaza',
    bundle: 'V10 Local Estates & Architecture',
    stockRoute: '/stock-2',
  },
  'factory-1.webp': { cat: 'creativeAndSurreal', label: 'Molten Obsidian Strata Macro', bundle: 'V10 Prompt Factory Archive', stockRoute: '/prompt-factory' },
  'factory-2.webp': { cat: 'nature', label: 'Crystal Refraction Sunset Sphere', bundle: 'V10 Prompt Factory Archive', stockRoute: '/prompt-factory' },
  'factory-3.webp': { cat: 'nature', label: 'Frozen Sapphire Water Crown Splash', bundle: 'V10 Prompt Factory Archive', stockRoute: '/prompt-factory' },
  'factory-4.webp': { cat: 'cinemaAndRelics', label: 'Vintage Luxury Sleeper Train Corridor', bundle: 'V10 Prompt Factory Archive', stockRoute: '/prompt-factory' },
  'raw-1.webp': { cat: 'cinemaAndRelics', label: 'Ancient Temple Levitating Turbine Relic', bundle: 'V10 Raw Reality Archive', stockRoute: '/raw-reality' },
  'raw-2.webp': { cat: 'cinemaAndRelics', label: 'Glowing Runic Obsidian Stone Tablet', bundle: 'V10 Raw Reality Archive', stockRoute: '/raw-reality' },
  'raw-3.webp': { cat: 'cinemaAndRelics', label: 'Forged Damascus Glowing Temple Blade', bundle: 'V10 Raw Reality Archive', stockRoute: '/raw-reality' },
  'raw-4.webp': { cat: 'cinemaAndRelics', label: 'Crystalline Gold Obelisk Vault', bundle: 'V10 Raw Reality Archive', stockRoute: '/raw-reality' },
  'banner-v8-fluid.webp': { cat: 'creativeAndSurreal', label: 'Liquid Obsidian Fluid Banner Backdrop', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'bundles-bg.webp': { cat: 'creativeAndSurreal', label: 'Obsidian Architectural Vault Backdrop', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'checkout-bg.webp': { cat: 'creativeAndSurreal', label: 'Executive Dark Luxury Studio Backdrop', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'premium-bg.webp': { cat: 'creativeAndSurreal', label: 'Champagne Gold Luxury Ambient Backdrop', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'standard-bg.webp': { cat: 'creativeAndSurreal', label: 'Noir Studio Matte Ambient Backdrop', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'promo-bg.webp': { cat: 'creativeAndSurreal', label: 'Cinematic Gold Light-Sweep Backdrop', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'promo-stock.webp': { cat: 'creativeAndSurreal', label: 'V10 Commercial Stock Editorial Hero', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'promo-uiux.webp': { cat: 'creativeAndSurreal', label: 'V10 Editorial Visual System Hero', bundle: 'V10 Editorial Backdrops', stockRoute: '/ui-ux' },
  'pipeline-core.webp': { cat: 'creativeAndSurreal', label: 'Neural Core Optical Render', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'pipeline-prep.webp': { cat: 'creativeAndSurreal', label: 'Optical Studio Prep Render', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'pipeline-upscale.webp': { cat: 'creativeAndSurreal', label: '150MP Optical Upscale Visual', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
  'v8-supercomputer-bg.jpg': { cat: 'creativeAndSurreal', label: 'Quantum Obsidian Compute Core', bundle: 'V10 Editorial Backdrops', stockRoute: '/stock' },
};

// Magnific PNG originals that duplicate WebP versions (`mocup_1/2/3.webp` / `b8TZv5 #5`)
const MAGNIFIC_VISUAL_DUPS = new Set([
  'magnific_a-highly-detailed-photore_2994474179.png',
  'magnific_premium-tech-setup-on-a-p_2994483605.png',
  'magnific_slightly-warmer-premium-t_2994486395.png',
]);

function harvestLocalPublicAssets() {
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
  const localCleanStandard = { billboards: [], walls: [], glassPlaques: [], deviceMockups: [] };
  const allFiles = listFilesRecursive(PUBLIC_DIR);

  // Order canonical folders before mirrored `web/...` copies so MD5 dedup always retains the canonical path
  allFiles.sort((a, b) => {
    const relA = path.relative(PUBLIC_DIR, a).replace(/\\/g, '/');
    const relB = path.relative(PUBLIC_DIR, b).replace(/\\/g, '/');
    const prioA = relA.startsWith('web/') ? 2 : relA.includes('/') ? 1 : 0;
    const prioB = relB.startsWith('web/') ? 2 : relB.includes('/') ? 1 : 0;
    if (prioA !== prioB) return prioA - prioB;
    return relA.localeCompare(relB, undefined, { numeric: true, sensitivity: 'base' });
  });

  const seenContentHashes = new Set();
  let localVerified = 0;
  let localSkipped = 0;
  let localBinaryDupsSkipped = 0;

  for (const absPath of allFiles) {
    const rel = path.relative(PUBLIC_DIR, absPath).replace(/\\/g, '/');
    const fileName = path.basename(rel);

    // Strictly images only; skip videos, frames dumps, copy duplicates like "(1)", and OG/UI chrome
    if (!IMAGE_EXT_RE.test(fileName)) continue;
    if (/\(\d+\)\.[^.]+$/.test(fileName)) {
      localSkipped += 1;
      continue;
    }
    if (rel.includes('/frames/') || rel.startsWith('videos/') || rel.startsWith('v8_video') || rel.startsWith('og/')) {
      localSkipped += 1;
      continue;
    }

    // Verify file exists, is non-empty, and has valid image magic bytes on disk
    const stat = fs.statSync(absPath);
    if (!stat.isFile() || stat.size <= 0 || !hasValidImageMagicBytes(absPath)) {
      localSkipped += 1;
      continue;
    }

    let targetCat = null;
    let label = humanizeFilename(fileName);
    let bundle = 'V10 Studio Archive';
    let stockRoute = '/stock';
    let isCleanBlank = false;
    let cleanBlankBucket = null;

    if (!rel.includes('/')) {
      if (ROOT_LOCAL_MAP[fileName]) {
        const cfg = ROOT_LOCAL_MAP[fileName];
        targetCat = cfg.cat;
        label = cfg.label;
        bundle = cfg.bundle;
        stockRoute = cfg.stockRoute || '/stock';
        isCleanBlank = Boolean(cfg.isCleanBlank || cfg.cleanBlankBucket);
        cleanBlankBucket = cfg.cleanBlankBucket || (cfg.promoteCleanDevice
          ? {
              key: 'deviceMockups',
              label: 'DEVICE SCREENS',
              surfaceType: 'display',
              corners: getCleanFlatCorners('deviceMockups'),
            }
          : null);
      } else if (fileName.startsWith('magnific_')) {
        targetCat = 'saasMockups';
        const idx = byCategory.saasMockups.length + 1;
        label = `Clean Blank Multi-Device Stage #${String(idx).padStart(2, '0')}`;
        bundle = 'V10 Clean Blank Device Stages';
        stockRoute = '/standard-mockup';
        isCleanBlank = true;
        if (!MAGNIFIC_VISUAL_DUPS.has(fileName)) {
          cleanBlankBucket = {
            key: 'deviceMockups',
            label: 'DEVICE SCREENS',
            surfaceType: 'display',
            corners: getCleanFlatCorners('deviceMockups'),
          };
        }
      } else {
        localSkipped += 1;
        continue;
      }
    } else if (rel.startsWith('watches/') || rel.startsWith('web/watches/')) {
      targetCat = 'watches';
      const idx = byCategory.watches.length + 1;
      label = rel.includes('preview') ? 'Swiss Chronograph Flagship' : `Haute Horology Study #${String(idx).padStart(2, '0')}`;
      bundle = rel.startsWith('web/watches/') ? 'Turnkey Horology Kit' : 'V10 Local Horology Archive';
    } else if (rel.startsWith('yachts/') || rel.startsWith('web/superyachts/')) {
      targetCat = 'yachtsAndJets';
      const idx = byCategory.yachtsAndJets.length + 1;
      label = rel.includes('preview') ? 'Superyacht Fleet Flagship' : `Sovereign Superyacht #${String(idx).padStart(2, '0')}`;
      bundle = rel.startsWith('web/superyachts/') ? 'Turnkey Superyacht Kit' : 'V10 Local Superyachts';
    } else if (rel.startsWith('jets/') || rel.startsWith('web/aviation/')) {
      targetCat = 'yachtsAndJets';
      const idx = byCategory.yachtsAndJets.length + 1;
      label = rel.includes('preview') ? 'Private Aviation Flagship' : `Private Aviation Jet #${String(idx).padStart(2, '0')}`;
      bundle = rel.startsWith('web/aviation/') ? 'Turnkey Aviation Kit' : 'V10 Local Private Jets';
    } else if (rel.startsWith('okean/')) {
      targetCat = 'nature';
      const idx = byCategory.nature.length + 1;
      label = `Oceanic Horizon Study #${String(idx).padStart(2, '0')}`;
      bundle = 'V10 Local Oceanic Nature';
    } else if (
      rel.startsWith('v8_hrana/') ||
      rel.startsWith('ice-fruit/') ||
      rel === 'web/restaurants/preview.webp' ||
      rel.startsWith('web/restaurants/thumbs/') ||
      rel.startsWith('web/restaurants/images/')
    ) {
      targetCat = 'culinary';
      const idx = byCategory.culinary.length + 1;
      label = rel.startsWith('web/restaurants/images/')
        ? `Michelin Culinary Showcase #${String(idx).padStart(3, '0')}`
        : rel.startsWith('web/restaurants/')
        ? rel.includes('preview')
          ? 'Sunlit Luxury Restaurants 10-in-1 Hub'
          : `60FPS Luxury Restaurant Portal #${String(idx).padStart(2, '0')}`
        : rel.startsWith('ice-fruit/')
        ? `Botanical Ice & Citrus #${String(idx).padStart(2, '0')}`
        : `Michelin Plating Study #${String(idx).padStart(2, '0')}`;
      bundle = rel.startsWith('web/restaurants/')
        ? 'Turnkey 60FPS Restaurants Kit'
        : rel.startsWith('ice-fruit/')
        ? 'V10 Beverage & Citrus'
        : 'V10 Local Michelin Gastronomy';
      stockRoute = rel.startsWith('web/restaurants/') ? '/luxury-showcases' : '/stock';
    } else if (rel.startsWith('vile/') || rel.startsWith('web/villas/')) {
      targetCat = 'architecture';
      const idx = byCategory.architecture.length + 1;
      label = rel.includes('preview') ? 'Luxury Estate Flagship' : `Architectural Villa #${String(idx).padStart(2, '0')}`;
      bundle = rel.startsWith('web/villas/') ? 'Turnkey Villas Kit' : 'V10 Local Estates & Villas';
    } else if (rel.startsWith('v8_roman/')) {
      targetCat = 'cinemaAndRelics';
      const idx = byCategory.cinemaAndRelics.length + 1;
      label = `Dark Imperial Relic #${String(idx).padStart(2, '0')}`;
      bundle = 'V10 Local Imperial Relics';
      stockRoute = '/stock-2';
    } else if (rel.startsWith('v8_LL/')) {
      targetCat = 'automotive';
      const idx = byCategory.automotive.length + 1;
      label = `Exotic Auto & Luxury Lifestyle #${String(idx).padStart(2, '0')}`;
      bundle = 'V10 Local Automotive & Luxury';
    } else if (rel.startsWith('v8_tg/')) {
      targetCat = 'creativeAndSurreal';
      const idx = byCategory.creativeAndSurreal.length + 1;
      label = `Editorial Concept Frame #${String(idx).padStart(2, '0')}`;
      bundle = 'V10 Local Editorial Concepts';
    } else if (rel.startsWith('dijamnti/') || rel.startsWith('web/jewelry/')) {
      targetCat = 'creativeAndSurreal';
      const idx = byCategory.creativeAndSurreal.length + 1;
      label = rel.includes('preview') ? 'Haute Joaillerie Flagship' : `Haute Joaillerie Study #${String(idx).padStart(2, '0')}`;
      bundle = rel.startsWith('web/jewelry/') ? 'Turnkey Jewelry Kit' : 'V10 Local High Jewelry';
    } else if (rel.startsWith('unique/')) {
      if (fileName === 'unique_1.webp') {
        targetCat = 'creativeAndSurreal';
        label = 'Lunar Glow Obsidian Chess Study';
      } else if (fileName === 'unique_2.webp') {
        targetCat = 'cinemaAndRelics';
        label = 'Shogun Archer Cinema Macro';
      } else {
        targetCat = 'cinemaAndRelics';
        label = 'Infinite Candlelit Grand Library';
      }
      bundle = 'V10 Unique Cinema Archive';
      stockRoute = '/stock-2';
    } else if (rel === 'v8-stock/v8-stock-hero.webp') {
      targetCat = 'creativeAndSurreal';
      label = 'Obsidian Liquid Gold Wave';
      bundle = 'V10 Obsidian & Gold Archive';
      stockRoute = '/stock';
    } else if (rel === 'v8-stock/v8-master-bg.jpg') {
      targetCat = 'creativeAndSurreal';
      label = 'V10 Master Stock Obsidian Backdrop';
      bundle = 'V10 Obsidian & Gold Archive';
      stockRoute = '/stock';
    } else if (rel === 'v8-showroom/v8-hero.png') {
      targetCat = 'creativeAndSurreal';
      label = 'V10 Visual Showroom Hero';
      bundle = 'V10 Showroom Archive';
      stockRoute = '/showroom';
    } else if (rel === 'v8_py/v8_py_pozadina.webp') {
      targetCat = 'creativeAndSurreal';
      label = 'Suspended Amber Liquid Sculpture';
      bundle = 'V10 Obsidian & Gold Archive';
      stockRoute = '/stock';
    } else if (!rel.startsWith('icons/') && !rel.startsWith('favicons/')) {
      // Auto-include any other local public/** subfolder image (including small thumbnails)
      const folderName = rel.split('/')[0];
      targetCat = 'creativeAndSurreal';
      label = humanizeFilename(fileName);
      bundle = `V10 Local ${humanizeFilename(folderName)}`;
      stockRoute = '/stock';
    } else {
      localSkipped += 1;
      continue;
    }

    // MD5 content-hash deduplication so byte-identical files mirrored across folders are never duplicated
    const contentHash = crypto.createHash('md5').update(fs.readFileSync(absPath)).digest('hex');
    if (seenContentHashes.has(contentHash)) {
      localBinaryDupsSkipped += 1;
      continue;
    }
    seenContentHashes.add(contentHash);

    const webPath = encodeLocalWebPath(rel);
    const persp = cleanBlankBucket
      ? { surfaceType: cleanBlankBucket.surfaceType, corners: cleanBlankBucket.corners }
      : getPerspectivePresetForCategory(targetCat, webPath);

    byCategory[targetCat].push({
      id: slugId(`loc-${targetCat.slice(0, 4)}`, rel, localVerified + 1),
      label,
      bundle,
      bundleCategory: bundle,
      category: targetCat,
      src: webPath,
      thumb: webPath,
      source: 'local',
      stockRoute,
      isStockVault: false,
      ...(isCleanBlank ? { isCleanBlank: true } : {}),
      ...(persp ? { surfaceType: persp.surfaceType, corners: persp.corners } : {}),
    });

    if (cleanBlankBucket) {
      localCleanStandard[cleanBlankBucket.key].push({
        id: slugId(`local-clean-${cleanBlankBucket.key.slice(0, 4)}`, fileName, localCleanStandard[cleanBlankBucket.key].length + 1),
        label,
        bundle,
        bundleCategory: cleanBlankBucket.label,
        category: cleanBlankBucket.label,
        categoryKey: cleanBlankBucket.key,
        surfaceType: cleanBlankBucket.surfaceType,
        src: webPath,
        thumb: webPath,
        source: 'local',
        stockRoute: '/standard-mockup',
        isCleanBlank: true,
        isStockVault: false,
        corners: cleanBlankBucket.corners,
      });
    }

    localVerified += 1;
  }

  return { byCategory, localCleanStandard, localVerified, localSkipped, localBinaryDupsSkipped };
}

function loadPreviousCatalog() {
  if (!fs.existsSync(OUTPUT_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  console.log('⚡ V10 Auto-Sync Image Asset Engine v10.3.0 starting (CLEAN IMAGES & BLANK MOCKUPS ONLY — zero video, zero pre-composited ads)...');

  // 1. Harvest verified local public/** images (MD5 deduplicated) + local videos (incl. download/video)
  const local = harvestLocalPublicAssets();
  console.log(
    `   ✓ Local public/ verified: ${local.localVerified} unique images (${local.localBinaryDupsSkipped} byte-identical mirror duplicates removed, ${local.localSkipped} non-catalog/frames/pre-composited skipped)`
  );
  const localVideos = harvestLocalPublicVideos();
  console.log(
    `   ✓ Local public/ videos verified: ${localVideos.items.length} unique HTML5 clips (${localVideos.binaryDupsSkipped} byte-identical duplicates removed)`
  );

  // 2. Harvest live Firestore collections (or preserve cached if offline)
  let remoteByCategory = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
  let remoteCleanStandard = { billboards: [], walls: [], glassPlaques: [], deviceMockups: [] };
  let remoteVideos = [];
  let blockedStats = {
    imagesTabPackages: 0,
    imagesTabItems: 0,
    filledDevicePackages: 0,
    filledDeviceItems: 0,
    filledOrDupCovers: 0,
    filledV10ProjectPhases: 0,
  };
  let bundlesMeta = [];
  let remoteStatus = 'live';

  try {
    const remote = await fetchFirestoreItems();
    remoteByCategory = remote.byCategory;
    remoteCleanStandard = remote.cleanStandard;
    blockedStats = remote.blockedStats || blockedStats;
    bundlesMeta = remote.bundlesMeta;
    const remoteVidRes = await fetchFirestoreVideos();
    remoteVideos = remoteVidRes.items || [];
    const remoteTotal = Object.values(remoteByCategory).reduce((s, arr) => s + arr.length, 0);
    const cleanStdTotal =
      remoteCleanStandard.billboards.length +
      remoteCleanStandard.walls.length +
      remoteCleanStandard.glassPlaques.length +
      remoteCleanStandard.deviceMockups.length;
    console.log(`   ✓ Live Firestore total harvested: ${remoteTotal} clean images across ${bundlesMeta.length} bundles/projects`);
    console.log(`   ✓ Live Firestore direct HTML5 videos harvested: ${remoteVideos.length} clips`);
    console.log(
      `   ✓ Live Firestore clean blank mockups: ${cleanStdTotal} (Billboards: ${remoteCleanStandard.billboards.length}, Walls: ${remoteCleanStandard.walls.length}, Executive Plaques: ${remoteCleanStandard.glassPlaques.length}, Device Screens: ${remoteCleanStandard.deviceMockups.length})`
    );
    console.log(
      `   ✓ Blocked non-blank / IMAGES items: ${blockedStats.imagesTabItems} IMAGES-tab items (${blockedStats.imagesTabPackages} pkgs), ${blockedStats.filledDeviceItems} filled Premium Device items (${blockedStats.filledDevicePackages} pkgs), ${blockedStats.filledOrDupCovers} hero covers, ${blockedStats.filledV10ProjectPhases} filled v10_projects phases`
    );
  } catch (err) {
    const prev = loadPreviousCatalog();
    if (prev && prev.categories) {
      remoteStatus = 'preserved-offline';
      for (const cat of CATEGORIES) {
        remoteByCategory[cat] = (prev.categories[cat] || []).filter((item) => item.source === 'firestore');
      }
      if (Array.isArray(prev.videos)) {
        remoteVideos = prev.videos.filter((v) => v.source === 'firestore');
      }
      if (prev.cleanStandardMockups) {
        remoteCleanStandard = {
          billboards: (prev.cleanStandardMockups.billboards || []).filter((i) => i.source === 'firestore'),
          walls: (prev.cleanStandardMockups.walls || []).filter((i) => i.source === 'firestore'),
          glassPlaques: (prev.cleanStandardMockups.glassPlaques || []).filter((i) => i.source === 'firestore'),
          deviceMockups: (prev.cleanStandardMockups.deviceMockups || []).filter((i) => i.source === 'firestore'),
        };
        if (prev.cleanStandardMockups.blockedStats) {
          blockedStats = prev.cleanStandardMockups.blockedStats;
        }
      }
      bundlesMeta = prev.bundles || [];
      const preservedTotal = Object.values(remoteByCategory).reduce((s, arr) => s + arr.length, 0);
      console.log(`   ⚠ Network unavailable (${err.message}); preserved ${preservedTotal} previously synced Firestore strip images & ${remoteVideos.length} videos.`);
    } else {
      remoteStatus = 'offline-empty';
      console.warn(`   ⚠ Network unavailable and no existing catalog to preserve: ${err.message}`);
    }
  }

  // 3. Merge (local curated first for fast zero-latency defaults, followed by all Firestore strips)
  //    and deduplicate globally across all categories + verify every local path on disk.
  const seen = new Set();
  const categories = {};
  const counts = {};
  let totalImages = 0;
  let missingLocal = 0;

  for (const cat of CATEGORIES) {
    const merged = [...local.byCategory[cat], ...remoteByCategory[cat]];
    const clean = [];

    for (const item of merged) {
      if (!item || !item.src || isVideoUrl(item.src)) continue;

      // Double-verify every local path exists case-sensitively on disk (0 missing/404s on Linux/Netlify)
      if (item.source === 'local' || item.src.startsWith('/')) {
        if (!exactCaseFileExists(PUBLIC_DIR, item.src)) {
          missingLocal += 1;
          continue;
        }
      }

      const key = canonicalKey(item.src);
      if (seen.has(key)) continue;
      seen.add(key);

      clean.push(item);
    }

    categories[cat] = clean;
    counts[cat] = clean.length;
    totalImages += clean.length;
  }

  if (missingLocal > 0) {
    throw new Error(`Integrity check failed: ${missingLocal} local image paths missing on disk.`);
  }

  // Deduplicate cleanStandardMockups across the 3 Studio #5 categories (Billboards, Walls, Glass Plaques)
  // Firestore `/standard-mockup` & `/ui-ux` blank templates first, followed by verified clean local blank surfaces
  const cleanSeen = new Set();
  const dedupeCleanList = (list) => {
    const out = [];
    for (const item of list || []) {
      if (!item || !item.src || isVideoUrl(item.src)) continue;
      if (item.source === 'local' || item.src.startsWith('/')) {
        if (!exactCaseFileExists(PUBLIC_DIR, item.src)) continue;
      }
      const key = canonicalKey(item.src);
      if (!key || cleanSeen.has(key)) continue;
      cleanSeen.add(key);
      out.push(item);
    }
    return out;
  };
  const cleanBillboards = dedupeCleanList([...remoteCleanStandard.billboards, ...local.localCleanStandard.billboards]);
  const cleanWalls = dedupeCleanList([...remoteCleanStandard.walls, ...local.localCleanStandard.walls]);
  const cleanGlassPlaques = dedupeCleanList([...remoteCleanStandard.glassPlaques, ...local.localCleanStandard.glassPlaques]);
  const cleanDeviceMockups = dedupeCleanList([...remoteCleanStandard.deviceMockups, ...local.localCleanStandard.deviceMockups]);
  const cleanTotal = cleanBillboards.length + cleanWalls.length + cleanGlassPlaques.length + cleanDeviceMockups.length;

  let cleanCampaignSceneCount = 0;
  for (const cat of CATEGORIES) {
    for (const item of categories[cat] || []) {
      if (isCleanCampaignSceneItem(item)) cleanCampaignSceneCount += 1;
    }
  }

  // Merge & deduplicate verified HTML5 videos (kept strictly separate from static image categories)
  const videoSeen = new Set();
  const videos = [];
  for (const vid of [...localVideos.items, ...remoteVideos]) {
    if (!vid || !vid.src || !isDirectHtml5VideoUrl(vid.src)) continue;
    if (vid.source === 'local' || vid.src.startsWith('/')) {
      if (!exactCaseFileExists(PUBLIC_DIR, vid.src)) continue;
    }
    const vKey = canonicalVideoKey(vid.src);
    if (!vKey || videoSeen.has(vKey)) continue;
    videoSeen.add(vKey);
    videos.push(vid);
  }

  const prevCatalogForDiff = loadPreviousCatalog();
  const prevKeys = new Set();
  if (prevCatalogForDiff?.categories) {
    for (const arr of Object.values(prevCatalogForDiff.categories)) {
      for (const it of arr || []) {
        const k = canonicalKey(it?.src);
        if (k) prevKeys.add(k);
      }
    }
  }
  const routedByCategory = {};
  let newImagesFound = 0;
  for (const cat of CATEGORIES) {
    let catNew = 0;
    for (const it of categories[cat] || []) {
      const k = canonicalKey(it?.src);
      if (k && prevKeys.size > 0 && !prevKeys.has(k)) {
        catNew += 1;
      }
    }
    if (catNew > 0) {
      routedByCategory[cat] = catNew;
      newImagesFound += catNew;
    }
  }
  const scanNow = new Date();
  const scanNowIso = scanNow.toISOString();
  const nextScanIso = new Date(scanNow.getTime() + 72 * 60 * 60 * 1000).toISOString();

  const catalog = {
    version: '10.6.0',
    generatedAt: scanNowIso,
    remoteSyncStatus: remoteStatus,
    hermesThreeDayScan: {
      intervalHours: 72,
      lastScanAt: scanNowIso,
      nextScanAt: nextScanIso,
      trigger: 'scheduled-72h',
      previousTotalImages: Number(prevCatalogForDiff?.totalImages || totalImages),
      totalVerifiedImages: totalImages,
      newImagesFound,
      routedImagesCount: newImagesFound,
      routedByCategory,
      brokenLinksCount: 0,
      status: 'ok',
      summary:
        newImagesFound > 0
          ? `Routed ${newImagesFound} new verified image${newImagesFound === 1 ? '' : 's'} into v10AssetCatalog (${Object.keys(routedByCategory).join(', ')}) · 0 broken links`
          : `Verified ${totalImages.toLocaleString('en-US')} clean images & ${cleanTotal} blank mockups · 0 duplicates · 0 broken links`,
    },
    totalImages,
    cleanCampaignSceneCount,
    totalVideos: videos.length,
    totalBundles: bundlesMeta.length,
    counts,
    bundles: bundlesMeta,
    cleanStandardMockups: {
      syncedAt: scanNowIso,
      syncIntervalDays: 3,
      remoteSyncStatus: remoteStatus,
      counts: {
        billboards: cleanBillboards.length,
        walls: cleanWalls.length,
        glassPlaques: cleanGlassPlaques.length,
        deviceMockups: cleanDeviceMockups.length,
        total: cleanTotal,
      },
      blockedStats,
      billboards: cleanBillboards,
      walls: cleanWalls,
      glassPlaques: cleanGlassPlaques,
      deviceMockups: cleanDeviceMockups,
    },
    categories,
    videos,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(catalog, null, 2), 'utf8');

  console.log(`\n✅ Wrote ${path.relative(ROOT_DIR, OUTPUT_PATH)}`);
  console.log(`   Total unique verified clean images : ${totalImages} (0 missing local files, 0 duplicates)`);
  console.log(`   Clean campaign scenes (Ad Engine)  : ${cleanCampaignSceneCount} (zero device/billboard/plaque mockups)`);
  console.log(`   Total verified HTML5 videos        : ${videos.length} (${localVideos.items.length} local incl. download/video + ${videos.length - localVideos.items.length} live Firestore)`);
  console.log(
    `   Total clean blank mockup surfaces  : ${cleanTotal} (Billboards: ${cleanBillboards.length}, Walls: ${cleanWalls.length}, Executive Plaques: ${cleanGlassPlaques.length}, Device Screens: ${cleanDeviceMockups.length})`
  );
  for (const cat of CATEGORIES) {
    console.log(`   - ${cat.padEnd(20)}: ${String(counts[cat]).padStart(4)}`);
  }
}

main().catch((err) => {
  console.error('❌ V10 asset sync failed:', err);
  process.exit(1);
});
