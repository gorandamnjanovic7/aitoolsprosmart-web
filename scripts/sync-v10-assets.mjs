#!/usr/bin/env node
/**
 * V10 Auto-Sync Image Asset Engine
 * Harvests ALL verified image assets (STRICTLY IMAGES ONLY — zero /video-ads, .mp4, or .webm)
 * from:
 *  1) Live Firestore stock & mockup collections (`v8_stock_paketi`, `v8_stock2_paketi`, `v8_standard_mockups`)
 *     covering all 20-image & 10-image Cloudinary .webp strips across 50+ bundles.
 *  2) Verified local `public/**` assets (billboards, walls, glass plaques, urban displays,
 *     watches, yachts, jets, culinary, villas, imperial relics, jewelry, SaaS mockups).
 *
 * Outputs `src/apps/shared/v10AssetCatalog.json` with 0 missing local paths and 0 duplicates.
 * Safe in offline/sandbox builds: preserves previously synced Firestore items if network is unreachable
 * while always re-verifying every local public/ file on disk.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'apps', 'shared', 'v10AssetCatalog.json');

const FIRESTORE_PROJECT = 'ai-tools-pro-smart';
const FIRESTORE_COLLECTIONS = [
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

const IMAGE_EXT_RE = /\.(webp|jpg|jpeg|png)$/i;
const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|avi|mkv)$/i;

function toFastWebp(url, width = 1200) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || VIDEO_EXT_RE.test(trimmed)) return '';
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/upload/')) return trimmed;
  // Strip any existing transform block directly after /upload/ so we normalize cleanly
  const clean = trimmed.replace(/\/upload\/(?:f_[^/]+|q_[^/]+|w_[^/]+|c_[^/]+)(?:,[^/]+)*\//, '/upload/');
  return clean.replace('/upload/', `/upload/f_webp,q_auto:good,w_${width}/`);
}

function canonicalKey(url) {
  if (!url) return '';
  const s = url.trim();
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

/**
 * Classify a Firestore bundle into one of the 14 canonical V10 categories.
 */
