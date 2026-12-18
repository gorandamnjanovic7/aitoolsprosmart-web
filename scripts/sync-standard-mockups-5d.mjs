#!/usr/bin/env node
/**
 * V10 5-Day Auto-Discovery Clean Mockup Sync (`npm run sync:mockups-5d`)
 *
 * Fetches ONLY clean, blank thumbnail mockups (`primeri`) from live Firestore
 * `v8_standard_mockups` across the 3 `/standard-mockup` categories:
 *   1) BILLBOARD MOCKUPS  (`150MP BILLBOARD MOCKUPS`)
 *   2) WALL MOCKUPS       (`150MP WALL MOCKUPS`)
 *   3) GLASS PLAQUES      (`150MP EXECUTIVE PLAQUES EXTIME / EXTREME`)
 *
 * STRICT FILTERING:
 *   - NEVER includes `previewUrl` / `coverImage` hero showcase banners that already
 *     have pre-composited demo ads (coffee cups, watches, perfumes, handbags, etc.).
 *   - Excludes UI/UX, SaaS device mockups, videos, and unpublished packages.
 *   - Updates `cleanStandardMockups` inside `src/apps/shared/v10AssetCatalog.json`
 *     while preserving all other catalog categories for the remaining 24 V10 studios.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(ROOT_DIR, 'src', 'apps', 'shared', 'v10AssetCatalog.json');

const FIRESTORE_PROJECT = 'ai-tools-pro-smart';
const BASE_ENDPOINT = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/(default)/documents/v8_standard_mockups`;
const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|avi|mkv)$/i;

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
      const k = canonicalKey(u);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(u);
    }
  }
  return out;
}

async function fetchAllStandardMockupDocs() {
  const docs = [];
  let pageToken = '';
  let pages = 0;
  do {
    const endpoint = `${BASE_ENDPOINT}?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) {
      throw new Error(`Firestore HTTP ${res.status} fetching v8_standard_mockups`);
    }
    const json = await res.json();
    docs.push(...(json.documents || []));
    pageToken = json.nextPageToken || '';
    pages += 1;
  } while (pageToken && pages < 20);
  return docs;
}

function toFastWebp(url, width = 1600) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || VIDEO_EXT_RE.test(trimmed)) return '';
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/upload/')) return trimmed;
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

const FILLED_OR_IMAGES_MOCKUP_RE =
  /\b(COLLECTION OF IMAGES|SCENIC NATURE|NATURE & SCENIC|ALPINE & VALLEY|SURREAL WORLDS|MYTHIC LANDSCAPES|IMAGINATIVE CONCEPTS|COMMERCIAL PHOTOGRAPHY|CINEMATIC STOCK|BEFORE[ -]?AFTER|FILLED|POPULATED|PREMIUM DEVICE MOCKUPS)\b/i;

function classifyCleanStandardMockup(docFields) {
  if (docFields.published?.booleanValue === false) return null;
  const fmt = (docFields.format?.stringValue || '').toUpperCase();
  const title = (docFields.nazivEn?.stringValue || '').toUpperCase();
  const cat = (docFields.kategorijaEn?.stringValue || '').toUpperCase();
  const hay = `${fmt} | ${cat} | ${title}`;

  if (hay.includes('VIDEO AD') || hay.includes('MOTION AD') || hay.includes('.MP4') || hay.includes('.WEBM')) {
    return null;
  }
  // Strictly block 4th tab `IMAGES` (`150MP UI/UX DESIGN`) and filled `150MP PREMIUM DEVICE MOCKUPS`
  if (fmt.includes('UI/UX') || fmt.includes('IMAGES') || fmt.includes('PREMIUM DEVICE MOCKUPS')) {
    return null;
  }
  if (FILLED_OR_IMAGES_MOCKUP_RE.test(hay)) {
    return null;
  }
  if (fmt.includes('BILLBOARD')) {
    return { key: 'billboards', label: 'BILLBOARDS', surfaceType: 'billboard' };
  }
  if (fmt.includes('EXECUTIVE PLAQUES') || fmt.includes('GLASS PLAQUE')) {
    return { key: 'glassPlaques', label: 'EXECUTIVE PLAQUES', surfaceType: 'glass' };
  }
  if (fmt.includes('WALL MOCKUPS')) {
    return { key: 'walls', label: 'WALL MOCKUPS', surfaceType: 'wall' };
  }
  if (fmt.includes('STANDARD DEVICE MOCKUPS')) {
    return { key: 'deviceMockups', label: 'DEVICE SCREENS', surfaceType: 'display' };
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

async function runFiveDaySync() {
  console.log('🔄 V10 5-Day Clean /standard-mockup Auto-Discovery Sync starting...');

  if (!fs.existsSync(CATALOG_PATH)) {
    throw new Error(`Catalog file not found at ${CATALOG_PATH}. Run "npm run sync:assets" first.`);
  }
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const prevKeys = new Set(
    [
      ...(catalog.cleanStandardMockups?.billboards || []),
      ...(catalog.cleanStandardMockups?.walls || []),
      ...(catalog.cleanStandardMockups?.glassPlaques || []),
      ...(catalog.cleanStandardMockups?.deviceMockups || []),
    ].map((item) => canonicalKey(item.src))
  );

  const docs = await fetchAllStandardMockupDocs();

  const buckets = { billboards: [], walls: [], glassPlaques: [], deviceMockups: [] };
  const seen = new Set();

  for (const doc of docs) {
    const f = doc.fields || {};
    const docId = doc.name.split('/').pop();
    const bucket = classifyCleanStandardMockup(f);
    if (!bucket) continue;

    const bundleTitle = (f.nazivEn?.stringValue || 'V10 Mockup Bundle').trim();
    const bundleCategory = (f.kategorijaEn?.stringValue || '').trim();
    const bundleVolume = (f.volTitle?.stringValue || f.volume?.stringValue || '').trim();
    const bundlePrice = (f.cena?.stringValue || (f.price?.doubleValue != null ? String(f.price.doubleValue) : '') || '').trim();
    const cover = f.previewUrl?.stringValue || '';
    const coverImage = f.coverImage?.stringValue || '';
    const coverKeys = new Set([canonicalKey(cover), canonicalKey(coverImage)].filter(Boolean));

    const primeri = extractAllPackageGalleryUrls(f);

    const cleanTitle = bundleTitle.replace(/^150MP\s+/i, '').replace(/^V10\s+/i, '').trim() || bundleTitle;
    const bundleLabel =
      bundleVolume && !cleanTitle.toUpperCase().includes(bundleVolume.toUpperCase())
        ? `${cleanTitle} · ${bundleVolume}`
        : cleanTitle;

    let thumbIdx = 0;
    for (const rawUrl of primeri) {
      const key = canonicalKey(rawUrl);
      if (!key || coverKeys.has(key) || seen.has(key)) continue;
      seen.add(key);

      const src = toFastWebp(rawUrl, 1600);
      const thumb = toFastWebp(rawUrl, 480);
      if (!src) continue;
      thumbIdx += 1;

      buckets[bucket.key].push({
        id: slugId(`clean-${bucket.key.slice(0, 4)}`, `${docId}-${thumbIdx}`, thumbIdx),
        label: `${cleanTitle} #${String(thumbIdx).padStart(2, '0')}`,
        bundle: bundleLabel,
        bundleId: docId,
        bundleCategory,
        bundlePrice: bundlePrice || undefined,
        category: bucket.label,
        categoryKey: bucket.key,
        surfaceType: bucket.surfaceType,
        src,
        thumb,
        source: 'firestore',
        collection: 'v8_standard_mockups',
        stockRoute: '/standard-mockup',
        isCleanBlank: true,
        isStockVault: true,
        corners: getCleanFlatCorners(bucket.key),
      });
    }
  }

  // Preserve verified blank mockup templates from `v10_projects` and verified clean local blank surfaces
  for (const keyName of ['billboards', 'walls', 'glassPlaques', 'deviceMockups']) {
    for (const prevItem of catalog.cleanStandardMockups?.[keyName] || []) {
      if (prevItem.collection === 'v8_standard_mockups') continue;
      const k = canonicalKey(prevItem.src);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      buckets[keyName].push(prevItem);
    }
  }

  const total =
    buckets.billboards.length +
    buckets.walls.length +
    buckets.glassPlaques.length +
    buckets.deviceMockups.length;
  let newlyDiscovered = 0;
  for (const list of [buckets.billboards, buckets.walls, buckets.glassPlaques, buckets.deviceMockups]) {
    for (const item of list) {
      if (!prevKeys.has(canonicalKey(item.src))) newlyDiscovered += 1;
    }
  }

  const prevClean = catalog.cleanStandardMockups || {};
  const unchanged =
    prevClean.counts?.billboards === buckets.billboards.length &&
    prevClean.counts?.walls === buckets.walls.length &&
    prevClean.counts?.glassPlaques === buckets.glassPlaques.length &&
    prevClean.counts?.deviceMockups === buckets.deviceMockups.length &&
    newlyDiscovered === 0;

  if (unchanged) {
    console.log(
      `✅ Catalog already up to date (${total} clean blank mockups: ${buckets.billboards.length} Billboards, ${buckets.walls.length} Walls, ${buckets.glassPlaques.length} Executive Plaques, ${buckets.deviceMockups.length} Device Screens). No file diff written.`
    );
    return;
  }

  catalog.version = '10.5.0';
  catalog.cleanStandardMockups = {
    ...(catalog.cleanStandardMockups || {}),
    syncedAt: new Date().toISOString(),
    syncIntervalDays: 5,
    remoteSyncStatus: 'live',
    counts: {
      billboards: buckets.billboards.length,
      walls: buckets.walls.length,
      glassPlaques: buckets.glassPlaques.length,
      deviceMockups: buckets.deviceMockups.length,
      total,
    },
    billboards: buckets.billboards,
    walls: buckets.walls,
    glassPlaques: buckets.glassPlaques,
    deviceMockups: buckets.deviceMockups,
  };

  fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalog, null, 2), 'utf8');
  console.log(`✅ Updated cleanStandardMockups in ${path.relative(ROOT_DIR, CATALOG_PATH)}`);
  console.log(`   Total clean blank mockups : ${total} (+${newlyDiscovered} newly discovered)`);
  console.log(`   - BILLBOARDS              : ${buckets.billboards.length}`);
  console.log(`   - WALL MOCKUPS            : ${buckets.walls.length}`);
  console.log(`   - EXECUTIVE PLAQUES       : ${buckets.glassPlaques.length}`);
  console.log(`   - DEVICE SCREENS          : ${buckets.deviceMockups.length}`);
}

runFiveDaySync().catch((err) => {
  console.error('❌ 5-Day Clean Mockup Sync failed:', err.message || err);
  process.exit(1);
});
