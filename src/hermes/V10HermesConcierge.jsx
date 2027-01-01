// POČETAK FAJLA: src/hermes/V10HermesConcierge.jsx
/* eslint-disable react-refresh/only-export-components */
// ============================================================================
// FAJL: src/hermes/V10HermesConcierge.jsx
// PUTANJA U APP.JSX: import V10HermesConcierge from "./hermes/V10HermesConcierge";
// DIZAJN: Aria • Hermes AI Executive B2B Concierge + Live Instant Quote Calculator + Full Site Index
// ============================================================================
import React, { useState, useRef, useEffect } from 'react';
import { useInRouterContext, useNavigate, useLocation } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, X, Send, ArrowUpRight, FileText, Mail, Copy, Check,
  MessageSquare, Compass, MessageCircle, ExternalLink, RotateCcw,
  Maximize2, Minimize2, Search, ShieldCheck, ChevronRight, CheckCircle2,
  Play, Layers, Briefcase, Crown, Zap, RefreshCw, Calculator
} from 'lucide-react';
import { EMBEDDED_ARIA_AVATAR_DATA_URI } from './ariaAvatarData';
import { useHermesThreeDayScan } from './useHermesThreeDayScan';
import { APPS_REGISTRY } from '../apps/appsRegistry';
import autoCatalogManifest from '../data/v10AutoCatalogManifest.json';
import {
  V10_TOTAL_IMAGES,
  V10_CLEAN_CAMPAIGN_COUNT,
  V10_CLEAN_MOCKUP_COUNT,
  V10_CLEAN_MOCKUP_COUNTS,
  V10_TOTAL_VIDEOS,
  V10_ASSET_CATALOG,
} from '../apps/shared/V10AssetLibrary';
import { readVipSession, VIP_INDUSTRIES } from '../apps/shared/V10VipPitchBar';
import { sendV10WhatsappAlert } from '../apps/shared/v10WhatsappAlert';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { normalizeCatalogPackage } from '../utils/v10CatalogUtils';
import { toFastWebp } from '../dodatno/V10StockSharedUI';

const LIVE_CATALOG_TTL_MS = 60 * 1000;
let hermesClientLiveCache = { items: [], fetchedAt: 0, expiresAt: 0 };

function isMovedToVault2Live(d) {
  const fmt = String(d?.format || '').toUpperCase();
  return (
    fmt.includes('V10 CINEMATIC & WORLD') ||
    fmt.includes('CINEMATIC & LEGACY') ||
    fmt.includes('150MP ULTRA MYSTIC') ||
    fmt.includes('150MP ULTRA 2') ||
    fmt.includes('150MP ANCIENT')
  );
}

function isMovedFromVault2ToVault1Live(d) {
  const fmt = String(d?.format || '').toUpperCase();
  const titleAndCat = `${d?.kategorijaEn || ''} ${d?.nazivEn || d?.title || ''}`.toUpperCase();
  return (
    fmt.startsWith('G08') ||
    fmt.includes('ACTION SPORT') ||
    titleAndCat.includes('ACTION, SPORT') ||
    titleAndCat.includes('ACTION SPORT')
  );
}

function mapDocToHermesLiveCard(rawDoc, docId, colName) {
  if (!rawDoc || rawDoc.published === false) return null;
  const norm = normalizeCatalogPackage(rawDoc, docId, colName);

  let category = norm.category;
  let route = norm.route;
  if (colName === 'v8_stock_paketi' && isMovedToVault2Live(norm)) {
    category = 'stock-2';
    route = '/stock-2';
  } else if (colName === 'v8_stock2_paketi' && isMovedFromVault2ToVault1Live(norm)) {
    category = 'stock-1';
    route = '/stock';
  }

  let typeLabel = category === 'stock-2' ? 'LIVE • STOCK VAULT II' : 'LIVE • STOCK VAULT I';
  if (category === 'mockups') {
    const fmt = String(norm.format || '').toUpperCase();
    if (fmt.includes('BILLBOARD')) typeLabel = 'LIVE • 150MP BILLBOARD MOCKUP';
    else if (fmt.includes('WALL')) typeLabel = 'LIVE • 150MP WALL MOCKUP';
    else if (fmt.includes('PLAQUE')) typeLabel = 'LIVE • 150MP GLASS PLAQUE';
    else typeLabel = 'LIVE • 150MP MOCKUP BUNDLE';
  }

  const volTitle = String(norm.volTitle || '').trim();
  const displayTitle =
    volTitle && !norm.title.toUpperCase().includes(volTitle.toUpperCase())
      ? `${volTitle} — ${norm.title}`
      : norm.title;

  const isFree = Boolean(norm.isFree) || parseFloat(norm.cena || '0') === 0;
  const entPrice = String(norm.cenaEnterprise || '').trim();
  const priceDisplay = isFree
    ? 'FREE Sample ($0)'
    : category === 'mockups'
    ? `$${norm.cena}`
    : entPrice
    ? `$${norm.cena} Std / $${entPrice} Ent`
    : `$${norm.cena}`;

  const specs = `${norm.itemCount}x Scenes • ${norm.resolutionSpecs}${norm.kategorijaEn ? ` • ${norm.kategorijaEn}` : ''}`;
  const cleanDesc = String(norm.description || norm.opisEn || '').replace(/\s+/g, ' ').trim();
  const shortDesc = cleanDesc.length > 180 ? `${cleanDesc.slice(0, 179).trim()}…` : cleanDesc;
  const sortTs = Math.max(norm.createdAtMs || 0, norm.updatedAtMs || 0);

  return {
    id: `live_${category}_${docId}`,
    docId,
    categoryGroup: 'assets',
    category,
    type: typeLabel,
    title: displayTitle,
    specs,
    resolutionSpecs: norm.resolutionSpecs,
    itemCount: norm.itemCount,
    price: priceDisplay,
    description: shortDesc,
    sku: norm.sku,
    route,
    kitRoute: route,
    image: norm.previewUrl || DEFAULT_THUMB,
    isLiveUpload: true,
    sortTs,
    keywords: `${displayTitle} ${norm.kategorijaEn || ''} ${norm.format || ''} ${norm.volume || ''} ${norm.resolutionSpecs} ${norm.sku || ''} ${shortDesc} ${category} ${route}`.toLowerCase()
  };
}

async function loadHermesLiveCatalog({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && now < hermesClientLiveCache.expiresAt && hermesClientLiveCache.items.length > 0) {
    return hermesClientLiveCache.items;
  }

  try {
    const [mSnap, s1Snap, s2Snap] = await Promise.all([
      getDocs(collection(db, 'v8_standard_mockups')).catch(() => null),
      getDocs(collection(db, 'v8_stock_paketi')).catch(() => null),
      getDocs(collection(db, 'v8_stock2_paketi')).catch(() => null)
    ]);

    const raw = [];
    if (mSnap) mSnap.forEach((d) => { const item = mapDocToHermesLiveCard(d.data(), d.id, 'v8_standard_mockups'); if (item) raw.push(item); });
    if (s1Snap) s1Snap.forEach((d) => { const item = mapDocToHermesLiveCard(d.data(), d.id, 'v8_stock_paketi'); if (item) raw.push(item); });
    if (s2Snap) s2Snap.forEach((d) => { const item = mapDocToHermesLiveCard(d.data(), d.id, 'v8_stock2_paketi'); if (item) raw.push(item); });

    const dedup = new Map();
    raw.forEach((item) => {
      const k = `${item.category}_${item.docId}`;
      if (!dedup.has(k)) dedup.set(k, item);
    });
    const sorted = Array.from(dedup.values()).sort((a, b) => (b.sortTs || 0) - (a.sortTs || 0));

    if (sorted.length > 0) {
      hermesClientLiveCache = { items: sorted, fetchedAt: now, expiresAt: now + LIVE_CATALOG_TTL_MS };
      return sorted;
    }
  } catch {
    // Fallback to serverless catalog endpoint below
  }

  if (isNetlifyFunctionsRuntime()) {
    try {
      const res = await fetch('/.netlify/functions/hermes-catalog', { signal: AbortSignal.timeout(4500) });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && contentType.includes('application/json')) {
        const json = await res.json();
        if (Array.isArray(json?.items) && json.items.length > 0) {
          const filtered = json.items.filter((x) => x.category === 'mockups' || x.category === 'stock-1' || x.category === 'stock-2');
          hermesClientLiveCache = { items: filtered, fetchedAt: now, expiresAt: now + LIVE_CATALOG_TTL_MS };
          return filtered;
        }
      }
    } catch {
      // Return cached catalog on network error
    }
  }

  return hermesClientLiveCache.items;
}