function classifyFirestoreBundle(colName, docFields) {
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
  if (hay.includes('HOSPITALITY') || hay.includes('BOUTIQUE HOTEL')) return 'hospitalityWalls';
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
    return {
      surfaceType: 'tall',
      corners: [
        { x: 0.27, y: 0.12 },
        { x: 0.73, y: 0.14 },
        { x: 0.73, y: 0.84 },
        { x: 0.27, y: 0.86 },
      ],
    };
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
 * Classify a Firestore `v8_standard_mockups` bundle strictly into the 3 clean blank
 * `/standard-mockup` categories used by Studio #5 (`/apps/mockup-composer`):
 *   - 'billboards'   ('BILLBOARD MOCKUPS')
 *   - 'walls'        ('WALL MOCKUPS')
 *   - 'glassPlaques' ('GLASS PLAQUES')
 * Excludes UI/UX, SaaS device mockups, videos, and unpublished items.
 */
function classifyCleanStandardMockup(docFields) {
  if (docFields.published?.booleanValue === false) return null;
  const fmt = (docFields.format?.stringValue || '').toUpperCase();
  const title = (docFields.nazivEn?.stringValue || '').toUpperCase();
  const cat = (docFields.kategorijaEn?.stringValue || '').toUpperCase();
  const hay = `${fmt} | ${cat} | ${title}`;

  if (hay.includes('VIDEO AD') || hay.includes('MOTION AD') || hay.includes('.MP4') || hay.includes('.WEBM')) {
    return null;
  }
  if (fmt.includes('UI/UX') || fmt.includes('DEVICE MOCKUPS')) {
    return null;
  }
  if (fmt.includes('BILLBOARD')) {
    return { key: 'billboards', label: 'BILLBOARD MOCKUPS', surfaceType: 'billboard' };
  }
  if (fmt.includes('EXECUTIVE PLAQUES') || fmt.includes('GLASS PLAQUE')) {
    return { key: 'glassPlaques', label: 'GLASS PLAQUES', surfaceType: 'glass' };
  }
  if (fmt.includes('WALL MOCKUPS')) {
    return { key: 'walls', label: 'WALL MOCKUPS', surfaceType: 'wall' };
  }
  return null;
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
  return [
    { x: 0.24, y: 0.20 },
    { x: 0.76, y: 0.20 },
    { x: 0.76, y: 0.70 },
    { x: 0.24, y: 0.70 },
  ];
}

async function fetchFirestoreItems() {
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
  const cleanStandard = { billboards: [], walls: [], glassPlaques: [] };
  const bundlesMeta = [];
  let fetchedAny = false;

  for (const col of FIRESTORE_COLLECTIONS) {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/(default)/documents/${col.name}?pageSize=200`;
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) {
      throw new Error(`Firestore HTTP ${res.status} for ${col.name}`);
    }
    const json = await res.json();
    const docs = json.documents || [];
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
      const primeri = (f.primeri?.arrayValue?.values || [])
        .map((v) => v.stringValue)
        .filter((u) => typeof u === 'string' && u.trim() && !VIDEO_EXT_RE.test(u));

      const rawUrls = [];
      if (cover && !VIDEO_EXT_RE.test(cover)) rawUrls.push(cover);
      for (const u of primeri) rawUrls.push(u);

      const cleanTitle = bundleTitle.replace(/^150MP\s+/i, '').replace(/^V10\s+/i, '').trim() || bundleTitle;
      const bundleLabel = bundleVolume && !cleanTitle.toUpperCase().includes(bundleVolume.toUpperCase())
        ? `${cleanTitle} · ${bundleVolume}`
        : cleanTitle;

      // Harvest ONLY clean blank `primeri` thumbnails (NEVER pre-composited `previewUrl` hero banners)
      // for Studio #5 (`/apps/mockup-composer`) across Billboards, Walls & Glass Plaques.
      if (col.name === 'v8_standard_mockups') {
        const cleanBucket = classifyCleanStandardMockup(f);
        if (cleanBucket && primeri.length > 0) {
          const coverKeys = new Set([canonicalKey(cover), canonicalKey(coverImage)].filter(Boolean));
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

      let sceneIndex = 0;
      for (const rawUrl of rawUrls) {
        const src = toFastWebp(rawUrl, 1200);
        const thumb = toFastWebp(rawUrl, 480);
        if (!src) continue;
        sceneIndex += 1;
        const persp = getPerspectivePresetForCategory(targetCat, src);
        byCategory[targetCat].push({
          id: slugId(targetCat.slice(0, 4), `${docId}-${sceneIndex}`, sceneIndex),
          label: sceneIndex === 1 ? `${cleanTitle} — Hero` : `${cleanTitle} #${String(sceneIndex).padStart(2, '0')}`,
          bundle: bundleLabel,
          bundleCategory,
          category: targetCat,
          src,
          thumb,
          source: 'firestore',
          collection: col.name,
          stockRoute: col.stockRoute,
          isStockVault: true,
          isCoverHero: sceneIndex === 1,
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

  return { fetchedAny, byCategory, cleanStandard, bundlesMeta };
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

const ROOT_LOCAL_MAP = {
  // Architectural Billboards
  'bilboard.webp': { cat: 'billboards', label: 'Urban Highway Billboard', bundle: 'V10 Local Billboards' },
  'bilbord_1.webp': { cat: 'billboards', label: 'Metropolitan Flagship OOH', bundle: 'V10 Local Billboards' },
  'bil_1.webp': { cat: 'billboards', label: 'Boulevard Skyline Board I', bundle: 'V10 Local Billboards' },
  'bil_2.webp': { cat: 'billboards', label: 'Downtown Expressway Board II', bundle: 'V10 Local Billboards' },
  'bil_3.webp': { cat: 'billboards', label: 'Night District Illuminated OOH', bundle: 'V10 Local Billboards' },
  'mocup_1_bilbord.webp': { cat: 'billboards', label: 'Panoramic Plaza Billboard I', bundle: 'V10 Local Billboards' },
  'mocup_2_bilbord.webp': { cat: 'billboards', label: 'Architectural Overpass Board II', bundle: 'V10 Local Billboards' },
  'mocup_3_bilbord.webp': { cat: 'billboards', label: 'Curved Corner Tower Board III', bundle: 'V10 Local Billboards' },

  // Executive Glass Plaques
  'glass_1.webp': { cat: 'glassPlaques', label: '3D Glass Executive Plaque I', bundle: 'V10 Local Glass Plaques' },
  'glass_2.png': { cat: 'glassPlaques', label: 'Smoked Crystal Award Slab II', bundle: 'V10 Local Glass Plaques' },
  'glass_3.webp': { cat: 'glassPlaques', label: 'Beveled Obsidian Glass III', bundle: 'V10 Local Glass Plaques' },
  'pague.webp': { cat: 'glassPlaques', label: 'Architectural Lobby Plaque', bundle: 'V10 Local Glass Plaques' },
  'promo-mockup.webp': { cat: 'glassPlaques', label: 'Executive Showcase Glass Stand', bundle: 'V10 Local Glass Plaques' },

  // Luxury Walls & Galleries
  'wall_1.webp': { cat: 'walls', label: 'Executive Marble Wall I', bundle: 'V10 Local Architectural Walls' },
  'wall.webp': { cat: 'walls', label: 'Architectural Gallery Wall', bundle: 'V10 Local Architectural Walls' },
  'wall1_2.webp': { cat: 'walls', label: 'Atrium Monolith Wall II', bundle: 'V10 Local Architectural Walls' },
  'wall_2.webp': { cat: 'walls', label: 'Minimalist Concrete Facade', bundle: 'V10 Local Architectural Walls' },
  'wall_3.webp': { cat: 'walls', label: 'Flagship Boutique Wall III', bundle: 'V10 Local Architectural Walls' },
  'mocup_1.webp': { cat: 'walls', label: 'Studio Interior Frame I', bundle: 'V10 Local Architectural Walls' },
  'mocup_2.webp': { cat: 'walls', label: 'Studio Interior Frame II', bundle: 'V10 Local Architectural Walls' },
  'mocup_3.webp': { cat: 'walls', label: 'Studio Interior Frame III', bundle: 'V10 Local Architectural Walls' },
  'mocup_11.webp': { cat: 'walls', label: 'Gallery Hallway Signage I', bundle: 'V10 Local Architectural Walls' },
  'mocup_22.webp': { cat: 'walls', label: 'Gallery Hallway Signage II', bundle: 'V10 Local Architectural Walls' },
  'mocup_33.webp': { cat: 'walls', label: 'Gallery Hallway Signage III', bundle: 'V10 Local Architectural Walls' },

  // Urban & Digital Displays
  'red5_mocup_1.webp': { cat: 'urbanDisplays', label: 'Editorial Urban Display I', bundle: 'V10 Local Urban Displays' },
  'red5_mocup_2.webp': { cat: 'urbanDisplays', label: 'Editorial Urban Display II', bundle: 'V10 Local Urban Displays' },
  'red_2_mocup_1.jpeg': { cat: 'urbanDisplays', label: 'City Lightbox Signage I', bundle: 'V10 Local Urban Displays' },
  'red_3_mocup_1.jpeg': { cat: 'urbanDisplays', label: 'Luxury Retail Kiosk I', bundle: 'V10 Local Urban Displays' },
  'red_3_mocup_2.jpeg': { cat: 'urbanDisplays', label: 'Luxury Retail Kiosk II', bundle: 'V10 Local Urban Displays' },
  'red_4_mocup_2.jpeg': { cat: 'urbanDisplays', label: 'High-Street LED Display', bundle: 'V10 Local Urban Displays' },
  'vertikal_1.webp': { cat: 'urbanDisplays', label: 'Vertical Street Totem I', bundle: 'V10 Local Urban Displays' },
  'vertical_2.webp': { cat: 'urbanDisplays', label: 'Vertical Mall Monolith II', bundle: 'V10 Local Urban Displays' },
  'vertical_3.webp': { cat: 'urbanDisplays', label: 'Vertical Airport Totem III', bundle: 'V10 Local Urban Displays' },
  'vertical_4.webp': { cat: 'urbanDisplays', label: 'Vertical Luxury Display IV', bundle: 'V10 Local Urban Displays' },

  // Culinary
  'orange.webp': { cat: 'culinary', label: 'Blood Orange Culinary Study', bundle: 'V10 Local Culinary' },
};

function harvestLocalPublicAssets() {
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
  const allFiles = listFilesRecursive(PUBLIC_DIR);

  // Natural sort for predictable numbering (1, 2, ..., 10)
  allFiles.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  let localVerified = 0;
  let localSkipped = 0;

  for (const absPath of allFiles) {
    const rel = path.relative(PUBLIC_DIR, absPath).replace(/\\/g, '/');
    const fileName = path.basename(rel);

    // Strictly images only; skip videos, frames dumps, copy duplicates like "(1)", and OG/UI chrome
    if (!IMAGE_EXT_RE.test(fileName)) continue;
    if (/\(\d+\)\.[^.]+$/.test(fileName)) { localSkipped += 1; continue; }
    if (rel.includes('/frames/') || rel.startsWith('videos/') || rel.startsWith('v8_video') || rel.startsWith('og/')) {
      localSkipped += 1;
      continue;
    }

    // Verify file exists and is non-empty on disk
    const stat = fs.statSync(absPath);
    if (!stat.isFile() || stat.size < 512) {
      localSkipped += 1;
      continue;
    }

    let targetCat = null;
    let label = humanizeFilename(fileName);
    let bundle = 'V10 Studio Archive';
    let stockRoute = '/stock';

    if (!rel.includes('/')) {
      if (ROOT_LOCAL_MAP[fileName]) {
        targetCat = ROOT_LOCAL_MAP[fileName].cat;
        label = ROOT_LOCAL_MAP[fileName].label;
        bundle = ROOT_LOCAL_MAP[fileName].bundle;
        stockRoute = ['billboards', 'walls', 'glassPlaques', 'urbanDisplays'].includes(targetCat) ? '/standard-mockup' : '/stock';
      } else if (fileName.startsWith('magnific_')) {
        targetCat = 'saasMockups';
        const idx = byCategory.saasMockups.length + 1;
        label = `SaaS Multi-Device Stage #${String(idx).padStart(2, '0')}`;
        bundle = 'V10 Local SaaS Stages';
        stockRoute = '/saas-protocol';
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
    } else if (rel.startsWith('v8_hrana/') || rel.startsWith('ice-fruit/') || rel === 'web/restaurants/preview.webp' || rel.startsWith('web/restaurants/thumbs/')) {
      targetCat = 'culinary';
      const idx = byCategory.culinary.length + 1;
      label = rel.startsWith('web/restaurants/')
        ? (rel.includes('preview') ? 'Sunlit Luxury Restaurants 10-in-1 Hub' : `60FPS Luxury Restaurant Portal #${String(idx).padStart(2, '0')}`)
        : rel.startsWith('ice-fruit/')
        ? `Botanical Ice & Citrus #${String(idx).padStart(2, '0')}`
        : `Michelin Plating Study #${String(idx).padStart(2, '0')}`;
      bundle = rel.startsWith('web/restaurants/')
        ? 'Turnkey 60FPS Restaurants Kit'
        : rel.startsWith('ice-fruit/')
        ? 'V10 Beverage & Citrus'
        : 'V10 Local Michelin Gastronomy';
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
    } else {
      localSkipped += 1;
      continue;
    }

    const webPath = `/${rel}`;
    const persp = getPerspectivePresetForCategory(targetCat, webPath);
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
      ...(persp ? { surfaceType: persp.surfaceType, corners: persp.corners } : {}),
    });
    localVerified += 1;
  }

  return { byCategory, localVerified, localSkipped };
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
  console.log('⚡ V10 Auto-Sync Image Asset Engine starting (IMAGES ONLY — video excluded)...');

  // 1. Harvest verified local public/** images
  const local = harvestLocalPublicAssets();
  console.log(`   ✓ Local public/ verified: ${local.localVerified} images (${local.localSkipped} skipped non-catalog/frames/duplicates)`);

  // 2. Harvest live Firestore /stock, /stock-2, /standard-mockup strips (or preserve cached if offline)
  let remoteByCategory = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
  let remoteCleanStandard = { billboards: [], walls: [], glassPlaques: [] };
  let bundlesMeta = [];
  let remoteStatus = 'live';

  try {
    const remote = await fetchFirestoreItems();
    remoteByCategory = remote.byCategory;
    remoteCleanStandard = remote.cleanStandard;
    bundlesMeta = remote.bundlesMeta;
    const remoteTotal = Object.values(remoteByCategory).reduce((s, arr) => s + arr.length, 0);
    const cleanStdTotal =
      remoteCleanStandard.billboards.length +
      remoteCleanStandard.walls.length +
      remoteCleanStandard.glassPlaques.length;
    console.log(`   ✓ Live Firestore strips fetched: ${remoteTotal} images across ${bundlesMeta.length} bundles`);
    console.log(`   ✓ Clean blank /standard-mockup thumbnails: ${cleanStdTotal} (Billboards: ${remoteCleanStandard.billboards.length}, Walls: ${remoteCleanStandard.walls.length}, Glass Plaques: ${remoteCleanStandard.glassPlaques.length})`);
  } catch (err) {
    const prev = loadPreviousCatalog();
    if (prev && prev.categories) {
      remoteStatus = 'preserved-offline';
      for (const cat of CATEGORIES) {
        remoteByCategory[cat] = (prev.categories[cat] || []).filter((item) => item.source === 'firestore');
      }
      if (prev.cleanStandardMockups) {
        remoteCleanStandard = {
          billboards: prev.cleanStandardMockups.billboards || [],
          walls: prev.cleanStandardMockups.walls || [],
          glassPlaques: prev.cleanStandardMockups.glassPlaques || [],
        };
      }
      bundlesMeta = prev.bundles || [];
      const preservedTotal = Object.values(remoteByCategory).reduce((s, arr) => s + arr.length, 0);
      console.log(`   ⚠ Network unavailable (${err.message}); preserved ${preservedTotal} previously synced Firestore strip images.`);
    } else {
      remoteStatus = 'offline-empty';
      console.warn(`   ⚠ Network unavailable and no existing catalog to preserve: ${err.message}`);
    }
  }

  // 3. Merge (local curated first for fast zero-latency defaults, followed by all Firestore /stock strips)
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
      if (!item || !item.src || VIDEO_EXT_RE.test(item.src)) continue;

      // Double-verify every local path exists on disk (0 missing/404s)
      if (item.source === 'local' || item.src.startsWith('/')) {
        const diskPath = path.join(PUBLIC_DIR, item.src.replace(/^\/+/, ''));
        if (!fs.existsSync(diskPath)) {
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
  const cleanSeen = new Set();
  const dedupeCleanList = (list) => {
    const out = [];
    for (const item of list || []) {
      if (!item || !item.src || VIDEO_EXT_RE.test(item.src)) continue;
      const key = canonicalKey(item.src);
      if (!key || cleanSeen.has(key)) continue;
      cleanSeen.add(key);
      out.push(item);
    }
    return out;
  };
  const cleanBillboards = dedupeCleanList(remoteCleanStandard.billboards);
  const cleanWalls = dedupeCleanList(remoteCleanStandard.walls);
  const cleanGlassPlaques = dedupeCleanList(remoteCleanStandard.glassPlaques);
  const cleanTotal = cleanBillboards.length + cleanWalls.length + cleanGlassPlaques.length;

  const catalog = {
    version: '10.2.0',
    generatedAt: new Date().toISOString(),
    remoteSyncStatus: remoteStatus,
    totalImages,
    totalBundles: bundlesMeta.length,
    counts,
    bundles: bundlesMeta,
    cleanStandardMockups: {
      syncedAt: new Date().toISOString(),
      syncIntervalDays: 5,
      remoteSyncStatus: remoteStatus,
      counts: {
        billboards: cleanBillboards.length,
        walls: cleanWalls.length,
        glassPlaques: cleanGlassPlaques.length,
        total: cleanTotal,
      },
      billboards: cleanBillboards,
      walls: cleanWalls,
      glassPlaques: cleanGlassPlaques,
    },
    categories,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(catalog, null, 2), 'utf8');

  console.log(`\n✅ Wrote ${path.relative(ROOT_DIR, OUTPUT_PATH)}`);
  console.log(`   Total unique verified images: ${totalImages} (0 missing local files, 0 duplicates)`);
  for (const cat of CATEGORIES) {
    console.log(`   - ${cat.padEnd(20)}: ${String(counts[cat]).padStart(4)}`);
  }
}

main().catch((err) => {
  console.error('❌ V10 asset sync failed:', err);
  process.exit(1);
});
