// ============================================================================
// FAJL: netlify/functions/hermes-catalog.mjs
// Real-Time Firestore Catalog Loader for Hermes AI Sales Concierge
// - Lightweight 60-second TTL in-memory cache
// - Reads live website-uploaded packages directly from:
//     * v8_standard_mockups  (/standard-mockup -> category: 'mockups')
//     * v8_stock_paketi      (/stock           -> category: 'stock-1')
//     * v8_stock2_paketi     (/stock-2         -> category: 'stock-2')
//     * v10_motion_studio_items (/video-ads    -> category: 'video-ads')
// - Zero manual edits & zero Netlify rebuilds required when uploading new ZIPs
// - Auto-synced static catalog telemetry from src/data/v10AutoCatalogManifest.json
// ============================================================================

import autoCatalogManifest from '../../src/data/v10AutoCatalogManifest.json' with { type: 'json' };

export function getAutoCatalogManifest() {
  return autoCatalogManifest || {};
}

const FIRESTORE_PROJECT = 'ai-tools-pro-smart';
const CATALOG_TTL_MS = 60 * 1000;
const DEFAULT_OG_IMAGE = '/og-cover-v10.jpg';

const LIVE_COLLECTIONS = [
  { name: 'v8_standard_mockups', category: 'mockups', route: '/standard-mockup', typeLabel: '150MP MOCKUPS' },
  { name: 'v8_stock_paketi', category: 'stock-1', route: '/stock', typeLabel: 'STOCK VAULT I • 150MP' },
  { name: 'v8_stock2_paketi', category: 'stock-2', route: '/stock-2', typeLabel: 'STOCK VAULT II • 150MP' },
  { name: 'v10_motion_studio_items', category: 'video-ads', route: '/video-ads', typeLabel: '4K VIDEO ADS' }
];

let catalogCache = {
  items: [],
  byCategory: { mockups: [], 'stock-1': [], 'stock-2': [], 'video-ads': [] },
  fetchedAt: 0,
  expiresAt: 0
};