function matchLivePackagesForQuery(userText, livePackages = []) {
  if (!Array.isArray(livePackages) || livePackages.length === 0) return [];
  const q = String(userText || '').toLowerCase();
  const words = q.split(/[^a-z0-9čćžšđ]+/i).filter((w) => w.length > 2);

  const wantsMockups = /mockup|mokap|billboard|bilbord|wall|zid|plaque|plaket|glass|signage/i.test(q);
  const wantsStock2 = /stock.?2|berza.?2|vault.?2|vault\s*ii|druga|macro|cinema|relic|ancient|imax|sci.?fi|landscape|night/i.test(q);
  const wantsStock1 = /\bstock\b|berza|print|photo|fotograf|slik|bundle|paket|visual|obsidian|real estate|interior|horolog|beauty|beverage|auto|carbon|luxury|commercial/i.test(q);
  const wantsNewest = /new|newest|latest|recent|fresh|added|upload|novo|novi|najnovij/i.test(q);

  const scored = livePackages.map((item, idx) => {
    let score = 0;
    const hay = `${item.title || ''} ${item.type || ''} ${item.specs || ''} ${item.description || ''} ${item.keywords || ''}`.toLowerCase();
    for (const w of words) {
      if (hay.includes(w)) score += 5;
    }
    if (wantsMockups && item.category === 'mockups') score += 18;
    if (wantsStock2 && item.category === 'stock-2') score += 18;
    if (wantsStock1 && (item.category === 'stock-1' || item.category === 'stock-2')) score += 12;
    if (wantsNewest) score += 14;
    if (score > 0 && idx < 6) score += 4;
    else if (score > 0 && idx < 15) score += 2;
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score || (b.item.sortTs || 0) - (a.item.sortTs || 0));
  const matched = scored.filter((x) => x.score > 0).slice(0, 4).map((x) => x.item);

  if (matched.length === 0 && (wantsMockups || wantsStock1 || wantsStock2 || wantsNewest)) {
    const mock = livePackages.find((p) => p.category === 'mockups');
    const s1 = livePackages.find((p) => p.category === 'stock-1');
    const s2 = livePackages.find((p) => p.category === 'stock-2');
    return [mock, s1, s2].filter(Boolean);
  }
  return matched;
}

const LIVE_APPS_COUNT = APPS_REGISTRY.length || autoCatalogManifest?.studios?.total || 25;
const AUDITED_APPS_COUNT =
  autoCatalogManifest?.studios?.audited ?? APPS_REGISTRY.filter((app) => app.completedAudit).length;
const PER_APP_ANNUAL_COST =
  autoCatalogManifest?.studios?.perAppAnnualUsd || Math.round(1490 / LIVE_APPS_COUNT);
const PRO_PRICE_RANGE = autoCatalogManifest?.studios?.proPriceRange?.formatted || '$199 – $790';
const WHITE_LABEL_PRICE_RANGE =
  autoCatalogManifest?.studios?.whiteLabelPriceRange?.formatted || '$690 – $2,490';
const TOTAL_CATALOG_IMAGES =
  autoCatalogManifest?.collections?.assets?.totalImages || V10_TOTAL_IMAGES;
const TOTAL_CLEAN_SCENES =
  autoCatalogManifest?.collections?.assets?.cleanCampaignScenes || V10_CLEAN_CAMPAIGN_COUNT;
const TOTAL_CLEAN_VIDEOS =
  autoCatalogManifest?.collections?.assets?.totalVideos || V10_TOTAL_VIDEOS;
const TOTAL_CLEAN_MOCKUPS =
  autoCatalogManifest?.collections?.assets?.cleanMockupSurfaces || V10_CLEAN_MOCKUP_COUNT;
const CLEAN_MOCKUP_BREAKDOWN =
  autoCatalogManifest?.collections?.assets?.cleanMockupBreakdownText ||
  `${V10_CLEAN_MOCKUP_COUNTS.billboards || 0} Billboards, ${V10_CLEAN_MOCKUP_COUNTS.walls || 0} Wall Mockups, ${V10_CLEAN_MOCKUP_COUNTS.glassPlaques || 0} Executive Plaques & ${V10_CLEAN_MOCKUP_COUNTS.deviceMockups || 0} Device Screens`;
const TOTAL_CATALOG_BUNDLES =
  autoCatalogManifest?.collections?.assets?.totalBundles || V10_ASSET_CATALOG?.totalBundles || 111;
const SHOWCASE_60FPS_VERTICALS =
  autoCatalogManifest?.collections?.luxuryShowcases60fps?.verticalsCount || 6;
const TOTAL_60FPS_PORTALS =
  autoCatalogManifest?.collections?.luxuryShowcases60fps?.totalLivePortals || 22;
const AI_AGENTS_HEADLINE =
  autoCatalogManifest?.collections?.aiAgents?.displayHeadlineCount || '29+';
const AUTO_MANIFEST_CANONICAL_ROUTES_COUNT = autoCatalogManifest?.routes?.sitemapUrlsCount || 0;

const HIDDEN_ADMIN_ROUTE_RE =
  /(?:https?:\/\/aitoolsprosmart\.com)?(?:\/goran(?:-[a-z0-9-]+)?|\/(?:ui-ux\/)?obsidian-gold)\b/gi;

function isHiddenAdminRoute(route) {
  return /^(?:\/goran(?:-[a-z0-9-]+)?|\/(?:ui-ux\/)?obsidian-gold)(?:$|[/?#])/i.test(String(route || '').trim());
}

const OFFICIAL_EMAIL = 'info@aitoolsprosmart.com';
const OFFICIAL_WHATSAPP = 'https://wa.me/381648201496';

// ============================================================================
// KONFIGURACIJA ZA B2B INSTANT QUOTE KALKULATOR (TAB 4 U HERMESU)
// ============================================================================
const HERMES_QUOTE_SERVICES = [
  {
    id: 'b2b_saas_30_suite',
    badge: 'New V10 Release • Commercial .ZIP + White-Label',
    title: 'White-Label B2B Agency SaaS Studios (30 OS Apps)',
    route: '/apps?suite=v10-b2b-30',
    sliderLabel: 'Additional Standalone White-Label Studios',
    sliderMax: 10,
    sliderUnitPrice: 129,
    sliderUnitName: 'additional B2B SaaS studio',
    tiers: [
      { id: 'pro_single', name: 'Single Studio Pro (.ZIP)', basePrice: 149, desc: 'Full React + Vite production app (#27–#30+ series), + Insert Client Data intake, SHA-256 sign-off & offline .HTML export.' },
      { id: 'wl_enterprise', name: 'Enterprise White-Label (.ZIP)', basePrice: 259, desc: '100% V10 branding strip via Master Key, deterministic reseller sub-license generator & commercial client rights.' },
      { id: 'all_30_bundle', name: 'All 30 B2B SaaS Apps Agency Vault', basePrice: 1490, desc: 'Complete 30-App White-Label B2B SaaS portfolio ready for unlimited agency deployment & client resale.' }
    ],
    addons: [
      { id: 'custom_domain_deploy', label: 'Turnkey Custom Domain + Netlify/Vercel Deploy Setup', price: 110 },
      { id: 'byok_ai_setup', label: 'Pre-Wire BYOK Gemini / OpenAI / Groq Agency Prompt Pack', price: 90 },
      { id: 'n8n_webhook_bridge', label: 'Connect App Intake & Sign-Offs to Your n8n / CRM Webhook', price: 140 }
    ]
  },
  {
    id: 'ai_n8n',
    badge: '100% White-Label • Your Server & Keys',
    title: 'White-Label AI Agents & n8n Automation',
    route: '/ai-agents',
    sliderLabel: 'Extra API / CRM / Alert Nodes',
    sliderMax: 8,
    sliderUnitPrice: 65,
    sliderUnitName: 'extra API integration',
    tiers: [
      { id: 'starter', name: 'Starter Flow', basePrice: 150, desc: '1 custom n8n workflow + 1 AI decision step on your own server & API keys. Full JSON.' },
      { id: 'pro', name: 'Pro AI + Multi-API', basePrice: 450, desc: 'Advanced AI Agent + up to 4 API/CRM/WhatsApp/Sheets integrations on your server.' },
      { id: 'suite', name: 'Hermes Multi-Agent Suite', basePrice: 950, desc: 'Full Multi-Agent RAG/DB architecture, error guardrails & VPS Docker deployment.' }
    ],
    addons: [
      { id: 'vps_setup', label: 'Self-Hosted VPS + n8n Docker Setup (Hetzner / DO / Railway)', price: 140 },
      { id: 'whatsapp_pdf', label: 'Instant WhatsApp Alert + Auto-PDF Proposal Pipeline', price: 120 },
      { id: 'rush_48h', label: 'Priority 48h Fast-Track Engineering', price: 150 }
    ]
  },
  {
    id: 'calc_app',
    badge: 'Turnkey Lead Engine • React + n8n',
    title: 'Custom B2B Interactive Pricing Calculator',
    route: '/apps',
    sliderLabel: 'Additional Pricing Steps / Sliders',
    sliderMax: 10,
    sliderUnitPrice: 45,
    sliderUnitName: 'custom logic step',
    tiers: [
      { id: 'ui_only', name: 'React Quote Widget', basePrice: 250, desc: '60FPS React/Tailwind interactive pricing calculator ready to embed on any website.' },
      { id: 'crm_wa', name: 'Calculator + CRM & WhatsApp', basePrice: 550, desc: 'Custom calculator + White-Label n8n webhook syncing leads to Sheets/CRM & WhatsApp.' },
      { id: 'full_pdf_ai', name: 'Full Auto-PDF + AI Quote App', basePrice: 1100, desc: 'Multi-step configurator + branded PDF proposal generator + AI email follow-up on your server.' }
    ],
    addons: [
      { id: 'multi_currency', label: 'Multi-Currency Switcher (USD / EUR / GBP / CHF) + VAT Logic', price: 90 },
      { id: 'embed_install', label: 'Turnkey Embed Setup (WordPress, Webflow, Shopify, or React)', price: 110 },
      { id: 'rush_48h', label: 'Priority 48h Delivery', price: 160 }
    ]
  },
  {
    id: 'portals_60fps',
    badge: 'Zero Monthly Hosting • 60FPS WebP',
    title: '60FPS Luxury React / Vite Web Portals',
    route: '/ui-ux/showcases',
    sliderLabel: 'Extra Sub-Pages / Custom Sections',
    sliderMax: 8,
    sliderUnitPrice: 95,
    sliderUnitName: 'custom section',
    tiers: [
      { id: 'source_single', name: 'Agency Source (.ZIP)', basePrice: 490, desc: 'Single 60FPS luxury portal (React/Vite source + static dist/ build) with commercial rights.' },
      { id: 'turnkey_brand', name: 'Turnkey Branded Deploy', basePrice: 990, desc: 'Tailored copy, branding, custom domain deployment & lead capture wired to your desk.' },
      { id: 'master_10in1', name: '10-in-1 Master Agency Bundle', basePrice: 1490, desc: 'All 10 Sunlit 60FPS Luxury Portals + Master Hub + unlimited client agency resale license.' }
    ],
    addons: [
      { id: 'embed_hermes', label: 'Add White-Label Aria AI + WhatsApp Concierge Widget', price: 490 },
      { id: 'seo_schema', label: 'Enterprise B2B JSON-LD Schema + OpenGraph SEO Pack', price: 120 },
      { id: 'custom_calc', label: 'Embed Matching Interactive B2B Quote Calculator', price: 250 }
    ]
  },
  {
    id: 'visuals_150mp',
    badge: 'Zero Text • Zero Watermarks • IP-Safe',
    title: '150MP Print Vaults, Mockups & 4K Video Ads',
    route: '/stock',
    sliderLabel: 'Additional 150MP / 4K Packs',
    sliderMax: 6,
    sliderUnitPrice: 120,
    sliderUnitName: 'extra bundle',
    tiers: [
      { id: 'commercial_pack', name: '150MP + 4K Bundle', basePrice: 149, desc: 'Triple-delivery .ZIP (150MP Ultra-Print + 4K UHD + WebP) with perpetual commercial license.' },
      { id: 'bespoke_video', name: 'Bespoke 4K Product Ad', basePrice: 490, desc: 'Custom 4K cinema motion commercial directed from your exact product photo in 48–72h.' },
      { id: 'exclusive_buyout', name: 'Exclusive Market Buyout', basePrice: 1290, desc: 'Permanently retire selected 150MP bundle / Custom 20-Scene Mix from public store.' }
    ],
    addons: [
      { id: 'ooh_mockups', label: 'Add 150MP Billboard, Wall & 3D Glass Plaque Mockup Pack', price: 99 },
      { id: 'vertical_cut', label: 'Add 9:16 Reels/TikTok + 1:1 Paid Social 4K Ad Cuts', price: 140 },
      { id: 'ip_dossier', label: 'Official SHA-256 IP-Safe & Legal Clearance Certificate', price: 0 }
    ]
  }
];

const isNetlifyFunctionsRuntime = () => {
  if (import.meta.env.VITE_ENABLE_NETLIFY_FUNCTIONS === 'true') return true;
  if (typeof window === 'undefined') return false;
  const host = (window.location.hostname || '').toLowerCase();
  return host.endsWith('.netlify.app') || host.endsWith('.netlify.live');
};

const resolveBackendBaseUrl = () => {
  const envUrl =
    import.meta.env.VITE_BACKEND_URL ||
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_SERVER_URL ||
    import.meta.env.VITE_PDF_API_URL ||
    '';
  if (envUrl) return envUrl.replace(/\/+$/, '');
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return 'http://localhost:8000';
  }
  return 'https://aitoolsprosmart-becend-production.up.railway.app';
};

const DEFAULT_THUMB = '/og-cover-v10.jpg';

// 100% VERIFIED LOCAL THUMBNAILS IN public/ (ZERO EXTERNAL UNSPLASH / ZERO 404s)
export const VISUAL_THUMBS = {
  showcases: '/og/og-luxury-showcases.jpg',
  aviation60: '/web/aviation/preview.webp',
  aviationSapphire: '/web/aviation/images/14.webp',
  aviationAtelier: '/web/aviation/images/15.webp',
  aviationAurum: '/web/aviation/images/72.webp',
  superyachts60: '/web/superyachts/preview.webp',
  watches60: '/web/watches/preview.webp',
  villas60: '/web/villas/preview.webp',
  jewelry60: '/web/jewelry/preview.webp',
  restaurants60: '/web/restaurants/preview.webp',
  restaurant01: '/web/restaurants/thumbs/portal-01.webp',
  restaurant02: '/web/restaurants/thumbs/portal-02.webp',
  restaurant03: '/web/restaurants/thumbs/portal-03.webp',
  restaurant04: '/web/restaurants/thumbs/portal-04.webp',
  restaurant05: '/web/restaurants/thumbs/portal-05.webp',
  restaurant06: '/web/restaurants/thumbs/portal-06.webp',
  restaurant07: '/web/restaurants/thumbs/portal-07.webp',
  restaurant08: '/web/restaurants/thumbs/portal-08.webp',
  restaurant09: '/web/restaurants/thumbs/portal-09.webp',
  restaurant10: '/web/restaurants/thumbs/portal-10.webp',
  stock1: '/og/og-stock-vault-1.jpg',
  stock2: '/og/og-stock-vault-2.jpg',
  ancient: '/v8_roman/roman_1.webp',
  wall: '/wall_1.webp',
  billboard: '/bilboard.webp',
  plaque: '/glass_1.webp',
  video: '/factory-1.webp',
  aviation: '/jets/1.webp',
  yachts: '/yachts/1.webp',
  watches: '/web/watches/preview.webp',
  diamonds: '/dijamnti/1.webp',
  dining: '/v8_hrana/h_1.webp',
  villas: '/vile/1.webp',
  uiux: '/og/og-ui-ux-vault.jpg',
  uiuxVault: '/promo-uiux.webp',
  commercial: '/checkout-bg.webp',
  vault: '/v8-secure-blue.webp',
  studio3d: '/og/og-product-3d-studio.jpg',
  appsSuite: '/og/og-apps-suite.jpg',
  mockupComposer: '/og/og-mockup-composer.jpg',
  scrollEngine: '/og/og-scroll-engine-studio.jpg',
  assetCleanroom: '/og/og-asset-cleanroom.jpg',
  culinaryStudio: '/og/og-culinary-studio.jpg',
  agencyPitch: '/og/og-agency-pitch-deck.jpg',
  adCampaignEngine: '/og/og-ad-campaign-engine.webp',
  adPreflightLab: '/og/og-ad-preflight-lab.webp',
  brandBookEngine: '/og/og-brand-book-engine.webp',
  brandBookStudio: '/og/og-brand-book-studio.webp',
  beforeAfterStudio: '/og/og-before-after-studio.webp',
  prepressPreflight: '/og/og-prepress-preflight.webp',
  uxAuditStudio: '/og/og-ux-audit-studio.webp',
  scopeGatekeeper: '/og/og-scope-gatekeeper.webp',
  onboardingValidator: '/og/og-onboarding-validator.webp',
  retainerRoiStudio: '/og/og-retainer-roi-studio.webp',
  ipClearanceDossier: '/og/og-ip-clearance-dossier.webp',
  campaignLocalizer: '/og/og-campaign-localizer.webp',
  sowProfitArchitect: '/og/og-sow-profit-architect.webp',
  packagingDieline: '/og/og-packaging-dieline-studio.webp',
  storyboardAnimatic: '/og/og-storyboard-animatic-studio.webp',
  clientProofingRoom: '/og/og-client-proofing-room.webp',
  ipProvenanceVault: '/og/og-ip-provenance-vault.webp',
  agents: '/videos/v10-ai-agents-poster.webp',
  pdf: '/og/og-pdf-translator.webp?v=v10prism',
  qrMenu: '/QRMenuPromo.webp',
  showroom: '/og/og-portfolio.jpg',
  upscaler: '/pipeline-upscale.webp',
  prompts: '/raw-1.webp',
  enhancer: '/promo-stock.webp'
};

function CartoonFemaleAvatar({ className = 'w-16 h-16' }) {
  return (
    <div className={`relative overflow-hidden select-none bg-[#131B2E] ${className}`}>
      <img
        src={EMBEDDED_ARIA_AVATAR_DATA_URI}
        alt="Aria AI Concierge"
        className="w-full h-full object-cover object-center scale-[1.03]"
      />
    </div>
  );
}

// ============================================================================
// KOMPLETAN IMENIK SVIH 65+ AKTIVNIH STRANICA, PORTALA I ALATA NA SAJTU
// ============================================================================
export const V10_COMPLETE_SITE_DIRECTORY = [
  {
    groupTitle: 'NEW • V10 5-in-1 Agency Cloud OS White-Label SaaS Suite ($149 – $549)',
    links: [
      { label: 'V10 5-in-1 Agency Cloud OS Master Suite (All 5 Apps + Unified SQL + Reseller Rights)', route: '/cloud-saas', price: '$549 One-Time (Save $696)' },
      { label: '01–05 Individual White-Label Cloud OS Apps (Client Portal, DealDesk, ConciergeBot, AuditMagnet, ScopeGuard)', route: '/cloud-saas', price: '$149 Pro / $249 Enterprise' }
    ]
  },
  {
    groupTitle: 'NEW • 30 White-Label B2B Agency SaaS Studios (.ZIP + Master Key)',
    links: [
      { label: 'All 30 White-Label B2B Agency SaaS Studios Hub (.ZIP Commercial)', route: '/apps?suite=v10-b2b-30', price: '$149 – $1,490' },
      { label: '27. V10 Executive Client Reporting & Retainer ROI Studio OS (+ Insert Client Data • SHA-256)', route: '/apps?suite=v10-b2b-30#app-27', price: '$159 / $269 WL' },
      { label: '28. V10 Brand Guidelines, Media Kit & Asset Handover Studio OS (WCAG • CSS/Tailwind Tokens)', route: '/apps?suite=v10-b2b-30#app-28', price: '$149 / $259 WL' },
      { label: '29. V10 Interactive Product Tour & Clickable Demo Builder OS (Hotspot Beacons • Embed JS)', route: '/apps?suite=v10-b2b-30#app-29', price: '$149 / $259 WL' },
      { label: '30. V10 Visual Sitemap, Wireframe & Landing Page Blueprint OS (HTML/Tailwind + sitemap.xml)', route: '/apps?suite=v10-b2b-30#app-30', price: '$149 / $259 WL' }
    ]
  },
  {
    groupTitle: 'READY NOW • 6 Flagship 60FPS Turnkey Luxury Portals + 10-in-1 Restaurants',
    links: [
      { label: '60FPS Luxury Web Portals Hub & Pricing ($490 / $990 / $1,490 / $1,990)', route: '/ui-ux/showcases', price: '$490 – $1,990' },
      { label: 'LIVE DEMO: 10-in-1 Sunlit Luxury Restaurants Master Hub (All 10 Portals)', route: '/web/restaurants/index.html', price: '$1,490 Bundle' },
      { label: 'LIVE DEMO: Restaurant 01 — Villa Verde (Italian Haute Cuisine • Drone 60FPS)', route: '/web/restaurants/index.html#/portal-01', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 02 — Maison L’Orangerie (French Gastronomie • Drone 60FPS)', route: '/web/restaurants/index.html#/portal-02', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 03 — Kuroshio Kaiseki (Japanese Omakase • Drone 60FPS)', route: '/web/restaurants/index.html#/portal-03', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 04 — Aurelia Littoral (Mediterranean Coast • Drone 60FPS)', route: '/web/restaurants/index.html#/portal-04', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 05 — Vespera Water Pavilion (Botanical Fusion • Drone 60FPS)', route: '/web/restaurants/index.html#/portal-05', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 06 — Chalet Solstice (Alpine Hearth • Drone 60FPS)', route: '/web/restaurants/index.html#/portal-06', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 07 — Imperial Jade Courtyard (Chinese Haute • Slider)', route: '/web/restaurants/index.html#/portal-07', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 08 — Palazzo Mattone (Artisanal Italian • Slider)', route: '/web/restaurants/index.html#/portal-08', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 09 — L’Hôtel Particulier (French Grand Salon • Slider)', route: '/web/restaurants/index.html#/portal-09', price: '$490 Single' },
      { label: 'LIVE DEMO: Restaurant 10 — Vault 127 • Silk & Ember (Global Fusion • Slider)', route: '/web/restaurants/index.html#/portal-10', price: '$490 Single' },
      { label: 'LIVE DEMO: Private Aviation 60FPS Fleet Hub (4 Sunlit Portals)', route: '/web/aviation/index.html', price: 'LIVE • 60FPS' },
      { label: 'LIVE DEMO: Aviation Sub-Portal — Azure Sapphire', route: '/web/aviation/sapphire/index.html', price: '60FPS Jet' },
      { label: 'LIVE DEMO: Aviation Sub-Portal — Atelier Emerald', route: '/web/aviation/atelier/index.html', price: '60FPS Jet' },
      { label: 'LIVE DEMO: Aviation Sub-Portal — Aurum Horizon', route: '/web/aviation/aurum/index.html', price: '60FPS Jet' },
      { label: 'LIVE DEMO: Superyachts 60FPS Fleet Hub (5 Vessels • 1,205 Frames)', route: '/web/superyachts/index.html', price: 'LIVE • 60FPS' },
      { label: 'LIVE DEMO: Superyacht — Aura Twilight 52M', route: '/web/superyachts/index.html#/aura-twilight', price: '60FPS Vessel' },
      { label: 'LIVE DEMO: Superyacht — Nocturne Royale 58M', route: '/web/superyachts/index.html#/nocturne-royale', price: '60FPS Vessel' },
      { label: 'LIVE DEMO: Superyacht — Solaris Horizon 48M', route: '/web/superyachts/index.html#/solaris-horizon', price: '60FPS Vessel' },
      { label: 'LIVE DEMO: Superyacht — Azurea Coast 50M', route: '/web/superyachts/index.html#/azurea-coast', price: '60FPS Vessel' },
      { label: 'LIVE DEMO: Superyacht — Champagne Sovereign 55M', route: '/web/superyachts/index.html#/champagne-sovereign', price: '60FPS Vessel' },
      { label: 'LIVE DEMO: Swiss Chronograph 60FPS Watch Portal (603 Frames)', route: '/web/watches/index.html', price: 'LIVE • 60FPS' },
      { label: 'LIVE DEMO: Signature Architectural Villas 60FPS Portal', route: '/web/villas/index.html', price: 'LIVE • 60FPS' },
      { label: 'LIVE DEMO: Maison Lumière — Haute Joaillerie 60FPS Portal', route: '/web/jewelry/index.html', price: 'LIVE • 60FPS' }
    ]
  },
  {
    groupTitle: '150MP / 60MP / 4K Commercial Mockups & Stock Vaults',
    links: [
      { label: '150MP Billboards, Executive Wall & 3D Glass Plaque Mockups', route: '/standard-mockup', price: '$49.99 – $399' },
      { label: 'Stock Vault I — 150MP Master Print & Commercial Bundles (incl. HOME TECH)', route: '/stock', price: '$149 – $399' },
      { label: 'Stock Vault II — Cinema, Macro, Masterwork, HOME TECH & Ancient Civilizations', route: '/stock-2', price: '$149 – $399' },
      { label: 'V8 Visual Showroom Gallery', route: '/showroom', price: 'Live Gallery' },
      { label: 'V8 Master Commercial Portfolio', route: '/portfolio', price: 'Portfolio' }
    ]
  },
  {
    groupTitle: '4K Video Ads & Bespoke Motion Studio',
    links: [
      { label: '4K Video Packs ($79 / $139 / $189) & Bespoke Commercials ($490 – $1,490)', route: '/video-ads', price: '$79 – $1,490' }
    ]
  },
  {
    groupTitle: 'UI/UX Hubs, Client Portal, My Vault & Licensing',
    links: [
      { label: '60FPS Luxury Web Portals Showcase Hub', route: '/ui-ux/showcases', price: '$490 – $1,990' },
      { label: 'UI/UX Engineering Hub', route: '/ui-ux', price: 'Enterprise' },
      { label: 'UI/UX Design Vault (.PSD + React Showcases)', route: '/ui-ux/vault', price: '$299 – $1,490' },
      { label: 'Commercial Licensing & B2B Checkout Ops', route: '/ui-ux/commercial', price: 'B2B Licensing' },
      { label: 'My Vault — Purchased .ZIP Downloads & EULA Licenses', route: '/my-vault', price: 'Client Access' },
      { label: `UPGRADED • V10 · Client Proofing Vault (PIN Rooms, ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Scenes, Custom Watermark, Draggable Pins & Unlocked .ZIP)`, route: '/apps/client-vault', price: '$199 Pro / $690 White-Label' },
      { label: 'V10 · 3D Product Studio (4K PBR Renders, 360° 60FPS Video & GLB)', route: '/apps/product-3d-studio', price: '$790 / $2,490' },
      { label: `V10 Enterprise Browser Apps Suite Hub (${LIVE_APPS_COUNT} Live Studios · Universal English Guide & ROI Modals)`, route: '/apps', price: `$199/mo · $1,490/yr (~$${PER_APP_ANNUAL_COST}/app)` },
      { label: 'NEW #22 • V10 · Packaging Die-Line & Gold-Foil Pre-Press Studio (Parametric mm, 24K Foil/Spot-UV, .SVG/PDF/4K)', route: '/apps/packaging-dieline-studio', price: '$590 / $1,990' },
      { label: "NEW #23 • V10 · Director's Storyboard, Animatic & Motion-Prompt Studio (60FPS Animatic, Runway/Veo/Kling/Luma & ZIP)", route: '/apps/storyboard-animatic-studio', price: '$590 / $1,990' },
      { label: 'NEW #24 • V10 · Client Visual Proofing & Revision Sign-Off Room (A/B Wipe, 4× Loupe, ?proof= & Canvas e-Sign PDF)', route: '/apps/client-proofing-room', price: '$490 / $1,890' },
      { label: 'NEW #25 • V10 · Agency EXIF Scrubber, IPTC Copyright & Provenance Vault (Batch AI/EXIF Strip & SHA-256 ZIP/PDF)', route: '/apps/ip-provenance-vault', price: '$590 / $1,990' },
      { label: 'NEW #20 • V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab (3s Saliency, 6-Channel Safe-Zones & 4K Board/PDF/ZIP)', route: '/apps/ad-preflight-lab', price: '$490 / $1,890' },
      { label: 'NEW #21 • V10 · Custom AI Brand Book & Prompt Engine Architect (80-Prompt Vault, V10 Style Refs, Client .HTML & 48h Bespoke)', route: '/apps/brand-book-engine', price: '$499 Pro / $1,690 Agency' },
      { label: `UPGRADED • V10 · Scope Creep & Change-Order Gatekeeper (4 B2B Presets, Blank Mode, TAX/VAT & Deposit %, Visual Proofs + ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Scenes & Canvas e-Sign PDF)`, route: '/apps/scope-gatekeeper', price: '$499 Pro / $1,690 White-Label' },
      { label: `UPGRADED • V10 · Smart Client Onboarding & Asset Validator (300 DPI / 4K / Web HD Gate, ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Scenes, HEX/CMYK Tokens, 4 B2B Presets & Intake ZIP/PDF)`, route: '/apps/onboarding-validator', price: '$399 Pro / $1,490 White-Label' },
      { label: `UPGRADED • V10 · Executive Retainer ROI & CSV Report Studio (USD/EUR/GBP/CHF, 4 B2B Presets, ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Scenes, Scaling Simulator & Boardroom PDF)`, route: '/apps/retainer-roi-studio', price: '$449 Pro / $1,590 White-Label' },
      { label: 'V10 · IP, AI-Metadata & Brand-Safety Clearance Dossier (SHA-256 & Sanitized ZIP)', route: '/apps/ip-clearance-dossier', price: '$590 / $1,990' },
      { label: 'V10 · Multi-Market Campaign Localizer (16 Markets, Arabic RTL & 16-Banner ZIP)', route: '/apps/campaign-localizer', price: '$590 / $1,990' },
      { label: 'V10 · Agency Profit Guard & SOW Contract Architect (40–75% Margin & SOW PDF)', route: '/apps/sow-profit-architect', price: '$590 / $1,990' },
      { label: `UPGRADED • V10 · 20-Format Ad Campaign Engine (Meta, LinkedIn, GDN, 4K CTV, 21:9 & 16:16 OOH Billboards · ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Scenes)`, route: '/apps/ad-campaign-engine', price: '$490 / $1,890' },
      { label: 'V10 · Executive Brand Book & Identity Guidelines Studio (WCAG & Vector PDF)', route: '/apps/brand-book-studio', price: '$499 Pro / $1,990 White-Label' },
      { label: `UPGRADED • V10 · Before / After Retouch & Revision Proofing Studio (${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Scenes, Drag & Drop Uploads, Live 2x/4x Loupe, Draggable Pins & HTML/PDF)`, route: '/apps/before-after-studio', price: '$349 / $1,290' },
      { label: `UPGRADED • V10 · 300 DPI Large-Format & Pre-Press Preflight Studio (16 OOH, Magazine, Flyer, Poster & Card Formats · ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Visuals)`, route: '/apps/prepress-preflight', price: '$590 / $1,990' },
      { label: `UPGRADED • V10 · B2B UI/UX & Conversion Teardown Studio (${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Luxury Visuals, Ctrl+V Upload, Draggable Pins & White-Label PDF)`, route: '/apps/ux-audit-studio', price: '$499 / $1,890' },
      { label: `UPGRADED #5 • V10 · Billboard & Perspective Mockup Studio (${TOTAL_CLEAN_MOCKUPS} Blank 150MP/4K Surfaces, Day/Golden/Night LED, 20m–100m OOH & 4K Pitch Board)`, route: '/apps/mockup-composer', price: '$390 / $1,690' },
      { label: 'V10 · 60FPS Scroll-Website Builder (Video→WebP & HTML/ZIP)', route: '/apps/scroll-engine-studio', price: '$590 / $2,290' },
      { label: `UPGRADED • V10 · Studio Cleanroom & Batch Aspect Converter (${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Photos & ${TOTAL_CLEAN_VIDEOS} Videos · 16:9/21:9/9:16/4:5/1:1 & WebM)`, route: '/apps/cleanroom-batch', price: '$399 / $1,490' },
      { label: 'V10 · Michelin Culinary & Hospitality Menu Studio (5 Lang: EN/FR/IT/DE/ES · QR · PDF)', route: '/apps/culinary-studio', price: '$349 / $1,390' },
      { label: `UPGRADED #13 • V10 · Executive B2B Proposal, ROI & License Studio (4 B2B Presets, ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Moodboards, Live ?proposal= Deal Room & Canvas e-Sign PDF)`, route: '/apps/agency-pitch-deck', price: '$399 / $1,490' },
      { label: 'Trezor Digital Asset Vault', route: '/trezor', price: 'Vault' }
    ]
  },
  {
    groupTitle: 'AI Agents, Neural PDF & B2B Web Utilities',
    links: [
      { label: `${AI_AGENTS_HEADLINE} Turnkey AI Systems, White-Label Agents & Hermes Hunter`, route: '/ai-agents', price: '$199 – $9,500' },
      { label: 'V10 Neural PDF Translator (1,000 Pages • Async DTP Queue • 160+ Languages • 100% Intact Layout)', route: '/pdf-translator', price: '$399 (3p Free)' },
      { label: 'Hospitality Luxury QR Menu Builder', route: '/premium-menu', price: '$199 – $490' },
      { label: 'SaaS Protocol Enterprise Suite', route: '/saas-protocol', price: 'B2B SaaS' }
    ]
  },
  {
    groupTitle: 'Prompt Generators, 60MP Upscalers & V8 Master Engines',
    links: [
      { label: 'Neural Forge & Master Prompt Factory', route: '/prompt-factory', price: 'Prompt Engine' },
      { label: 'Raw Reality Photorealism Prompt Engine', route: '/raw-reality', price: 'Realism Engine' },
      { label: 'Seedance 2.0 Motion Prompt Engine', route: '/seedance', price: 'Video Prompts' },
      { label: 'Kling 3.0 Cinema Motion Engine', route: '/kling', price: 'Motion Prompts' },
      { label: '10X Vizion AI Enhancer', route: '/enxance', price: 'AI Enhancer' },
      { label: '60MP MAX Print Upscaler', route: '/master-60mp', price: '60MP Print' },
      { label: '45MP Master Print Engine', route: '/master-45mp', price: '45MP Print' },
      { label: '33MP Master Print Engine', route: '/master-33mp', price: '33MP Print' },
      { label: '16MP Standard Studio Workspace', route: '/v8-standard-16mp', price: '16MP Studio' },
      { label: 'JSON DNA Style Extractor', route: '/extractor', price: 'DNA Extractor' },
      { label: 'V8 De-Branding JSON Extractor', route: '/v8-debranding-extractor', price: 'IP Clean' },
      { label: 'V8 Multi-Ratio Grid System', route: '/grid-system', price: 'Grid System' }
    ]
  },
  {
    groupTitle: 'Private Aviation Luxury JSX Kits (5 Linked Portals 1/5–5/5)',
    links: [
      { label: '1/5 • Private Aviation Charter Kit (/aviation-atelier-kit redirects here)', route: '/aviation-charter-kit', price: '$349 / $1,490' },
      { label: '2/5 • Cloudline Prestige Kit', route: '/aviation-cloudline-kit', price: '$349 / $1,490' },
      { label: '3/5 • Midnight Altitude Kit', route: '/aviation-midnight-kit', price: '$349 / $1,490' },
      { label: '4/5 • Runway Reserve Kit', route: '/aviation-runway-kit', price: '$349 / $1,490' },
      { label: '5/5 • Skyglass Aviation Kit', route: '/aviation-skyglass-kit', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Superyacht Charter Luxury JSX Kits (5 Kits)',
    links: [
      { label: 'Aqua Yacht Charter Kit', route: '/superyacht-charter-kit', price: '$349 / $1,490' },
      { label: 'Aegean Yacht Escape Kit', route: '/aegean-yacht-kit', price: '$349 / $1,490' },
      { label: 'Nautilus Night Charter Kit', route: '/nautilus-yacht-kit', price: '$349 / $1,490' },
      { label: 'Sapphire Voyage Yachts Kit', route: '/sapphire-yacht-kit', price: '$349 / $1,490' },
      { label: 'Tideglass Yacht Society Kit', route: '/tideglass-yacht-kit', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Luxury Watches JSX Kits (5 Kits)',
    links: [
      { label: 'Abyss Chronograph Kit', route: '/abyss-chronograph', price: '$349 / $1,490' },
      { label: 'Atelier Horology Kit', route: '/atelier-horology', price: '$349 / $1,490' },
      { label: 'Meridian Watch House Kit', route: '/meridian-watch-house', price: '$349 / $1,490' },
      { label: 'Lumen Watch Collective Kit', route: '/lumen-watch-collective', price: '$349 / $1,490' },
      { label: 'Monarch Timepieces Kit', route: '/monarch-timepieces', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Diamonds & Haute Joaillerie JSX Kits (5 Kits)',
    links: [
      { label: 'Verdant Orangerie Jewels Kit', route: '/verdant-orangerie-jewels', price: '$349 / $1,490' },
      { label: 'Solenne High Jewelry Kit', route: '/solenne-high-jewelry', price: '$349 / $1,490' },
      { label: 'Celeste Orbital Vault Kit', route: '/celeste-orbital-vault', price: '$349 / $1,490' },
      { label: 'Aurelia Lumina Maison Kit', route: '/aurelia-lumina-maison', price: '$349 / $1,490' },
      { label: 'Obsidian Crown Sovereign Kit', route: '/obsidian-crown-sovereign', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Fine Dining Restaurant JSX Kits (5 Kits)',
    links: [
      { label: 'Ignis Gold Restaurant Kit', route: '/ignis-gold-restaurant', price: '$349 / $1,490' },
      { label: 'Villa Solis Amalfi Kit', route: '/villa-solis', price: '$349 / $1,490' },
      { label: 'Kurokawa Kaiseki Kit', route: '/kurokawa-kaiseki', price: '$349 / $1,490' },
      { label: 'Maison Lumière Paris Kit', route: '/maison-lumiere', price: '$349 / $1,490' },
      { label: 'Sol Y Obsidiana Nikkei Kit', route: '/sol-y-obsidiana', price: '$349 / $1,490' }
    ]
  },
  {
    groupTitle: 'Real Estate, Villas & Penthouses JSX Kits (5 Kits)',
    links: [
      { label: 'Solis Sky Penthouses Kit', route: '/solis-sky-penthouses', price: '$349 / $1,490' },
      { label: 'Coastal Cliff Estates Kit', route: '/coastal-cliff-estates', price: '$349 / $1,490' },
      { label: 'Monolith Desert Villas Kit', route: '/monolith-desert-villas', price: '$349 / $1,490' },
      { label: 'Nordic Alpine Sanctuaries Kit', route: '/nordic-alpine-sanctuaries', price: '$349 / $1,490' },
      { label: 'Sovereign Island Mandates Kit', route: '/sovereign-island-mandates', price: '$349 / $1,490' }
    ]
  }
];

const EXISTING_DIR_ROUTES = new Set(
  V10_COMPLETE_SITE_DIRECTORY.flatMap((g) => g.links.map((l) => l.route))
);
const AUTO_SYNCED_EXTRA_STUDIO_LINKS = (autoCatalogManifest?.studios?.list || [])
  .filter((s) => s?.path && !EXISTING_DIR_ROUTES.has(s.path))
  .map((s) => ({
    label: `${s.completedAudit ? '* ' : ''}${s.title || s.shortTitle || s.id}`,
    route: s.path,
    price: s.price || PRO_PRICE_RANGE
  }));
if (AUTO_SYNCED_EXTRA_STUDIO_LINKS.length > 0) {
  V10_COMPLETE_SITE_DIRECTORY.push({
    groupTitle: `Auto-Synced New V10 Studios (${AUTO_SYNCED_EXTRA_STUDIO_LINKS.length})`,
    links: AUTO_SYNCED_EXTRA_STUDIO_LINKS
  });
}

const TOTAL_INDEXED_PAGES = Math.max(
  V10_COMPLETE_SITE_DIRECTORY.reduce((sum, g) => sum + g.links.length, 0),
  AUTO_MANIFEST_CANONICAL_ROUTES_COUNT
);

// ============================================================================
// KOMPLETAN VIZUELNI INDEKS KARTICA (100% VERIFIKOVANE LOKALNE SLIKE IZ public/)
// ============================================================================
export const FULL_V10_ECOSYSTEM_INDEX = [
  {
    id: 'showcase_60fps_restaurants_master',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • 10-IN-1 MASTER BUNDLE',
    title: '10-in-1 Sunlit Luxury Restaurants 60FPS Collection (Master Hub + All 10 Portals)',
    specs: '6 Aerial Drone Heroes + 4 Cinema Sliders • Single-Portal Compiler • Unlimited Agency Rights',
    price: '$1,490 Master / $490 Single',
    route: '/ui-ux/showcases#restaurant-collection-10',
    kitRoute: '/ui-ux/showcases#restaurant-collection-10',
    demoUrl: '/web/restaurants/index.html',
    image: VISUAL_THUMBS.restaurants60,
    subPortals: [
      { label: 'Master Hub', url: '/web/restaurants/index.html' },
      { label: '01 Villa Verde', url: '/web/restaurants/index.html#/portal-01' },
      { label: '02 L’Orangerie', url: '/web/restaurants/index.html#/portal-02' },
      { label: '03 Kuroshio', url: '/web/restaurants/index.html#/portal-03' },
      { label: '04 Aurelia', url: '/web/restaurants/index.html#/portal-04' },
      { label: '05 Vespera', url: '/web/restaurants/index.html#/portal-05' },
      { label: '06 Solstice', url: '/web/restaurants/index.html#/portal-06' },
      { label: '07 Imperial Jade', url: '/web/restaurants/index.html#/portal-07' },
      { label: '08 Palazzo Mattone', url: '/web/restaurants/index.html#/portal-08' },
      { label: '09 L’Hôtel Particulier', url: '/web/restaurants/index.html#/portal-09' },
      { label: '10 Vault 127', url: '/web/restaurants/index.html#/portal-10' }
    ],
    keywords: '60fps restaurant restaurants restoran restorani fine dining gastronomie michelin hospitality light luxury sunlit master bundle 10-in-1 villa verde orangerie kuroshio kaiseki aurelia littoral vespera pavilion chalet solstice imperial jade palazzo mattone hotel particulier vault 127 silk ember /web/restaurants'
  },
  {
    id: 'showcase_60fps_restaurants_single',
    categoryGroup: 'showcases',
    type: '60FPS SINGLE RESTAURANT PORTALS (01–10)',
    title: 'Individual Light-Luxury 60FPS Restaurant Websites (Portals 01–10)',
    specs: 'Standalone React/Vite Source + Static dist/ + Drone Video/Slider + White-Label License',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases#restaurant-collection-10',
    kitRoute: '/ui-ux/showcases#restaurant-collection-10',
    demoUrl: '/web/restaurants/index.html#/portal-01',
    image: VISUAL_THUMBS.restaurant01,
    subPortals: [
      { label: '01 Italian (Milan)', url: '/web/restaurants/index.html#/portal-01' },
      { label: '02 French (Paris)', url: '/web/restaurants/index.html#/portal-02' },
      { label: '03 Japanese (Kyoto)', url: '/web/restaurants/index.html#/portal-03' },
      { label: '04 Coastal (Riviera)', url: '/web/restaurants/index.html#/portal-04' },
      { label: '07 Chinese (Shanghai)', url: '/web/restaurants/index.html#/portal-07' },
      { label: '10 Global (London)', url: '/web/restaurants/index.html#/portal-10' }
    ],
    keywords: 'single restaurant portal 01 02 03 04 05 06 07 08 09 10 italian french japanese mediterranean seafood alpine chinese pasta brasserie fusion dining website template 490'
  },
  {
    id: 'showcase_60fps_aviation',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • 4-PORTAL JET FLEET',
    title: 'Private Aviation 60FPS Fleet (4 Sunlit Portals)',
    specs: '603 WebP Frames • 63 Daylight Visuals • White-Label .ZIP',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    demoUrl: '/web/aviation/index.html',
    image: VISUAL_THUMBS.aviation60,
    subPortals: [
      { label: 'Fleet Hub', url: '/web/aviation/index.html' },
      { label: 'Sapphire', url: '/web/aviation/sapphire/index.html' },
      { label: 'Atelier', url: '/web/aviation/atelier/index.html' },
      { label: 'Aurum', url: '/web/aviation/aurum/index.html' }
    ],
    keywords: '60fps aviation avioni private jet jets charter aero azure sapphire atelier emerald aurum horizon sunlit fleet portals /web/aviation'
  },
  {
    id: 'showcase_60fps_aviation_sapphire',
    categoryGroup: 'showcases',
    type: '60FPS AVIATION SUB-PORTAL',
    title: 'Azure Sapphire — Private Jet 60FPS Portal',
    specs: 'Sunlit Daylight Cabin • 60FPS Scroll Canvas • Charter Modal',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    demoUrl: '/web/aviation/sapphire/index.html',
    image: VISUAL_THUMBS.aviationSapphire,
    keywords: 'sapphire azure aviation jet 60fps /web/aviation/sapphire'
  },
  {
    id: 'showcase_60fps_aviation_atelier',
    categoryGroup: 'showcases',
    type: '60FPS AVIATION SUB-PORTAL',
    title: 'Atelier Emerald — Private Jet 60FPS Portal',
    specs: 'Emerald Atelier Palette • 60FPS Disassembly • Night Ops Tab',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    demoUrl: '/web/aviation/atelier/index.html',
    image: VISUAL_THUMBS.aviationAtelier,
    keywords: 'atelier emerald aviation jet 60fps /web/aviation/atelier'
  },
  {
    id: 'showcase_60fps_aviation_aurum',
    categoryGroup: 'showcases',
    type: '60FPS AVIATION SUB-PORTAL',
    title: 'Aurum Horizon — Private Jet 60FPS Portal',
    specs: 'Golden Hour Luxury Jet • 60FPS Scrub • White-Label Ready',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    demoUrl: '/web/aviation/aurum/index.html',
    image: VISUAL_THUMBS.aviationAurum,
    keywords: 'aurum horizon aviation jet 60fps /web/aviation/aurum'
  },
  {
    id: 'showcase_60fps_superyachts',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • 5-YACHT FLEET',
    title: 'Superyachts 60FPS Fleet (5 Vessel Portals)',
    specs: '1,205 WebP Frames • 67 High-Res Visuals • React/Vite + Static',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    demoUrl: '/web/superyachts/index.html',
    image: VISUAL_THUMBS.superyachts60,
    subPortals: [
      { label: 'Aura Twilight 52M', url: '/web/superyachts/index.html#/aura-twilight' },
      { label: 'Nocturne Royale 58M', url: '/web/superyachts/index.html#/nocturne-royale' },
      { label: 'Solaris Horizon 48M', url: '/web/superyachts/index.html#/solaris-horizon' },
      { label: 'Azurea Coast 50M', url: '/web/superyachts/index.html#/azurea-coast' },
      { label: 'Champagne 55M', url: '/web/superyachts/index.html#/champagne-sovereign' }
    ],
    keywords: '60fps superyacht superyachts yacht yachts jahte fleet portals aura twilight nocturne royale solaris horizon azurea coast champagne sovereign'
  },
  {
    id: 'showcase_60fps_watches',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • HAUTE HORLOGERIE',
    title: 'Swiss Chronograph 60FPS Exploded Watch Portal',
    specs: '603 WebP Frames • 3 Flagship Calibres • 18 Macro Visuals',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    demoUrl: '/web/watches/index.html',
    image: VISUAL_THUMBS.watches60,
    keywords: '60fps watch watches sat satovi swiss chronograph exploded portal horology calibre'
  },
  {
    id: 'showcase_60fps_villas',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • ULTRA-PRIME REAL ESTATE',
    title: 'Signature Estates & Architectural Villas Portal',
    specs: 'Multi-Estate Architecture • VIP Viewing Concierge • $0/mo Hosting',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    demoUrl: '/web/villas/index.html',
    image: VISUAL_THUMBS.villas60,
    keywords: '60fps villa villas vile nekretnine real estate architectural portal estates penthouse'
  },
  {
    id: 'showcase_60fps_jewelry',
    categoryGroup: 'showcases',
    type: '60FPS LIVE • HAUTE JOAILLERIE',
    title: 'Maison Lumière — Levitating High Jewelry Portal',
    specs: '603 WebP Frames • Platinum, Muzo Emerald & Pink Diamond Studies',
    price: '$490 Source / $990 Turnkey',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    demoUrl: '/web/jewelry/index.html',
    image: VISUAL_THUMBS.jewelry60,
    keywords: '60fps jewelry nakit dijamanti diamond emerald levitating maison lumiere joaillerie'
  },
  {
    id: 'showcases_60fps_hub',
    categoryGroup: 'showcases',
    type: 'ALL 6 READY NOW 60FPS VERTICALS',
    title: '60FPS Scroll-Exploded & Sunlit Luxury Websites Hub',
    specs: 'Instant White-Label .ZIP • 10 Restaurants + Aviation + Yachts + Watches + Villas + Jewelry',
    price: '$490 – $1,990',
    route: '/ui-ux/showcases',
    kitRoute: '/ui-ux/showcases',
    image: VISUAL_THUMBS.showcases,
    keywords: 'showcases 60fps scroll exploded luxury portals websites turnkey 490 990 1490 1990 restaurants'
  },
  {
    id: 'mockup_billboard',
    categoryGroup: 'mockups',
    type: '150MP OOH BILLBOARD MOCKUPS',
    title: 'Urban & Highway Billboard Mockups Bundle',
    specs: '150MP Print + 4K + WebP • Live Logo Tester • IP-Safe Unmarked',
    price: '$49.99 – $399',
    route: '/standard-mockup',
    kitRoute: '/standard-mockup',
    image: VISUAL_THUMBS.billboard,
    keywords: 'billboard bilbord bilbordi ooh outdoor city night highway reklama pano mockup'
  },
  {
    id: 'mockup_wall',
    categoryGroup: 'mockups',
    type: '150MP ARCHITECTURAL WALL MOCKUPS',
    title: 'Executive Wall & Architectural Signage Mockups',
    specs: '150MP + 4K • Lobby, Marble & Facade Signage • Instant .ZIP',
    price: '$49.99 – $399',
    route: '/standard-mockup',
    kitRoute: '/standard-mockup',
    image: VISUAL_THUMBS.wall,
    keywords: 'wall mockup zid zidni mockupi enterijer mermer fasada signage lobby office wall'
  },
  {
    id: 'mockup_glass_plaque',
    categoryGroup: 'mockups',
    type: '150MP EXECUTIVE PLAQUES',
    title: '3D Glass Plaque & Obsidian Award Mockups',
    specs: '150MP Ultra-Print • 24K Gold & Etched Glass • Commercial License',
    price: '$49.99 – $399',
    route: '/standard-mockup',
    kitRoute: '/standard-mockup',
    image: VISUAL_THUMBS.plaque,
    keywords: 'glass plaque plague staklo staklena plaketa kristalna plaketa logo 3d glass obsidian mockup executive plaques'
  },
  {
    id: 'stock_berza_1',
    categoryGroup: 'stock',
    type: 'STOCK VAULT I • 150MP + 4K + WEBP',
    title: 'Commercial Stock Vault I — 14 Luxury & HOME TECH Divisions',
    specs: 'Triple Delivery .ZIP • HOME TECH, Villas, Auto & Horology • Custom 20-Scene Mix Cart',
    price: '$149 – $399',
    route: '/stock',
    kitRoute: '/stock',
    image: VISUAL_THUMBS.stock1,
    keywords: 'stock berza 1 slike fotografije 150mp 4k ultra print bundle paketi komercijalne masterwork home tech luxury tech smart home'
  },
  {
    id: 'stock_berza_2',
    categoryGroup: 'stock',
    type: 'STOCK VAULT II • MASTERWORK & CINEMA',
    title: 'Commercial Stock Vault II — Cinema, Macro & Masterwork',
    specs: '150MP Tilt-Shift, 1:1 Macro, Anamorphic Key-Art & Relics',
    price: '$149 – $399',
    route: '/stock-2',
    kitRoute: '/stock-2',
    image: VISUAL_THUMBS.stock2,
    keywords: 'stock 2 stock-2 berza 2 druga berza kolekcije slike 150mp luxury visuals masterwork macro'
  },
  {
    id: 'stock_ancient_civilizations',
    categoryGroup: 'stock',
    type: '150MP ANCIENT CIVILIZATIONS',
    title: 'Ancient Civilizations & Imperial Relics Vault',
    specs: '150MP Ultra-Print • Rome, Bronze & Obsidian Museum Visuals',
    price: '$149 – $399',
    route: '/stock-2',
    kitRoute: '/stock-2',
    image: VISUAL_THUMBS.ancient,
    keywords: 'ancient civilizations roman rim antika relics istorijske imperijalne bronze obsidian masterwork'
  },
  {
    id: 'video_packs_trio_duo',
    categoryGroup: 'video',
    type: '4K MOTION ADS STUDIO',
    title: '4K Unbranded Video Packs ($79 Single • $139 Duo • $189 Trio)',
    specs: '16:9 & 9:16 4K MP4 • Zero Watermarks • Commercial Rights',
    price: '$79 – $399',
    route: '/video-ads',
    kitRoute: '/video-ads',
    image: VISUAL_THUMBS.video,
    keywords: 'video ads reklame motion reels tiktok 4k mp4 trio duo pack shark whale runway'
  },
  {
    id: 'video_bespoke_custom',
    categoryGroup: 'video',
    type: 'BESPOKE 4K COMMERCIAL',
    title: 'Custom 4K Brand Commercial From Your Photo (48–72h)',
    specs: 'Kling 4.0 + Seedance 2.5 • Directed For Your Exact Product',
    price: '$490 – $1,490',
    route: '/video-ads',
    kitRoute: '/video-ads',
    image: VISUAL_THUMBS.video,
    keywords: 'custom video ad commercial spot reklama po narudzbini slika proizvod 1490 bespoke'
  },
  {
    id: 'lp_aviation_jsx',
    categoryGroup: 'landing',
    type: '5 LINKED PRIVATE AVIATION PORTALS (1/5–5/5)',
    title: 'Turnkey Private Aviation React Landing Kits (5 Linked Portals)',
    specs: '1/5–5/5 Linked Aviation Portals (/aviation-atelier-kit → /aviation-charter-kit) + 60 Jet 150MP Files + 3 PSD',
    price: '$349 / $1,490',
    route: '/aviation-charter-kit',
    kitRoute: '/aviation-charter-kit',
    image: VISUAL_THUMBS.aviation,
    keywords: 'aviation charter kit aviation-atelier-kit aero prive cloudline midnight runway skyglass react jsx landing 5 portals'
  },
  {
    id: 'lp_yachts_jsx',
    categoryGroup: 'landing',
    type: '5 SUPERYACHT JSX KITS',
    title: 'Turnkey Superyacht Charter React Kits (5 Portals)',
    specs: 'Aqua, Aegean, Nautilus, Sapphire & Tideglass + 60 Yacht Assets',
    price: '$349 / $1,490',
    route: '/superyacht-charter-kit',
    kitRoute: '/superyacht-charter-kit',
    image: VISUAL_THUMBS.yachts,
    keywords: 'superyacht charter kit aqua aegean nautilus sapphire tideglass react jsx landing'
  },
  {
    id: 'lp_dining_jsx',
    categoryGroup: 'landing',
    type: '5 FINE DINING JSX KITS',
    title: 'Michelin & Fine Dining React Kits + QR Menu Builder',
    specs: 'Ignis Gold, Villa Solis, Kurokawa, Maison Lumière & Nikkei',
    price: '$349 / $1,490',
    route: '/ignis-gold-restaurant',
    kitRoute: '/ignis-gold-restaurant',
    image: VISUAL_THUMBS.dining,
    keywords: 'restaurant restoran dining michelin ignis gold villa solis kurokawa maison lumiere qr menu'
  },
  {
    id: 'lp_uiux_hub',
    categoryGroup: 'landing',
    type: 'UI/UX ENGINEERING HUB & VAULT',
    title: 'V10 UI/UX Hub, Design Vault & 31 Luxury JSX Kits',
    specs: 'Master .PSD + React Systems + Commercial Licensing Ops',
    price: '$299 – $1,490',
    route: '/ui-ux',
    kitRoute: '/ui-ux/vault',
    image: VISUAL_THUMBS.uiux,
    keywords: 'ui ux ui-ux hub vault web design psd figma template sajtovi landing pages'
  },
  {
    id: 'ai_aurelia_leadhunter',
    categoryGroup: 'agents',
    type: 'AI AGENTS & WHITE-LABEL CONCIERGE',
    title: `${AI_AGENTS_HEADLINE} Turnkey AI Buyouts & White-Label Hermes Concierge`,
    specs: 'Full Source Code • Custom AI Concierge ($1,900) • 86-City Hunter',
    price: '$199 – $9,500',
    route: '/ai-agents',
    kitRoute: '/ai-agents',
    image: VISUAL_THUMBS.agents,
    keywords: 'ai agents hermes agenti white label buyout aurelia booking lead hunter scraper chatbot whatsapp concierge'
  },
  {
    id: 'ai_pdf_translator',
    categoryGroup: 'agents',
    type: 'NEURAL DTP PDF TRANSLATOR · 160+ LANGUAGES',
    title: 'V10 Enterprise PDF Translator (1,000 Pages • Async DTP Queue)',
    specs: '160+ Languages Neural AI • Bold/Italic & Rotated Text • Adaptive Reflow • 100% Intact Layout',
    price: '$399 (3p Free)',
    route: '/pdf-translator',
    kitRoute: '/pdf-translator',
    image: VISUAL_THUMBS.pdf,
    keywords: 'pdf translator prevodilac prevod dokument katalog layout ocr 160 languages neural ai async dtp /apps/pdf'
  },
  {
    id: 'utility_prompt_engines',
    categoryGroup: 'tools',
    type: 'PROMPT GENERATORS & 60MP UPSCALERS',
    title: 'Neural Forge, Raw Reality, Seedance, Kling & 60MP Upscaler',
    specs: 'Master Prompt Lab • 16MP–60MP Print Engines • JSON DNA Extractors',
    price: 'Web Utilities',
    route: '/prompt-factory',
    kitRoute: '/master-60mp',
    image: VISUAL_THUMBS.prompts,
    keywords: 'prompt generator neural forge raw reality seedance kling upscaler 60mp 45mp 33mp 16mp enhancer extractor grid'
  },
  {
    id: 'utility_product_3d_studio',
    categoryGroup: 'tools',
    type: 'LIVE APP • 3D PBR PRODUCT STUDIO',
    title: 'V10 · 3D Product Studio (15 Models, 2D→3D Hero, 4K & 60FPS)',
    specs: '15 Luxury 3D Models + 2D Photo→3D Hero + .GLB Import • 60FPS Video',
    price: '$790 Pro / $2,490 White-Label',
    route: '/apps/product-3d-studio',
    kitRoute: '/apps/product-3d-studio',
    image: VISUAL_THUMBS.studio3d,
    keywords: '3d product studio pbr glb gltf turntable 360 video 60fps packaging bottle perfume can box card smartphone laptop 2d photo hero configurator embed /apps/product-3d-studio'
  },
  {
    id: 'utility_apps_suite',
    categoryGroup: 'tools',
    type: `ENTERPRISE BROWSER SUITE • ${AUDITED_APPS_COUNT}/${LIVE_APPS_COUNT} AUDITED APPS`,
    title: 'V10 Enterprise Browser Production & Agency Ops Suite Hub',
    specs: `${LIVE_APPS_COUNT} Zero-Server Studios (${PRO_PRICE_RANGE} Pro · ${WHITE_LABEL_PRICE_RANGE} WL) + Universal English How It Works & ROI Modals • $199/mo or $1,490/yr (~$${PER_APP_ANNUAL_COST}/app/yr)`,
    price: '$199/mo · $1,490/yr',
    route: '/apps',
    kitRoute: '/apps',
    image: VISUAL_THUMBS.appsSuite,
    keywords: `apps suite browser studio hub tools ${LIVE_APPS_COUNT} studios ${AUDITED_APPS_COUNT} audited agency ops retainer white label how it works roi modal /apps`
  },
  {
    id: 'utility_packaging_dieline',
    categoryGroup: 'tools',
    type: 'NEW #22 • PACKAGING DIE-LINE & GOLD-FOIL STUDIO',
    title: 'V10 · Packaging Die-Line & Gold-Foil Pre-Press Studio',
    specs: 'Parametric W×H×D (mm) • 5 Luxury Templates • 24K Foil & Spot-UV Light Sweep • Vector PDF, .SVG & 4K Board',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/packaging-dieline-studio',
    kitRoute: '/apps/packaging-dieline-studio',
    image: VISUAL_THUMBS.packagingDieline,
    keywords: 'packaging dieline die-line gold foil spot uv prepress perfume carton rigid magnetic box cosmetic label boutique bag watch sleeve svg pdf 4k /apps/packaging-dieline-studio'
  },
  {
    id: 'utility_storyboard_animatic',
    categoryGroup: 'tools',
    type: 'NEW #23 • STORYBOARD, 60FPS ANIMATIC & MOTION PROMPTS',
    title: "V10 · Director's Storyboard, Animatic & Motion-Prompt Studio",
    specs: '6–12 Shots • 60FPS Live Canvas Animatic • SMPTE Timecode • Runway/Veo/Kling/Luma Prompts • PDF, 4K Sheet & ZIP',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/storyboard-animatic-studio',
    kitRoute: '/apps/storyboard-animatic-studio',
    image: VISUAL_THUMBS.storyboardAnimatic,
    keywords: 'director storyboard animatic 60fps runway gen-4 google veo kling 4.0 luma motion prompt smpte timecode treatment pdf contact sheet zip /apps/storyboard-animatic-studio'
  },
  {
    id: 'utility_client_proofing_room',
    categoryGroup: 'tools',
    type: 'NEW #24 • VISUAL PROOFING & HANDWRITTEN SIGN-OFF ROOM',
    title: 'V10 · Client Visual Proofing & Revision Sign-Off Room',
    specs: 'A/B Split Wipe • 4× Loupe • Spatial Numbered Pins • Live ?proof= Room • Canvas e-Sign Certificate PDF & 4K Board',
    price: '$490 Pro / $1,890 White-Label',
    route: '/apps/client-proofing-room',
    kitRoute: '/apps/client-proofing-room',
    image: VISUAL_THUMBS.clientProofingRoom,
    keywords: 'client visual proofing revision sign off room split wipe 4x loupe spatial pins live proof link canvas signature approval certificate pdf 4k /apps/client-proofing-room'
  },
  {
    id: 'utility_ip_provenance_vault',
    categoryGroup: 'tools',
    type: 'NEW #25 • EXIF SCRUBBER, IPTC COPYRIGHT & SHA-256 VAULT',
    title: 'V10 · Agency EXIF Scrubber, IPTC Copyright & Provenance Vault',
    specs: 'Batch 1–50+ PNG/JPEG/WebP AI-Prompt & EXIF Scrubber • Clean Copyright Embed • Web Crypto SHA-256 .ZIP & PDF',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/ip-provenance-vault',
    kitRoute: '/apps/ip-provenance-vault',
    image: VISUAL_THUMBS.ipProvenanceVault,
    keywords: 'exif scrubber iptc copyright provenance vault batch png text itxt ai prompt leak jpeg app1 gps sha-256 certificate pdf zip /apps/ip-provenance-vault'
  },
  {
    id: 'utility_ad_preflight_lab',
    categoryGroup: 'tools',
    type: 'NEW #20 • EYE-TRACKING HEATMAP & AD PRE-FLIGHT LAB',
    title: 'V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab',
    specs: '3s Web Worker Saliency • #1→#4 Fixation Path • ROI % • 6-Channel Safe-Zones • 300/150 DPI & CMYK TAC >300% • 4K Board/PDF/ZIP',
    price: '$490 Pro / $1,890 White-Label',
    route: '/apps/ad-preflight-lab',
    kitRoute: '/apps/ad-preflight-lab',
    image: VISUAL_THUMBS.adPreflightLab,
    keywords: 'ad preflight pre-flight eye tracking eye-tracking heatmap saliency 3s fixation path roi attention safe zone 6-channel reels youtube linkedin dooh dpi cmyk tac 4k board pdf zip fflate /apps/ad-preflight-lab'
  },
  {
    id: 'utility_brand_book_engine',
    categoryGroup: 'tools',
    type: 'NEW #21 • AI BRAND BOOK & 80-PROMPT ENGINE',
    title: 'V10 · Custom AI Brand Book & Prompt Engine Architect',
    specs: '6 Luxury DNA Presets + V10 Style Refs • HEX-to-Material Lock • 80-Prompt English Vault (8 Verticals incl. Architecture & Villas) • 21:9 Ultrawide • Client .HTML Engine • Brand Bible PDF • 48h Bespoke ($499/$1,690)',
    price: '$499 Pro / $1,690 Agency',
    route: '/apps/brand-book-engine',
    kitRoute: '/apps/brand-book-engine',
    image: VISUAL_THUMBS.brandBookEngine,
    keywords: 'custom ai brand book prompt engine architect brand-prompt-architect 80 prompt 80-prompt 70-prompt vault architecture villas hex material color lock midjourney mystic flux sdxl gpt image 21:9 ultrawide client html generator brand bible pdf 48h bespoke turnkey 499 1690 /apps/brand-book-engine /apps/brand-prompt-architect'
  },
  {
    id: 'utility_scope_gatekeeper',
    categoryGroup: 'tools',
    type: 'UPGRADED OPS • CHANGE-ORDER GATEKEEPER',
    title: 'V10 · Scope Creep & Change-Order Gatekeeper',
    specs: `4 B2B Presets + Start Blank • Revision Token Lock • Normal TAX/VAT (%) & Deposit (%) • Visual Proof Uploads (Ctrl+V / PDF / ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Scenes) • Canvas e-Signature & Copy Email/Slack Summary • Auto-Saved Vector PDF`,
    price: '$499 Pro / $1,690 White-Label',
    route: '/apps/scope-gatekeeper',
    kitRoute: '/apps/scope-gatekeeper',
    image: VISUAL_THUMBS.scopeGatekeeper,
    keywords: 'scope creep change order gatekeeper revision token lock rush multiplier vat tax deposit canvas e-signature attachments screenshot pdf brief ctrl+v presets blank auto-save email slack summary addendum pdf 499 1690 /apps/scope-gatekeeper'
  },
  {
    id: 'utility_onboarding_validator',
    categoryGroup: 'tools',
    type: 'UPGRADED OPS • CLIENT ASSET VALIDATOR',
    title: 'V10 · Smart Client Onboarding & Asset Validator',
    specs: `300 DPI (≥2400px) / 4K UHD (≥3840px) / Web HD (≥1200px) Gate • Batch & Ctrl+V Intake • ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Luxury Scenes (Zero Mockups) • Per-File HEX/RGB/CMYK & CSS Tokens • 4 B2B Kickoff Presets • Client Remediation Email/Slack Summary • Auto-Saved Intake .ZIP & White-Label Cert PDF`,
    price: '$399 Pro / $1,490 White-Label',
    route: '/apps/onboarding-validator',
    kitRoute: '/apps/onboarding-validator',
    image: VISUAL_THUMBS.onboardingValidator,
    keywords: 'client onboarding asset validator 300 dpi 4k uhd web hd alpha transparency exif brand palette hex rgb cmyk css tokens ctrl+v batch blank intake presets remediation email slack summary kickoff intake zip pdf 399 1490 1366 clean scenes /apps/onboarding-validator'
  },
  {
    id: 'utility_retainer_roi_studio',
    categoryGroup: 'tools',
    type: 'UPGRADED OPS • BOARDROOM RETAINER ROI',
    title: 'V10 · Executive Retainer ROI & CSV Report Studio',
    specs: `USD/EUR/GBP/CHF Multi-Currency • Meta/Google/LinkedIn/Shopify CSV Parser • 4 B2B Presets + Blank Report • Editable Creative Winners (Drag & Drop / Ctrl+V + ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Scenes) • MoM Baseline • localStorage Auto-Save • Email/Slack Summary & Boardroom PDF`,
    price: '$449 Pro / $1,590 White-Label',
    route: '/apps/retainer-roi-studio',
    kitRoute: '/apps/retainer-roi-studio',
    image: VISUAL_THUMBS.retainerRoiStudio,
    keywords: 'retainer roi csv report studio meta google linkedin shopify roas cpa ctr mom lift usd eur gbp chf currency presets blank report creative winners ctrl+v upload localstorage json email slack summary boardroom pdf 449 1590 1366 clean scenes /apps/retainer-roi-studio'
  },
  {
    id: 'utility_ip_clearance_dossier',
    categoryGroup: 'tools',
    type: 'AGENCY OPS • SHA-256 IP CLEARANCE',
    title: 'V10 · IP, AI-Metadata & Brand-Safety Clearance Dossier',
    specs: 'EXIF/tEXt/iTXt AI Chunk Audit • Web Crypto SHA-256 • Clean sRGB Sanitizer • Signed PDF & ZIP',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/ip-clearance-dossier',
    kitRoute: '/apps/ip-clearance-dossier',
    image: VISUAL_THUMBS.ipClearanceDossier,
    keywords: 'ip clearance dossier sha256 sha-256 exif ai metadata brand safety srgb sanitizer zip pdf /apps/ip-clearance-dossier'
  },
  {
    id: 'utility_campaign_localizer',
    categoryGroup: 'tools',
    type: 'AGENCY OPS • 16-MARKET LOCALIZER',
    title: 'V10 · Multi-Market Campaign Localizer & Layout Stress-Tester',
    specs: '16 Global Markets • Arabic RTL • +30–45% Overflow Stress Meter • 16-Banner .ZIP & QA PDF',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/campaign-localizer',
    kitRoute: '/apps/campaign-localizer',
    image: VISUAL_THUMBS.campaignLocalizer,
    keywords: 'multi market campaign localizer 16 markets rtl arabic overflow stress currency banner zip qa pdf /apps/campaign-localizer'
  },
  {
    id: 'utility_sow_profit_architect',
    categoryGroup: 'tools',
    type: 'AGENCY OPS • PROFIT GUARD & SOW CONTRACT',
    title: 'V10 · Agency Profit Guard & SOW Contract Architect',
    specs: '40–75% Net Margin Calculator • IP/Rush Multipliers • 50/30/20 Milestones • Ready-to-Sign SOW PDF',
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/sow-profit-architect',
    kitRoute: '/apps/sow-profit-architect',
    image: VISUAL_THUMBS.sowProfitArchitect,
    keywords: 'agency profit guard sow contract architect margin calculator kill fee revision cap milestones pdf /apps/sow-profit-architect'
  },
  {
    id: 'utility_ad_campaign_engine',
    categoryGroup: 'tools',
    type: 'UPGRADED APP • 20-FORMAT PAID MEDIA & OOH ENGINE',
    title: 'V10 · 20-Format Ad Campaign Engine (incl. 21:9 & 16:16 Billboards)',
    specs: `20 Formats (Meta, LinkedIn, GDN, 4K CTV, 21:9 Ultra-Wide 3840×1646 & 16:16 2560×2560 Square Mega LED) • ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Commercial Scenes • 1-Click ZIP`,
    price: '$490 Pro / $1,890 White-Label',
    route: '/apps/ad-campaign-engine',
    kitRoute: '/apps/ad-campaign-engine',
    image: VISUAL_THUMBS.adCampaignEngine,
    keywords: 'ad campaign engine 20 formats 18 formats meta instagram tiktok linkedin google display youtube 4k dooh ooh billboard 21:9 16:16 ultra-wide mega square led clean scenes banner zip /apps/ad-campaign-engine'
  },
  {
    id: 'utility_brand_book_studio',
    categoryGroup: 'tools',
    type: 'NEW APP • EXECUTIVE BRAND GUIDELINES',
    title: 'V10 · Executive Brand Book & Identity Guidelines Studio',
    specs: 'Monogram Crest • HEX/RGB/CMYK/PMS & WCAG 2.1 Matrix • Auto-Contrast Plaques & Vector PDF',
    price: '$499 Pro / $1,990 White-Label',
    route: '/apps/brand-book-studio',
    kitRoute: '/apps/brand-book-studio',
    image: VISUAL_THUMBS.brandBookStudio,
    keywords: 'brand book identity guidelines wcag contrast pantone cmyk design tokens css json monogram crest vector pdf /apps/brand-book-studio'
  },
  {
    id: 'utility_before_after_studio',
    categoryGroup: 'tools',
    type: 'UPGRADED • RETOUCH & REVISION PROOFING',
    title: 'V10 · Before / After Retouch & Revision Proofing Studio',
    specs: `Drag & Drop Before/After Uploads + Swap + Auto-Simulate Raw • ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Luxury Scenes (zero blank mockups) • Live 2x/4x Loupe • Pixel Diff Heatmap • Draggable Pins • Studio Logo White-Label HTML, 4K PNG & PDF`,
    price: '$349 Pro / $1,290 White-Label',
    route: '/apps/before-after-studio',
    kitRoute: '/apps/before-after-studio',
    image: VISUAL_THUMBS.beforeAfterStudio,
    keywords: 'before after retouch revision proofing split curtain slider live 2x 4x loupe pixel diff heatmap draggable callout pins my uploads swap blank proof studio logo sign off html embed 349 1290 /apps/before-after-studio'
  },
  {
    id: 'utility_prepress_preflight',
    categoryGroup: 'tools',
    type: 'UPGRADED • 16-FORMAT 300 DPI PRE-PRESS PREFLIGHT',
    title: 'V10 · 300 DPI Large-Format & Pre-Press Preflight Studio',
    specs: `16 Print Formats (OOH Billboards, A4/US Letter/B4 Magazines, A5/DL/A6 Flyers & Tri-Fold Brochures, B2/A3/21×21 Posters, VIP Business Cards) • ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Print Visuals • CMYK TAC >300% Heatmap & Cert PDF`,
    price: '$590 Pro / $1,990 White-Label',
    route: '/apps/prepress-preflight',
    kitRoute: '/apps/prepress-preflight',
    image: VISUAL_THUMBS.prepressPreflight,
    keywords: 'prepress preflight 300 dpi cmyk tac ink coverage gamut billboard magazine a4 us letter b4 lookbook flyer a5 dl a6 postcard brochure trifold poster b2 a3 square 21x21 business card vizit karta flajer magazin print crop marks bleed trim safe zone certificate pdf /apps/prepress-preflight'
  },
  {
    id: 'utility_ux_audit_studio',
    categoryGroup: 'tools',
    type: 'UPGRADED • B2B UI/UX & CRO TEARDOWN',
    title: 'V10 · B2B UI/UX & Conversion Teardown Studio',
    specs: `${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Luxury Hero Visuals (zero blank devices) • Batch & Ctrl+V Screenshot Upload • Draggable #1/#2/#3 Pins • $,€,£,CHF ROI & White-Label Agency Logo PDF`,
    price: '$499 Pro / $1,890 White-Label',
    route: '/apps/ux-audit-studio',
    kitRoute: '/apps/ux-audit-studio',
    image: VISUAL_THUMBS.uxAuditStudio,
    keywords: 'ux audit teardown conversion cro scorecard draggable friction pins ctrl+v upload blank audit agency logo usd eur gbp chf roi simulator redesign proposal pdf 499 1890 /apps/ux-audit-studio'
  },
  {
    id: 'utility_mockup_composer',
    categoryGroup: 'tools',
    type: `UPGRADED #5 • ${TOTAL_CLEAN_MOCKUPS} BLANK SURFACES & 4K PITCH BOARD STUDIO`,
    title: 'V10 · Billboard & Perspective Mockup Studio',
    specs: `${TOTAL_CLEAN_MOCKUPS} Verified Blank 150MP/4K Surfaces (${CLEAN_MOCKUP_BREAKDOWN}) • 4-Corner Homography & Warp • Day/Golden/Night LED • 20m–100m OOH • 4K Client Pitch Board`,
    price: '$390 Pro / $1,690 White-Label',
    route: '/apps/mockup-composer',
    kitRoute: '/apps/mockup-composer',
    image: VISUAL_THUMBS.mockupComposer,
    keywords: 'mockup composer billboard perspective homography warp curved arch glass plaque executive plaque wall device screen day golden hour night neon led 20m 50m 100m drive-by legibility 4k client pitch board 3840x2160 /apps/mockup-composer'
  },
  {
    id: 'utility_scroll_engine',
    categoryGroup: 'tools',
    type: 'NEW APP • 60FPS SCROLL WEBSITE BUILDER',
    title: 'V10 · 60FPS Scroll-Website Builder',
    specs: 'Video→WebP Extractor (60-150f) • Sunlit/Obsidian • Standalone HTML/ZIP',
    price: '$590 Pro / $2,290 White-Label',
    route: '/apps/scroll-engine-studio',
    kitRoute: '/apps/scroll-engine-studio',
    image: VISUAL_THUMBS.scrollEngine,
    keywords: 'scroll engine 60fps website builder video webp frame extractor lerp sunlit obsidian html zip /apps/scroll-engine-studio'
  },
  {
    id: 'utility_asset_cleanroom',
    categoryGroup: 'tools',
    type: 'UPGRADED • IMAGE + VIDEO BATCH CLEANROOM',
    title: 'V10 · Studio Cleanroom & Batch Aspect Converter',
    specs: `16:9 / 21:9 / 9:16 / 4:5 / 1:1 • ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Photos + ${TOTAL_CLEAN_VIDEOS} HTML5 Videos (zero blank mockups) • Smart Crop / Blur / Matte • EXIF & AI Strip + sRGB/WebM ZIP`,
    price: '$399 Pro / $1,490 White-Label',
    route: '/apps/cleanroom-batch',
    kitRoute: '/apps/cleanroom-batch',
    image: VISUAL_THUMBS.assetCleanroom,
    keywords: 'cleanroom cleanroom-batch aspect converter batch image video crop blur matte exif strip metadata srgb webm mp4 zip /apps/asset-cleanroom /apps/cleanroom-batch'
  },
  {
    id: 'utility_culinary_studio',
    categoryGroup: 'tools',
    type: 'NEW APP • MICHELIN HOSPITALITY MENU STUDIO',
    title: 'V10 · Michelin Culinary & Hospitality Menu Studio',
    specs: 'Tasting Menus • Custom Uploads • 5 Languages (EN/FR/IT/DE/ES) • Custom QR & Vector PDF',
    price: '$349 Pro / $1,390 White-Label',
    route: '/apps/culinary-studio',
    kitRoute: '/apps/culinary-studio',
    image: VISUAL_THUMBS.culinaryStudio,
    keywords: 'culinary studio michelin tasting menu sommelier wine pairing allergen qr mobile vector pdf /apps/culinary-studio'
  },
  {
    id: 'utility_agency_pitch_deck',
    categoryGroup: 'tools',
    type: 'UPGRADED #13 • LIVE ?PROPOSAL= DEAL ROOM & E-SIGN',
    title: 'V10 · Executive B2B Proposal, ROI & License Studio',
    specs: `4 B2B Presets + Start Custom • Fully Editable 3-Tier, Add-Ons, Milestones & License Clauses • USD/EUR/GBP/CHF ROI & PDF • Custom Moodboard Uploads + ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Luxury Vault • Live ?proposal= Deal Room & Canvas e-Sign`,
    price: '$399 Pro / $1,490 White-Label',
    route: '/apps/agency-pitch-deck',
    kitRoute: '/apps/agency-pitch-deck',
    image: VISUAL_THUMBS.agencyPitch,
    keywords: 'agency pitch deck b2b-proposal-studio proposal roi calculator 3-tier essential pro enterprise add-ons usd eur gbp chf milestones live proposal deal room canvas e-signature firestore contract lock executed contract invoice pdf moodboard upload luxury vault presets editable terms /apps/agency-pitch-deck /apps/b2b-proposal-studio 399 1490'
  },
  {
    id: 'utility_client_vault',
    categoryGroup: 'tools',
    type: 'UPGRADED • PIN PROOFING VAULT & INVOICE-GATED ZIP',
    title: 'V10 · Client Proofing Vault (PIN Rooms & Unlocked .ZIP)',
    specs: `6 Luxury 150MP Samples + ${TOTAL_CLEAN_SCENES.toLocaleString()}+ Clean Luxury Scenes • Batch PC / Ctrl+V Upload • Custom Studio Watermark (Subtle/Standard/Heavy) • Draggable Comment Pins • 1-Click Auto-Fill Demo & Unlocked Master .PNG / .ZIP`,
    price: '$199 Pro / $690 White-Label',
    route: '/apps/client-vault',
    kitRoute: '/apps/client-vault',
    image: VISUAL_THUMBS.vault,
    keywords: 'client proofing vault private pin room watermark subtle standard heavy protection draggable pins auto fill demo unlocked zip png download 1366 luxury scenes checkout license eula my vault /apps/client-vault 199 690'
  },
  {
    id: 'utility_qr_menu',
    categoryGroup: 'tools',
    type: 'HOSPITALITY QR MENU BUILDER',
    title: 'V10 Luxury Restaurant & Hotel QR Menu System',
    specs: 'Multi-Language Mobile Menus • Live QR Preview • Zero App Install',
    price: '$199 – $490',
    route: '/premium-menu',
    kitRoute: '/premium-menu',
    image: VISUAL_THUMBS.qrMenu,
    keywords: 'qr menu meni restoran hotel hospitality'
  },
  {
    id: 'v10_b2b_app27_reporting_roi',
    categoryGroup: 'tools',
    type: 'NEW #27 • WHITE-LABEL B2B SAAS (.ZIP)',
    title: '27. V10 Executive Client Reporting & Retainer ROI Studio OS',
    specs: '+ Insert Client Data / Upload • 6-Currency ROI • SHA-256 Sign-Off • Standalone .HTML Deck & A4 PDF',
    price: '$159 Pro / $269 White-Label',
    route: '/apps?suite=v10-b2b-30#app-27',
    kitRoute: '/apps?suite=v10-b2b-30#app-27',
    image: VISUAL_THUMBS.retainerRoiStudio,
    keywords: 'app 27 executive client reporting retainer roi studio white label zip insert client data upload sha-256 html deck'
  },
  {
    id: 'v10_b2b_app28_brand_guidelines',
    categoryGroup: 'tools',
    type: 'NEW #28 • WHITE-LABEL B2B SAAS (.ZIP)',
    title: '28. V10 Brand Guidelines, Media Kit & Asset Handover Studio OS',
    specs: 'Logo Vault • HEX/RGB/HSL/CMYK & WCAG 2.1 • CSS/Tailwind/W3C Tokens • Standalone .HTML Brand Portal',
    price: '$149 Pro / $259 White-Label',
    route: '/apps?suite=v10-b2b-30#app-28',
    kitRoute: '/apps?suite=v10-b2b-30#app-28',
    image: VISUAL_THUMBS.brandBookStudio,
    keywords: 'app 28 brand guidelines media kit asset handover wcag design tokens tailwind white label zip'
  },
  {
    id: 'v10_b2b_app29_product_tour',
    categoryGroup: 'tools',
    type: 'NEW #29 • WHITE-LABEL B2B SAAS (.ZIP)',
    title: '29. V10 Interactive Product Tour & Clickable Demo Builder OS',
    specs: 'Animated x%/y% Hotspot Beacons • 60FPS Guided Demo Player • 1-Click Zero-Dep HTML/JS Embed & .ZIP',
    price: '$149 Pro / $259 White-Label',
    route: '/apps?suite=v10-b2b-30#app-29',
    kitRoute: '/apps?suite=v10-b2b-30#app-29',
    image: VISUAL_THUMBS.appsSuite,
    keywords: 'app 29 interactive product tour clickable demo builder supademo arcade hotspot embed white label zip'
  },
  {
    id: 'v10_b2b_app30_visual_sitemap',
    categoryGroup: 'tools',
    type: 'NEW #30 • WHITE-LABEL B2B SAAS (.ZIP)',
    title: '30. V10 Visual Sitemap, Wireframe & Landing Page Blueprint OS',
    specs: 'SVG Sitemap Tree • Conversion Wireframe Stacker • 1-Click HTML/Tailwind & sitemap.xml Export • SHA-256 Scope Freeze',
    price: '$149 Pro / $259 White-Label',
    route: '/apps?suite=v10-b2b-30#app-30',
    kitRoute: '/apps?suite=v10-b2b-30#app-30',
    image: VISUAL_THUMBS.uxAuditStudio,
    keywords: 'app 30 visual sitemap wireframe landing page blueprint relume octopus tailwind sitemap.xml scope freeze white label zip'
  }
];

const QUICK_STARTER_CHIPS = [
  { label: '💼 New: 30 White-Label B2B SaaS (.ZIP)', prompt: 'Show me the newly built 30 White-Label B2B Agency SaaS Studios (#27 Reporting ROI, #28 Brand Guidelines, #29 Product Tour, #30 Visual Sitemap) and .ZIP pricing.' },
  { label: '⚡ Instant B2B Price Calculator', action: 'open_quote' },
  { label: '🍽️ 10-in-1 60FPS Luxury Restaurants', prompt: 'Show me the new 10-in-1 Sunlit Luxury 60FPS Restaurant Portals, live demos, and single vs Master Agency Bundle pricing.' },
  { label: '🏙️ 150MP Mockups & Stock Vaults', prompt: 'I need 150MP billboards, executive plaques, wall mockups, and commercial stock bundles.' },
  { label: '🤖 White-Label AI Agents & n8n', prompt: 'Show me your White-Label AI Agents, n8n automations on my own server, and PDF Translator.' }
];

function sanitizeOfficialEmail(text) {
  if (!text) return '';
  return String(text)
    .replace(/aitoolsprosma[tr]*t?@gmail\.com/gi, OFFICIAL_EMAIL)
    .replace(HIDDEN_ADMIN_ROUTE_RE, '/apps');
}

function enrichCardThumbnail(asset) {
  const img = String(asset?.image || '').trim();
  if (/^https:\/\/res\.cloudinary\.com\//i.test(img)) {
    return toFastWebp(img, 640);
  }
  if (img.startsWith('/') && !img.includes('og-cover-v10.jpg')) return img;

  const hay = `${asset?.id || ''} ${asset?.title || ''} ${asset?.type || ''} ${asset?.route || ''} ${asset?.demoUrl || ''}`.toLowerCase();
  if (hay.includes('sapphire')) return VISUAL_THUMBS.aviationSapphire;
  if (hay.includes('atelier') && hay.includes('aviat')) return VISUAL_THUMBS.aviationAtelier;
  if (hay.includes('aurum')) return VISUAL_THUMBS.aviationAurum;
  if (hay.includes('/web/restaurants') || hay.includes('villa verde') || hay.includes('orangerie') || hay.includes('kuroshio') || hay.includes('aurelia littoral') || hay.includes('vespera') || hay.includes('chalet solstice') || hay.includes('imperial jade') || hay.includes('palazzo mattone') || hay.includes('hotel particulier') || hay.includes('vault 127') || (hay.includes('60fps') && (hay.includes('restaur') || hay.includes('gastronom')))) return VISUAL_THUMBS.restaurants60;
  if (hay.includes('/web/aviation') || (hay.includes('60fps') && (hay.includes('aviat') || hay.includes('jet')))) return VISUAL_THUMBS.aviation60;
  if (hay.includes('/web/superyachts') || (hay.includes('60fps') && hay.includes('yacht'))) return VISUAL_THUMBS.superyachts60;
  if (hay.includes('/web/watches') || hay.includes('watch') || hay.includes('horolog')) return VISUAL_THUMBS.watches60;
  if (hay.includes('/web/villas') || hay.includes('villa') || hay.includes('penthouse') || hay.includes('estate')) return VISUAL_THUMBS.villas60;
  if (hay.includes('/web/jewelry') || hay.includes('jewel') || hay.includes('diamond')) return VISUAL_THUMBS.jewelry60;
  if (hay.includes('aviat') || hay.includes('jet') || hay.includes('skyglass')) return VISUAL_THUMBS.aviation;
  if (hay.includes('yacht') || hay.includes('marine')) return VISUAL_THUMBS.yachts;
  if (hay.includes('restaur') || hay.includes('dining') || hay.includes('michelin') || hay.includes('food')) return VISUAL_THUMBS.dining;
  if (hay.includes('qr') || hay.includes('menu')) return VISUAL_THUMBS.qrMenu;
  if (hay.includes('ancient') || hay.includes('roman') || hay.includes('relic')) return VISUAL_THUMBS.ancient;
  if (hay.includes('billboard')) return VISUAL_THUMBS.billboard;
  if (hay.includes('plaque') || hay.includes('glass')) return VISUAL_THUMBS.plaque;
  if (hay.includes('wall') || hay.includes('mockup')) return VISUAL_THUMBS.wall;
  if (hay.includes('video') || hay.includes('motion')) return VISUAL_THUMBS.video;
  if (hay.includes('pdf')) return VISUAL_THUMBS.pdf;
  if (hay.includes('agent') || hay.includes('hermes')) return VISUAL_THUMBS.agents;
  if (hay.includes('prompt') || hay.includes('raw') || hay.includes('seedance') || hay.includes('kling')) return VISUAL_THUMBS.prompts;
  if (hay.includes('60mp') || hay.includes('upscal')) return VISUAL_THUMBS.upscaler;
  if (hay.includes('3d-studio') || hay.includes('3d studio') || hay.includes('glb') || hay.includes('turntable')) return VISUAL_THUMBS.studio3d;
  if (hay.includes('ad-preflight') || hay.includes('eye-tracking') || hay.includes('heatmap') || hay.includes('saliency')) return VISUAL_THUMBS.adPreflightLab;
  if (hay.includes('brand-book-engine') || hay.includes('brand-prompt-architect') || hay.includes('prompt-engine') || hay.includes('80-prompt') || hay.includes('70-prompt')) return VISUAL_THUMBS.brandBookEngine;
  if (hay.includes('ad-campaign')) return VISUAL_THUMBS.adCampaignEngine;
  if (hay.includes('brand-book')) return VISUAL_THUMBS.brandBookStudio;
  if (hay.includes('before-after')) return VISUAL_THUMBS.beforeAfterStudio;
  if (hay.includes('prepress') || hay.includes('preflight')) return VISUAL_THUMBS.prepressPreflight;
  if (hay.includes('ux-audit') || hay.includes('teardown')) return VISUAL_THUMBS.uxAuditStudio;
  if (hay.includes('scope-gatekeeper') || hay.includes('change-order')) return VISUAL_THUMBS.scopeGatekeeper;
  if (hay.includes('onboarding-validator') || hay.includes('intake')) return VISUAL_THUMBS.onboardingValidator;
  if (hay.includes('retainer-roi') || hay.includes('roas')) return VISUAL_THUMBS.retainerRoiStudio;
  if (hay.includes('ip-clearance') || hay.includes('sha-256')) return VISUAL_THUMBS.ipClearanceDossier;
  if (hay.includes('campaign-localizer') || hay.includes('16-market')) return VISUAL_THUMBS.campaignLocalizer;
  if (hay.includes('sow-profit') || hay.includes('profit-guard')) return VISUAL_THUMBS.sowProfitArchitect;
  if (hay.includes('packaging-dieline') || hay.includes('die-line') || hay.includes('dieline')) return VISUAL_THUMBS.packagingDieline;
  if (hay.includes('storyboard-animatic') || hay.includes('animatic') || hay.includes('storyboard')) return VISUAL_THUMBS.storyboardAnimatic;
  if (hay.includes('client-proofing-room') || hay.includes('proofing-room')) return VISUAL_THUMBS.clientProofingRoom;
  if (hay.includes('ip-provenance') || hay.includes('provenance-vault') || hay.includes('exif-scrubber')) return VISUAL_THUMBS.ipProvenanceVault;
  if (hay.includes('mockup-composer') || hay.includes('homography')) return VISUAL_THUMBS.mockupComposer;
  if (hay.includes('scroll-engine')) return VISUAL_THUMBS.scrollEngine;
  if (hay.includes('cleanroom')) return VISUAL_THUMBS.assetCleanroom;
  if (hay.includes('culinary-studio') || hay.includes('sommelier')) return VISUAL_THUMBS.culinaryStudio;
  if (hay.includes('pitch-deck') || hay.includes('proposal')) return VISUAL_THUMBS.agencyPitch;
  if (hay.includes('apps-suite') || hay === '/apps') return VISUAL_THUMBS.appsSuite;
  if (hay.includes('my-vault') || hay.includes('client-vault') || hay.includes('portal')) return VISUAL_THUMBS.vault;
  if (hay.includes('stock-2') || hay.includes('berza 2') || hay.includes('vault ii')) return VISUAL_THUMBS.stock2;
  if (hay.includes('stock') || hay.includes('berza')) return VISUAL_THUMBS.stock1;
  if (hay.includes('showcases')) return VISUAL_THUMBS.showcases;
  if (hay.includes('ui-ux')) return VISUAL_THUMBS.uiux;
  return DEFAULT_THUMB;
}

function renderInteractiveMessageText(text, onNavigateAndClose) {
  if (!text) return null;
  const cleaned = sanitizeOfficialEmail(text);
  const tokenRegex = /(info@aitoolsprosmart\.com|https?:\/\/aitoolsprosmart\.com\/[a-zA-Z0-9/_#.-]+|\/(?:web\/(?:restaurants|aviation(?:\/(?:sapphire|atelier|aurum))?|superyachts|watches|villas|jewelry)\/index\.html(?:#\/[a-z0-9-]+)?|ui-ux\/showcases(?:#[a-z0-9-]+)?|ui-ux\/vault|ui-ux\/commercial|ui-ux\/my-vault|ui-ux|apps\/packaging-dieline-studio|packaging-dieline-studio|apps\/storyboard-animatic-studio|storyboard-animatic-studio|apps\/client-proofing-room|client-proofing-room|apps\/ip-provenance-vault|ip-provenance-vault|apps\/ad-preflight-lab|ad-preflight-lab|apps\/brand-book-engine|brand-book-engine|apps\/brand-prompt-architect|brand-prompt-architect|apps\/ad-campaign-engine|ad-campaign-engine|apps\/brand-book-studio|brand-book-studio|apps\/before-after-studio|before-after-studio|apps\/prepress-preflight|prepress-preflight|apps\/ux-audit-studio|ux-audit-studio|apps\/scope-gatekeeper|scope-gatekeeper|apps\/onboarding-validator|onboarding-validator|apps\/retainer-roi-studio|retainer-roi-studio|apps\/ip-clearance-dossier|ip-clearance-dossier|apps\/campaign-localizer|campaign-localizer|apps\/sow-profit-architect|sow-profit-architect|apps\/mockup-composer|mockup-composer|apps\/scroll-engine-studio|scroll-engine-studio|apps\/asset-cleanroom|asset-cleanroom|apps\/cleanroom-batch|cleanroom-batch|apps\/culinary-studio|culinary-studio|apps\/agency-pitch-deck|agency-pitch-deck|apps\/b2b-proposal-studio|b2b-proposal-studio|apps\/product-3d-studio|product-3d-studio|apps\/client-vault|apps\/pdf|apps|client-vault|my-vault|trezor|stock-2|stock|standard-mockup|standard-mocup|video-ads|motion-ads|ai-agents|pdf-translator|premium-menu|showroom|portfolio|prompt-factory|neural-forge|raw-reality|enxance|master-60mp|master-45mp|master-33mp|v8-standard-16mp|extractor|v8-debranding-extractor|grid-system|saas-protocol|seedance|kling|aviation-atelier-kit|aviation-charter-kit|aviation-cloudline-kit|aviation-midnight-kit|aviation-runway-kit|aviation-skyglass-kit|superyacht-charter-kit|aegean-yacht-kit|nautilus-yacht-kit|sapphire-yacht-kit|tideglass-yacht-kit|watch-page-1|abyss-chronograph|atelier-horology|meridian-watch-house|lumen-watch-collective|monarch-timepieces|diamonds-kit|verdant-orangerie-jewels|solenne-high-jewelry|celeste-orbital-vault|aurelia-lumina-maison|obsidian-crown-sovereign|ignis-gold-restaurant|villa-solis|kurokawa-kaiseki|maison-lumiere|sol-y-obsidiana|real-estate-kit|solis-sky-penthouses|coastal-cliff-estates|monolith-desert-villas|nordic-alpine-sanctuaries|sovereign-island-mandates)(?=[\s.,;:!?)}\]]|$))/gi;

  const parts = cleaned.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;
    if (/^info@aitoolsprosmart\.com$/i.test(part)) {
      return (
        <a
          key={i}
          href={`mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent('V10 B2B Inquiry & Free Sample Request')}`}
          className="inline-flex items-center gap-1 mx-0.5 my-0.5 px-2 py-0.5 rounded-md bg-cyan-500/15 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/40 font-mono text-[11px] font-bold transition-all align-baseline shadow-sm"
        >
          <Mail size={10} />
          <span>{OFFICIAL_EMAIL}</span>
        </a>
      );
    }

    const isFullUrl = /^https?:\/\/aitoolsprosmart\.com\//i.test(part);
    const isInternalRoute = part.startsWith('/') && part.length > 1;

    if (isFullUrl || isInternalRoute) {
      const cleanRoute = isFullUrl
        ? part.replace(/^https?:\/\/aitoolsprosmart\.com/i, '') || '/'
        : part;
      const isLiveDemoHtml = cleanRoute.includes('.html') || cleanRoute.startsWith('/web/');
      let label = cleanRoute;
      if (isLiveDemoHtml) {
        const [basePart, hashPart] = cleanRoute.split('#');
        const segs = basePart.split('/').filter(Boolean);
        const sub = hashPart
          ? `${segs[1]} ${hashPart.replace(/^\//, '')}`
          : segs[2] && segs[2] !== 'index.html'
          ? `${segs[1]} / ${segs[2]}`
          : (segs[1] || cleanRoute);
        label = `Live Demo: ${sub}`;
      }
      return (
        <button
          key={i}
          type="button"
          onClick={() => onNavigateAndClose(cleanRoute)}
          className="inline-flex items-center gap-1 mx-0.5 my-0.5 px-2 py-0.5 rounded-md bg-amber-400/15 hover:bg-amber-300 text-amber-200 hover:text-slate-950 border border-amber-300/35 font-mono text-[11px] font-bold transition-all cursor-pointer align-baseline shadow-sm"
        >
          <span>{label}</span>
          <ArrowUpRight size={10} />
        </button>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

// ============================================================================
// DETEKCIJA JEZIKA (EN DEFAULT + SR/HR/BS + DE + FR + ES)
// ============================================================================
function detectLanguage(text) {
  const lower = String(text || '').toLowerCase();
  if (/\b(zdravo|ćao|cao|pozdrav|hej|dobar dan|kako si|ko si|treba|zanima|koliko|cena|cene|cijena|cijene|košta|kosta|sajt|sajtov|slik|mokap|reklam|jahte|satov|vile|restoran|dijamant|nakit|avion|prevod|agent|linkov|sve|sta imate|šta imate|budzet|budžet|radite|uzorak|licenc|kalkulator|ponuda)\b/i.test(lower)) {
    return 'sr';
  }
  if (/\b(hallo|guten tag|preis|preise|kosten|webseite|website|agentur|luxus|flugzeug|jacht|uhren|immobilien|schmuck|lizenz|muster|beispiel|brauche|suche|kaufen|können|möchte|für)\b/i.test(lower)) {
    return 'de';
  }
  if (/\b(bonjour|salut|prix|tarif|combien|site web|luxe|aviation|montres|bijoux|joaillerie|immobilier|licence|échantillon|besoin|cherche|votre|pour)\b/i.test(lower)) {
    return 'fr';
  }
  if (/\b(hola|buenos días|precio|precios|cuánto|sitio web|lujo|aviación|yates|relojes|joyería|villas|licencia|muestra|necesito|busco)\b/i.test(lower)) {
    return 'es';
  }
  return 'en';
}

// ============================================================================
// ZERO-FAILURE EXECUTIVE B2B CONVERSATIONAL INTENT & RECOMMENDATION ENGINE
// ============================================================================
function buildSmartConversationalResponse(userText, livePackages = [], enrolledOfferings = []) {
  const q = String(userText || '').trim();
  const lower = q.toLowerCase();
  const lang = detectLanguage(q);
  const wantsQuote = /quote|invoice|pro-?forma|predračun|predracun|faktur|ponud|angebot|devis|presupuesto|calculator|kalkulator/i.test(lower);
  const byId = (id) => FULL_V10_ECOSYSTEM_INDEX.find((item) => item.id === id);

  const hasProductKeywords = /b2b.?saas|30.?os|30.?studios|product.?tour|supademo|clickable.?demo|hotspot|sitemap|wireframe|relume|blueprint|app.?27|app.?28|app.?29|app.?30|insert.?client.?data|stock|berza|home.?tech|mockup|mokap|homography|pitch.?board|golden.?hour|night.?neon|drive.?by|cleanroom|exif|scrubber|iptc|provenance|dieline|die.?line|foil|spot.?uv|storyboard|animatic|runway|veo|kling|luma|proofing.?room|split.?wipe|aspect|scroll.?engine|culinary|sommelier|pitch.?deck|proposal|deal.?room|e-?sign|roi|apps|eye.?track|heatmap|saliency|safe.?zone|brand.?book|prompt.?engine|70.?prompt|bespoke.?brand|scope.?gate|change.?order|retainer|sow|localizer|ip.?clearance|3d|glb|gltf|turntable|packaging|configurator|calculator|kalkulator|n8n|wall|zid|billboard|bilbord|glass|plaque|plaket|video|motion|reel|reklam|spot|showcase|60fps|portal|sajt|website|web|landing|ui-ux|vault|watch|sat|satov|horolog|uhr|montre|villa|vile|penthouse|estate|nekretnin|immobil|jewel|diamond|nakit|dijamant|joailler|schmuck|yacht|jaht|jacht|aviat|jet|avion|sapphire|atelier|aurum|restoran|dining|restaurant|gastronom|michelin|menu|omakase|kaiseki|villa verde|orangerie|kuroshio|aurelia littoral|vespera|solstice|imperial jade|palazzo mattone|particulier|vault 127|agent|hermes|aurelia|pdf|prevod|translat|prompt|upscal|60mp|150mp|ancient|roman|relic|masterwork|client|checkout|licen|zip|white.?label|sample|uzorak|muster|contact|email|mail|cena|cene|cijena|price|pricing|preis|prix|precio|koliko|paket|kit|buyout|print|photo|fotograf|bundle|commercial|new|newest|latest|novo|novi/i.test(lower);

  const followUpsByLang = {
    sr: {
      general: ['✈️ Prikaži 60FPS Avijaciju', '🏙️ 150MP Mockupi & Stock', '📦 Kako radi .ZIP i licenca?'],
      after60fps: ['✈️ Otvori Aviation sub-portale', '📦 White-Label .ZIP i licence', '📩 Zatraži besplatan uzorak'],
      afterAssets: ['✨ Prikaži 60FPS web portale', '🎬 4K Video reklame', '📩 B2B ponuda / info@aitoolsprosmart.com'],
      afterTools: ['✨ 5 spremnih 60FPS sajtova', '🏙️ 150MP Mockupi', '📩 Custom B2B upit']
    },
    de: {
      general: ['✈️ 60FPS Private Aviation zeigen', '🏙️ 150MP Mockups & Stock', '📦 White-Label .ZIP & Lizenz'],
      after60fps: ['⚓ Superyachts 60FPS Fleet', '📦 Lizenz & .ZIP Auslieferung', '📩 Gratis-Muster anfordern'],
      afterAssets: ['✨ Alle 5 60FPS Portale', '🤖 White-Label KI-Agenten', '📩 B2B Anfrage senden'],
      afterTools: ['✨ 60FPS Luxus-Websites', '🏙️ 150MP Billboard Mockups', '📩 Projekt anfragen']
    },
    fr: {
      general: ['✈️ Voir Aviation 60FPS', '🏙️ Mockups 150MP & Stock', '📦 Livraison .ZIP & Licence'],
      after60fps: ['💎 Haute Joaillerie 60FPS', '📦 Licence commerciale & .ZIP', '📩 Demander un échantillon'],
      afterAssets: ['✨ 5 Portails Web 60FPS', '🤖 Agents IA White-Label', '📩 Devis B2B sur mesure'],
      afterTools: ['✨ Sites 60FPS Clé en main', '🏙️ Mockups 150MP', '📩 Contact info@aitoolsprosmart.com']
    },
    es: {
      general: ['✈️ Ver Aviación 60FPS', '🏙️ Mockups 150MP & Stock', '📦 Entrega .ZIP y Licencia'],
      after60fps: ['⚓ Flota Superyachts 60FPS', '📦 Licencia comercial y .ZIP', '📩 Pedir muestra gratuita'],
      afterAssets: ['✨ 5 Portales Web 60FPS', '🤖 Agentes IA White-Label', '📩 Consulta B2B personalizada'],
      afterTools: ['✨ Sitios Web 60FPS', '🏙️ Mockups 150MP', '📩 Contacto info@aitoolsprosmart.com']
    },
    en: {
      general: ['✈️ Explore 60FPS Aviation Fleet', '🏙️ 150MP Mockups & Stock', '📦 Instant .ZIP & Licensing'],
      after60fps: ['✈️ Inspect Sapphire, Atelier & Aurum', '📦 How White-Label .ZIP works', '📩 Request a Free 150MP Sample'],
      afterAssets: ['✨ All 5 Ready-Now 60FPS Sites', '🎬 4K Motion & Bespoke Ads', '📩 Custom B2B Inquiry'],
      afterTools: ['✨ All 5 Ready-Now 60FPS Sites', '🏙️ 150MP Mockups & Vaults', '📩 Email info@aitoolsprosmart.com']
    }
  };

  const fu = followUpsByLang[lang] || followUpsByLang.en;

  if (!hasProductKeywords && q.split(/\s+/).length <= 12) {
    const greetings = {
      sr: `Ćao! Drago mi je da si tu — ja sam Aria, izvršna kreativna i tehnička savjetnica za Visionary Factory V10. Možeš odmah izračunati okvirnu cijenu i preuzeti PDF predračun u tabu "Instant Quote" iznad, ili mi reci u kojoj industriji posluješ (60FPS sajtovi, White-Label n8n/AI agenti ili 150MP vizuali)?`,
      de: `Hallo und willkommen! Ich bin Aria, Ihre B2B-Kreativ- und Technikberaterin bei Visionary Factory V10. Für welche Branche oder welchen Kunden suchen Sie aktuell Websites, 150MP-Visuals oder maßgeschneiderte KI-Lösungen?`,
      fr: `Bonjour ! Je suis Aria, votre conseillère créative et technique B2B chez Visionary Factory V10. Dans quel secteur évolue votre marque ou votre agence, et recherchez-vous plutôt un portail web 60FPS, des visuels 150MP ou un outil IA ?`,
      es: `¡Hola! Soy Aria, tu consultora creativa y técnica B2B en Visionary Factory V10. ¿Para qué industria o cliente estás buscando sitios web 60FPS, mockups 150MP o sistemas de IA?`,
      en: `Welcome! I'm Aria, your executive B2B creative & technical consultant at Visionary Factory V10. You can configure an instant price & PDF proposal anytime in the "Instant Quote" tab above — or tell me what brief you're working on today (White-Label AI/n8n, 60FPS luxury websites, or 150MP visuals)?`
    };
    return {
      reply: greetings[lang] || greetings.en,
      assets: [],
      followUps: fu.general,
      showQuoteButton: false
    };
  }

  if (/restoran|restaurant|dining|gastronom|michelin|hospitality|omakase|kaiseki|villa verde|orangerie|kuroshio|aurelia littoral|vespera|chalet solstice|imperial jade|palazzo mattone|hotel particulier|vault 127|silk & ember|qr|menu|meni/i.test(lower)) {
    const replies = {
      sr: `Naša najnovija zvijezda za ugostiteljstvo i agencije je 10-in-1 Sunlit Light-Luxury 60FPS Restaurant Collection! Odmah uživo testiraj Master Collection Hub na /web/restaurants/index.html ili bilo koji od 10 luksuznih portala:\n• 01 Villa Verde (Italian • Drone 60FPS): /web/restaurants/index.html#/portal-01\n• 02 Maison L’Orangerie (French • Drone 60FPS): /web/restaurants/index.html#/portal-02\n• 03 Kuroshio Kaiseki (Japanese • Drone 60FPS): /web/restaurants/index.html#/portal-03\n• 04 Aurelia Littoral (Mediterranean • Drone 60FPS): /web/restaurants/index.html#/portal-04\n• 05 Vespera Water Pavilion (Botanical • Drone 60FPS): /web/restaurants/index.html#/portal-05\n• 06 Chalet Solstice (Alpine • Drone 60FPS): /web/restaurants/index.html#/portal-06\n• 07–10 Imperial Jade, Palazzo Mattone, L’Hôtel Particulier & Vault 127 (Auto-Slider): /web/restaurants/index.html#/portal-07 do /web/restaurants/index.html#/portal-10\n\nMožeš kupiti bilo koji pojedinačni restoran ($490 Agency Source / $990 Turnkey) ili uštedjeti $3,410 uz 10-in-1 Master Agency Bundle ($1,490) sa neograničenim agencijskim pravima i instant cloud .ZIP isporukom na /ui-ux/showcases#restaurant-collection-10. Za custom B2B zahtjeve ili besplatan uzorak piši na info@aitoolsprosmart.com.`,
      de: `Unser neuestes Highlight für Gastronomie und Agenturen ist die 10-in-1 Sunlit Light-Luxury 60FPS Restaurant Collection! Testen Sie live den Master Hub unter /web/restaurants/index.html sowie alle 10 Portale (01 Villa Verde /web/restaurants/index.html#/portal-01 bis 10 Vault 127 /web/restaurants/index.html#/portal-10) — 6 Aerial-Drone-60FPS-Heroes + 4 Cinema-Auto-Slider.\n\nEinzelportal ab $490 Source / $990 Turnkey, oder das 10-in-1 Master Agency Bundle für $1,490 (Sie sparen $3,410, inkl. unbegrenzter Agentur-Kundenlizenz & sofortigem .ZIP-Download) auf /ui-ux/showcases#restaurant-collection-10. Für individuelle B2B-Anfragen oder Muster schreiben Sie an info@aitoolsprosmart.com.`,
      fr: `Découvrez notre nouvelle collection phare 10-in-1 Sunlit Light-Luxury 60FPS Restaurants ! Explorez le Master Hub sur /web/restaurants/index.html et les 10 sanctuaires culinaires (de 01 Villa Verde /web/restaurants/index.html#/portal-01 et 02 Maison L’Orangerie /web/restaurants/index.html#/portal-02 jusqu’au 10 Vault 127 /web/restaurants/index.html#/portal-10).\n\nDisponible à l’unité ($490 Source / $990 Clé en main) ou en Pack Master Agence 10-en-1 ($1,490 — économisez $3,410) avec livraison .ZIP instantanée sur /ui-ux/showcases#restaurant-collection-10. Demandes B2B & échantillons : info@aitoolsprosmart.com.`,
      en: `Our newest flagship release for hospitality brands and agencies is the 10-in-1 Sunlit Light-Luxury 60FPS Restaurant Collection! Launch the live Master Hub at /web/restaurants/index.html or jump straight into any of the 10 individual restaurant sanctuaries:\n• Drone View 60FPS Portals (01–06): Villa Verde (/web/restaurants/index.html#/portal-01), Maison L’Orangerie (/web/restaurants/index.html#/portal-02), Kuroshio Kaiseki (/web/restaurants/index.html#/portal-03), Aurelia Littoral (/web/restaurants/index.html#/portal-04), Vespera Water Pavilion (/web/restaurants/index.html#/portal-05), Chalet Solstice (/web/restaurants/index.html#/portal-06)\n• Control-Free Cinema Slider Portals (07–10): Imperial Jade (/web/restaurants/index.html#/portal-07), Palazzo Mattone (/web/restaurants/index.html#/portal-08), L’Hôtel Particulier (/web/restaurants/index.html#/portal-09), Vault 127 • Silk & Ember (/web/restaurants/index.html#/portal-10)\n\nAcquire any single restaurant website ($490 Agency Source / $990 Turnkey Brand Setup) or unlock all 10 portals + Master Hub + single-portal build engine in the 10-in-1 Master Agency Bundle ($1,490 — Save $3,410) with instant cloud .ZIP delivery on /ui-ux/showcases#restaurant-collection-10. For custom B2B scoping or free samples, email info@aitoolsprosmart.com.`
    };
    return {
      reply: replies[lang] || replies.en,
      assets: [byId('showcase_60fps_restaurants_master'), byId('showcase_60fps_restaurants_single'), byId('utility_qr_menu')].filter(Boolean),
      followUps: fu.after60fps,
      showQuoteButton: wantsQuote
    };
  }

  if (/aviat|jet|avion|sapphire|atelier|aurum|flugzeug|charter/i.test(lower)) {
    const replies = {
      sr: `Naša najnovija zvijezda je sunlit Private Aviation 60FPS Fleet kolekcija sa 4 kompletna portala i 603 WebP frejma! Možeš odmah uživo testirati glavni hub na /web/aviation/index.html i sva tri pod-portala: Azure Sapphire (/web/aviation/sapphire/index.html), Atelier Emerald (/web/aviation/atelier/index.html) i Aurum Horizon (/web/aviation/aurum/index.html).\n\nSvaki paket stiže kao instant white-label .ZIP arhiva (React/Vite kod + spreman statički build bez mjesečnih troškova hostinga) uz punu komercijalnu licencu ($490 Source / $990 Turnkey setup). Takođe imamo i 5 povezanih React Private Aviation portala (1/5 do 5/5) počev od /aviation-charter-kit (uz automatski redirect sa /aviation-atelier-kit na /aviation-charter-kit). Želiš li da pripremimo brendirani setup ili besplatan uzorak putem info@aitoolsprosmart.com?`,
      de: `Unser neuestes Highlight ist die lichtdurchflutete Private Aviation 60FPS Fleet mit 4 Portalen und 603 WebP-Frames: starten Sie direkt den Hub unter /web/aviation/index.html sowie Azure Sapphire (/web/aviation/sapphire/index.html), Atelier Emerald (/web/aviation/atelier/index.html) und Aurum Horizon (/web/aviation/aurum/index.html).\n\nSie erhalten eine sofortige White-Label-.ZIP-Auslieferung (React/Vite + statischer Build, $0 Hosting) inkl. voller kommerzieller Lizenz ($490 Source / $990 Turnkey) — plus 5 verlinkte Private Aviation React-Portale (1/5 bis 5/5) ab /aviation-charter-kit. Für maßgeschneiderte B2B-Anfragen oder Muster schreiben Sie gerne an info@aitoolsprosmart.com.`,
      fr: `Notre dernière nouveauté est la flotte Private Aviation 60FPS (4 portails lumineux, 603 frames WebP) : testez en direct le hub /web/aviation/index.html ainsi que Azure Sapphire (/web/aviation/sapphire/index.html), Atelier Emerald (/web/aviation/atelier/index.html) et Aurum Horizon (/web/aviation/aurum/index.html).\n\nLivraison instantanée en archive .ZIP marque blanche avec licence commerciale complète ($490 Source / $990 Clé en main), ainsi que 5 portails React Private Aviation liés (1/5 à 5/5) dès /aviation-charter-kit. Contact : info@aitoolsprosmart.com.`,
      en: `Our newest flagship release is the sunlit Private Aviation 60FPS Fleet — 4 bright portals powered by 603 WebP scroll-scrubbed frames and 63 daylight visuals! Launch the live hub at /web/aviation/index.html or jump directly into Azure Sapphire (/web/aviation/sapphire/index.html), Atelier Emerald (/web/aviation/atelier/index.html), and Aurum Horizon (/web/aviation/aurum/index.html).\n\nEvery license includes instant white-label .ZIP delivery (clean React/Vite source + ready static build with $0/mo hosting) and perpetual commercial rights ($490 Agency Source / $990 Turnkey Brand Setup on /ui-ux/showcases). Plus we offer 5 linked Private Aviation React portals (1/5 to 5/5) starting at /aviation-charter-kit (with /aviation-atelier-kit redirecting cleanly to /aviation-charter-kit). For custom fleet branding or a free sample, reach our desk at info@aitoolsprosmart.com.`
    };
    const picked = /sapphire|atelier|aurum/i.test(lower)
      ? [byId('showcase_60fps_aviation'), byId('showcase_60fps_aviation_sapphire'), byId('showcase_60fps_aviation_atelier'), byId('showcase_60fps_aviation_aurum')]
      : [byId('showcase_60fps_aviation'), byId('lp_aviation_jsx')];
    return {
      reply: replies[lang] || replies.en,
      assets: picked.filter(Boolean),
      followUps: fu.after60fps,
      showQuoteButton: wantsQuote
    };
  }

  if (/superyacht|yacht|jaht|jacht|vessel|aura twilight|nocturne royale|solaris horizon|azurea coast|champagne sovereign/i.test(lower)) {
    const replies = {
      sr: `Za nautičku industriju imamo Superyachts 60FPS Fleet sa čak 5 povezanih portala i 1,205 WebP frejmova na /web/superyachts/index.html (Aura Twilight 52M, Nocturne Royale 58M, Solaris Horizon 48M, Azurea Coast 50M i Champagne Sovereign 55M), plus 5 React charter kitova na /superyacht-charter-kit.\n\nDobijaš instant white-label .ZIP isporuku sa punom komercijalnom licencom ($490 Source / $990 Turnkey). Za prilagođavanje tvojoj floti ili B2B ponudu javi se na info@aitoolsprosmart.com.`,
      en: `For marine & brokerage brands, our Superyachts 60FPS Fleet at /web/superyachts/index.html delivers 5 scroll-exploded vessel portals (1,205 WebP frames + 67 high-res visuals: Aura Twilight 52M, Nocturne Royale 58M, Solaris Horizon 48M, Azurea Coast 50M, and Champagne Sovereign 55M), paired with 5 React charter kits at /superyacht-charter-kit.\n\nAvailable with instant white-label .ZIP delivery and full commercial rights ($490 Source / $990 Turnkey on /ui-ux/showcases). For custom vessel animation or agency licensing, write to info@aitoolsprosmart.com.`
    };
    return {
      reply: replies[lang] || replies.en,
      assets: [byId('showcase_60fps_superyachts'), byId('lp_yachts_jsx')].filter(Boolean),
      followUps: fu.after60fps,
      showQuoteButton: wantsQuote
    };
  }

  if (/showcase|60fps|exploded|boomerang|portal|sajt|website|webseite|site web|sitio web|watch|sat|satov|horolog|uhr|montre|villa|vile|nekretnin|real estate|penthouse|immobil|jewel|nakit|dijamant|diamond|joailler|schmuck/i.test(lower)) {
    const replies = {
      sr: `Na /ui-ux/showcases te čeka svih 6 READY NOW 60FPS Turnkey luksuznih kolekcija spremnih za instant .ZIP preuzimanje:\n• NOVO — 10-in-1 Sunlit Luxury Restaurants (10 portala + Master Hub): /web/restaurants/index.html ($490 pojedinačni / $1,490 Master 10-in-1)\n• Private Aviation 60FPS Fleet (4 portala): /web/aviation/index.html\n• Superyachts 60FPS Fleet (5 portala): /web/superyachts/index.html\n• Swiss Chronograph Watches: /web/watches/index.html\n• Signature Architectural Villas: /web/villas/index.html\n• Maison Lumière Haute Joaillerie: /web/jewelry/index.html\n\nSvi paketi uključuju instant white-label .ZIP isporuku (React/Vite kod + spreman dist/ bez mjesečnih troškova servera) i komercijalnu licencu ($490 Source, $990 Turnkey, $1,490 10-in-1 Master Bundle ili $1,990 Bespoke). Za custom B2B upite i besplatne uzorke piši na info@aitoolsprosmart.com.`,
      de: `Auf /ui-ux/showcases stehen alle 6 sofort einsatzbereiten 60FPS-Turnkey-Luxuskollektionen live bereit: 10-in-1 Sunlit Restaurants (/web/restaurants/index.html — $490 einzeln / $1,490 Master Bundle), Private Aviation Fleet (/web/aviation/index.html), Superyachts Fleet (/web/superyachts/index.html), Swiss Watches (/web/watches/index.html), Architectural Villas (/web/villas/index.html) und Haute Joaillerie (/web/jewelry/index.html).\n\nJedes Paket umfasst eine sofortige White-Label-.ZIP-Lieferung (React/Vite + statischer Build, $0 Hosting) sowie kommerzielle Nutzungsrechte. Für B2B-Anfragen & Muster: info@aitoolsprosmart.com.`,
      fr: `Sur /ui-ux/showcases, découvrez nos 6 collections de portails de luxe 60FPS prêts au déploiement : 10-in-1 Restaurants (/web/restaurants/index.html — $490 unitaire / $1,490 Pack Master), Private Aviation (/web/aviation/index.html), Superyachts (/web/superyachts/index.html), Montres Suisses (/web/watches/index.html), Villas (/web/villas/index.html) et Haute Joaillerie (/web/jewelry/index.html).\n\nLivraison .ZIP marque blanche instantanée avec licence commerciale perpétuelle. Contact B2B & échantillons : info@aitoolsprosmart.com.`,
      en: `All 6 READY NOW 60FPS Turnkey Luxury Collections are live on /ui-ux/showcases with $0/month static hosting and instant white-label .ZIP delivery:\n• NEW — 10-in-1 Sunlit Luxury Restaurants (Master Hub + Portals 01–10): /web/restaurants/index.html ($490 Single / $1,490 10-in-1 Master Agency Bundle)\n• Private Aviation Fleet (4 Portals): /web/aviation/index.html\n• Superyachts Fleet (5 Portals): /web/superyachts/index.html\n• Swiss Chronograph Watches: /web/watches/index.html\n• Architectural Villas: /web/villas/index.html\n• Haute Joaillerie: /web/jewelry/index.html\n\nEvery purchase includes clean React/Vite source + ready static dist/ and perpetual commercial & agency resale rights. For custom B2B scoping or free samples, reach our desk at info@aitoolsprosmart.com.`
    };
    let cards = [
      byId('showcase_60fps_restaurants_master'),
      byId('showcase_60fps_aviation'),
      byId('showcase_60fps_superyachts'),
      byId('showcase_60fps_watches'),
      byId('showcase_60fps_villas'),
      byId('showcase_60fps_jewelry')
    ];
    if (/watch|sat|satov|horolog|uhr|montre/i.test(lower)) {
      cards = [byId('showcase_60fps_watches'), byId('showcases_60fps_hub')];
    } else if (/villa|vile|nekretnin|real estate|penthouse|immobil/i.test(lower)) {
      cards = [byId('showcase_60fps_villas'), byId('showcases_60fps_hub')];
    } else if (/jewel|nakit|dijamant|diamond|joailler|schmuck/i.test(lower)) {
      cards = [byId('showcase_60fps_jewelry'), byId('showcases_60fps_hub')];
    }
    return {
      reply: replies[lang] || replies.en,
      assets: cards.filter(Boolean),
      followUps: fu.after60fps,
      showQuoteButton: wantsQuote
    };
  }

  if (/ancient|roman|relic|home.?tech|luxury.?tech|mockup|mokap|wall|zid|billboard|bilbord|glass|plaque|plaket|stakl|stock|berza|slik|masterwork|150mp|print|photo|fotograf|commercial.?bundle|new.?bundle|latest.?pack|novi.?paket/i.test(lower) && !/mockup.?composer|homography|pitch.?board|golden.?hour|night.?neon|drive.?by|ad.?preflight|heatmap|saliency/i.test(lower)) {
    const liveMatches = matchLivePackagesForQuery(q, livePackages);
    const liveLines = liveMatches.slice(0, 3).map(
      (p) => `• ${p.title} (${p.specs}) — ${p.price} → ${p.route}`
    );

    const hasLive = liveLines.length > 0;
    const replies = {
      sr: hasLive
        ? `Evo najaktuelnijih 150MP i 4K paketa direktno iz našeg live Firestore kataloga (instant Google Drive .ZIP isporuka + puna komercijalna licenca):\n${liveLines.join('\n')}\n\nSve aktivne pakete možeš odmah pregledati uživo na /standard-mockup (Mockupi), /stock (Stock Vault I) i /stock-2 (Stock Vault II). Za besplatan 150MP probni uzorak ili prilagođen B2B paket piši direktno na info@aitoolsprosmart.com.`
        : `Za vrhunske 150MP i 4K komercijalne vizuale bez vodenih žigova i tuđih logotipa imamo kompletan sistem:\n• /standard-mockup — 150MP Billboardi, Executive Wall & Signage mockupi i 3D Glass Plaques (sa Live Logo Testerom).\n• /stock i /stock-2 — Stock Vault I & II sa 150MP Masterwork kolekcijama, Ancient Civilizations & Imperial Relics paketima i Triple Delivery .ZIP arhivom (150MP Print + 4K + WebP) + punom komercijalnom licencom.\n\nZa besplatan 150MP probni uzorak ili prilagođen B2B paket, piši nam direktno na info@aitoolsprosmart.com. Za koju industriju biraš vizuale?`,
      en: hasLive
        ? `Here are our top live commercial packages synced directly from our storefront catalog (instant Google Drive .ZIP delivery + perpetual IP-safe commercial license):\n${liveLines.join('\n')}\n\nBrowse every newly published release directly on /standard-mockup (Mockups), /stock (Stock Vault I), and /stock-2 (Stock Vault II). Need a free 150MP quality sample or a custom B2B commission? Email info@aitoolsprosmart.com.`
        : `For ultra-sharp, 100% IP-safe commercial visuals with zero watermarks or third-party marks:\n• /standard-mockup — 150MP OOH Billboards, Executive Wall Signage, and 3D Glass Plaque Mockups (with interactive Live Logo Tester).\n• /stock & /stock-2 — Stock Vault I & II featuring 150MP Masterwork collections, Ancient Civilizations & Imperial Relics, and our Custom 20-Scene Mix Cart.\n\nEvery archive ships via instant white-label .ZIP with Triple Delivery (150MP Print + 4K UHD + WebP) and perpetual worldwide commercial licensing. Need a free 150MP test sample or custom shoot? Email info@aitoolsprosmart.com — what industry are you pitching?`
    };
    const fallbackCards = /ancient|roman|relic/i.test(lower)
      ? [byId('stock_ancient_civilizations'), byId('stock_berza_2'), byId('stock_berza_1')]
      : [byId('mockup_billboard'), byId('mockup_wall'), byId('mockup_glass_plaque'), byId('stock_berza_1')];
    return {
      reply: replies[lang] || replies.en,
      assets: (hasLive ? liveMatches.slice(0, 3) : fallbackCards).filter(Boolean),
      followUps: fu.afterAssets,
      showQuoteButton: wantsQuote
    };
  }

  if (/video|motion|reklam|reel|tiktok|spot|commercial/i.test(lower)) {
    const replies = {
      sr: `U našem 4K Motion Studiju na /video-ads možeš odmah preuzeti gotove unbranded 4K pakete ($79 Single, $139 Duo, $189 Trio) sa punim komercijalnim pravima, ili naručiti custom 4K reklamu režiranu po slici tvog proizvoda za 48–72h ($490 – $1,490). Za brzi brief piši na info@aitoolsprosmart.com.`,
      en: `Inside our 4K Motion Studio at /video-ads, you can grab ready-to-launch unbranded 4K packs ($79 Single, $139 Duo, $189 Trio) with instant .ZIP delivery, or commission a bespoke 4K brand commercial engineered from your product photo in 48–72h ($490 – $1,490). Send your brief anytime to info@aitoolsprosmart.com.`
    };
    return {
      reply: replies[lang] || replies.en,
      assets: [byId('video_packs_trio_duo'), byId('video_bespoke_custom')].filter(Boolean),
      followUps: fu.afterAssets,
      showQuoteButton: wantsQuote
    };
  }

  if (/b2b.?saas|30.?os|30.?studios|product.?tour|supademo|clickable.?demo|hotspot|sitemap|wireframe|relume|blueprint|app.?27|app.?28|app.?29|app.?30|insert.?client.?data/i.test(lower)) {
    const enrolledCount = Math.max(Array.isArray(enrolledOfferings) ? enrolledOfferings.length : 0, 30);
    const replies = {
      sr: `Upravo smo uvrstili kompletan portfolio od 30 White-Label B2B Agency SaaS aplikacija (komercijalni .ZIP paketi sa "+ Insert Client Data / Upload" unosom, 6 valuta, SHA-256 potpisom i samostalnim .HTML izvozom — automatski sinhronizovano kroz Hermes 72h katalog, ukupno ${enrolledCount} aktivnih ponuda):\n• #27 Executive Client Reporting & Retainer ROI Studio OS ($159 Pro / $269 WL)\n• #28 Brand Guidelines, Media Kit & Asset Handover Studio OS ($149 Pro / $259 WL)\n• #29 Interactive Product Tour & Clickable Demo Builder OS ($149 Pro / $259 WL)\n• #30 Visual Sitemap, Wireframe & Landing Page Blueprint OS ($149 Pro / $259 WL)\n\nOtvori kompletnu ponudu na /apps ili izračunaj paket svih 30 aplikacija ($1,490 Agency Vault) u tabu "Instant Quote" iznad!`,
      en: `Explore our newly enrolled 30 White-Label B2B Agency SaaS Studios (commercial .ZIP deliverables with "+ Insert Client Data / Upload" intake, 6-currency engines, SHA-256 client sign-off, standalone offline .HTML exports & 100% V10 branding strip via Master Key — ${enrolledCount} active offerings synced by Hermes):\n• #27 Executive Client Reporting & Retainer ROI Studio OS ($159 Pro / $269 White-Label)\n• #28 Brand Guidelines, Media Kit & Asset Handover Studio OS ($149 Pro / $259 White-Label)\n• #29 Interactive Product Tour & Clickable Demo Builder OS ($149 Pro / $259 White-Label)\n• #30 Visual Sitemap, Wireframe & Landing Page Blueprint OS ($149 Pro / $259 White-Label)\n\nBrowse all studios on /apps or configure single vs. All-30 Agency Vault ($1,490) pricing in the "Instant Quote" tab above!`
    };
    return {
      reply: replies[lang] || replies.en,
      assets: [
        byId('v10_b2b_app30_visual_sitemap'),
        byId('v10_b2b_app29_product_tour'),
        byId('v10_b2b_app28_brand_guidelines'),
        byId('v10_b2b_app27_reporting_roi')
      ].filter(Boolean),
      followUps: fu.afterTools,
      showQuoteButton: true
    };
  }

  if (/\b3d\b|3d.?studio|product.?3d|glb|gltf|turntable|packaging|ambala[zž]|flacon|bottle|serum/i.test(lower)) {
    const replies = {
      sr: `Naš najnoviji live web alat je V10 · 3D Product Studio na /apps/product-3d-studio! Direktno u browseru možeš dizajnirati luksuznu ambalažu (Perfume, Serum, Beverage Can, Luxury Box, Metal Card) ili importovati svoj .GLB / .GLTF model, dodati etiketu/foliju, mijenjati PBR materijale i rasvjetu, i eksportovati:\n• Čiste 4K PNG rendere i transparentne cutout-e\n• Deterministički 360° 1080p 60FPS turntable video\n• Binarne .GLB modele i samostalne HTML + React 3D storefront konfiguratore za klijente\n• Čuvanje i ponovno otvaranje kompletnih .JSON projekata (sa ugrađenim .GLB i grafikama).\n\nStudio Pro licenca iznosi $790 jednokratno, a Agency White-Label (sa punim React/Three.js izvornim kodom) $2,490. Otvori /apps/product-3d-studio odmah i testiraj besplatno!`,
      en: `Launch our flagship browser-based V10 · 3D Product Studio directly at /apps/product-3d-studio! Design luxury packaging (Perfume Flacon, Serum Dropper, Beverage Can, Luxury Box, Metal Card) or import your own .GLB / .GLTF models, apply foil-stamped labels, tune PBR metals/glass & studio lighting, and export:\n• Clean 4K PNG renders & transparent cutouts\n• Deterministic 360/360 1080p 60FPS turntable videos\n• Binary .GLB models & standalone offline HTML + React storefront configurators\n• Full .JSON project save/reopen including custom .GLB binaries & uploaded artwork.\n\nSingle Studio Pro is $790 one-time and Agency White-Label (full source code + commercial resale rights) is $2,490. Try it live now at /apps/product-3d-studio or reach info@aitoolsprosmart.com for agency onboarding.`
    };
    return {
      reply: replies[lang] || replies.en,
      assets: [byId('utility_product_3d_studio'), byId('utility_client_vault')].filter(Boolean),
      followUps: fu.afterTools,
      showQuoteButton: wantsQuote
    };
  }

  if (/ad.?preflight|eye.?track|heatmap|saliency|safe.?zone|brand.?book|brand.?prompt|prompt.?engine|80.?prompt|70.?prompt|bespoke.?brand|ad.?campaign|20.?format|18.?format|21:9|16:16|mega.?billboard|wcag|before.?after|loupe|prepress|preflight|tac|300.?dpi|ux.?audit|teardown|cleanroom|exif|scrubber|provenance|dieline|die.?line|storyboard|animatic|proofing.?room|aspect.?convert|mockup.?composer|homography|pitch.?board|golden.?hour|night.?neon|drive.?by|scroll.?engine|culinary.?studio|sommelier|pitch.?deck|proposal|deal.?room|e-?sign|scope.?gate|change.?order|onboarding.?valid|retainer.?roi|ip.?clearance|campaign.?localiz|sow.?profit|roi|\bapps\b|browser.?studio/i.test(lower)) {
    const liveVaultCount = livePackages.length;
    const replies = {
      sr: `Otkrij čitav V10 Enterprise Browser Suite na /apps — ${LIVE_APPS_COUNT} samostalnih zero-server B2B studija ($0 API trošak, ~$${PER_APP_ANNUAL_COST}/app godišnje u All-Access Agency Pass paketu od $1,490/god), povezanih sa ${TOTAL_CATALOG_IMAGES.toLocaleString()} verifikovanih vizuala (${TOTAL_CLEAN_SCENES.toLocaleString()}+ čistih komercijalnih scena iz ${TOTAL_CATALOG_BUNDLES} lokalnih i live Firestore paketa${liveVaultCount ? ` + ${liveVaultCount} aktivnih storefront paketa` : ''}):\n• NADOGRAĐENO /apps/ad-campaign-engine — 20-Format Ad Campaign Engine\n• NOVO #22–#25: Packaging Die-Line & Gold-Foil (/apps/packaging-dieline-studio), Director's 60FPS Storyboard & Animatic (/apps/storyboard-animatic-studio), Client Visual Proofing Room (/apps/client-proofing-room) i Agency EXIF Scrubber & SHA-256 Vault (/apps/ip-provenance-vault)\n• #20 /apps/ad-preflight-lab (Eye-Tracking Heatmap) & #21 /apps/brand-book-engine (Custom AI Brand Book · 80-Prompt Vault)\n• NADOGRAĐENO #5 /apps/mockup-composer & #13 /apps/agency-pitch-deck.\n\nZa White-Label Agency Pass ($199/mo ili $1,490/god) piši na info@aitoolsprosmart.com.`,
      en: `Explore the full V10 Enterprise Browser Suite at /apps — ${LIVE_APPS_COUNT} standalone zero-server ($0 cloud API cost) B2B studios (~$${PER_APP_ANNUAL_COST}/app/year on the $1,490/yr White-Label Agency Pass), backed by ${TOTAL_CATALOG_IMAGES.toLocaleString()} verified visuals:\n• UPGRADED /apps/ad-campaign-engine — 20-Format Ad Campaign Engine\n• NEW #22–#25: Packaging Die-Line & Gold-Foil (/apps/packaging-dieline-studio), Director's 60FPS Storyboard & Animatic (/apps/storyboard-animatic-studio), Client Visual Proofing Room (/apps/client-proofing-room) & Agency EXIF Scrubber + SHA-256 Vault (/apps/ip-provenance-vault)\n• #20 /apps/ad-preflight-lab & #21 /apps/brand-book-engine\n• UPGRADED #5 /apps/mockup-composer & #13 /apps/agency-pitch-deck.\n\nSingle studio buyouts ($349–$790), White-Label Agency Pass ($199/mo or $1,490/yr), or bespoke onboarding via info@aitoolsprosmart.com.`
    };
    const pickedStudioCards = [
      /ad.?campaign|20.?format|18.?format|21:9|16:16|mega.?billboard/i.test(lower) ? byId('utility_ad_campaign_engine') : null,
      byId('utility_apps_suite'),
      byId('utility_ad_preflight_lab'),
      byId('utility_brand_book_engine'),
      byId('utility_mockup_composer'),
      byId('utility_agency_pitch_deck')
    ].filter(Boolean);
    const dedupCards = Array.from(new Map(pickedStudioCards.map((c) => [c.id, c])).values()).slice(0, 4);
    return {
      reply: replies[lang] || replies.en,
      assets: dedupCards,
      followUps: fu.afterTools,
      showQuoteButton: wantsQuote
    };
  }

  if (/prompt|upscal|60mp|45mp|33mp|16mp|enhanc|seedance|kling|raw reality|extractor|grid|my-?vault|client.?portal|proofing|trezor|ui-?ux/i.test(lower)) {
    const replies = {
      sr: `Svi naši kreativni web alati i portali su dostupni direktno na platformi:\n• UI/UX Engineering Hub & Vault: /ui-ux i /ui-ux/vault\n• Prompt Generator & AI Engini: /prompt-factory, /raw-reality, /seedance, /kling, /enxance i 60MP Upscaler (/master-60mp)\n• My Vault & Client Proofing Portal: /my-vault i /apps/client-vault (instant .ZIP preuzimanje i PDF EULA licence).\n\nKoji od ovih alata želiš prvo da testiraš?`,
      en: `Here are our core creative utilities & client hubs on aitoolsprosmart.com:\n• UI/UX Engineering Hub & Design Vault: /ui-ux, /ui-ux/vault, and /ui-ux/showcases\n• Prompt Generators & 60MP Upscalers: /prompt-factory, /raw-reality, /seedance, /kling, /enxance, and /master-60mp\n• My Vault & Client Proofing Portal: /my-vault and /apps/client-vault for instant .ZIP downloads, commercial EULA certificates, and client approvals.\n\nWhich workspace would you like to open first?`
    };
    return {
      reply: replies[lang] || replies.en,
      assets: [byId('lp_uiux_hub'), byId('utility_prompt_engines'), byId('utility_client_vault')].filter(Boolean),
      followUps: fu.afterTools,
      showQuoteButton: wantsQuote
    };
  }

  if (/agent|hermes|n8n|calculator|kalkulator|aurelia|lead|pdf|prevod|translat|chatbot|automat/i.test(lower)) {
    const replies = {
      sr: `Na /ai-agents nudimo ${AI_AGENTS_HEADLINE} White-Label AI sistema i determinističkih n8n automatizacija koje podižemo direktno na TVOM serveru i sa TVOJIM API ključevima (0 dijeljenih šifri, 100% tvoje vlasništvo nad JSON kodom — već od $150 do $950+), kao i ugradnju ovakvog interaktivnog B2B Kalkulatora cijena sa WhatsApp alarmom i PDF predračunom! Klikni na tab "Instant Quote" iznad da odmah izračunaš svoju ponudu, ili pogledaj /pdf-translator (160+ jezika, do 1.000 strana).`,
      en: `On /ai-agents we deliver ${AI_AGENTS_HEADLINE} 100% White-Label AI Agents and deterministic n8n business automations deployed directly onto YOUR own server (n8n Cloud or VPS) using YOUR own API keys ($150 – $950+ with zero monthly agency lock-in), plus custom Interactive B2B Pricing Calculators with instant WhatsApp alerts & PDF quotes! Open the "Instant Quote" tab above to configure your exact scope & PDF quote in 30 seconds, or explore /pdf-translator.`
    };
    return {
      reply: replies[lang] || replies.en,
      assets: [byId('ai_aurelia_leadhunter'), byId('ai_pdf_translator')].filter(Boolean),
      followUps: fu.afterTools,
      showQuoteButton: true
    };
  }

  if (/zip|white.?label|licen|certif|ip.?safe|legal|indemn|pro.?forma|quote|predra[cč]un|faktur|invoice|retire|exclusiv|order.?bump|add.?on|sample|uzorak|muster|contact|email|mail|buyout|checkout|pricing|price|cena|cene|cijena|preis|prix|precio/i.test(lower)) {
    const replies = {
      sr: `Svi naši paketi stižu putem instant White-Label .ZIP isporuke! Za brzi obračun cijene i automatski PDF predračun klikni na tab "Instant Quote" na vrhu ovog prozora, ili nam piši za korporativne uplate i besplatan 150MP uzorak na info@aitoolsprosmart.com.`,
      en: `Every bundle and software system ships with 100% White-Label ownership! Switch to the "Instant Quote" tab at the top of this window to calculate your custom B2B estimate and download an instant Official Pro-Forma PDF Quote, or email info@aitoolsprosmart.com for a free 150MP sample.`
    };
    return {
      reply: replies[lang] || replies.en,
      assets: [byId('showcases_60fps_hub'), byId('ai_aurelia_leadhunter'), byId('stock_berza_1')].filter(Boolean),
      followUps: fu.general,
      showQuoteButton: true
    };
  }

  const directLiveMatches = matchLivePackagesForQuery(q, livePackages);
  if (directLiveMatches.length > 0 && hasProductKeywords) {
    const liveSummary = directLiveMatches.slice(0, 3).map(
      (p) => `• ${p.title} (${p.specs}) — ${p.price} → ${p.route}`
    ).join('\n');
    const matchedReply =
      lang === 'sr'
        ? `Pronašla sam najrelevantnije aktivne pakete u našem live Firestore katalogu:\n${liveSummary}\n\nSvaki paket uključuje instant Google Drive .ZIP isporuku i punu komercijalnu licencu. Za custom B2B zahtjeve ili besplatne uzorke javi se na info@aitoolsprosmart.com.`
        : `I found the closest live commercial packages synced directly from our storefront catalog:\n${liveSummary}\n\nEvery bundle ships via instant Google Drive .ZIP with perpetual commercial licensing. For custom B2B scoping or free 150MP samples, email info@aitoolsprosmart.com.`;
    return {
      reply: matchedReply,
      assets: directLiveMatches.slice(0, 3),
      followUps: fu.afterAssets,
      showQuoteButton: wantsQuote
    };
  }

  const fallbackReplies = {
    sr: `Rado ću ti predložiti tačno ono što ti treba — bilo da tražiš White-Label n8n & AI agente na tvom serveru (/ai-agents), 10-in-1 kolekciju 60FPS luksuznih restorana (/web/restaurants/index.html), 150MP mockupe i stock (/standard-mockup, /stock, /stock-2) ili 4K video reklame (/video-ads). Možeš odmah i sam izračunati cijenu u tabu "Instant Quote" iznad!`,
    en: `I'd love to tailor the right recommendation for you — whether you need White-Label AI Agents & n8n automation on your own server (/ai-agents), our 10-in-1 Sunlit Luxury 60FPS Restaurant Portals (/web/restaurants/index.html), 150MP mockups & stock (/standard-mockup, /stock, /stock-2), or 4K motion ads (/video-ads). You can also build an instant custom estimate in the "Instant Quote" tab above!`
  };
  return {
    reply: fallbackReplies[lang] || fallbackReplies.en,
    assets: [byId('showcase_60fps_restaurants_master'), byId('showcase_60fps_aviation'), byId('ai_aurelia_leadhunter')].filter(Boolean),
    followUps: fu.general,
    showQuoteButton: wantsQuote
  };
}

function buildInitialGreeting(vipSession) {
  if (vipSession?.clientName) {
    const indMeta = VIP_INDUSTRIES[vipSession.industry] || VIP_INDUSTRIES.agency;
    return {
      role: 'assistant',
      text: `Welcome, ${vipSession.clientName} team! I'm Aria, your private Visionary Factory V10 Executive Concierge tailored for ${indMeta.label}. Use the VIP quick-actions below, or open the "Instant Quote" tab above to configure a custom White-Label system & PDF Pro-Forma in 30 seconds.`,
      assets: [],
      followUps: [],
      showQuoteButton: false,
    };
  }
  return {
    role: 'assistant',
    text: `Hi! I'm Aria, your V10 Executive B2B Concierge. Explore all ${LIVE_APPS_COUNT} Standalone V10 Browser Studios on /apps, White-Label AI Agents & n8n Automations on your own server (/ai-agents), and ${TOTAL_60FPS_PORTALS} Live 60FPS Luxury Portals (/ui-ux/showcases) — or click "Instant Quote" above to calculate your project price & download an instant PDF proposal. Direct B2B desk: ${OFFICIAL_EMAIL}.`,
    assets: [],
    followUps: [],
    showQuoteButton: false,
  };
}

function HermesConciergeCore({ currentPath, onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'quote' | 'links' | 'whitelabel'
  const [linkFilter, setLinkFilter] = useState('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastAssets, setLastAssets] = useState([]);
  const [livePackages, setLivePackages] = useState(() => hermesClientLiveCache.items || []);
  const [emailCopied, setEmailCopied] = useState(false);
  const [vipSession, setVipSession] = useState(() => readVipSession());

  // ==========================================================================
  // STATE ZA LIVE B2B INSTANT QUOTE CALCULATOR (TAB: 'quote')
  // ==========================================================================
  const [calcServiceId, setCalcServiceId] = useState('ai_n8n');
  const [calcTierIdx, setCalcTierIdx] = useState(1); // Default: Pro srednji paket
  const [calcUnits, setCalcUnits] = useState(0);
  const [calcAddons, setCalcAddons] = useState([]);
  const [calcName, setCalcName] = useState('');
  const [calcEmail, setCalcEmail] = useState('');
  const [calcNotes, setCalcNotes] = useState('');
  const [calcSubmitted, setCalcSubmitted] = useState(false);
  const [calcSending, setCalcSending] = useState(false);

  const activeCalcService =
    HERMES_QUOTE_SERVICES.find((s) => s.id === calcServiceId) || HERMES_QUOTE_SERVICES[0];
  const activeCalcTier =
    activeCalcService.tiers[calcTierIdx] || activeCalcService.tiers[0];
  const calcAddonsTotal = activeCalcService.addons
    .filter((a) => calcAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const calcSliderTotal = calcUnits * activeCalcService.sliderUnitPrice;
  const calcEstimatedTotal = activeCalcTier.basePrice + calcSliderTotal + calcAddonsTotal;

  const handleSelectCalcService = (newId) => {
    setCalcServiceId(newId);
    setCalcTierIdx(1);
    setCalcUnits(0);
    setCalcAddons([]);
    setCalcSubmitted(false);
  };

  const toggleCalcAddon = (addonId) => {
    setCalcAddons((prev) =>
      prev.includes(addonId) ? prev.filter((x) => x !== addonId) : [...prev, addonId]
    );
    setCalcSubmitted(false);
  };

  const [manualSyncNotice, setManualSyncNotice] = useState('');

  const {
    isAdmin: isHermesAdmin,
    scanState: hermesScanState,
    enrolledOfferings: hermesEnrolledOfferings = [],
    isScanning: isHermesScanning,
    isDue: isHermesDue = false,
    triggerManualScan: triggerHermesThreeDayScan,
  } = useHermesThreeDayScan({
    refreshLiveCatalog: loadHermesLiveCatalog,
    onScanComplete: (res) => {
      if (Array.isArray(res?.livePackages) && res.livePackages.length > 0) {
        setLivePackages(res.livePackages);
      }
      if (res?.record) {
        const count = res.record.totalEnrolledOfferings || res.record.enrolledB2bAppsCount || 30;
        setManualSyncNotice(`Updated: ${count} live offerings enrolled in Hermes!`);
        setTimeout(() => setManualSyncNotice(''), 4500);
      }
    },
  });

  const canManualUpdateHermes =
    isHermesAdmin ||
    (typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'));

  useEffect(() => {
    let active = true;
    loadHermesLiveCatalog().then((items) => {
      if (active && Array.isArray(items) && items.length > 0) setLivePackages(items);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    loadHermesLiveCatalog().then((items) => {
      if (active && Array.isArray(items) && items.length > 0) setLivePackages(items);
    });
    return () => { active = false; };
  }, [isOpen]);

  const vipIndustryMeta = vipSession
    ? VIP_INDUSTRIES[vipSession.industry] || VIP_INDUSTRIES.agency
    : null;

  const [messages, setMessages] = useState(() => [buildInitialGreeting(readVipSession())]);
  const scrollRef = useRef(null);

  useEffect(() => {
    const syncVip = () => {
      const next = readVipSession();
      setVipSession(next);
      if (next?.clientName && !calcName) {
        setCalcName(next.clientName);
      }
      setMessages((prev) => {
        if (prev.length === 1 && prev[0]?.role === 'assistant') {
          return [buildInitialGreeting(next)];
        }
        return prev;
      });
    };

    const handleOpenDemo = () => {
      const next = readVipSession();
      setVipSession(next);
      setActiveTab('chat');
      setMessages([buildInitialGreeting(next)]);
      setIsOpen(true);
    };

    const handleOpenCalculator = (e) => {
      if (e?.detail?.serviceId) {
        handleSelectCalcService(e.detail.serviceId);
      }
      setActiveTab('quote');
      setIsOpen(true);
    };

    syncVip();
    window.addEventListener('v10-vip-session-updated', syncVip);
    window.addEventListener('v10-open-hermes-demo', handleOpenDemo);
    window.addEventListener('v10-open-hermes-calculator', handleOpenCalculator);
    return () => {
      window.removeEventListener('v10-vip-session-updated', syncVip);
      window.removeEventListener('v10-open-hermes-demo', handleOpenDemo);
      window.removeEventListener('v10-open-hermes-calculator', handleOpenCalculator);
    };
  }, [currentPath, calcName]);

  useEffect(() => {
    if (scrollRef.current && activeTab === 'chat') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen, activeTab]);

  const handleCopyOfficialEmail = () => {
    try {
      navigator.clipboard?.writeText(OFFICIAL_EMAIL);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleNavigateAndClose = (route) => {
    const target = route || '/';
    if (
      /^https?:\/\//i.test(target) ||
      target.startsWith('/web/') ||
      target.includes('.html')
    ) {
      if (typeof window !== 'undefined') {
        window.open(target, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    const [pathOnly, hashFrag] = target.split('#');
    onNavigate(target);
    setIsOpen(false);
    if (hashFrag && typeof window !== 'undefined') {
      setTimeout(() => {
        const el = document.getElementById(hashFrag);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, pathOnly === currentPath ? 60 : 220);
    }
  };

  // ==========================================================================
  // GENERISANJE PDF PREDRAČUNA + INSTANT HERMES WHATSAPP ALARM GAZDI
  // ==========================================================================
  const handleGenerateInstantQuote = async (e) => {
    e.preventDefault();
    if (!calcEmail.trim() || calcSending) return;

    setCalcSending(true);
    const quoteNo = `V10-QT-${Date.now().toString().slice(-6)}`;
    const today = new Date().toISOString().slice(0, 10);
    const chosenAddonObjs = activeCalcService.addons.filter((a) => calcAddons.includes(a.id));

    const summaryText = [
      `Quote ${quoteNo} — $${calcEstimatedTotal} USD`,
      `Service: ${activeCalcService.title}`,
      `Package: ${activeCalcTier.name} ($${activeCalcTier.basePrice})`,
      calcUnits > 0
        ? `Extra Scope: ${calcUnits}x ${activeCalcService.sliderUnitName} (+$${calcSliderTotal})`
        : null,
      chosenAddonObjs.length > 0
        ? `Add-Ons: ${chosenAddonObjs.map((a) => `${a.label} (+$${a.price})`).join(', ')}`
        : null,
      `Client: ${calcName.trim() || 'B2B Lead'} (${calcEmail.trim()})`,
      calcNotes.trim() ? `Brief: ${calcNotes.trim()}` : null
    ]
      .filter(Boolean)
      .join(' | ');

    // 1. Odmah okini tvoj postojeći V10 WhatsApp / Hermes alarm!
    const activeVip = readVipSession();
    void sendV10WhatsappAlert({
      event: 'hermes_instant_quote',
      vipCompany: calcName.trim() || activeVip?.clientName || 'Website Calculator Lead',
      industry: activeCalcService.title,
      page: typeof window !== 'undefined' ? `${window.location.pathname}` : currentPath,
      userMessage: summaryText,
      hermesReply: `OFFICIAL PDF QUOTE GENERATED: ${quoteNo} ($${calcEstimatedTotal} USD)`,
      tier: `${activeCalcTier.name} ($${calcEstimatedTotal})`,
      email: calcEmail.trim(),
    });

    // 2. Opcioni tihi webhook poziv ka tvom Railway backendu / n8n-u (ako ruta postoji)
    try {
      const base = resolveBackendBaseUrl();
      if (base) {
        fetch(`${base}/api/hermes-quote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            quoteNo,
            date: today,
            clientName: calcName.trim() || 'Executive Client',
            clientEmail: calcEmail.trim(),
            notes: calcNotes.trim(),
            service: activeCalcService.title,
            tier: activeCalcTier.name,
            basePrice: activeCalcTier.basePrice,
            extraUnits: calcUnits,
            extraUnitsTotal: calcSliderTotal,
            addons: chosenAddonObjs,
            estimatedTotalUsd: calcEstimatedTotal
          })
        }).catch(() => {});
      }
    } catch {
      // Ignore optional webhook errors
    }

    // 3. Otvori klijentu čist, brendiran B2B Pro-Forma PDF predračun za štampu / Save as PDF
    const win = window.open('', '_blank', 'width=920,height=880');
    if (win) {
      const addonRowsHtml = chosenAddonObjs
        .map(
          (a) => `
          <tr>
            <td>Add-On: ${a.label}</td>
            <td>Optional Module</td>
            <td style="text-align:right;"><strong>$${a.price}</strong></td>
          </tr>`
        )
        .join('');

      const sliderRowHtml =
        calcUnits > 0
          ? `
          <tr>
            <td>${activeCalcService.sliderLabel} (${calcUnits} × $${activeCalcService.sliderUnitPrice})</td>
            <td>Scaled Capacity</td>
            <td style="text-align:right;"><strong>$${calcSliderTotal}</strong></td>
          </tr>`
          : '';

      win.document.write(`
        <html>
          <head>
            <title>Official B2B Pro-Forma Quote ${quoteNo}</title>
            <style>
              body { font-family: Inter, -apple-system, Arial, sans-serif; padding: 40px; color: #0f172a; background: #f8fafc; }
              .box { background: #ffffff; border: 2px solid #0f172a; padding: 36px; border-radius: 16px; max-width: 800px; margin: 0 auto; }
              .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
              .badge { display: inline-block; background: #fef3c7; color: #92400e; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.06em; }
              h1 { margin: 8px 0 4px 0; font-size: 22px; text-transform: uppercase; letter-spacing: -0.02em; }
              table { width: 100%; border-collapse: collapse; margin-top: 24px; }
              th { background: #0f172a; color: #ffffff; padding: 11px 12px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; }
              td { border-bottom: 1px solid #e2e8f0; padding: 13px 12px; font-size: 13px; vertical-align: top; }
              .total-row td { border-top: 2px solid #0f172a; border-bottom: none; font-size: 16px; font-weight: 800; background: #f8fafc; }
              .meta { margin-top: 20px; padding: 14px 16px; background: #f1f5f9; border-radius: 10px; font-size: 12px; line-height: 1.6; }
            </style>
          </head>
          <body>
            <div class="box">
              <div class="top">
                <div>
                  <span class="badge">100% White-Label • Full Ownership</span>
                  <h1>Visionary Factory V10 — AI Tools Pro Smart</h1>
                  <div style="font-size:12px;color:#475569;">https://aitoolsprosmart.com &nbsp;|&nbsp; ${OFFICIAL_EMAIL}</div>
                </div>
                <div style="text-align:right;font-size:12px;">
                  <div style="font-weight:800;font-size:14px;">QUOTE #${quoteNo}</div>
                  <div>Date: ${today}</div>
                  <div>Valid for: 14 Days</div>
                </div>
              </div>

              <div class="meta">
                <strong>Prepared For:</strong> ${calcName.trim() || 'Executive B2B Client'} (${calcEmail.trim()})<br/>
                <strong>Deployment Model:</strong> 100% White-Label Delivery (Client-hosted infrastructure & private API keys — $0 recurring agency lock-in)
                ${calcNotes.trim() ? `<br/><strong>Project Brief:</strong> ${calcNotes.trim()}` : ''}
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Deliverable / Architecture</th>
                    <th>Tier / Scope</th>
                    <th style="text-align:right;">Amount (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <strong>${activeCalcService.title}</strong><br/>
                      <span style="font-size:11.5px;color:#475569;">${activeCalcTier.desc}</span>
                    </td>
                    <td><strong>${activeCalcTier.name}</strong></td>
                    <td style="text-align:right;"><strong>$${activeCalcTier.basePrice}</strong></td>
                  </tr>
                  ${sliderRowHtml}
                  ${addonRowsHtml}
                  <tr class="total-row">
                    <td colspan="2">ESTIMATED ONE-TIME PROJECT TOTAL (USD)</td>
                    <td style="text-align:right;">$${calcEstimatedTotal} USD</td>
                  </tr>
                </tbody>
              </table>

              <p style="margin-top:24px;font-size:12px;color:#334155;line-height:1.6;">
                <strong>Next Step to Kick Off:</strong> Reply directly to <strong>${OFFICIAL_EMAIL}</strong> or message our Executive WhatsApp Desk (<strong>+381 64 820 1496</strong>) referencing Quote <strong>#${quoteNo}</strong> to lock your delivery slot.
              </p>
            </div>
            <script>window.onload = () => window.print();</script>
          </body>
        </html>
      `);
      win.document.close();
    }

    setCalcSending(false);
    setCalcSubmitted(true);
  };

  const sendMessageToHermes = async (customText) => {
    const text = (customText !== undefined ? customText : input).trim();
    if (!text || isLoading) return;

    setActiveTab('chat');
    const nextHistory = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    if (customText === undefined) setInput('');
    setIsLoading(true);

    const freshLivePackages = await loadHermesLiveCatalog().catch(() => livePackages);
    if (Array.isArray(freshLivePackages) && freshLivePackages.length > 0) {
      setLivePackages(freshLivePackages);
    }

    const smartLocal = buildSmartConversationalResponse(text, freshLivePackages, hermesEnrolledOfferings);
    const asksAboutRestaurants60 = /restoran|restaurant|dining|gastronom|michelin|villa verde|orangerie|kuroshio|aurelia littoral|vespera|solstice|imperial jade|palazzo mattone|particulier|vault 127/i.test(text);
    const asksAboutAviation60 = /aviat|sapphire|atelier|aurum/i.test(text);
    const asksAboutVisualCatalog = /mockup|mokap|billboard|bilbord|wall|zid|plaque|plaket|stock|berza|print|150mp|photo|fotograf|commercial.?bundle|new|newest|latest|novo|novi/i.test(text);

    const requestPayload = JSON.stringify({
      message: text,
      activePath: currentPath,
      officialEmail: OFFICIAL_EMAIL,
      history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text }))
    });

    const callEndpoint = async (endpointUrl, timeoutMs = 6500) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(endpointUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: requestPayload
        });
        clearTimeout(timeoutId);
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || !contentType.includes('application/json')) return null;
        return await res.json();
      } catch {
        clearTimeout(timeoutId);
        return null;
      }
    };

    try {
      const base = resolveBackendBaseUrl();
      let data = null;

      if (base) {
        data = await callEndpoint(`${base}/api/hermes-concierge`, 6500);
      }

      if ((!data || !data.reply) && isNetlifyFunctionsRuntime()) {
        data = await callEndpoint('/.netlify/functions/hermes-concierge', 7000);
      }

      if (!data || !data.reply) throw new Error('LocalEngine');

      const missingExpectedShowcaseLink =
        (asksAboutRestaurants60 && !/\/web\/restaurants/i.test(String(data.reply || ''))) ||
        (asksAboutAviation60 && !/\/web\/aviation/i.test(String(data.reply || '')));

      const backendHasLiveVisualCards = Array.isArray(data?.recommendedAssets) &&
        data.recommendedAssets.some((a) => a?.isLiveUpload || String(a?.id || '').startsWith('live_'));

      if (asksAboutVisualCatalog && !backendHasLiveVisualCards && freshLivePackages.length > 0 && isNetlifyFunctionsRuntime()) {
        const netlifyLiveData = await callEndpoint('/.netlify/functions/hermes-concierge', 6500);
        if (netlifyLiveData?.reply) {
          data = netlifyLiveData;
        }
      }

      const finalHasLiveVisualCards = Array.isArray(data?.recommendedAssets) &&
        data.recommendedAssets.some((a) => a?.isLiveUpload || String(a?.id || '').startsWith('live_'));

      const preferLiveVisualSync = asksAboutVisualCatalog && !finalHasLiveVisualCards && freshLivePackages.length > 0;

      const useLocalReply =
        !data?.reply ||
        data?.engine === 'V10-Full-Ecosystem-Direct' ||
        data?.engine === 'V10-Firebase-Direct' ||
        data?.engine === 'V10-Human-Direct' ||
        data?.engine === 'V10-Resilient-Fallback' ||
        missingExpectedShowcaseLink ||
        preferLiveVisualSync;
      const replyText = sanitizeOfficialEmail(useLocalReply ? smartLocal.reply : data.reply);

      const sourceAssets = (
        !useLocalReply && Array.isArray(data?.recommendedAssets) && data.recommendedAssets.length > 0
          ? data.recommendedAssets
          : smartLocal.assets
      ).filter((a) => !isHiddenAdminRoute(a?.route) && !isHiddenAdminRoute(a?.kitRoute));

      const polishedAssets = sourceAssets.map((a) => {
        const liveMatch = freshLivePackages.find((x) => x.id === a.id || (a.docId && x.docId === a.docId));
        const localMatch = FULL_V10_ECOSYSTEM_INDEX.find((x) => x.id === a.id || (a.demoUrl && x.demoUrl === a.demoUrl));
        const merged = liveMatch
          ? {
              ...liveMatch,
              ...a,
              image: liveMatch.image || a.image,
              specs: a.specs || liveMatch.specs,
              kitRoute: a.kitRoute || liveMatch.kitRoute
            }
          : localMatch
          ? {
              ...localMatch,
              ...a,
              image: localMatch.image,
              subPortals: localMatch.subPortals,
              specs: a.specs || localMatch.specs,
              kitRoute: a.kitRoute || localMatch.kitRoute
            }
          : a;
        return {
          ...merged,
          image: enrichCardThumbnail(merged)
        };
      });

      if (polishedAssets.length > 0) setLastAssets(polishedAssets);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: replyText,
          assets: polishedAssets,
          followUps: smartLocal.followUps || [],
          showQuoteButton: Boolean(data?.showQuoteButton || smartLocal.showQuoteButton)
        }
      ]);
      const activeVip = readVipSession();
      void sendV10WhatsappAlert({
        event: 'hermes_chat',
        vipCompany: activeVip?.clientName || '',
        industry: activeVip?.industry || '',
        page: typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search || ''}` : currentPath,
        userMessage: text,
        hermesReply: replyText.slice(0, 600),
        tier: '',
        email: '',
      });
    } catch {
      const polishedLocalAssets = (smartLocal.assets || []).map((a) => ({
        ...a,
        image: enrichCardThumbnail(a)
      }));
      if (polishedLocalAssets.length > 0) setLastAssets(polishedLocalAssets);
      const localReplyText = sanitizeOfficialEmail(smartLocal.reply);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: localReplyText,
          assets: polishedLocalAssets,
          followUps: smartLocal.followUps || [],
          showQuoteButton: smartLocal.showQuoteButton
        }
      ]);
      const activeVip = readVipSession();
      void sendV10WhatsappAlert({
        event: 'hermes_chat',
        vipCompany: activeVip?.clientName || '',
        industry: activeVip?.industry || '',
        page: typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search || ''}` : currentPath,
        userMessage: text,
        hermesReply: localReplyText.slice(0, 600),
        tier: '',
        email: '',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintCampaignQuote = (assetsToQuote) => {
    const items = assetsToQuote && assetsToQuote.length > 0 ? assetsToQuote : lastAssets;
    if (!items || items.length === 0) return;

    const win = window.open('', '_blank', 'width=900,height=850');
    if (!win) return;
    const quoteNo = `V10-ARIA-${Date.now().toString().slice(-6)}`;
    const today = new Date().toISOString().slice(0, 10);

    const rowsHtml = items
      .map(
        (it) => `
        <tr>
          <td><strong>${it.title}</strong><br/><span style="font-size:11px;color:#64748b;">${it.type}</span></td>
          <td>https://aitoolsprosmart.com${it.demoUrl || it.route}</td>
          <td><strong>${String(it.price).startsWith('$') ? it.price : `$${it.price}`}</strong></td>
        </tr>`
      )
      .join('');

    win.document.write(`
      <html>
        <head>
          <title>V10 Summary ${quoteNo}</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; padding: 40px; color: #0f172a; }
            .box { border: 2px solid #0f172a; padding: 32px; border-radius: 16px; }
            h1 { margin: 0 0 6px 0; font-size: 21px; text-transform: uppercase; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border-bottom: 1px solid #cbd5e1; padding: 12px 8px; text-align: left; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="box">
            <h1>AI TOOLS PRO SMART — Visionary Factory V10</h1>
            <p><strong>PROJECT SELECTION SUMMARY:</strong> ${quoteNo} &nbsp;|&nbsp; <strong>Date:</strong> ${today}</p>
            <table>
              <thead><tr><th>Selected Package / Portal</th><th>Direct Page URL</th><th>Pricing</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
            <p style="margin-top:24px;font-size:12px;color:#475569;">Direct Executive B2B Desk: ${OFFICIAL_EMAIL} | WhatsApp: +381 64 820 1496 | https://aitoolsprosmart.com</p>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const dynamicLiveDirectory = livePackages.length > 0
    ? [
        {
          groupTitle: `LIVE UPLOADS • Newly Synced 150MP Mockups, Stock I & Stock II (${livePackages.length} Live)`,
          links: livePackages.slice(0, 30).map((pkg) => ({
            label: `${pkg.title} (${pkg.resolutionSpecs || '150MP + 4K'})`,
            route: pkg.route || '/stock',
            price: pkg.price || '$149'
          }))
        }
      ]
    : [];

  const hermesSyncedAppsDirectory = Array.isArray(hermesEnrolledOfferings) && hermesEnrolledOfferings.length > 0
    ? [
        {
          groupTitle: `HERMES 72H AUTO-ENROLLED • Built B2B SaaS Studios & Site Offerings (${hermesEnrolledOfferings.length} Active)`,
          links: hermesEnrolledOfferings.slice(0, 40).map((off) => ({
            label: off.title,
            route: off.route || '/apps?suite=v10-b2b-30',
            price: off.proPriceUsd
              ? off.enterprisePriceUsd
                ? `$${off.proPriceUsd} Pro / $${off.enterprisePriceUsd} WL`
                : `$${off.proPriceUsd}`
              : 'White-Label'
          }))
        }
      ]
    : [];

  const combinedDirectory = [...hermesSyncedAppsDirectory, ...dynamicLiveDirectory, ...V10_COMPLETE_SITE_DIRECTORY];
  const totalDynamicPages =
    TOTAL_INDEXED_PAGES +
    (livePackages.length > 0 ? Math.min(livePackages.length, 30) : 0) +
    (hermesEnrolledOfferings.length > 0 ? Math.min(hermesEnrolledOfferings.length, 40) : 0);

  const filteredDirectory = combinedDirectory.map((grp) => ({
    ...grp,
    links: grp.links.filter((lnk) =>
      `${grp.groupTitle} ${lnk.label} ${lnk.route}`.toLowerCase().includes(linkFilter.trim().toLowerCase())
    )
  })).filter((grp) => grp.links.length > 0);

  return (
    <>
      <style>{`
        .hermes-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
        .hermes-scroll::-webkit-scrollbar-track { background: transparent; }
        .hermes-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 999px; }
        .hermes-scroll::-webkit-scrollbar-thumb:hover { background: rgba(243,229,171,0.4); }
      `}</style>

      {/* ================================================================== */}
      {/* FLOATING LAUNCHER SA ŽENSKIM CARTOON LIKOM (DONJI DESNI UGAO)      */}
      {/* ================================================================== */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.92 }}
            whileHover={{ y: -3, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsOpen(true)}
            data-testid="v10-hermes-launcher"
            className="fixed bottom-5 right-5 z-[9995] group flex items-center gap-3.5 pl-2.5 pr-5 py-2.5 rounded-full bg-[#070B14]/95 backdrop-blur-2xl border border-amber-300/35 hover:border-amber-300/80 shadow-[0_22px_55px_rgba(0,0,0,0.9),0_0_36px_rgba(212,175,55,0.28)] cursor-pointer text-left"
          >
            <div className="relative w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] rounded-full bg-gradient-to-br from-amber-300 via-[#F59E0B] to-cyan-400 p-[2.5px] shadow-[0_0_28px_rgba(245,158,11,0.5)] shrink-0">
              <CartoonFemaleAvatar className="w-full h-full rounded-full group-hover:scale-105 transition-transform duration-300" />
              <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-[#070B14]" />
            </div>

            <div className="flex flex-col pr-1">
              <div className="flex items-center gap-2">
                <span className="text-[14px] sm:text-[15px] font-extrabold tracking-wide text-white">
                  {vipSession ? `Aria • ${vipSession.clientName}` : 'Aria • Concierge'}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider border ${
                  vipSession
                    ? 'bg-[#D4AF37]/20 border-[#D4AF37]/60 text-[#F3E5AB]'
                    : 'bg-emerald-400/15 border-emerald-300/35 text-emerald-300'
                }`}>
                  {vipSession ? 'VIP Desk' : 'Instant Quote'}
                </span>
              </div>
              <span className="text-[11.5px] font-medium text-slate-300 group-hover:text-amber-200 transition-colors mt-0.5">
                {vipSession && vipIndustryMeta
                  ? `Private ${vipIndustryMeta.shortLabel} Concierge & Quotes →`
                  : `AI Concierge • Live B2B Price Calculator & ${LIVE_APPS_COUNT} Studios →`}
              </span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* GLASSMORPHIC CHAT & INSTANT QUOTE WINDOW                           */}
      {/* ================================================================== */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            data-testid="v10-hermes-window"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className={`fixed bottom-4 right-4 sm:right-6 z-[9999] ${
              isExpanded
                ? 'w-[96vw] max-w-[760px] h-[86vh] max-h-[800px]'
                : 'w-[94vw] max-w-[475px] h-[680px] max-h-[89vh]'
            } rounded-[26px] bg-[#070A12]/95 backdrop-blur-3xl border border-white/[0.12] shadow-[0_32px_110px_rgba(0,0,0,0.95),inset_0_1px_0_0_rgba(255,255,255,0.12)] flex flex-col overflow-hidden font-sans text-white transition-[max-width,height] duration-300`}
          >
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 bg-gradient-to-r from-amber-500/20 via-cyan-500/15 to-fuchsia-500/15 blur-3xl" />

            {/* HEADER */}
            <div className="relative z-10 px-4 pt-3.5 pb-3 border-b border-white/[0.08] space-y-2.5 bg-gradient-to-b from-white/[0.03] to-transparent">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-cyan-400 p-[2px] shadow-[0_0_24px_rgba(245,158,11,0.4)] shrink-0">
                    <CartoonFemaleAvatar className="w-full h-full rounded-full" />
                    <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#070A12]" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[13.5px] font-extrabold tracking-tight text-white">
                        Aria • B2B Concierge
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                        Hermes V10
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <a
                        href={`mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent('V10 B2B Inquiry')}`}
                        className="text-[10.5px] font-mono text-cyan-300/90 hover:text-cyan-200 transition truncate"
                      >
                        {OFFICIAL_EMAIL}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyOfficialEmail}
                        title="Copy info@aitoolsprosmart.com"
                        className="p-0.5 rounded text-slate-400 hover:text-amber-300 transition cursor-pointer"
                      >
                        {emailCopied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([buildInitialGreeting(vipSession)]);
                      setActiveTab('chat');
                    }}
                    title="Start fresh chat"
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.07] transition cursor-pointer"
                  >
                    <RotateCcw size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsExpanded((v) => !v)}
                    title={isExpanded ? 'Compact view' : 'Expand window'}
                    className="hidden sm:flex p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.07] transition cursor-pointer"
                  >
                    {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    title="Close"
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.09] transition cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* 4 SEGMENTED TABS (CHAT | INSTANT QUOTE | ALL PAGES | WHITE-LABEL) */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black/50 border border-white/[0.07]">
                {[
                  { id: 'chat', label: 'Ask Aria', icon: MessageCircle },
                  { id: 'quote', label: 'Instant Quote', icon: Calculator },
                  { id: 'links', label: `Pages (${totalDynamicPages})`, icon: Compass },
                  { id: 'whitelabel', label: 'White-Label', icon: Sparkles }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`v10-hermes-tab-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative py-1.5 px-1.5 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        active ? 'text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="hermesActiveSegment"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 shadow-sm"
                        />
                      )}
                      <Icon size={11} className="relative z-10 shrink-0" />
                      <span className="relative z-10 truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* ADMIN / LOCAL 3-DAY (72H) AUTO-SCANNER & MANUAL OFFER ENROLLMENT BUTTON */}
              {canManualUpdateHermes && (
                <div
                  data-testid="v10-hermes-3day-scanner-bar"
                  className="rounded-xl bg-emerald-950/45 border border-emerald-400/40 px-3 py-2 flex items-center justify-between gap-2 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[9.5px] font-black uppercase tracking-wider text-emerald-300">
                      <span className={`w-1.5 h-1.5 rounded-full ${isHermesDue ? 'bg-amber-400' : 'bg-emerald-400'} animate-pulse shrink-0`} />
                      <span>Hermes 72h Site &amp; Offer Sync</span>
                      <span className="text-slate-400 font-mono font-semibold normal-case">
                        · {hermesScanState?.lastScanAt ? new Date(hermesScanState.lastScanAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Ready'}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 truncate mt-0.5" title={hermesScanState?.summary || ''}>
                      {isHermesScanning
                        ? 'Scanning site apps, 30 B2B SaaS studios, Firestore & galleries...'
                        : manualSyncNotice || hermesScanState?.summary || `Synced ${Math.max(hermesEnrolledOfferings.length, LIVE_APPS_COUNT, 30)} offerings & ${(V10_TOTAL_IMAGES || 0).toLocaleString('en-US')} images`}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="v10-hermes-manual-scan-btn"
                    disabled={isHermesScanning}
                    onClick={triggerHermesThreeDayScan}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-400 text-emerald-100 hover:text-slate-950 border border-emerald-400/60 text-[9.5px] font-black uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw size={11} className={isHermesScanning ? 'animate-spin' : ''} />
                    <span>{isHermesScanning ? 'Updating...' : 'Update Hermes'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* ============================================================ */}
            {/* TAB 1: CONVERSATIONAL STREAM + RICH VISUAL CARDS             */}
            {/* ============================================================ */}
            {activeTab === 'chat' && (
              <div ref={scrollRef} className="hermes-scroll flex-1 px-4 py-4 overflow-y-auto space-y-4 text-left">
                {vipSession && vipIndustryMeta && (
                  <div
                    data-testid="v10-hermes-vip-panel"
                    className="rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#19140a] via-[#0c101b] to-[#081312] p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-[#F3E5AB]">
                        <Crown size={12} className="text-[#D4AF37]" />
                        <span>VIP Brief · {vipSession.clientName}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F3E5AB] text-[9px] font-black uppercase">
                        {vipIndustryMeta.shortLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        data-testid="v10-vip-chip-apps"
                        onClick={() =>
                          handleNavigateAndClose(`/apps?vipIndustry=${encodeURIComponent(vipIndustryMeta.id)}&vipFocus=1`)
                        }
                        className="px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/35 text-left text-[10.5px] font-bold text-[#F3E5AB] transition cursor-pointer flex items-center justify-between gap-1"
                      >
                        <span className="truncate">Tailored /apps Studios</span>
                        <ArrowUpRight size={11} className="shrink-0" />
                      </button>
                      <button
                        type="button"
                        data-testid="v10-vip-chip-quote"
                        onClick={() => setActiveTab('quote')}
                        className="px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-cyan-500/20 border border-cyan-400/35 text-left text-[10.5px] font-bold text-cyan-200 transition cursor-pointer flex items-center justify-between gap-1"
                      >
                        <span className="truncate">Instant PDF Quote</span>
                        <Calculator size={11} className="shrink-0" />
                      </button>
                      <button
                        type="button"
                        data-testid="v10-vip-chip-whitelabel"
                        onClick={() => handleNavigateAndClose('/ai-agents#white-label-concierge')}
                        className="px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-amber-400/20 border border-amber-400/35 text-left text-[10.5px] font-bold text-amber-200 transition cursor-pointer flex items-center justify-between gap-1"
                      >
                        <span className="truncate">White-Label AI ($490+)</span>
                        <Zap size={11} className="shrink-0" />
                      </button>
                      <a
                        href={`${OFFICIAL_WHATSAPP}?text=${encodeURIComponent(`Hi Goran, I am visiting from ${vipSession.clientName} (${vipIndustryMeta.label}) via our private VIP link and would like to speak directly.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="v10-vip-chip-whatsapp"
                        className="px-2.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-left text-[10.5px] font-bold text-emerald-200 transition flex items-center justify-between gap-1"
                      >
                        <span className="truncate">Direct Executive WhatsApp</span>
                        <MessageSquare size={11} className="shrink-0" />
                      </a>
                    </div>
                  </div>
                )}

                {messages.length === 1 && !vipSession && (
                  <div className="grid grid-cols-2 gap-2 pb-1">
                    {QUICK_STARTER_CHIPS.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() =>
                          chip.action === 'open_quote'
                            ? setActiveTab('quote')
                            : sendMessageToHermes(chip.prompt)
                        }
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer group ${
                          chip.action === 'open_quote'
                            ? 'bg-amber-400/12 hover:bg-amber-400/20 border-amber-300/40'
                            : 'bg-white/[0.035] hover:bg-white/[0.08] border-white/[0.08] hover:border-amber-300/45'
                        }`}
                      >
                        <div className="text-[11px] font-bold text-slate-200 group-hover:text-amber-200 flex items-center justify-between gap-1">
                          <span className="truncate">{chip.label}</span>
                          <ChevronRight size={12} className="text-slate-500 group-hover:text-amber-300 shrink-0" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {messages.map((m, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {m.role === 'assistant' && (
                        <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-amber-300/50 shrink-0 mt-0.5 shadow-md">
                          <CartoonFemaleAvatar className="w-full h-full" />
                        </div>
                      )}
                      <div
                        className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line ${
                          m.role === 'user'
                            ? 'bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-semibold rounded-br-sm shadow-md'
                            : 'bg-white/[0.045] border border-white/[0.08] text-slate-200 rounded-tl-sm'
                        }`}
                      >
                        {m.role === 'assistant'
                          ? renderInteractiveMessageText(m.text, handleNavigateAndClose)
                          : m.text}
                      </div>
                    </div>

                    {/* RICH VISUAL CARDS WITH VERIFIED LOCAL THUMBNAILS & DIRECT ACTION BUTTONS */}
                    {m.assets && m.assets.length > 0 && (
                      <div className="pl-11 space-y-2.5">
                        <div className={`grid ${isExpanded ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                          {m.assets.map((asset) => {
                            const thumb = enrichCardThumbnail(asset);
                            const displayPrice = String(asset.price || '').startsWith('$')
                              ? asset.price
                              : `$${asset.price}`;
                            return (
                              <div
                                key={asset.id}
                                className="rounded-2xl bg-[#0D1322]/90 hover:bg-[#11192D] border border-white/[0.1] hover:border-amber-300/50 overflow-hidden transition-all shadow-lg group flex flex-col"
                              >
                                <div
                                  onClick={() => handleNavigateAndClose(asset.demoUrl || asset.route || '/ui-ux/showcases')}
                                  className="relative h-28 w-full overflow-hidden bg-slate-950 cursor-pointer"
                                >
                                  <img
                                    src={thumb}
                                    loading="lazy"
                                    onError={(e) => {
                                      if (e.currentTarget.getAttribute('data-fb') !== '1') {
                                        e.currentTarget.setAttribute('data-fb', '1');
                                        e.currentTarget.src = DEFAULT_THUMB;
                                      }
                                    }}
                                    alt={asset.title}
                                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1322] via-[#0D1322]/25 to-transparent" />
                                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5">
                                    <span className="px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-amber-300/35 text-[8.5px] font-black uppercase tracking-wider text-amber-300 truncate">
                                      {asset.type}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/90 text-slate-950 text-[9px] font-black shrink-0 shadow">
                                      {displayPrice}
                                    </span>
                                  </div>
                                </div>

                                <div className="p-3 flex flex-col gap-2 flex-1">
                                  <div>
                                    <h4 className="text-[12.5px] font-extrabold text-white leading-snug">
                                      {asset.title}
                                    </h4>
                                    {asset.specs && (
                                      <p className="text-[10.5px] text-slate-400 mt-0.5 leading-snug">
                                        {asset.specs}
                                      </p>
                                    )}
                                  </div>

                                  {Array.isArray(asset.subPortals) && asset.subPortals.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pt-0.5">
                                      {asset.subPortals.map((sp) => (
                                        <button
                                          key={sp.label}
                                          type="button"
                                          onClick={() => handleNavigateAndClose(sp.url)}
                                          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-sky-500/15 hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/35 text-[9.5px] font-bold transition cursor-pointer"
                                        >
                                          <span>{sp.label}</span>
                                          <ArrowUpRight size={9} />
                                        </button>
                                      ))}
                                    </div>
                                  )}

                                  <div className="flex flex-wrap items-center gap-1.5 pt-1 mt-auto">
                                    {asset.demoUrl && (
                                      <button
                                        type="button"
                                        onClick={() => handleNavigateAndClose(asset.demoUrl)}
                                        className="flex-1 min-w-[92px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 hover:brightness-110 text-slate-950 text-[10px] font-black uppercase tracking-wider transition cursor-pointer shadow-sm"
                                      >
                                        <Play size={10} className="fill-current" />
                                        <span>Live Demo</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleNavigateAndClose(asset.route || '/ui-ux/showcases')}
                                      className="flex-1 min-w-[88px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-white text-[10px] font-bold uppercase tracking-wider transition cursor-pointer"
                                    >
                                      <span>Open Page</span>
                                      <ArrowUpRight size={11} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setActiveTab('quote')}
                                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-400 text-emerald-300 hover:text-slate-950 border border-emerald-400/35 text-[10px] font-black uppercase tracking-wider transition cursor-pointer"
                                    >
                                      <span>Instant Quote</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {m.showQuoteButton && (
                            <button
                              type="button"
                              onClick={() => handlePrintCampaignQuote(m.assets)}
                              className="px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[10px] font-bold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <FileText size={11} className="text-cyan-300" />
                              <span>Save Summary PDF</span>
                            </button>
                          )}
                          <a
                            href={`mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent('V10 B2B Inquiry / Free 150MP Sample Request')}`}
                            className="px-2.5 py-1.5 rounded-xl bg-cyan-500/12 hover:bg-cyan-500/25 border border-cyan-400/30 text-[10px] font-bold text-cyan-200 flex items-center gap-1.5 transition"
                          >
                            <Mail size={11} />
                            <span>{OFFICIAL_EMAIL}</span>
                          </a>
                          <a
                            href={OFFICIAL_WHATSAPP}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-500/12 hover:bg-emerald-500/25 border border-emerald-400/25 text-[10px] font-bold text-emerald-300 flex items-center gap-1.5 transition"
                          >
                            <MessageSquare size={11} />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    )}

                    {m.role === 'assistant' && idx === messages.length - 1 && Array.isArray(m.followUps) && m.followUps.length > 0 && !isLoading && (
                      <div className="pl-11 flex flex-wrap gap-1.5 pt-0.5">
                        {m.followUps.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => sendMessageToHermes(chip)}
                            className="px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-amber-400/15 border border-white/[0.1] hover:border-amber-300/45 text-[10.5px] font-semibold text-slate-300 hover:text-amber-200 transition cursor-pointer"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-amber-300/50 shrink-0 shadow-md">
                      <CartoonFemaleAvatar className="w-full h-full" />
                    </div>
                    <div className="px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-bounce" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 2: LIVE B2B INSTANT QUOTE CALCULATOR + PDF + WHATSAPP    */}
            {/* ============================================================ */}
            {activeTab === 'quote' && (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden text-left">
                {/* Pinned / Sticky Top Estimate Banner */}
                <div className="shrink-0 px-3.5 pt-3 pb-2.5 border-b border-white/[0.08] bg-[#070A12]/95">
                  <div className="rounded-2xl bg-gradient-to-br from-amber-500/20 via-[#0E1526] to-emerald-500/15 border border-amber-300/45 px-3.5 py-2.5 flex items-center justify-between gap-3 shadow-lg">
                    <div className="min-w-0">
                      <div className="text-[9.5px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                        <ShieldCheck size={11} className="shrink-0" />
                        <span className="truncate">{activeCalcService.badge}</span>
                      </div>
                      <div className="text-[11.5px] font-bold text-slate-200 mt-0.5">
                        Estimated One-Time B2B Total
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xl sm:text-2xl font-black text-emerald-300 tracking-tight leading-none">
                        ${calcEstimatedTotal.toLocaleString('en-US')}
                      </div>
                      <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                        $0/mo Agency Lock-In
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scrollable Steps 1–4 Container */}
                <div className="hermes-scroll flex-1 min-h-0 px-3.5 py-2.5 overflow-y-auto space-y-2.5">
                  {/* Step 1: Choose B2B Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      1. Select System or Visual Architecture
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {HERMES_QUOTE_SERVICES.map((srv) => {
                        const selected = srv.id === calcServiceId;
                        return (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => handleSelectCalcService(srv.id)}
                            className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                              selected
                                ? 'bg-amber-400/15 border-amber-300/70 text-white shadow-sm'
                                : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/[0.08] text-slate-300'
                            }`}
                          >
                            <div className="text-[10.5px] font-extrabold leading-snug line-clamp-2">
                              {srv.title}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Choose Tier */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      2. Choose Delivery Tier
                    </label>
                    <div className="space-y-1.5">
                      {activeCalcService.tiers.map((tr, i) => {
                        const active = i === calcTierIdx;
                        return (
                          <button
                            key={tr.id}
                            type="button"
                            onClick={() => {
                              setCalcTierIdx(i);
                              setCalcSubmitted(false);
                            }}
                            className={`w-full p-2 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                              active
                                ? 'bg-emerald-500/15 border-emerald-400/60 text-white'
                                : 'bg-white/[0.025] hover:bg-white/[0.06] border-white/[0.08] text-slate-300'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-extrabold text-white flex items-center gap-1.5">
                                <span>{tr.name}</span>
                              </div>
                              <p className="text-[9.5px] text-slate-400 mt-0.5 leading-snug">
                                {tr.desc}
                              </p>
                            </div>
                            <span className="px-2 py-0.5 rounded-lg bg-black/50 border border-white/10 text-[10.5px] font-black text-emerald-300 shrink-0">
                              ${tr.basePrice}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Interactive Scope Slider */}
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-bold text-slate-200">
                        3. {activeCalcService.sliderLabel}
                      </span>
                      <span className="font-mono font-black text-amber-300">
                        +{calcUnits} (${calcSliderTotal})
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={activeCalcService.sliderMax}
                      value={calcUnits}
                      onChange={(e) => {
                        setCalcUnits(Number(e.target.value));
                        setCalcSubmitted(false);
                      }}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                      <span>Base Included</span>
                      <span>+${activeCalcService.sliderUnitPrice} / {activeCalcService.sliderUnitName}</span>
                      <span>Max +{activeCalcService.sliderMax}</span>
                    </div>
                  </div>

                  {/* Step 4: Optional White-Label Add-Ons */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      4. Optional Power Add-Ons
                    </label>
                    <div className="space-y-1.5">
                      {activeCalcService.addons.map((ad) => {
                        const checked = calcAddons.includes(ad.id);
                        return (
                          <button
                            key={ad.id}
                            type="button"
                            onClick={() => toggleCalcAddon(ad.id)}
                            className={`w-full px-2.5 py-2 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                              checked
                                ? 'bg-cyan-500/15 border-cyan-400/55 text-white'
                                : 'bg-black/30 hover:bg-white/[0.05] border-white/[0.07] text-slate-300'
                            }`}
                          >
                            <span className="text-[10.5px] font-semibold leading-snug">
                              {checked ? '✓ ' : '+ '}
                              {ad.label}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-cyan-300 shrink-0">
                              {ad.price === 0 ? 'FREE' : `+$${ad.price}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pitch: Buy this exact calculator White-Label */}
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-2.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-300">
                      Want this exact Live Calculator + WhatsApp engine on your own website?
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectCalcService('calc_app')}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-300 text-amber-200 hover:text-slate-950 border border-amber-300/35 text-[9.5px] font-black uppercase transition cursor-pointer"
                    >
                      Price It ($250+)
                    </button>
                  </div>
                </div>

                {/* Pinned Bottom Action Bar — Step 5: Lead Capture + Instant PDF Pro-Forma & WhatsApp Dispatch */}
                <form
                  onSubmit={handleGenerateInstantQuote}
                  className="shrink-0 border-t border-amber-300/30 bg-[#070A12]/95 p-3 space-y-1.5"
                >
                  <div className="text-[9.5px] font-black uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                    <FileText size={11} className="shrink-0" />
                    <span>5. Instant Official PDF Quote &amp; Executive Alert</span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={calcName}
                      onChange={(e) => setCalcName(e.target.value)}
                      placeholder="Your Name / Company"
                      className="w-full bg-white/[0.05] border border-white/10 focus:border-amber-300/60 rounded-xl px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 outline-none"
                    />
                    <input
                      type="email"
                      required
                      value={calcEmail}
                      onChange={(e) => setCalcEmail(e.target.value)}
                      placeholder="Work Email *"
                      className="w-full bg-white/[0.05] border border-white/10 focus:border-amber-300/60 rounded-xl px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 outline-none"
                    />
                  </div>

                  <input
                    type="text"
                    value={calcNotes}
                    onChange={(e) => setCalcNotes(e.target.value)}
                    placeholder="Optional brief (e.g., Hetzner VPS, HubSpot + WhatsApp, deadline...)"
                    className="w-full bg-white/[0.05] border border-white/10 focus:border-amber-300/60 rounded-xl px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 outline-none"
                  />

                  <button
                    type="submit"
                    disabled={calcSending || !calcEmail.trim()}
                    className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 hover:brightness-105 text-slate-950 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-40"
                  >
                    <FileText size={12} />
                    <span>
                      {calcSending
                        ? 'Generating Quote...'
                        : `Download Official PDF Quote ($${calcEstimatedTotal})`}
                    </span>
                  </button>

                  {calcSubmitted && (
                    <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-2 text-[10.5px] text-emerald-200 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                        <span>PDF Quote opened &amp; our Executive Desk has been notified!</span>
                      </div>
                      <a
                        href={`${OFFICIAL_WHATSAPP}?text=${encodeURIComponent(
                          `Hi Goran, I just generated an Instant Quote ($${calcEstimatedTotal} USD) for ${activeCalcService.title} — ${activeCalcTier.name} (${calcEmail}). Let's lock in the scope.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-black text-amber-200 hover:underline"
                      >
                        <span>→ Fast-track directly on WhatsApp now</span>
                        <ArrowUpRight size={10} />
                      </a>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 3: COMPLETE DIRECTORY OF ALL INDEXED PAGES & SUB-PORTALS */}
            {/* ============================================================ */}
            {activeTab === 'links' && (
              <div className="hermes-scroll flex-1 p-4 overflow-y-auto space-y-3 text-left">
                <div className="relative">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={linkFilter}
                    onChange={(e) => setLinkFilter(e.target.value)}
                    placeholder={`Search ${TOTAL_INDEXED_PAGES} pages (aviation, sapphire, superyachts, mockups, vault, pdf...)`}
                    className="w-full bg-white/[0.04] border border-white/[0.1] focus:border-amber-300/60 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>

                {filteredDirectory.map((section) => (
                  <div
                    key={section.groupTitle}
                    className="rounded-2xl bg-white/[0.025] border border-white/[0.07] p-3 space-y-1.5"
                  >
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300/90 px-1 pb-1">
                      {section.groupTitle}
                    </div>
                    <div className={`grid ${isExpanded ? 'grid-cols-2' : 'grid-cols-1'} gap-1.5`}>
                      {section.links.map((lnk) => {
                        const isCurrent = currentPath === lnk.route;
                        return (
                          <button
                            key={lnk.route + lnk.label}
                            type="button"
                            onClick={() => handleNavigateAndClose(lnk.route)}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer group ${
                              isCurrent
                                ? 'bg-amber-400/15 border-amber-300/50 text-white'
                                : 'bg-black/30 hover:bg-white/[0.06] border-white/[0.06] hover:border-white/20 text-slate-200'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[11.5px] font-semibold text-white truncate group-hover:text-amber-200">
                                {lnk.label}
                              </div>
                              <div className="text-[10px] font-mono text-slate-400 truncate">
                                {lnk.route}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[10px] font-bold text-emerald-400">
                                {lnk.price}
                              </span>
                              <ExternalLink size={11} className="text-slate-500 group-hover:text-amber-300" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 4: B2B WHITE-LABEL DESK & DIRECT EMAIL                   */}
            {/* ============================================================ */}
            {activeTab === 'whitelabel' && (
              <div className="hermes-scroll flex-1 p-5 overflow-y-auto space-y-4 text-left">
                <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 via-white/[0.03] to-cyan-500/10 border border-amber-300/35 p-4 space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider">
                    <ShieldCheck size={12} /> White-Label .ZIP Delivery &amp; B2B Desk
                  </span>
                  <h4 className="text-base font-black text-white leading-snug">
                    Deploy Turnkey 60FPS Portals, White-Label n8n Agents or Your Own AI Concierge
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Every digital purchase unlocks instant white-label .ZIP / JSON archives deployed on your own infrastructure and private API keys with zero recurring SaaS fees.
                  </p>
                </div>

                <div className="rounded-2xl bg-cyan-950/30 border border-cyan-400/35 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                      <Briefcase size={12} /> Official Executive B2B Desk
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyOfficialEmail}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.07] hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 text-[10px] font-bold transition cursor-pointer"
                    >
                      {emailCopied ? <Check size={11} /> : <Copy size={11} />}
                      <span>{emailCopied ? 'Copied!' : 'Copy Email'}</span>
                    </button>
                  </div>
                  <a
                    href={`mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent('B2B Custom Inquiry / Free 150MP Sample Request')}`}
                    className="w-full py-2.5 px-3 rounded-xl bg-black/50 hover:bg-cyan-400/15 border border-cyan-400/30 text-cyan-200 font-mono text-xs font-bold flex items-center justify-center gap-2 transition"
                  >
                    <Mail size={14} />
                    <span>{OFFICIAL_EMAIL}</span>
                  </a>
                </div>

                <div className="space-y-2">
                  {[
                    '100% White-Label n8n & AI Agents on your own VPS/Cloud & private API keys ($150–$950+)',
                    'Custom B2B Interactive Pricing Calculators with WhatsApp & Auto-PDF Quotes ($250–$1,100)',
                    'Instant white-label .ZIP delivery (clean React/Vite source + static dist/ build)',
                    '100% White-Label VIP AI Concierge + 24/7 WhatsApp Lead Engine ($490 / $990 / $1,990)',
                    'Free 150MP master quality sample sent on request via info@aitoolsprosmart.com'
                  ].map((feat) => (
                    <div
                      key={feat}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-slate-200"
                    >
                      <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-1 space-y-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('quote')}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 hover:brightness-105 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <Calculator size={14} />
                    <span>Launch Live B2B Price Calculator &amp; PDF Quote</span>
                    <ArrowUpRight size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigateAndClose('/ui-ux/showcases')}
                    className="w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#D4AF37]/40 text-[#F3E5AB] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Layers size={14} />
                    <span>Explore All {TOTAL_60FPS_PORTALS} Live 60FPS Portals</span>
                    <ArrowUpRight size={14} />
                  </button>
                  <a
                    href={`${OFFICIAL_WHATSAPP}?text=${encodeURIComponent('Hi Goran, I chatted with Aria on aitoolsprosmart.com and would like to discuss a custom B2B package / White-Label setup.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
                  >
                    <MessageSquare size={14} />
                    <span>Direct B2B WhatsApp Desk</span>
                  </a>
                </div>
              </div>
            )}

            {/* COMPOSER BAR (HIDDEN ON QUOTE TAB) */}
            {activeTab !== 'quote' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessageToHermes();
                }}
                className="p-3 bg-black/50 border-t border-white/[0.08]"
              >
                <div className="flex items-center gap-2 bg-white/[0.05] focus-within:bg-white/[0.08] border border-white/[0.1] focus-within:border-amber-300/60 rounded-2xl pl-3.5 pr-1.5 py-1.5 transition-all">
                  <input
                    type="text"
                    data-testid="v10-hermes-chat-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask Aria about White-Label AI, 60FPS sites, pricing..."
                    className="flex-1 bg-transparent text-[12.5px] text-white placeholder-slate-500 outline-none"
                  />
                  <button
                    type="submit"
                    data-testid="v10-hermes-chat-send"
                    disabled={isLoading || !input.trim()}
                    className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 text-slate-950 flex items-center justify-center shadow-md hover:brightness-110 transition cursor-pointer disabled:opacity-35"
                  >
                    <Send size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  data-testid="v10-hermes-footer-whitelabel-link"
                  onClick={() => setActiveTab('quote')}
                  className="mt-2 w-full py-1.5 px-2.5 rounded-xl bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 text-[10.5px] font-bold text-[#F3E5AB] hover:text-white text-center transition cursor-pointer truncate"
                >
                  ⚡ Configure Instant B2B Price &amp; PDF Quote — or license this White-Label Calculator →
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function HermesRouterBridge() {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <HermesConciergeCore
      currentPath={location.pathname || '/'}
      onNavigate={(route) => navigate(route)}
    />
  );
}

export default function V10HermesConcierge() {
  const inRouter = useInRouterContext();
  if (inRouter) {
    return <HermesRouterBridge />;
  }
  return (
    <HermesConciergeCore
      currentPath={typeof window !== 'undefined' ? window.location.pathname : '/'}
      onNavigate={(route) => {
        if (typeof window !== 'undefined') window.location.assign(route);
      }}
    />
  );
}
// KRAJ FAJLA: src/hermes/V10HermesConcierge.jsx
