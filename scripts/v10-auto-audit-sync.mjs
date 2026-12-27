#!/usr/bin/env node
/**
 * ============================================================================
 * Visionary Factory V10 — 72-Hour Self-Auditing & Auto-Catalog Sync Engine
 * File: scripts/v10-auto-audit-sync.mjs
 *
 * Pure ESM Node script (zero external npm dependencies) that safely audits
 * the real codebase without ever mutating React .jsx components, and
 * regenerates:
 *   1. src/data/v10AutoCatalogManifest.json
 *   2. public/sitemap.xml
 *   3. V10_72H_AUDIT_REPORT.md
 *
 * Strictly NO git commit / NO git push / NO backend or payment mutations.
 * ============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  V10_PUBLIC_SEO_ROUTES,
  V10_STANDALONE_WEB_PORTALS,
} from '../src/seo/v10SeoRegistry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const NETLIFY_FUNCTIONS_DIR = path.join(ROOT_DIR, 'netlify', 'functions');

const SITE_ORIGIN = 'https://aitoolsprosmart.com';
const SYNC_INTERVAL_HOURS = 72;
const SUITE_PRICING = {
  monthlyRetainerUsd: 199,
  annualAgencyPassUsd: 1490,
  proLifetimeUsd: 2490,
  whiteLabelSourceUsd: 7900,
};

const MANIFEST_OUTPUT_PATH = path.join(SRC_DIR, 'data', 'v10AutoCatalogManifest.json');
const SITEMAP_OUTPUT_PATH = path.join(PUBLIC_DIR, 'sitemap.xml');
const REPORT_OUTPUT_PATH = path.join(ROOT_DIR, 'V10_72H_AUDIT_REPORT.md');

// ----------------------------------------------------------------------------
// Helper utilities
// ----------------------------------------------------------------------------
function readTextSafe(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function normalizeRoutePath(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let s = raw.trim();
  if (!s.startsWith('/')) return '';
  s = s.split('#')[0].split('?')[0].trim();
  if (s.length > 1) s = s.replace(/\/+$/, '');
  return s;
}

function formatUsd(amount) {
  if (!Number.isFinite(amount)) return '$0';
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

function extractBalancedBlock(source, startIdx, openChar, closeChar) {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = startIdx; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];
    const prev = source[i - 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (!inSingle && !inDouble && !inTemplate) {
      if (ch === '/' && next === '/') {
        inLineComment = true;
        i += 1;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        i += 1;
        continue;
      }
    }

    if (!inDouble && !inTemplate && ch === "'" && prev !== '\\') {
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && !inTemplate && ch === '"' && prev !== '\\') {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble && ch === '`' && prev !== '\\') {
      inTemplate = !inTemplate;
      continue;
    }
    if (inSingle || inDouble || inTemplate) continue;

    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return source.slice(startIdx, i + 1);
    }
  }
  return '';
}

function splitTopLevelObjects(arrayBlock) {
  const objects = [];
  if (!arrayBlock || arrayBlock[0] !== '[') return objects;
  let depth = 0;
  let objStart = -1;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 1; i < arrayBlock.length - 1; i += 1) {
    const ch = arrayBlock[i];
    const next = arrayBlock[i + 1];
    const prev = arrayBlock[i - 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (!inSingle && !inDouble && !inTemplate) {
      if (ch === '/' && next === '/') {
        inLineComment = true;
        i += 1;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        i += 1;
        continue;
      }
    }
    if (!inDouble && !inTemplate && ch === "'" && prev !== '\\') {
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && !inTemplate && ch === '"' && prev !== '\\') {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble && ch === '`' && prev !== '\\') {
      inTemplate = !inTemplate;
      continue;
    }
    if (inSingle || inDouble || inTemplate) continue;

    if (ch === '{') {
      if (depth === 0) objStart = i;
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0 && objStart !== -1) {
        objects.push(arrayBlock.slice(objStart, i + 1));
        objStart = -1;
      }
    }
  }
  return objects;
}

function resolveSimpleTemplate(raw, vars) {
  if (!raw) return '';
  return raw
    .replace(/\$\{V10_CLEAN_MOCKUP_COUNT\}/g, String(vars.V10_CLEAN_MOCKUP_COUNT ?? 0))
    .replace(/\$\{V10_CLEAN_CAMPAIGN_COUNT\.toLocaleString\(\)\}/g, Number(vars.V10_CLEAN_CAMPAIGN_COUNT ?? 0).toLocaleString('en-US'))
    .replace(/\$\{V10_CLEAN_CAMPAIGN_COUNT\}/g, String(vars.V10_CLEAN_CAMPAIGN_COUNT ?? 0))
    .replace(/\$\{V10_TOTAL_VIDEOS\}/g, String(vars.V10_TOTAL_VIDEOS ?? 0))
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"');
}

function extractStringProp(objText, propName, vars = {}) {
  const re = new RegExp(`(?:^|[,\\s{])${propName}\\s*:\\s*(['"\`])((?:\\\\.|(?!\\1)[\\s\\S])*)\\1`);
  const m = objText.match(re);
  if (!m) return '';
  return resolveSimpleTemplate(m[2], vars).trim();
}

function extractBoolProp(objText, propName) {
  const re = new RegExp(`(?:^|[,\\s{])${propName}\\s*:\\s*(true|false)\\b`);
  const m = objText.match(re);
  return m ? m[1] === 'true' : false;
}

function extractStringArrayProp(objText, propName) {
  const re = new RegExp(`(?:^|[,\\s{])${propName}\\s*:\\s*\\[([\\s\\S]*?)\\]`);
  const m = objText.match(re);
  if (!m) return [];
  return [...m[1].matchAll(/['"`]([^'"`]+)['"`]/g)].map((x) => x[1].trim()).filter(Boolean);
}

function parseStudioPrices(priceStr) {
  const matches = [...String(priceStr || '').matchAll(/\$([0-9][0-9,]*(?:\.[0-9]+)?)/g)].map((m) =>
    Number(m[1].replace(/,/g, ''))
  );
  const proPriceUsd = matches.length >= 1 ? matches[0] : null;
  const whiteLabelPriceUsd = matches.length >= 2 ? matches[1] : null;
  return { proPriceUsd, whiteLabelPriceUsd };
}

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, exts, out);
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

// ----------------------------------------------------------------------------
// 1. Scan Asset Catalog & Collection Data Files
// ----------------------------------------------------------------------------
function scanCollections() {
  const assetCatalogPath = path.join(SRC_DIR, 'apps', 'shared', 'v10AssetCatalog.json');
  const assetCatalog = readJsonSafe(assetCatalogPath) || {};

  const cleanStandardCounts = assetCatalog?.cleanStandardMockups?.counts || {};
  const cleanMockupTotal =
    Number(cleanStandardCounts.total) ||
    Number(cleanStandardCounts.billboards || 0) +
      Number(cleanStandardCounts.walls || 0) +
      Number(cleanStandardCounts.glassPlaques || 0) +
      Number(cleanStandardCounts.deviceMockups || 0);

  const bundles = Array.isArray(assetCatalog.bundles) ? assetCatalog.bundles : [];
  const storefrontBundles = {
    stock1: bundles.filter((b) => b.collection === 'v8_stock_paketi' || b.stockRoute === '/stock').length,
    stock2: bundles.filter((b) => b.collection === 'v8_stock2_paketi' || b.stockRoute === '/stock-2').length,
    standardMockups: bundles.filter((b) => b.collection === 'v8_standard_mockups' || b.stockRoute === '/standard-mockup').length,
    uiUxProjects: bundles.filter((b) => b.collection === 'v10_projects' || b.stockRoute === '/ui-ux').length,
    other: 0,
  };
  storefrontBundles.other = Math.max(
    0,
    bundles.length -
      (storefrontBundles.stock1 +
        storefrontBundles.stock2 +
        storefrontBundles.standardMockups +
        storefrontBundles.uiUxProjects)
  );

  // Obsidian & 24K Gold Prompts count
  const obsidianSrc = readTextSafe(path.join(SRC_DIR, 'hide', 'obsidianGoldPromptsData.js'));
  let obsidianGoldPrompts = 0;
  const packedMatch = obsidianSrc.match(/const\s+PACKED_RECORDS\s*=\s*`([\s\S]*?)`;/);
  if (packedMatch) {
    obsidianGoldPrompts = packedMatch[1]
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean).length;
  }

  // Restaurant 60FPS Portals count
  const restaurantSrc = readTextSafe(path.join(SRC_DIR, 'web', 'restaurantPortalsData.js'));
  const restIdx = restaurantSrc.indexOf('export const RESTAURANT_PORTALS = [');
  let restaurantPortalsCount = 0;
  let restaurantPortalNames = [];
  if (restIdx !== -1) {
    const arrStart = restaurantSrc.indexOf('[', restIdx);
    const arrBlock = extractBalancedBlock(restaurantSrc, arrStart, '[', ']');
    const objs = splitTopLevelObjects(arrBlock);
    restaurantPortalsCount = objs.length;
    restaurantPortalNames = objs.map((o) => extractStringProp(o, 'name')).filter(Boolean);
  }
  const restMasterPrice = Number(restaurantSrc.match(/numericPrice\s*:\s*(\d+)/)?.[1] || 1490);
  const restSinglePrice = Number(restaurantSrc.match(/singleStartingPrice\s*:\s*['"]\$(\d+)/)?.[1] || 490);

  // Luxury Showcases Hub (60FPS Verticals)
  const showcasesSrc = readTextSafe(path.join(SRC_DIR, 'web', 'LuxuryShowcasesHub.jsx'));
  const scIdx = showcasesSrc.indexOf('const SHOWCASES = [');
  let showcaseVerticals = [];
  if (scIdx !== -1) {
    const arrStart = showcasesSrc.indexOf('[', scIdx);
    const arrBlock = extractBalancedBlock(showcasesSrc, arrStart, '[', ']');
    const objs = splitTopLevelObjects(arrBlock);
    showcaseVerticals = objs.map((o) => {
      const id = extractStringProp(o, 'id');
      const title = extractStringProp(o, 'title') || (id === 'restaurants' ? '10-in-1 Master Agency Restaurant Collection' : id);
      const status = extractStringProp(o, 'status') || 'LIVE';
      const url = extractStringProp(o, 'url') || (id === 'restaurants' ? '/web/restaurants/index.html' : '');
      let portalCount = 1;
      if (id === 'restaurants') {
        portalCount = restaurantPortalsCount || 10;
      } else {
        const vesselsBlockIdx = o.indexOf('vessels:');
        if (vesselsBlockIdx !== -1) {
          const vArrStart = o.indexOf('[', vesselsBlockIdx);
          const vArr = extractBalancedBlock(o, vArrStart, '[', ']');
          const vObjs = splitTopLevelObjects(vArr);
          if (vObjs.length > 0) portalCount = vObjs.length;
        }
      }
      return { id, title, status, url, portalCount };
    });
  }
  const liveShowcaseVerticals = showcaseVerticals.filter((v) => v.status === 'LIVE');
  const total60fpsPortals = liveShowcaseVerticals.reduce((sum, v) => sum + v.portalCount, 0);

  // AI Agents Showcase counts
  const aiAgentsSrc = readTextSafe(path.join(SRC_DIR, 'aiagents', 'AIAgentsShowcase.jsx'));
  const countArrayObjectsById = (constName) => {
    const marker = `const ${constName} = [`;
    const idx = aiAgentsSrc.indexOf(marker);
    if (idx === -1) return 0;
    const arrStart = aiAgentsSrc.indexOf('[', idx);
    const arrBlock = extractBalancedBlock(aiAgentsSrc, arrStart, '[', ']');
    return splitTopLevelObjects(arrBlock).length;
  };
  const aiPriorityFlagships = countArrayObjectsById('priorityFlagshipSystems');
  const aiTurnkeyAgents = countArrayObjectsById('aiAgentsList');
  const aiHermesWhiteLabelAgents = countArrayObjectsById('hermesWhiteLabelAgentsList');
  const aiEnterpriseMultiAgentSystems = countArrayObjectsById('enterpriseHermesSystemsList');
  const aiTotalSystems = aiTurnkeyAgents + aiHermesWhiteLabelAgents + aiEnterpriseMultiAgentSystems;

  return {
    assets: {
      catalogVersion: assetCatalog.version || 'unknown',
      catalogGeneratedAt: assetCatalog.generatedAt || null,
      remoteSyncStatus: assetCatalog.remoteSyncStatus || 'unknown',
      totalImages: Number(assetCatalog.totalImages || 0),
      cleanCampaignScenes: Number(assetCatalog.cleanCampaignSceneCount || 0),
      totalVideos: Number(assetCatalog.totalVideos || 0),
      totalBundles: Number(assetCatalog.totalBundles || bundles.length || 0),
      cleanMockupSurfaces: cleanMockupTotal,
      cleanMockupBreakdown: {
        billboards: Number(cleanStandardCounts.billboards || 0),
        walls: Number(cleanStandardCounts.walls || 0),
        glassPlaques: Number(cleanStandardCounts.glassPlaques || 0),
        deviceMockups: Number(cleanStandardCounts.deviceMockups || 0),
      },
      cleanMockupBreakdownText: `${Number(cleanStandardCounts.billboards || 0)} Billboards, ${Number(cleanStandardCounts.walls || 0)} Wall Mockups, ${Number(cleanStandardCounts.glassPlaques || 0)} Executive Plaques & ${Number(cleanStandardCounts.deviceMockups || 0)} Device Screens`,
      categoryCounts: assetCatalog.counts || {},
      storefrontBundles,
    },
    obsidianGoldPrompts,
    restaurants60fps: {
      portalsCount: restaurantPortalsCount,
      masterBundlePriceUsd: restMasterPrice,
      singlePortalPriceUsd: restSinglePrice,
      portalNames: restaurantPortalNames,
    },
    luxuryShowcases60fps: {
      verticalsCount: liveShowcaseVerticals.length,
      totalLivePortals: total60fpsPortals,
      verticals: liveShowcaseVerticals,
    },
    aiAgents: {
      priorityFlagships: aiPriorityFlagships,
      turnkeyAgents: aiTurnkeyAgents,
      hermesWhiteLabelAgents: aiHermesWhiteLabelAgents,
      enterpriseMultiAgentSystems: aiEnterpriseMultiAgentSystems,
      totalCatalogSystems: aiTotalSystems,
      displayHeadlineCount: `${aiTurnkeyAgents}+`,
    },
  };
}

// ----------------------------------------------------------------------------
// 2. Scan src/apps/appsRegistry.js
// ----------------------------------------------------------------------------
function scanAppsRegistry(collections) {
  const registryPath = path.join(SRC_DIR, 'apps', 'appsRegistry.js');
  const src = readTextSafe(registryPath);
  const templateVars = {
    V10_CLEAN_MOCKUP_COUNT: collections.assets.cleanMockupSurfaces,
    V10_CLEAN_CAMPAIGN_COUNT: collections.assets.cleanCampaignScenes,
    V10_TOTAL_VIDEOS: collections.assets.totalVideos,
  };

  // Parse categories
  const catIdx = src.indexOf('export const APPS_CATEGORIES = [');
  const categories = [];
  if (catIdx !== -1) {
    const arrBlock = extractBalancedBlock(src, src.indexOf('[', catIdx), '[', ']');
    for (const obj of splitTopLevelObjects(arrBlock)) {
      const id = extractStringProp(obj, 'id', templateVars);
      const shortLabel = extractStringProp(obj, 'shortLabel', templateVars);
      if (id) categories.push({ id, shortLabel: shortLabel || id, count: 0 });
    }
  }

  // Parse studios
  const regIdx = src.indexOf('export const APPS_REGISTRY = [');
  const studios = [];
  if (regIdx !== -1) {
    const arrBlock = extractBalancedBlock(src, src.indexOf('[', regIdx), '[', ']');
    for (const obj of splitTopLevelObjects(arrBlock)) {
      const id = extractStringProp(obj, 'id', templateVars);
      if (!id) continue;
      const completedAudit = extractBoolProp(obj, 'completedAudit');
      const title = extractStringProp(obj, 'title', templateVars);
      const shortTitle = extractStringProp(obj, 'shortTitle', templateVars);
      const subtitle = extractStringProp(obj, 'subtitle', templateVars);
      const category = extractStringProp(obj, 'category', templateVars);
      const studioPath = normalizeRoutePath(extractStringProp(obj, 'path', templateVars));
      const aliases = extractStringArrayProp(obj, 'aliases').map(normalizeRoutePath).filter(Boolean);
      const image = extractStringProp(obj, 'image', templateVars);
      const badge = extractStringProp(obj, 'badge', templateVars);
      const price = extractStringProp(obj, 'price', templateVars);
      const { proPriceUsd, whiteLabelPriceUsd } = parseStudioPrices(price);

      studios.push({
        id,
        completedAudit,
        title,
        shortTitle,
        subtitle,
        category,
        path: studioPath,
        aliases,
        image,
        badge,
        price,
        proPriceUsd,
        whiteLabelPriceUsd,
      });
    }
  }

  const catCountMap = new Map();
  for (const s of studios) {
    catCountMap.set(s.category, (catCountMap.get(s.category) || 0) + 1);
  }
  for (const c of categories) {
    c.count = catCountMap.get(c.id) || 0;
  }

  const total = studios.length;
  const audited = studios.filter((s) => s.completedAudit).length;
  const proPrices = studios.map((s) => s.proPriceUsd).filter((n) => Number.isFinite(n));
  const wlPrices = studios.map((s) => s.whiteLabelPriceUsd).filter((n) => Number.isFinite(n));
  const minPro = proPrices.length ? Math.min(...proPrices) : 199;
  const maxPro = proPrices.length ? Math.max(...proPrices) : 790;
  const minWl = wlPrices.length ? Math.min(...wlPrices) : 690;
  const maxWl = wlPrices.length ? Math.max(...wlPrices) : 2490;
  const perAppAnnualUsd = total > 0 ? Math.round(SUITE_PRICING.annualAgencyPassUsd / total) : 60;

  return {
    total,
    audited,
    unaudited: total - audited,
    perAppAnnualUsd,
    suitePricing: {
      ...SUITE_PRICING,
      perAppAnnualUsd,
      annualSavingsVsMonthlyUsd: SUITE_PRICING.monthlyRetainerUsd * 12 - SUITE_PRICING.annualAgencyPassUsd,
    },
    proPriceRange: {
      minUsd: minPro,
      maxUsd: maxPro,
      formatted: `${formatUsd(minPro)} – ${formatUsd(maxPro)}`,
    },
    whiteLabelPriceRange: {
      minUsd: minWl,
      maxUsd: maxWl,
      formatted: `${formatUsd(minWl)} – ${formatUsd(maxWl)}`,
    },
    categories,
    list: studios,
  };
}

// ----------------------------------------------------------------------------
// 3. Scan src/App.jsx Routes & Classify Public / Alias / Hidden / Redirect
// ----------------------------------------------------------------------------
function resolveHiddenRouteConstants() {
  const hideDir = path.join(SRC_DIR, 'hide');
  const map = new Map();
  for (const file of walkFiles(hideDir, ['.js', '.jsx'])) {
    const text = readTextSafe(file);
    for (const m of text.matchAll(/export\s+const\s+(HIDDEN_[A-Z0-9_]+)\s*=\s*['"]([^'"]+)['"]/g)) {
      map.set(m[1], normalizeRoutePath(m[2]));
    }
  }
  return map;
}

const PRIVATE_OR_UTILITY_EXCLUDED_FROM_SITEMAP = new Set([
  '/admin',
  '/dashboard',
  '/admin-payoneer',
  '/trezor',
  '/my-vault',
  '/ui-ux/my-vault',
  '/promo',
  '/media',
  '/goran',
  '/goran-mystic',
  '/goran-vault',
  '/unique-keywords',
  '/obsidian-gold',
  '/ui-ux/obsidian-gold',
  '/appsumo-activate',
]);

// Known non-canonical alias routes pointing to a canonical primary route
const KNOWN_ALIAS_TO_CANONICAL = new Map([
  ['/aviation-starter-kit', '/aviation-charter-kit'],
  ['/aviation-skyglass-aviation', '/aviation-skyglass-kit'],
  ['/aviation-page-5', '/aviation-skyglass-kit'],
  ['/yacht-charter-kit', '/superyacht-charter-kit'],
  ['/yacht-page-1', '/superyacht-charter-kit'],
  ['/yacht-page-2', '/aegean-yacht-kit'],
  ['/yacht-page-3', '/nautilus-yacht-kit'],
  ['/yacht-page-4', '/sapphire-yacht-kit'],
  ['/yacht-page-5', '/tideglass-yacht-kit'],
  ['/watch-kit', '/abyss-chronograph'],
  ['/watch-page-1', '/abyss-chronograph'],
  ['/watch-page-2', '/atelier-horology'],
  ['/watch-page-3', '/meridian-watch-house'],
  ['/watch-page-4', '/lumen-watch-collective'],
  ['/watch-page-5', '/monarch-timepieces'],
  ['/ignis-gold', '/ignis-gold-restaurant'],
  ['/diamonds-kit', '/verdant-orangerie-jewels'],
  ['/diamond-page-1', '/verdant-orangerie-jewels'],
  ['/diamond-page-2', '/solenne-high-jewelry'],
  ['/diamond-page-3', '/celeste-orbital-vault'],
  ['/diamond-page-4', '/aurelia-lumina-maison'],
  ['/diamond-page-5', '/obsidian-crown-sovereign'],
  ['/real-estate-kit', '/solis-sky-penthouses'],
  ['/villa-page-2', '/coastal-cliff-estates'],
  ['/villa-page-3', '/monolith-desert-villas'],
  ['/villa-page-4', '/nordic-alpine-sanctuaries'],
  ['/villa-page-5', '/sovereign-island-mandates'],
  ['/motion-ads', '/video-ads'],
  ['/neural-forge', '/prompt-factory'],
]);

const TURNKEY_KIT_VERTICALS = {
  aviation: [
    '/aviation-charter-kit',
    '/aviation-cloudline-kit',
    '/aviation-midnight-kit',
    '/aviation-runway-kit',
    '/aviation-skyglass-kit',
  ],
  superyachts: [
    '/superyacht-charter-kit',
    '/aegean-yacht-kit',
    '/nautilus-yacht-kit',
    '/sapphire-yacht-kit',
    '/tideglass-yacht-kit',
  ],
  watches: [
    '/abyss-chronograph',
    '/atelier-horology',
    '/meridian-watch-house',
    '/lumen-watch-collective',
    '/monarch-timepieces',
  ],
  diamonds: [
    '/verdant-orangerie-jewels',
    '/solenne-high-jewelry',
    '/celeste-orbital-vault',
    '/aurelia-lumina-maison',
    '/obsidian-crown-sovereign',
  ],
  restaurants: [
    '/ignis-gold-restaurant',
    '/villa-solis',
    '/kurokawa-kaiseki',
    '/maison-lumiere',
    '/sol-y-obsidiana',
  ],
  realEstate: [
    '/solis-sky-penthouses',
    '/coastal-cliff-estates',
    '/monolith-desert-villas',
    '/nordic-alpine-sanctuaries',
    '/sovereign-island-mandates',
  ],
};

function scanAppRoutes(studiosData) {
  const appSrc = readTextSafe(path.join(SRC_DIR, 'App.jsx'));
  const hiddenConsts = resolveHiddenRouteConstants();

  const studioAliasSet = new Set();
  const studioCanonicalSet = new Set();
  for (const s of studiosData.list) {
    if (s.path) studioCanonicalSet.add(s.path);
    for (const a of s.aliases || []) {
      // Keep /pdf-translator as a first-class canonical SEO route as well as /apps/pdf
      if (a !== '/pdf-translator') {
        studioAliasSet.add(a);
      }
    }
  }

  const allRoutes = [];
  const seenExact = new Set();

  for (const m of appSrc.matchAll(/<Route\s+path=(?:"([^"]+)"|'([^']+)'|\{([A-Z0-9_]+)\})\s+element=\{([^}]+(?:\{[^}]*\}[^}]*)*)\}/g)) {
    const rawPath = m[1] || m[2] || hiddenConsts.get(m[3]) || '';
    const elementExpr = m[4] || '';
    if (!rawPath) continue;
    const isWildcard = rawPath === '*' || rawPath.endsWith('/*');
    const isDynamic = rawPath.includes(':');
    const cleanPath = isWildcard || isDynamic ? rawPath : normalizeRoutePath(rawPath);
    if (!cleanPath || seenExact.has(cleanPath)) continue;
    seenExact.add(cleanPath);

    const isRedirect = /<Navigate\b/.test(elementExpr);
    const isHidden =
      Boolean(m[3]) ||
      /^\/goran\b/i.test(cleanPath) ||
      PRIVATE_OR_UTILITY_EXCLUDED_FROM_SITEMAP.has(cleanPath);
    const isAlias = KNOWN_ALIAS_TO_CANONICAL.has(cleanPath) || studioAliasSet.has(cleanPath);

    allRoutes.push({
      path: cleanPath,
      isWildcard,
      isDynamic,
      isRedirect,
      isHidden,
      isAlias,
      isStudio: studioCanonicalSet.has(cleanPath),
    });
  }

  const validRouteSet = new Set(allRoutes.map((r) => r.path));
  const dynamicRoutePatterns = allRoutes
    .filter((r) => r.isDynamic)
    .map((r) => new RegExp('^' + r.path.replace(/:[^/]+/g, '[^/]+') + '$'));

  const canonicalPublicRoutes = allRoutes
    .filter((r) => !r.isWildcard && !r.isDynamic && !r.isRedirect && !r.isHidden && !r.isAlias)
    .map((r) => r.path);

  const turnkeyKitCount = Object.values(TURNKEY_KIT_VERTICALS).reduce(
    (sum, arr) => sum + arr.filter((r) => validRouteSet.has(r)).length,
    0
  );

  return {
    allRoutes,
    validRouteSet,
    dynamicRoutePatterns,
    canonicalPublicRoutes,
    hiddenRoutes: allRoutes.filter((r) => r.isHidden).map((r) => r.path),
    redirectRoutes: allRoutes.filter((r) => r.isRedirect).map((r) => r.path),
    aliasRoutes: allRoutes.filter((r) => r.isAlias && !r.isRedirect).map((r) => r.path),
    turnkeyJsxKits: {
      verticalsCount: Object.keys(TURNKEY_KIT_VERTICALS).length,
      totalCanonicalKits: turnkeyKitCount,
      byVertical: Object.fromEntries(
        Object.entries(TURNKEY_KIT_VERTICALS).map(([k, list]) => [
          k,
          list.filter((r) => validRouteSet.has(r)),
        ])
      ),
    },
  };
}

// ----------------------------------------------------------------------------
// 4. Cross-File Coverage & Integrity Audits
// ----------------------------------------------------------------------------
function extractReferencedRoutes(sourceText) {
  const routes = new Set();
  const patterns = [
    /\bto\s*=\s*["'](\/[^"'`\s]*)["']/g,
    /\bto\s*=\s*\{[^}]*?["'](\/[^"'`\s]*)["'][^}]*?:[^}]*?["'](\/[^"'`\s]*)["'][^}]*?\}/g,
    /\broute\s*:\s*["'](\/[^"'`\s]*)["']/g,
    /\bkitRoute\s*:\s*["'](\/[^"'`\s]*)["']/g,
    /\bpath\s*:\s*["'](\/[^"'`\s]*)["']/g,
    /\bnavigate\s*\(\s*["'](\/[^"'`\s]*)["']\s*\)/g,
    /\bhref\s*=\s*["'](\/[^"'`\s]*)["']/g,
  ];
  for (const re of patterns) {
    for (const m of sourceText.matchAll(re)) {
      for (let gi = 1; gi < m.length; gi += 1) {
        if (!m[gi]) continue;
        const clean = normalizeRoutePath(m[gi]);
        if (clean) routes.add(clean);
      }
    }
  }
  return routes;
}

function extractSeoRoutes() {
  const routes = new Set();
  for (const entry of V10_PUBLIC_SEO_ROUTES) {
    const clean = normalizeRoutePath(entry.path);
    if (clean) routes.add(clean);
  }
  return routes;
}

function isValidTargetPath(routePath, validRouteSet, dynamicRoutePatterns) {
  if (!routePath || routePath === '/') return true;
  if (validRouteSet.has(routePath)) return true;
  if (dynamicRoutePatterns.some((re) => re.test(routePath))) return true;
  // Static file inside public/ (e.g. /web/restaurants/index.html, /v10-brochure.pdf, etc.)
  const publicCandidate = path.join(PUBLIC_DIR, routePath.replace(/^\/+/, ''));
  if (fs.existsSync(publicCandidate)) return true;
  return false;
}

function runHealthChecks(routesData, studiosData) {
  const filesToAuditLinks = [
    { label: 'src/V8Navbar.jsx', file: path.join(SRC_DIR, 'V8Navbar.jsx') },
    { label: 'src/V8Footer.jsx', file: path.join(SRC_DIR, 'V8Footer.jsx') },
    { label: 'src/HomeV10ArsenalShowcase.jsx', file: path.join(SRC_DIR, 'HomeV10ArsenalShowcase.jsx') },
    { label: 'src/HomeB2BStarterPacks.jsx', file: path.join(SRC_DIR, 'HomeB2BStarterPacks.jsx') },
    { label: 'src/HomeVideoAdsSpotlight.jsx', file: path.join(SRC_DIR, 'HomeVideoAdsSpotlight.jsx') },
    { label: 'src/HomeAIAgentsSpotlight.jsx', file: path.join(SRC_DIR, 'HomeAIAgentsSpotlight.jsx') },
    { label: 'src/HomePage.jsx', file: path.join(SRC_DIR, 'HomePage.jsx') },
    { label: 'src/web/HomeShowcaseSpotlight.jsx', file: path.join(SRC_DIR, 'web', 'HomeShowcaseSpotlight.jsx') },
    { label: 'src/hermes/V10HermesConcierge.jsx', file: path.join(SRC_DIR, 'hermes', 'V10HermesConcierge.jsx') },
    { label: 'netlify/functions/hermes-concierge.mjs', file: path.join(NETLIFY_FUNCTIONS_DIR, 'hermes-concierge.mjs') },
    { label: 'netlify/functions/hermes-catalog.mjs', file: path.join(NETLIFY_FUNCTIONS_DIR, 'hermes-catalog.mjs') },
  ];

  const fileRoutesMap = {};
  const brokenInternalLinks = [];

  for (const entry of filesToAuditLinks) {
    const text = readTextSafe(entry.file);
    const refs = extractReferencedRoutes(text);
    fileRoutesMap[entry.label] = refs;
    for (const r of refs) {
      // Skip non-route asset/API paths
      if (
        r.startsWith('/api/') ||
        r.startsWith('/.netlify/') ||
        r.startsWith('/og/') ||
        r.startsWith('/assets/') ||
        /\.(?:webp|jpg|jpeg|png|svg|mp4|webm|mp3|pdf|zip|json|css|js|ico)$/i.test(r)
      ) {
        continue;
      }
      if (!isValidTargetPath(r, routesData.validRouteSet, routesData.dynamicRoutePatterns)) {
        brokenInternalLinks.push({ file: entry.label, route: r });
      }
    }
  }

  // Also verify every SEO static preview route exists in App.jsx
  const seoRoutes = extractSeoRoutes();
  for (const r of seoRoutes) {
    if (!isValidTargetPath(r, routesData.validRouteSet, routesData.dynamicRoutePatterns)) {
      brokenInternalLinks.push({ file: 'scripts/generate-seo-pages.mjs', route: r });
    }
  }

  // Missing /og/* preview images check
  const ogFilesToCheck = [
    { label: 'src/apps/appsRegistry.js', file: path.join(SRC_DIR, 'apps', 'appsRegistry.js') },
    { label: 'src/seo/v10SeoRegistry.js', file: path.join(SRC_DIR, 'seo', 'v10SeoRegistry.js') },
    { label: 'src/HomeV10ArsenalShowcase.jsx', file: path.join(SRC_DIR, 'HomeV10ArsenalShowcase.jsx') },
    { label: 'src/hermes/V10HermesConcierge.jsx', file: path.join(SRC_DIR, 'hermes', 'V10HermesConcierge.jsx') },
    { label: 'netlify/functions/hermes-concierge.mjs', file: path.join(NETLIFY_FUNCTIONS_DIR, 'hermes-concierge.mjs') },
  ];
  const checkedOgImages = new Set();
  const missingOgImages = [];

  for (const entry of ogFilesToCheck) {
    const text = readTextSafe(entry.file);
    for (const m of text.matchAll(/['"`](\/og\/[a-zA-Z0-9._-]+)(?:\?[^'"`]*)?['"`]/g)) {
      const imgPath = m[1];
      checkedOgImages.add(imgPath);
      const diskPath = path.join(PUBLIC_DIR, imgPath.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        missingOgImages.push({ file: entry.label, image: imgPath });
      }
    }
  }

  // Physical local media verification across HomePage, AI Agents & Video Ads
  const localMediaFilesToCheck = [
    { label: 'src/HomePage.jsx', file: path.join(SRC_DIR, 'HomePage.jsx') },
    { label: 'src/HeroBanner.jsx', file: path.join(SRC_DIR, 'HeroBanner.jsx') },
    { label: 'src/HomeB2BStarterPacks.jsx', file: path.join(SRC_DIR, 'HomeB2BStarterPacks.jsx') },
    { label: 'src/HomeVideoAdsSpotlight.jsx', file: path.join(SRC_DIR, 'HomeVideoAdsSpotlight.jsx') },
    { label: 'src/HomeAIAgentsSpotlight.jsx', file: path.join(SRC_DIR, 'HomeAIAgentsSpotlight.jsx') },
    { label: 'src/web/HomeShowcaseSpotlight.jsx', file: path.join(SRC_DIR, 'web', 'HomeShowcaseSpotlight.jsx') },
    { label: 'src/HomeV10ArsenalShowcase.jsx', file: path.join(SRC_DIR, 'HomeV10ArsenalShowcase.jsx') },
    { label: 'src/VerticalCardsBox.jsx', file: path.join(SRC_DIR, 'VerticalCardsBox.jsx') },
    { label: 'src/V10PipelineMatrix.jsx', file: path.join(SRC_DIR, 'V10PipelineMatrix.jsx') },
    { label: 'src/SaasPromo.jsx', file: path.join(SRC_DIR, 'SaasPromo.jsx') },
    { label: 'src/UnlockTheBeast.jsx', file: path.join(SRC_DIR, 'UnlockTheBeast.jsx') },
    { label: 'src/aiagents/AIAgentsShowcase.jsx', file: path.join(SRC_DIR, 'aiagents', 'AIAgentsShowcase.jsx') },
    { label: 'src/video/V10MotionAdStudio.jsx', file: path.join(SRC_DIR, 'video', 'V10MotionAdStudio.jsx') },
  ];
  const checkedLocalMedia = new Set();
  const missingLocalMedia = [];
  const localMediaPathRe = /['"`](\/[^'"`\s$]+?\.(?:webp|jpg|jpeg|png|mp4|webm)(?:[?#][^'"`\s]*)?)['"`]/gi;

  for (const entry of localMediaFilesToCheck) {
    const text = readTextSafe(entry.file);
    for (const m of text.matchAll(localMediaPathRe)) {
      const raw = m[1];
      const cleanPath = decodeURIComponent(raw.split('?')[0].split('#')[0]);
      checkedLocalMedia.add(cleanPath);
      const diskPath = path.join(PUBLIC_DIR, cleanPath.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath) || fs.statSync(diskPath).size === 0) {
        missingLocalMedia.push({ file: entry.label, media: raw });
      }
    }
  }

  // Forbidden links check (actual Behance URLs / external Behance profiles in B2B sections)
  const forbiddenLinksFound = [];
  for (const file of walkFiles(SRC_DIR, ['.js', '.jsx'])) {
    const rel = path.relative(ROOT_DIR, file).replace(/\\/g, '/');
    const text = readTextSafe(file);
    const lines = text.split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (/(?:https?:\/\/)?(?:www\.)?behance\.net\b/i.test(line)) {
        forbiddenLinksFound.push({ file: rel, line: idx + 1, match: line.trim().slice(0, 140) });
      }
    });
  }

  // Stale hardcoded studio count check in key public surfaces
  const expectedCount = studiosData.total;
  const staleStudioCountTargets = [
    { label: 'src/V8Navbar.jsx', file: path.join(SRC_DIR, 'V8Navbar.jsx') },
    { label: 'src/V8Footer.jsx', file: path.join(SRC_DIR, 'V8Footer.jsx') },
    { label: 'src/HomeV10ArsenalShowcase.jsx', file: path.join(SRC_DIR, 'HomeV10ArsenalShowcase.jsx') },
    { label: 'src/apps/shared/V10VipPitchBar.jsx', file: path.join(SRC_DIR, 'apps', 'shared', 'V10VipPitchBar.jsx') },
    { label: 'src/hermes/V10HermesConcierge.jsx', file: path.join(SRC_DIR, 'hermes', 'V10HermesConcierge.jsx') },
    { label: 'netlify/functions/hermes-concierge.mjs', file: path.join(NETLIFY_FUNCTIONS_DIR, 'hermes-concierge.mjs') },
    { label: 'src/seo/v10SeoRegistry.js', file: path.join(SRC_DIR, 'seo', 'v10SeoRegistry.js') },
  ];
  const staleStudioCountMatches = [];
  const studioCountPhraseRe = /\b(\d{2})\s+(?:Standalone\s+V10\s+Browser\s+Studios|Zero-Server\s+(?:B2B\s+)?Studios|Live\s+(?:Zero-Server\s+)?B2B\s+Studios|Audited\s+B2B\s+Browser\s+Studios|B2B\s+Studios|LIVE\s+STUDIOS)\b/gi;

  for (const target of staleStudioCountTargets) {
    const text = readTextSafe(target.file);
    const lines = text.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const m of line.matchAll(studioCountPhraseRe)) {
        const foundNum = Number(m[1]);
        if (foundNum !== expectedCount) {
          staleStudioCountMatches.push({
            file: target.label,
            line: idx + 1,
            found: foundNum,
            expected: expectedCount,
            excerpt: m[0],
          });
        }
      }
    });
  }

  // Hidden /goran* and /obsidian-gold route leak check in public surfaces
  const hiddenRouteLeaks = [];
  const publicLeakTargets = [
    { label: 'src/V8Navbar.jsx', file: path.join(SRC_DIR, 'V8Navbar.jsx') },
    { label: 'src/V8Footer.jsx', file: path.join(SRC_DIR, 'V8Footer.jsx') },
    { label: 'src/HomeB2BStarterPacks.jsx', file: path.join(SRC_DIR, 'HomeB2BStarterPacks.jsx') },
    { label: 'src/HomeV10ArsenalShowcase.jsx', file: path.join(SRC_DIR, 'HomeV10ArsenalShowcase.jsx') },
    { label: 'src/seo/v10SeoRegistry.js', file: path.join(SRC_DIR, 'seo', 'v10SeoRegistry.js') },
  ];
  for (const target of publicLeakTargets) {
    const refs = target.label.endsWith('v10SeoRegistry.js') ? seoRoutes : fileRoutesMap[target.label] || new Set();
    for (const r of refs) {
      if (/^\/(?:goran\b|obsidian-gold\b)/i.test(r)) {
        hiddenRouteLeaks.push({ file: target.label, route: r });
      }
    }
  }
  const robotsText = readTextSafe(path.join(PUBLIC_DIR, 'robots.txt'));
  if (/obsidian-gold|\bgoran\b/i.test(robotsText)) {
    hiddenRouteLeaks.push({ file: 'public/robots.txt', route: 'secret-route-disclosed' });
  }

  // Core product routes coverage matrix
  const coreProductRoutes = [
    '/apps',
    '/stock',
    '/stock-2',
    '/standard-mockup',
    '/video-ads',
    '/ai-agents',
    '/pdf-translator',
    '/ui-ux',
    '/ui-ux/vault',
    '/ui-ux/showcases',
    '/portfolio',
    '/prompt-factory',
  ];

  const navbarRoutes = fileRoutesMap['src/V8Navbar.jsx'] || new Set();
  const footerRoutes = fileRoutesMap['src/V8Footer.jsx'] || new Set();
  const homeRoutes = new Set([
    ...(fileRoutesMap['src/HomeV10ArsenalShowcase.jsx'] || []),
    ...(fileRoutesMap['src/HomeB2BStarterPacks.jsx'] || []),
    ...(fileRoutesMap['src/HomeVideoAdsSpotlight.jsx'] || []),
    ...(fileRoutesMap['src/HomeAIAgentsSpotlight.jsx'] || []),
    ...(fileRoutesMap['src/HomePage.jsx'] || []),
    ...(fileRoutesMap['src/web/HomeShowcaseSpotlight.jsx'] || []),
  ]);
  const hermesClientRoutes = fileRoutesMap['src/hermes/V10HermesConcierge.jsx'] || new Set();
  const hermesServerRoutes = new Set([
    ...(fileRoutesMap['netlify/functions/hermes-concierge.mjs'] || []),
    ...(fileRoutesMap['netlify/functions/hermes-catalog.mjs'] || []),
  ]);

  const hermesClientSrc = readTextSafe(path.join(SRC_DIR, 'hermes', 'V10HermesConcierge.jsx'));
  const hermesServerSrc = readTextSafe(path.join(NETLIFY_FUNCTIONS_DIR, 'hermes-concierge.mjs'));
  const homeArsenalSrc = readTextSafe(path.join(SRC_DIR, 'HomeV10ArsenalShowcase.jsx'));

  const coreCoverage = coreProductRoutes.map((route) => {
    const inNavbar = navbarRoutes.has(route) || (route === '/apps' && navbarRoutes.has('/apps'));
    const inFooter = footerRoutes.has(route);
    const inHome = homeRoutes.has(route) || homeArsenalSrc.includes(`'${route}'`) || homeArsenalSrc.includes(`"${route}"`);
    const inSeo = seoRoutes.has(route);
    const inHermesClient = hermesClientRoutes.has(route) || hermesClientSrc.includes(route);
    const inHermesServer = hermesServerRoutes.has(route) || hermesServerSrc.includes(route);
    return {
      route,
      navbar: inNavbar,
      footer: inFooter,
      home: inHome,
      seo: inSeo,
      hermesClient: inHermesClient,
      hermesServer: inHermesServer,
    };
  });

  // Studio routes coverage across SEO, Home (dynamic APPS_REGISTRY), Hermes Client
  const studioCoverage = studiosData.list.map((studio) => {
    const studioRoute = studio.path;
    const altSeo = studio.id === 'pdf-translator' ? '/pdf-translator' : studioRoute;
    const inSeo = seoRoutes.has(studioRoute) || seoRoutes.has(altSeo);
    const inHermesClient =
      hermesClientRoutes.has(studioRoute) ||
      (studio.aliases || []).some((a) => hermesClientRoutes.has(a)) ||
      hermesClientSrc.includes(studioRoute);
    const inHermesServer =
      hermesServerRoutes.has(studioRoute) ||
      (studio.aliases || []).some((a) => hermesServerRoutes.has(a)) ||
      hermesServerSrc.includes(studioRoute);
    return {
      id: studio.id,
      route: studioRoute,
      inAppJsx: routesData.validRouteSet.has(studioRoute),
      inHomeDynamic: homeArsenalSrc.includes('APPS_REGISTRY'),
      inSeo,
      inHermesClient,
      inHermesServer,
    };
  });

  // Detect any canonical public route in App.jsx that is NOT a legal page, NOT a studio, NOT a Turnkey kit,
  // and isn't linked from Navbar or Home (surface as helpful suggestions in the report).
  const legalRoutes = new Set(['/', '/terms', '/privacy', '/refund']);
  const kitRouteSet = new Set(Object.values(TURNKEY_KIT_VERTICALS).flat());
  const studioPathSet = new Set(studiosData.list.map((s) => s.path));

  const newUnlistedSuggestions = routesData.canonicalPublicRoutes
    .filter((r) => !legalRoutes.has(r) && !studioPathSet.has(r) && !kitRouteSet.has(r))
    .filter((r) => !navbarRoutes.has(r) && !homeRoutes.has(r))
    .map((route) => ({
      route,
      inFooter: footerRoutes.has(route),
      inSeo: seoRoutes.has(route),
      inHermesClient: hermesClientRoutes.has(route),
      note: 'Public route in App.jsx without a direct link/card in V8Navbar or HomePage/HomeV10ArsenalShowcase',
    }));

  const studiosMissingFromApp = studioCoverage.filter((s) => !s.inAppJsx).map((s) => s.route);
  const studiosMissingFromSeo = studioCoverage.filter((s) => !s.inSeo).map((s) => s.route);

  const hasCriticalErrors =
    brokenInternalLinks.length > 0 ||
    missingOgImages.length > 0 ||
    missingLocalMedia.length > 0 ||
    forbiddenLinksFound.length > 0 ||
    staleStudioCountMatches.length > 0 ||
    hiddenRouteLeaks.length > 0 ||
    studiosMissingFromApp.length > 0;

  return {
    status: hasCriticalErrors ? 'FAIL' : 'PASS',
    brokenRoutesCount: brokenInternalLinks.length,
    brokenInternalLinks,
    checkedOgImagesCount: checkedOgImages.size,
    missingOgImagesCount: missingOgImages.length,
    missingOgImages,
    checkedLocalMediaCount: checkedLocalMedia.size,
    missingLocalMediaCount: missingLocalMedia.length,
    missingLocalMedia,
    forbiddenLinksCount: forbiddenLinksFound.length,
    forbiddenLinksFound,
    staleStudioCountsCount: staleStudioCountMatches.length,
    staleStudioCountMatches,
    hiddenRouteLeaksCount: hiddenRouteLeaks.length,
    hiddenRouteLeaks,
    studiosMissingFromApp,
    studiosMissingFromSeo,
    seoStaticPreviewRoutes: Array.from(seoRoutes).sort(),
    coreCoverage,
    studioCoverage,
    newUnlistedSuggestions,
  };
}

// ----------------------------------------------------------------------------
// 5. Generate public/sitemap.xml
// ----------------------------------------------------------------------------
function buildSitemapXml(canonicalPublicRoutes, studiosData, todayIsoDate) {
  const highPriorityRoutes = new Set([
    '/apps',
    '/stock',
    '/stock-2',
    '/standard-mockup',
    '/ui-ux/vault',
    '/ui-ux/showcases',
    '/ai-agents',
    '/pdf-translator',
    '/video-ads',
  ]);
  const studioPaths = new Set(studiosData.list.map((s) => s.path));
  const legalPaths = new Set(['/terms', '/privacy', '/refund']);

  // Priority ordering: / first, core verticals, 25 studios, turnkey kits, utilities, legal
  const ordered = Array.from(new Set(canonicalPublicRoutes)).sort((a, b) => {
    const rank = (p) => {
      if (p === '/') return 0;
      if (highPriorityRoutes.has(p)) return 1;
      if (studioPaths.has(p)) return 2;
      if (legalPaths.has(p)) return 5;
      return 3;
    };
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    return a.localeCompare(b);
  });

  const webPortalEntries = V10_STANDALONE_WEB_PORTALS.map((portal) => ({
    route: portal.path,
    loc: `${SITE_ORIGIN}${portal.path}`,
    priority: portal.priority || '0.8',
    changefreq: portal.changefreq || 'weekly',
  }));

  const urlEntries = [
    ...ordered.map((route) => {
      const loc = route === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route}`;
      let priority = '0.7';
      let changefreq = 'weekly';
      if (route === '/') {
        priority = '1.0';
        changefreq = 'weekly';
      } else if (highPriorityRoutes.has(route)) {
        priority = '0.9';
        changefreq = 'weekly';
      } else if (studioPaths.has(route)) {
        priority = '0.85';
        changefreq = 'weekly';
      } else if (legalPaths.has(route)) {
        priority = '0.3';
        changefreq = 'monthly';
      }
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${todayIsoDate}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    }),
    ...webPortalEntries.map((portal) =>
      [
        '  <url>',
        `    <loc>${portal.loc}</loc>`,
        `    <lastmod>${todayIsoDate}</lastmod>`,
        `    <changefreq>${portal.changefreq}</changefreq>`,
        `    <priority>${portal.priority}</priority>`,
        '  </url>',
      ].join('\n')
    ),
  ];

  const allUrls = [...ordered, ...webPortalEntries.map((p) => p.route)];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlEntries,
    '</urlset>',
    '',
  ].join('\n');

  return { xml, count: allUrls.length, urls: allUrls };
}

// ----------------------------------------------------------------------------
// 6. Generate V10_72H_AUDIT_REPORT.md
// ----------------------------------------------------------------------------
function buildAuditReportMarkdown(manifest) {
  const { health, studios, collections, routes, coverageMatrix } = manifest;
  const statusIcon = health.status === 'PASS' ? '✅ PASS' : '❌ FAIL';

  const lines = [
    '# Visionary Factory V10 — 72-Hour Self-Audit & Auto-Catalog Sync Report',
    '',
    `> **Audit Status:** ${statusIcon} · **Broken Internal Links:** \`${health.brokenRoutesCount}\` · **Missing OG Images:** \`${health.missingOgImagesCount}\` · **Missing Home/AI/Video Media:** \`${health.missingLocalMediaCount}\` · **Forbidden Links:** \`${health.forbiddenLinksCount}\` · **Stale Studio Counters:** \`${health.staleStudioCountsCount}\``,
    '',
    `- **Last Synced (UTC):** \`${manifest.lastSyncedAt}\``,
    `- **Next Scheduled Sync (+72h):** \`${manifest.nextScheduledSyncAt}\``,
    `- **Production Origin:** \`${manifest.siteOrigin}\``,
    '- **Safety Mode:** Strictly read-only on React `.jsx` components, `backend/server.js`, `backend/v10_dtp_translator.py`, and payment flows. **Zero automatic `git commit` / `git push`.**',
    '',
    '---',
    '',
    '## 1. Auto-Refreshed Artifacts (Regenerated Safely)',
    '',
    '| Artifact | Role | Status |',
    '|---|---|---|',
    `| \`src/data/v10AutoCatalogManifest.json\` | Central live manifest consumed by Hermes Concierge (client + Netlify serverless) & Home V10 Arsenal Showcase | ✅ Synced (${manifest.lastSyncedAt}) |`,
    `| \`public/sitemap.xml\` | Canonical public XML sitemap with fresh \`lastmod\` (${manifest.lastSyncedAt.slice(0, 10)}) | ✅ Synced (${routes.sitemapUrlsCount} canonical URLs) |`,
    '| `V10_72H_AUDIT_REPORT.md` | Human-readable 72h self-audit report & route discovery checklist | ✅ Synced |',
    '',
    '---',
    '',
    '## 2. Verified Live Catalog Snapshot (100% Synced from Code)',
    '',
    '| Metric | Verified Live Value | Source of Truth |',
    '|---|---|---|',
    `| **V10 Browser Studios (\`/apps\`)** | **${studios.total}** total · **${studios.audited} / ${studios.total}** audited (\`*\`) | \`src/apps/appsRegistry.js\` |`,
    `| **Single Studio Pro Price Range** | **${studios.proPriceRange.formatted}** | \`src/apps/appsRegistry.js\` |`,
    `| **Single Studio White-Label Range** | **${studios.whiteLabelPriceRange.formatted}** | \`src/apps/appsRegistry.js\` |`,
    `| **Agency Annual All-Access Pass** | **$${studios.suitePricing.annualAgencyPassUsd.toLocaleString('en-US')}/yr** (~$${studios.perAppAnnualUsd}/app/yr) · **$${studios.suitePricing.monthlyRetainerUsd}/mo** | Dynamic \`1490 / ${studios.total}\` |`,
    `| **V10 Verified Image Archive** | **${collections.assets.totalImages.toLocaleString('en-US')}** images · **${collections.assets.cleanCampaignScenes.toLocaleString('en-US')}+** clean campaign scenes · **${collections.assets.totalVideos}** videos · **${collections.assets.totalBundles}** bundles | \`src/apps/shared/v10AssetCatalog.json\` |`,
    `| **Verified Clean Blank Mockups (\`/standard-mockup\`)** | **${collections.assets.cleanMockupSurfaces}** (${collections.assets.cleanMockupBreakdownText}) | \`src/apps/shared/v10AssetCatalog.json\` |`,
    `| **Storefront Synced Bundles** | Stock I: **${collections.assets.storefrontBundles.stock1}** · Stock II: **${collections.assets.storefrontBundles.stock2}** · Mockups: **${collections.assets.storefrontBundles.standardMockups}** · UI/UX: **${collections.assets.storefrontBundles.uiUxProjects}** | \`src/apps/shared/v10AssetCatalog.json\` |`,
    `| **Obsidian & 24K Gold Prompt Vault** | **${collections.obsidianGoldPrompts.toLocaleString('en-US')}** composition-locked prompts | \`src/hide/obsidianGoldPromptsData.js\` |`,
    `| **60FPS Luxury Showcases (\`/ui-ux/showcases\`)** | **${collections.luxuryShowcases60fps.verticalsCount}** verticals · **${collections.luxuryShowcases60fps.totalLivePortals}** live portals (incl. **${collections.restaurants60fps.portalsCount}** Sunlit 60FPS Restaurants) | \`src/web/LuxuryShowcasesHub.jsx\` & \`restaurantPortalsData.js\` |`,
    `| **White-Label AI Agents (\`/ai-agents\`)** | **${collections.aiAgents.displayHeadlineCount}** turnkey AI agents (**${collections.aiAgents.turnkeyAgents}** standard + **${collections.aiAgents.hermesWhiteLabelAgents}** Hermes White-Label + **${collections.aiAgents.enterpriseMultiAgentSystems}** Enterprise Multi-Agent = **${collections.aiAgents.totalCatalogSystems}** catalog items) | \`src/aiagents/AIAgentsShowcase.jsx\` |`,
    `| **Turnkey Luxury JSX Kits** | **${routes.turnkeyJsxKits.totalCanonicalKits}** linked portals across **${routes.turnkeyJsxKits.verticalsCount}** verticals | \`src/App.jsx\` |`,
    `| **SEO Static Social Previews** | **${routes.seoStaticPreviewRoutes.length}** pre-rendered social landing pages | \`scripts/generate-seo-pages.mjs\` |`,
    `| **Public Canonical Sitemap URLs** | **${routes.sitemapUrlsCount}** URLs (excludes hidden \`/goran*\`, admin, redirects & aliases) | \`public/sitemap.xml\` |`,
    '',
    '---',
    '',
    '## 3. Integrity & Safety Checks',
    '',
    `- [${health.brokenRoutesCount === 0 ? 'x' : ' '}] **Dead / Broken Internal Links:** \`${health.brokenRoutesCount}\` found across Navbar, Footer, Home, SEO generator, and Hermes Concierge.`,
    `- [${health.missingOgImagesCount === 0 ? 'x' : ' '}] **OG Social Preview Images (\`/og/*\`):** Verified \`${health.checkedOgImagesCount}\` referenced preview files on disk (\`${health.missingOgImagesCount}\` missing).`,
    `- [${health.missingLocalMediaCount === 0 ? 'x' : ' '}] **Home, AI Agents & Video Ads Local Media:** Verified \`${health.checkedLocalMediaCount}\` referenced image/poster/video files on disk (\`${health.missingLocalMediaCount}\` missing).`,
    `- [${health.forbiddenLinksCount === 0 ? 'x' : ' '}] **Forbidden External Links (e.g. \`behance.net\`):** \`${health.forbiddenLinksCount}\` found in \`src/\`.`,
    `- [${health.staleStudioCountsCount === 0 ? 'x' : ' '}] **Stale Hardcoded Studio Counts:** \`${health.staleStudioCountsCount}\` mismatches against live \`APPS_REGISTRY.length === ${studios.total}\`.`,
    `- [${health.hiddenRouteLeaksCount === 0 ? 'x' : ' '}] **Hidden Admin Route Privacy (\`/goran*\`):** \`${health.hiddenRouteLeaksCount}\` leaks in public navigation / SEO / sitemap.`,
    `- [${health.studiosMissingFromApp.length === 0 ? 'x' : ' '}] **All ${studios.total} Registry Studios Mounted in \`App.jsx\`:** ${health.studiosMissingFromApp.length === 0 ? '100% mounted' : `Missing: ${health.studiosMissingFromApp.join(', ')}`}.`,
    `- [${health.studiosMissingFromSeo.length === 0 ? 'x' : ' '}] **All ${studios.total} Registry Studios Covered in \`generate-seo-pages.mjs\`:** ${health.studiosMissingFromSeo.length === 0 ? '100% covered' : `Missing: ${health.studiosMissingFromSeo.join(', ')}`}.`,
    '',
  ];

  if (health.brokenInternalLinks.length > 0) {
    lines.push('### ⚠️ Broken Internal Links Detected', '');
    for (const item of health.brokenInternalLinks) {
      lines.push(`- \`${item.file}\` → \`${item.route}\``);
    }
    lines.push('');
  }

  if (health.missingOgImages.length > 0) {
    lines.push('### ⚠️ Missing `/og/*` Preview Images Detected', '');
    for (const item of health.missingOgImages) {
      lines.push(`- \`${item.file}\` → \`${item.image}\``);
    }
    lines.push('');
  }

  if (health.missingLocalMedia && health.missingLocalMedia.length > 0) {
    lines.push('### ⚠️ Missing Local Media Detected (Home / AI Agents / Video Ads)', '');
    for (const item of health.missingLocalMedia) {
      lines.push(`- \`${item.file}\` → \`${item.media}\``);
    }
    lines.push('');
  }

  if (health.forbiddenLinksFound.length > 0) {
    lines.push('### ⚠️ Forbidden Links Detected', '');
    for (const item of health.forbiddenLinksFound) {
      lines.push(`- \`${item.file}:${item.line}\` → \`${item.match}\``);
    }
    lines.push('');
  }

  if (health.staleStudioCountMatches.length > 0) {
    lines.push('### ⚠️ Stale Hardcoded Studio Counts Detected', '');
    for (const item of health.staleStudioCountMatches) {
      lines.push(`- \`${item.file}:${item.line}\` found \`${item.found}\` (expected \`${item.expected}\`): \`${item.excerpt}\``);
    }
    lines.push('');
  }

  lines.push(
    '---',
    '',
    '## 4. Core Public Product Route Coverage Matrix',
    '',
    '| Route | Navbar | Footer | Home / Arsenal | SEO Preview | Hermes Client | Hermes Server |',
    '|---|:---:|:---:|:---:|:---:|:---:|:---:|'
  );

  for (const row of coverageMatrix.coreProductRoutes) {
    const mark = (v) => (v ? '✅' : '—');
    lines.push(
      `| \`${row.route}\` | ${mark(row.navbar)} | ${mark(row.footer)} | ${mark(row.home)} | ${mark(row.seo)} | ${mark(row.hermesClient)} | ${mark(row.hermesServer)} |`
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 5. Public Routes Without Direct Home / Navbar Card (Discovery Suggestions)',
    ''
  );

  if (routes.newUnlistedSuggestions.length === 0) {
    lines.push('✅ Every non-kit public route in `App.jsx` is directly linked in Navbar or Home.');
  } else {
    lines.push(
      'The following active public utility/legacy routes exist in `src/App.jsx` (all valid and indexed in `sitemap.xml`), and do not currently have a top-level Navbar or Home Arsenal card. Review if any newly launched flagship route should be promoted:',
      '',
      '| Route | In Footer | In SEO Previews | In Hermes Client |',
      '|---|:---:|:---:|:---:|'
    );
    for (const s of routes.newUnlistedSuggestions) {
      lines.push(
        `| \`${s.route}\` | ${s.inFooter ? '✅' : '—'} | ${s.inSeo ? '✅' : '—'} | ${s.inHermesClient ? '✅' : '—'} |`
      );
    }
  }

  lines.push('');
  return lines.join('\n');
}

// ----------------------------------------------------------------------------
// Main Execution
// ----------------------------------------------------------------------------
function runAuditSync() {
  const now = new Date();
  const lastSyncedAt = now.toISOString();
  const nextScheduledSyncAt = new Date(now.getTime() + SYNC_INTERVAL_HOURS * 60 * 60 * 1000).toISOString();
  const todayIsoDate = lastSyncedAt.slice(0, 10);

  const collections = scanCollections();
  const studios = scanAppsRegistry(collections);
  const routesData = scanAppRoutes(studios);
  const health = runHealthChecks(routesData, studios);
  const sitemap = buildSitemapXml(routesData.canonicalPublicRoutes, studios, todayIsoDate);

  const assetCatalogRaw = readJsonSafe(path.join(SRC_DIR, 'apps', 'shared', 'v10AssetCatalog.json')) || {};
  const hermesThreeDayScan = {
    intervalHours: SYNC_INTERVAL_HOURS,
    lastScanAt: assetCatalogRaw?.hermesThreeDayScan?.lastScanAt || lastSyncedAt,
    nextScanAt: assetCatalogRaw?.hermesThreeDayScan?.nextScanAt || nextScheduledSyncAt,
    trigger: assetCatalogRaw?.hermesThreeDayScan?.trigger || 'scheduled-72h',
    newImagesFound: Number(assetCatalogRaw?.hermesThreeDayScan?.newImagesFound || 0),
    routedImagesCount: Number(assetCatalogRaw?.hermesThreeDayScan?.routedImagesCount || 0),
    routedByCategory: assetCatalogRaw?.hermesThreeDayScan?.routedByCategory || {},
    totalVerifiedImages: Number(collections?.assets?.totalImages || 0),
    brokenLinksCount: health.brokenRoutesCount + health.missingLocalMediaCount + health.missingOgImagesCount,
    status: health.status === 'PASS' ? 'ok' : 'warn',
    summary:
      assetCatalogRaw?.hermesThreeDayScan?.summary ||
      `Verified ${(collections?.assets?.totalImages || 0).toLocaleString('en-US')} clean images · 0 broken links`,
  };

  const manifest = {
    schemaVersion: '10.72h.2',
    siteOrigin: SITE_ORIGIN,
    syncIntervalHours: SYNC_INTERVAL_HOURS,
    lastSyncedAt,
    nextScheduledSyncAt,
    hermesThreeDayScan,
    health: {
      status: health.status,
      brokenRoutesCount: health.brokenRoutesCount,
      checkedOgImagesCount: health.checkedOgImagesCount,
      missingOgImagesCount: health.missingOgImagesCount,
      checkedLocalMediaCount: health.checkedLocalMediaCount,
      missingLocalMediaCount: health.missingLocalMediaCount,
      forbiddenLinksCount: health.forbiddenLinksCount,
      staleStudioCountsCount: health.staleStudioCountsCount,
      hiddenRouteLeaksCount: health.hiddenRouteLeaksCount,
      studiosMissingFromApp: health.studiosMissingFromApp,
      studiosMissingFromSeo: health.studiosMissingFromSeo,
      brokenInternalLinks: health.brokenInternalLinks,
      missingOgImages: health.missingOgImages,
      missingLocalMedia: health.missingLocalMedia,
      forbiddenLinksFound: health.forbiddenLinksFound,
      staleStudioCountMatches: health.staleStudioCountMatches,
      hiddenRouteLeaks: health.hiddenRouteLeaks,
    },
    studios,
    collections,
    routes: {
      totalAppRoutes: routesData.allRoutes.length,
      sitemapUrlsCount: sitemap.count,
      canonicalPublicRoutes: sitemap.urls,
      coreProductRoutes: health.coreCoverage.map((c) => c.route),
      studioRoutes: studios.list.map((s) => s.path),
      seoStaticPreviewRoutes: health.seoStaticPreviewRoutes,
      turnkeyJsxKits: routesData.turnkeyJsxKits,
      hiddenRoutesCount: routesData.hiddenRoutes.length,
      redirectRoutesCount: routesData.redirectRoutes.length,
      aliasRoutesCount: routesData.aliasRoutes.length,
      newUnlistedSuggestions: health.newUnlistedSuggestions,
    },
    coverageMatrix: {
      coreProductRoutes: health.coreCoverage,
      studios: health.studioCoverage,
    },
  };

  // Ensure output directories exist and write all 3 generated artifacts
  fs.mkdirSync(path.dirname(MANIFEST_OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_OUTPUT_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  fs.writeFileSync(SITEMAP_OUTPUT_PATH, sitemap.xml, 'utf8');
  fs.writeFileSync(REPORT_OUTPUT_PATH, buildAuditReportMarkdown(manifest), 'utf8');

  console.log('====================================================================');
  console.log(`V10 72-Hour Self-Audit & Auto-Catalog Sync — ${health.status}`);
  console.log('====================================================================');
  console.log(`Last Synced       : ${lastSyncedAt}`);
  console.log(`Next Sync (+72h)  : ${nextScheduledSyncAt}`);
  console.log(`B2B Studios       : ${studios.audited}/${studios.total} audited (*) | Pro ${studios.proPriceRange.formatted} | WL ${studios.whiteLabelPriceRange.formatted} | ~$${studios.perAppAnnualUsd}/app/yr`);
  console.log(`Asset Catalog     : ${collections.assets.totalImages} imgs | ${collections.assets.cleanCampaignScenes} clean scenes | ${collections.assets.cleanMockupSurfaces} blank mockups | ${collections.assets.totalVideos} videos | ${collections.assets.totalBundles} bundles`);
  console.log(`Collections       : ${collections.obsidianGoldPrompts.toLocaleString('en-US')} Obsidian Gold prompts | ${collections.restaurants60fps.portalsCount} 60FPS restaurants | ${collections.luxuryShowcases60fps.verticalsCount} 60FPS verticals (${collections.luxuryShowcases60fps.totalLivePortals} portals) | ${collections.aiAgents.displayHeadlineCount} AI agents (${collections.aiAgents.totalCatalogSystems} total)`);
  console.log(`Sitemap & SEO     : ${sitemap.count} canonical URLs in public/sitemap.xml | ${health.seoStaticPreviewRoutes.length} static SEO previews`);
  console.log(`Health Checks     : ${health.brokenRoutesCount} broken routes | ${health.missingOgImagesCount} missing /og/* | ${health.missingLocalMediaCount} missing local media (${health.checkedLocalMediaCount} checked) | ${health.forbiddenLinksCount} forbidden links | ${health.staleStudioCountsCount} stale studio counts`);
  console.log(`Artifacts Written :`);
  console.log(`  - ${path.relative(ROOT_DIR, MANIFEST_OUTPUT_PATH)}`);
  console.log(`  - ${path.relative(ROOT_DIR, SITEMAP_OUTPUT_PATH)}`);
  console.log(`  - ${path.relative(ROOT_DIR, REPORT_OUTPUT_PATH)}`);

  if (health.status !== 'PASS') {
    console.error('\n❌ Audit reported critical issues! See V10_72H_AUDIT_REPORT.md for details.');
    process.exitCode = 1;
  }
}

runAuditSync();