function decodeFirestoreValue(val) {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue?.values || []).map(decodeFirestoreValue).filter((v) => v !== undefined);
  }
  if ('mapValue' in val) {
    const out = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function decodeFirestoreDoc(docObj) {
  const name = String(docObj?.name || '');
  const id = name.split('/').pop() || '';
  const rawFields = docObj?.fields || {};
  const data = {};
  for (const [k, v] of Object.entries(rawFields)) {
    data[k] = decodeFirestoreValue(v);
  }
  return {
    id,
    data,
    createTimeMs: docObj?.createTime ? Date.parse(docObj.createTime) || 0 : 0,
    updateTimeMs: docObj?.updateTime ? Date.parse(docObj.updateTime) || 0 : 0
  };
}

function toMs(val, fallback = 0) {
  if (!val) return fallback;
  if (typeof val === 'number') return val;
  const parsed = Date.parse(String(val));
  return Number.isNaN(parsed) ? fallback : parsed;
}

function isMovedToVault2(d) {
  const fmt = String(d?.format || '').toUpperCase();
  return (
    fmt.includes('V10 CINEMATIC & WORLD') ||
    fmt.includes('CINEMATIC & LEGACY') ||
    fmt.includes('150MP ULTRA MYSTIC') ||
    fmt.includes('150MP ULTRA 2') ||
    fmt.includes('150MP ANCIENT')
  );
}

function isMovedFromVault2ToVault1(d) {
  const fmt = String(d?.format || '').toUpperCase();
  const titleAndCat = `${d?.kategorijaEn || ''} ${d?.nazivEn || d?.title || ''}`.toUpperCase();
  return (
    fmt.startsWith('G08') ||
    fmt.includes('ACTION SPORT') ||
    titleAndCat.includes('ACTION, SPORT') ||
    titleAndCat.includes('ACTION SPORT')
  );
}

function inferResolutionSpecs(category, d) {
  if (d?.resolutionSpecs) return String(d.resolutionSpecs).trim();
  const hay = `${d?.format || ''} ${d?.volume || ''}`.toUpperCase();
  if (hay.includes('OBSIDIAN') || hay.includes('21:9')) return '150MP Master + 4K UHD (21:9 & 16:9) + WebP';
  if (category === 'mockups') return '150MP Master + 4K UHD';
  if (category === 'video-ads') return '4K UHD Motion MP4';
  return '150MP Master + 4K UHD + WebP';
}

function inferItemCount(category, d) {
  const explicit = parseInt(d?.itemCount, 10);
  if (!Number.isNaN(explicit) && explicit > 0) return explicit;
  const hay = `${d?.volume || ''} ${d?.format || ''}`;
  const m = hay.match(/(\d{1,3})\s*x\b/i) || hay.match(/(\d{1,3})\s*(?:files|renders|visuals|scenes|assets|images)/i);
  if (m?.[1]) return parseInt(m[1], 10);
  if (category === 'mockups' && /EXECUTIVE PLAQUES/i.test(hay)) return 10;
  return category === 'video-ads' ? 1 : 20;
}

function shortDescription(raw, maxLen = 220) {
  const cleaned = String(raw || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

const HIDDEN_ADMIN_ROUTE_RE = /^\/goran(?:-(?:exif|meta|unique|mystic))?(?:$|[/?#])/i;

function countPackageGalleryScenes(d) {
  const arrs = [d?.primeri, d?.images, d?.items, d?.gallery, d?.thumbnails, d?.previewImages];
  const seen = new Set();
  const addUrl = (u) => {
    if (typeof u === 'string' && u.trim()) seen.add(u.trim().split('?')[0].toLowerCase());
  };
  addUrl(d?.previewUrl);
  addUrl(d?.coverImage);
  for (const arr of arrs) {
    if (!Array.isArray(arr)) continue;
    for (const entry of arr) {
      if (typeof entry === 'string') addUrl(entry);
      else if (entry && typeof entry === 'object') addUrl(entry.url || entry.src || entry.imageUrl || entry.thumb);
    }
  }
  return seen.size;
}

function normalizeLiveItem(colCfg, decoded) {
  const { id, data: d, createTimeMs, updateTimeMs } = decoded;
  if (!id || d.published === false) return null;

  let effectiveCategory = d.category || colCfg.category;
  let effectiveRoute = d.route || colCfg.route;
  let effectiveType = colCfg.typeLabel;

  if (HIDDEN_ADMIN_ROUTE_RE.test(String(effectiveRoute || '').trim())) return null;

  if (colCfg.name === 'v8_stock_paketi' && isMovedToVault2(d)) {
    effectiveCategory = 'stock-2';
    effectiveRoute = '/stock-2';
    effectiveType = 'STOCK VAULT II • 150MP';
  } else if (colCfg.name === 'v8_stock2_paketi' && isMovedFromVault2ToVault1(d)) {
    effectiveCategory = 'stock-1';
    effectiveRoute = '/stock';
    effectiveType = 'STOCK VAULT I • 150MP';
  }

  const createdAtMs = toMs(d.createdAt, createTimeMs);
  const updatedAtMs = toMs(d.updatedAt, updateTimeMs);
  const sortTs = Math.max(createdAtMs, updatedAtMs);

  if (colCfg.name === 'v10_motion_studio_items') {
    const isShowcase = d.itemType === 'showcase_only' || d.forSale === false;
    const title = String(d.title || '4K Commercial Motion Pack').trim();
    const std = d.priceStandard || '79.00';
    const ent = d.priceEnterprise || '149.00';
    return {
      id: `live_vid_${id}`,
      docId: id,
      sourceCol: colCfg.name,
      category: 'video-ads',
      type: isShowcase ? 'BESPOKE 4K AD' : '4K VIDEO PACK',
      title,
      resolutionSpecs: '4K UHD Commercial Motion',
      itemCount: 1,
      specs: '4K UHD Commercial Motion • Instant .ZIP Delivery',
      price: isShowcase ? '$1,490 Custom Spot' : `$${std} Std / $${ent} Ent`,
      priceStandard: String(std),
      priceEnterprise: String(ent),
      description: shortDescription(d.desc || d.badge || '4K unbranded commercial video pack'),
      route: '/video-ads',
      kitRoute: '/video-ads',
      image: d.previewUrl || DEFAULT_OG_IMAGE,
      sku: String(d.sku || `V10-VID-${id.slice(0, 8).toUpperCase()}`),
      createdAtMs,
      updatedAtMs,
      sortTs,
      isLiveUpload: true,
      keywords: `${title} ${d.badge || ''} ${d.desc || ''} video ads motion reels 4k`.toLowerCase()
    };
  }

  const rawTitle = String(d.title || d.nazivEn || '150MP Commercial Bundle').trim();
  const volTitle = String(d.volTitle || '').trim();
  const displayTitle =
    volTitle && !rawTitle.toUpperCase().includes(volTitle.toUpperCase())
      ? `${volTitle} — ${rawTitle}`
      : rawTitle;
  const resolutionSpecs = inferResolutionSpecs(effectiveCategory, d);
  const gallerySceneCount = countPackageGalleryScenes(d);
  const itemCount = Math.max(inferItemCount(effectiveCategory, d), gallerySceneCount);
  const isFree = Boolean(d.isFree) || parseFloat(d.cena ?? d.price ?? '') === 0;
  const stdRaw = isFree ? '0.00' : String(d.cena ?? d.price ?? (effectiveCategory === 'mockups' ? '49.99' : '149.00'));
  const entRaw = isFree ? '0.00' : String(d.cenaEnterprise || '');

  const priceDisplay = isFree
    ? 'FREE Sample ($0)'
    : effectiveCategory === 'mockups'
    ? `$${stdRaw}`
    : entRaw
    ? `$${stdRaw} Std / $${entRaw} Ent`
    : `$${stdRaw}`;

  const specsLine = `${itemCount}x Scenes • ${resolutionSpecs}${d.kategorijaEn ? ` • ${d.kategorijaEn}` : ''}`;

  if (effectiveCategory === 'mockups') {
    const fmt = String(d.format || '').toUpperCase();
    if (fmt.includes('BILLBOARD')) effectiveType = '150MP BILLBOARD MOCKUP';
    else if (fmt.includes('WALL')) effectiveType = '150MP WALL MOCKUP';
    else if (fmt.includes('PLAQUE')) effectiveType = '150MP EXECUTIVE PLAQUE MOCKUP';
    else if (fmt.includes('DEVICE')) effectiveType = '150MP DEVICE SCREEN MOCKUP';
    else if (fmt.includes('UI/UX')) effectiveType = '150MP COMMERCIAL IMAGES BUNDLE';
    else effectiveType = '150MP COMMERCIAL MOCKUP';
  }

  return {
    id: `live_${effectiveCategory}_${id}`,
    docId: id,
    sourceCol: colCfg.name,
    category: effectiveCategory,
    type: effectiveType,
    title: displayTitle,
    rawTitle,
    volTitle,
    volume: String(d.volume || ''),
    format: String(d.format || ''),
    subCategory: String(d.kategorijaEn || ''),
    resolutionSpecs,
    itemCount,
    gallerySceneCount,
    specs: specsLine,
    price: priceDisplay,
    priceStandard: stdRaw,
    priceEnterprise: entRaw,
    description: shortDescription(d.description || d.opisEn || `${displayTitle} — ${specsLine}`),
    route: effectiveRoute,
    kitRoute: effectiveRoute,
    image: String(d.previewUrl || d.coverImage || DEFAULT_OG_IMAGE).trim() || DEFAULT_OG_IMAGE,
    sku: String(d.sku || ''),
    createdAtMs,
    updatedAtMs,
    sortTs,
    isLiveUpload: true,
    keywords: `${displayTitle} ${d.kategorijaEn || ''} ${d.format || ''} ${d.volume || ''} ${resolutionSpecs} ${d.sku || ''} ${d.description || d.opisEn || ''} ${effectiveCategory} ${effectiveRoute}`.toLowerCase()
  };
}

async function fetchCollectionRest(colName) {
  const allDocs = [];
  let pageToken = '';
  let safetyPages = 0;

  while (safetyPages < 10) {
    safetyPages += 1;
    const url = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/(default)/documents/${colName}?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) break;
    const json = await res.json();
    if (Array.isArray(json.documents)) {
      allDocs.push(...json.documents);
    }
    if (!json.nextPageToken) break;
    pageToken = json.nextPageToken;
  }

  return allDocs.map(decodeFirestoreDoc);
}

export async function loadLiveFirestoreCatalog({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && now < catalogCache.expiresAt && catalogCache.items.length > 0) {
    return catalogCache;
  }

  const settled = await Promise.allSettled(
    LIVE_COLLECTIONS.map(async (colCfg) => {
      const docs = await fetchCollectionRest(colCfg.name);
      return docs.map((decoded) => normalizeLiveItem(colCfg, decoded)).filter(Boolean);
    })
  );

  const dedupMap = new Map();
  for (const r of settled) {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) {
      for (const item of r.value) {
        const key = `${item.category}_${item.docId}`;
        if (!dedupMap.has(key)) dedupMap.set(key, item);
      }
    }
  }

  const allItems = Array.from(dedupMap.values()).sort((a, b) => (b.sortTs || 0) - (a.sortTs || 0));

  const byCategory = {
    mockups: allItems.filter((x) => x.category === 'mockups'),
    'stock-1': allItems.filter((x) => x.category === 'stock-1'),
    'stock-2': allItems.filter((x) => x.category === 'stock-2'),
    'video-ads': allItems.filter((x) => x.category === 'video-ads')
  };

  const totalLiveScenes = allItems.reduce((sum, it) => sum + (Number(it.gallerySceneCount) || Number(it.itemCount) || 0), 0);

  if (allItems.length > 0 || catalogCache.items.length === 0) {
    catalogCache = {
      items: allItems,
      byCategory,
      totalLiveScenes,
      fetchedAt: now,
      expiresAt: now + CATALOG_TTL_MS
    };
  }

  return catalogCache;
}

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('', {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
  }

  try {
    const url = new URL(req.url);
    const forceRefresh = url.searchParams.get('refresh') === '1';
    const data = await loadLiveFirestoreCatalog({ forceRefresh });

    const manifest = getAutoCatalogManifest();

    return new Response(
      JSON.stringify({
        ok: true,
        ttlSeconds: 60,
        fetchedAt: data.fetchedAt,
        manifestSummary: {
          lastSyncedAt: manifest?.lastSyncedAt || null,
          nextScheduledSyncAt: manifest?.nextScheduledSyncAt || null,
          healthStatus: manifest?.health?.status || 'UNKNOWN',
          studiosTotal: manifest?.studios?.total ?? 25,
          auditedStudios: manifest?.studios?.audited ?? 25,
          proPriceRange: manifest?.studios?.proPriceRange?.formatted || '$199 – $790',
          whiteLabelPriceRange: manifest?.studios?.whiteLabelPriceRange?.formatted || '$690 – $2,490',
          obsidianGoldPrompts: manifest?.collections?.obsidianGoldPrompts ?? 7200,
          restaurants60fps: manifest?.collections?.restaurants60fps?.portalsCount ?? 10,
          showcase60fpsVerticals: manifest?.collections?.luxuryShowcases60fps?.verticalsCount ?? 6,
          aiAgentsHeadline: manifest?.collections?.aiAgents?.displayHeadlineCount || '29+',
          sitemapUrlsCount: manifest?.routes?.sitemapUrlsCount ?? 0
        },
        counts: {
          total: data.items.length,
          totalLiveScenes: data.totalLiveScenes || 0,
          mockups: data.byCategory.mockups.length,
          'stock-1': data.byCategory['stock-1'].length,
          'stock-2': data.byCategory['stock-2'].length,
          'video-ads': data.byCategory['video-ads'].length
        },
        items: data.items
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=60, stale-while-revalidate=30',
          'Access-Control-Allow-Origin': '*'
        }
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || 'Catalog fetch failed', items: [] }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*'
        }
      }
    );
  }
};
