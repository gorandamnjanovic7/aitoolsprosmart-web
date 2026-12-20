import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import {
  AlertTriangle, Check, CheckCircle2, ClipboardCopy, ClipboardList, Copy,
  Eye, FileArchive, FileJson, FilePlus2, FileText, FolderOpen, Palette,
  Plus, RotateCcw, ScanSearch, ShieldCheck, Sliders, Sparkles, Trash2,
  Upload, X, XCircle, ZoomIn
} from 'lucide-react';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  V10AssetPicker,
  V10StockMasterBadge,
  V10_CLEAN_CAMPAIGN_COUNT,
  V10_CLEAN_CAMPAIGN_SCENES,
  getCategoryAssets,
  isAdCampaignCleanScene,
} from '../shared/V10AssetLibrary';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

const STORAGE_KEY = 'v10_onboarding_validator_state_v2';

// Strictly clean luxury commercial photography ONLY — zero plaques, billboards, walls, or device frames.
// Explicit `id: 'all', keys: null` exposes all 1,366+ verified static + live Firestore clean luxury scenes.
const CATALOG_GROUPS = [
  { id: 'all', label: 'ALL', keys: null },
  { id: 'watches', label: 'Watches', keys: ['watches'] },
  { id: 'automotive', label: 'Automotive', keys: ['automotive'] },
  { id: 'architecture', label: 'Architecture', keys: ['architecture'] },
  { id: 'culinary', label: 'Culinary', keys: ['culinary'] },
  { id: 'yachtsAndJets', label: 'Yachts & Jets', keys: ['yachtsAndJets'] },
  { id: 'luxuryAndCreative', label: 'Luxury & Creative', keys: ['creativeAndSurreal', 'diamondsAndGold', 'homeTech'] },
  { id: 'cinemaAndRelics', label: 'Cinema & Relics', keys: ['cinemaAndRelics'] },
  { id: 'nature', label: 'Nature & Macro', keys: ['nature'] },
];

const VALIDATION_STANDARDS = [
  {
    id: 'print_300',
    label: '300 DPI Print Master (≥2400px)',
    shortLabel: '300 DPI Print (≥2400px)',
    minWidth: 2400,
    minHeight: 1200,
    rejectWidth: 800,
    rejectHeight: 500,
    requiresDpi: true,
    description: 'Press-ready offset / OOH master standard: ≥2400px width, 300 DPI effective density, transparent logos & zero EXIF.',
  },
  {
    id: 'digital_4k',
    label: '4K UHD Digital (≥3840px)',
    shortLabel: '4K UHD Digital (≥3840px)',
    minWidth: 3840,
    minHeight: 2160,
    rejectWidth: 1000,
    rejectHeight: 600,
    requiresDpi: false,
    description: 'Cinema / flagship desktop hero & 4K DOOH standard: ≥3840px wide, clean sRGB, transparent logos & zero EXIF.',
  },
  {
    id: 'web_hd',
    label: 'Web & Social HD (≥1200px)',
    shortLabel: 'Web & Social HD (≥1200px)',
    minWidth: 1200,
    minHeight: 675,
    rejectWidth: 640,
    rejectHeight: 400,
    requiresDpi: false,
    description: 'Paid social, landing page & CRM standard: ≥1200px wide, clean aspect geometry & transparent logo marks.',
  },
];

const B2B_KICKOFF_PRESETS = [
  {
    id: 'horology',
    label: '1. Haute Horlogerie Launch',
    badge: 'Swiss Watches',
    kickoff: {
      clientBrand: 'Atelier Kronos Geneva',
      contactName: 'Henri Beaumont',
      contactEmail: 'h.beaumont@kronos-geneva.ch',
      campaignName: 'Autumn / Winter 2026 Sovereign Calibre Launch',
      targetPrintInches: 6,
      deliverables: 'Global OOH Billboards, 20-Format Paid Social, 3D Web Hero, Boutique Print Catalog',
      targetMarkets: 'Switzerland (CH), UK, UAE, USA, Japan',
      launchDate: '2026-11-15',
      toneAndGuardrails: 'Ultra-restrained Swiss horology. Obsidian & brushed titanium palette. Zero neon gradients or stock lifestyle clichés.',
      competitorRefs: 'Audemars Piguet, Vacheron Constantin, Richard Mille',
    },
  },
  {
    id: 'architecture',
    label: '2. Architectural Villa Development',
    badge: 'Luxury Estates',
    kickoff: {
      clientBrand: 'Monolith Cliff Estates Monaco',
      contactName: 'Claire Delacroix',
      contactEmail: 'c.delacroix@monolith-estates.mc',
      campaignName: 'Cap Ferrat Private Sanctuary Pre-Sale Dossier',
      targetPrintInches: 10,
      deliverables: 'Hardcover Architectural Lookbook (300 DPI), 60FPS Scroll Portal, Investor Deck, Private Broker Kit',
      targetMarkets: 'Monaco, London, Zurich, Dubai, New York',
      launchDate: '2026-12-01',
      toneAndGuardrails: 'Sunlit limestone, travertine warmth, razor-sharp architectural lines. Natural twilight lighting only — no oversaturated HDR skies.',
      competitorRefs: 'Aman Residences, Sotheby’s International Realty, Foster + Partners',
    },
  },
  {
    id: 'hospitality',
    label: '3. Michelin Hospitality Rebrand',
    badge: 'Fine Dining',
    kickoff: {
      clientBrand: 'Maison Lumière Gastronomie',
      contactName: 'Chef Julien Moreau',
      contactEmail: 'direction@maisonlumiere-paris.fr',
      campaignName: '3-Star Tasting Menu & Grand Salon Identity Refresh',
      targetPrintInches: 8,
      deliverables: '5-Language Print Tasting Menus, Sommelier Wine Book, Mobile QR Menu, Press Photography Suite',
      targetMarkets: 'France (Paris), Italy, Switzerland, UK, Japan',
      launchDate: '2026-10-20',
      toneAndGuardrails: 'Warm candlelight chiaroscuro, tactile cotton paper, champagne gold serif typography. Zero harsh flash food photography.',
      competitorRefs: 'Arpège, Le Bernardin, Hôtel Plaza Athénée',
    },
  },
  {
    id: 'automotive',
    label: '4. Luxury Automotive Campaign',
    badge: 'Hypercars',
    kickoff: {
      clientBrand: 'Veloce Carbon Motors Modena',
      contactName: 'Lorenzo Bellini',
      contactEmail: 'l.bellini@velocecarbon.it',
      campaignName: 'GT-R Monocoque Global Track & Geneva Reveal',
      targetPrintInches: 12,
      deliverables: '21:9 Highway LED Billboards, 4K Dealer Configurator Hero, Press Media Kit, Collector Spec Monograph',
      targetMarkets: 'Italy, Germany, UAE, USA, Singapore',
      launchDate: '2027-01-18',
      toneAndGuardrails: 'Exposed weave carbon fiber, studio rim lighting, aggressive aerodynamic silhouettes. Strictly zero generic road stock backgrounds.',
      competitorRefs: 'Pagani, Koenigsegg, Ferrari Tailor Made',
    },
  },
];

const BLANK_KICKOFF = {
  clientBrand: '',
  contactName: '',
  contactEmail: '',
  campaignName: '',
  targetPrintInches: 6,
  deliverables: '',
  targetMarkets: '',
  launchDate: new Date().toISOString().slice(0, 10),
  toneAndGuardrails: '',
  competitorRefs: '',
};

const DEFAULT_PALETTE = [
  { hex: '#0A0D14', rgb: 'rgb(10, 13, 20)', cmyk: 'C50 M35 Y0 K92' },
  { hex: '#D4AF37', rgb: 'rgb(212, 175, 55)', cmyk: 'C0 M17 Y74 K17' },
  { hex: '#2B3445', rgb: 'rgb(43, 52, 69)', cmyk: 'C38 M25 Y0 K73' },
  { hex: '#94A3B8', rgb: 'rgb(148, 163, 184)', cmyk: 'C20 M11 Y0 K28' },
  { hex: '#E2E8F0', rgb: 'rgb(226, 232, 240)', cmyk: 'C6 M3 Y0 K6' },
];

// Clean simulated low-res client logo with opaque solid white backdrop (zero blank mockup frames)
const CLIENT_FAKE_ALPHA_LOGO_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="340" viewBox="0 0 520 340">
    <defs>
      <pattern id="fakeGrid" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="#f1f5f9"/>
        <rect width="10" height="10" fill="#e2e8f0"/>
        <rect x="10" y="10" width="10" height="10" fill="#e2e8f0"/>
      </pattern>
    </defs>
    <rect width="520" height="340" fill="url(#fakeGrid)"/>
    <rect x="26" y="26" width="468" height="288" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <circle cx="260" cy="126" r="46" fill="none" stroke="#1e293b" stroke-width="4"/>
    <circle cx="260" cy="126" r="36" fill="none" stroke="#b48a28" stroke-width="1.8"/>
    <text x="260" y="138" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#0f172a">AK</text>
    <text x="260" y="212" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="4" font-weight="700" fill="#0f172a">ATELIER KRONOS</text>
    <text x="260" y="238" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" letter-spacing="4" fill="#64748b">GENEVE · SWISS HOROLOGY</text>
    <rect x="128" y="260" width="264" height="26" rx="6" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.2"/>
    <text x="260" y="277" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#b91c1c">OPAQUE JPG · 520x340px · NO ALPHA</text>
  </svg>`
)}`;

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function hexToRgb(hex) {
  const clean = String(hex || '#000000').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const n = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(n)) return { r: 0, g: 0, b: 0 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToCmyk(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 0.999) return { c: 0, m: 0, y: 0, k: 100 };
  const c = Math.round(((1 - rn - k) / (1 - k)) * 100);
  const m = Math.round(((1 - gn - k) / (1 - k)) * 100);
  const y = Math.round(((1 - bn - k) / (1 - k)) * 100);
  return { c, m, y, k: Math.round(k * 100) };
}

function buildSwatchFromHex(hex) {
  const normalized = String(hex || '#D4AF37').toUpperCase();
  const { r, g, b } = hexToRgb(normalized);
  const cmyk = rgbToCmyk(r, g, b);
  return {
    r,
    g,
    b,
    hex: rgbToHex(r, g, b),
    rgb: `rgb(${r}, ${g}, ${b})`,
    cmyk: `C${cmyk.c} M${cmyk.m} Y${cmyk.y} K${cmyk.k}`,
  };
}

function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatAspect(w, h) {
  if (!w || !h) return 'N/A';
  const g = gcd(w, h);
  const rw = Math.round(w / g);
  const rh = Math.round(h / g);
  if (rw > 25 || rh > 25) return `${(w / h).toFixed(2)}:1`;
  return `${rw}:${rh}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

function detectExifInBytes(bytes) {
  if (!bytes || bytes.length < 16) return { hasExif: false, markers: [] };
  const markers = [];
  const sample = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(bytes.length, 65536)));
  if (sample.includes('Exif\0\0') || sample.includes('EXIF')) markers.push('EXIF Header');
  if (sample.includes('http://ns.adobe.com/xap/')) markers.push('Adobe XMP');
  if (sample.includes('tEXt') || sample.includes('iTXt')) markers.push('PNG Text Chunk');
  if (sample.includes('parameters') || sample.includes('ComfyUI') || sample.includes('Midjourney')) {
    markers.push('AI Generator Tag');
  }
  return { hasExif: markers.length > 0, markers };
}

function extractPaletteFromImage(img) {
  try {
    const canvas = document.createElement('canvas');
    const size = 48;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const qr = Math.round(data[i] / 24) * 24;
      const qg = Math.round(data[i + 1] / 24) * 24;
      const qb = Math.round(data[i + 2] / 24) * 24;
      const key = `${qr},${qg},${qb}`;
      const cur = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 };
      cur.r += data[i];
      cur.g += data[i + 1];
      cur.b += data[i + 2];
      cur.count += 1;
      buckets.set(key, cur);
    }
    const sorted = [...buckets.values()].sort((a, b) => b.count - a.count);
    const picked = [];
    for (const b of sorted) {
      const r = Math.round(b.r / b.count);
      const g = Math.round(b.g / b.count);
      const bl = Math.round(b.b / b.count);
      const tooClose = picked.some((p) => Math.hypot(p.r - r, p.g - g, p.b - bl) < 42);
      if (!tooClose) {
        const cmyk = rgbToCmyk(r, g, bl);
        picked.push({
          r,
          g,
          b: bl,
          hex: rgbToHex(r, g, bl),
          rgb: `rgb(${r}, ${g}, ${bl})`,
          cmyk: `C${cmyk.c} M${cmyk.m} Y${cmyk.y} K${cmyk.k}`,
        });
      }
      if (picked.length >= 5) break;
    }
    return picked;
  } catch {
    return [];
  }
}

function inspectImageAlpha(img) {
  try {
    const canvas = document.createElement('canvas');
    const w = Math.min(128, img.naturalWidth || 128);
    const h = Math.min(128, img.naturalHeight || 128);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 248) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function gradeAsset({
  width,
  height,
  role,
  hasAlpha,
  hasExif,
  targetPrintInches,
  standardId = 'print_300',
  statusOverride = 'auto',
  customInstruction = '',
}) {
  const std = VALIDATION_STANDARDS.find((s) => s.id === standardId) || VALIDATION_STANDARDS[0];
  const effectiveDpi = width > 0 ? Math.round(width / Math.max(1, targetPrintInches)) : 0;
  const issues = [];
  const fixes = [];

  const isCriticalLowRes = width < std.rejectWidth || height < std.rejectHeight;
  const isBelowTargetRes = width < std.minWidth;

  if (isCriticalLowRes) {
    issues.push(`Critical low resolution (${width}×${height}px — minimum ${std.minWidth}px for ${std.shortLabel})`);
    fixes.push(`Supply original uncompressed master at ≥${std.minWidth}px wide instead of a compressed chat/web screenshot.`);
  } else if (std.requiresDpi && (effectiveDpi < 300 || isBelowTargetRes)) {
    const reqWidth = Math.max(std.minWidth, Math.round(targetPrintInches * 300));
    issues.push(`Web-grade density: ${width}×${height}px (${effectiveDpi} DPI @ ${targetPrintInches}", below 300 DPI / ≥${std.minWidth}px print master target)`);
    fixes.push(`For ${targetPrintInches}" 300 DPI print output, supply a ≥${reqWidth}px master (or switch target standard to Web & Social HD if digital-only).`);
  } else if (!std.requiresDpi && isBelowTargetRes) {
    issues.push(`Below ${std.shortLabel} threshold (${width}×${height}px vs ≥${std.minWidth}px target)`);
    fixes.push(`Re-export master artwork at ≥${std.minWidth}px width for crisp ${std.shortLabel} delivery.`);
  }

  if (role === 'logo' && !hasAlpha) {
    issues.push('No transparent alpha channel detected on Brand Logo asset');
    fixes.push('Export logo as transparent PNG-24 or vector .SVG with opaque background layer hidden.');
  }

  if (hasExif) {
    issues.push('Residual EXIF / metadata headers detected');
    fixes.push('Export via V10 Validated Intake .ZIP to scrub residual EXIF/XMP headers prior to publishing.');
  }

  let autoBucket = 'VERIFIED MASTER';
  let autoLabel = 'VERIFIED MASTER';
  if (isCriticalLowRes || (role === 'logo' && !hasAlpha)) {
    autoBucket = 'REJECTED';
    if (isCriticalLowRes && role === 'logo' && !hasAlpha) {
      autoLabel = 'REJECTED (Low-Res / No Alpha)';
    } else if (role === 'logo' && !hasAlpha) {
      autoLabel = 'REJECTED (No Alpha)';
    } else {
      autoLabel = 'REJECTED (Low-Res)';
    }
  } else if (isBelowTargetRes || (std.requiresDpi && effectiveDpi < 300) || hasExif) {
    autoBucket = 'WARNING';
    autoLabel = 'WARNING';
  }

  const isOverridden = Boolean(statusOverride && statusOverride !== 'auto');
  const finalBucket = isOverridden ? statusOverride : autoBucket;
  const finalLabel = isOverridden
    ? statusOverride === 'VERIFIED MASTER'
      ? 'VERIFIED (Override)'
      : statusOverride === 'WARNING'
      ? 'WARNING (Override)'
      : 'REJECTED (Override)'
    : autoLabel;

  const autoFixInstructions =
    fixes.length > 0
      ? fixes.join(' ')
      : `Asset passes ${std.shortLabel} geometry, clean metadata & alpha checks. Cleared for immediate production.`;

  const fixInstructions = customInstruction && customInstruction.trim()
    ? customInstruction.trim()
    : autoFixInstructions;

  return {
    standardLabel: std.shortLabel,
    effectiveDpi,
    maxPrint300: `${(width / 300).toFixed(1)}" × ${(height / 300).toFixed(1)}"`,
    bucket: finalBucket,
    status: finalLabel,
    autoBucket,
    isOverridden,
    issues,
    autoFixInstructions,
    fixInstructions,
  };
}

function buildInitialDemoAssets() {
  const cleanWatches = getCategoryAssets('watches').filter(isAdCampaignCleanScene);
  const cleanArch = getCategoryAssets('architecture').filter(isAdCampaignCleanScene);
  const cleanAuto = getCategoryAssets('automotive').filter(isAdCampaignCleanScene);

  const a1 = cleanWatches[0] || V10_CLEAN_CAMPAIGN_SCENES[0];
  const a2 = cleanArch[0] || cleanAuto[0] || V10_CLEAN_CAMPAIGN_SCENES[1] || a1;

  return [
    {
      id: 'demo-verified-150mp',
      name: a1 ? `${a1.label.replace(/\s+/g, '_')}_150MP_Master.webp` : 'Chronograph_Sovereign_150MP_Master.webp',
      src: a1?.src || '/og/og-onboarding-validator.webp',
      role: 'hero',
      width: 3840,
      height: 2560,
      bytes: 4820000,
      hasAlpha: false,
      hasExif: false,
      exifMarkers: [],
      isV10Stock: Boolean(a1),
      bundle: a1?.bundle || 'Horology 150MP Master Vault',
      statusOverride: 'auto',
      customInstruction: '',
    },
    {
      id: 'demo-warning-webgrade',
      name: a2 ? `${a2.label.replace(/\s+/g, '_')}_WebGrade.webp` : 'Architectural_Villa_WebGrade.webp',
      src: a2?.src || '/og/og-brand-book-studio.webp',
      role: 'print',
      width: 1600,
      height: 1067,
      bytes: 492000,
      hasAlpha: false,
      hasExif: false,
      exifMarkers: [],
      isV10Stock: Boolean(a2),
      bundle: a2?.bundle || 'Architecture Luxury Vault',
      statusOverride: 'auto',
      customInstruction: '',
    },
    {
      id: 'demo-rejected-logo',
      name: 'Atelier_Kronos_Client_Logo_WhatsApp.jpg',
      src: CLIENT_FAKE_ALPHA_LOGO_SVG,
      role: 'logo',
      width: 520,
      height: 340,
      bytes: 68400,
      hasAlpha: false,
      hasExif: true,
      exifMarkers: ['EXIF Header', 'Photoshop ICC'],
      isV10Stock: false,
      bundle: 'Simulated Client Logo Upload',
      statusOverride: 'auto',
      customInstruction: '',
    },
  ];
}

function loadPersistedState() {
  const defaultDemoAssets = buildInitialDemoAssets();
  const fallback = {
    brand: { ...DEFAULT_AGENCY_BRAND },
    kickoff: { ...B2B_KICKOFF_PRESETS[0].kickoff },
    activePresetId: B2B_KICKOFF_PRESETS[0].id,
    standardId: 'print_300',
    assets: defaultDemoAssets,
    palette: DEFAULT_PALETTE,
    paletteSourceName: defaultDemoAssets[0]?.name || 'Active Master',
    activeAssetId: defaultDemoAssets[0]?.id || '',
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const restoredAssets = Array.isArray(parsed.assets)
      ? parsed.assets.filter((a) => a && a.id && a.src).map((a) => ({
          ...a,
          statusOverride: a.statusOverride || 'auto',
          customInstruction: typeof a.customInstruction === 'string' ? a.customInstruction : '',
        }))
      : fallback.assets;

    return {
      brand: parsed.brand && typeof parsed.brand === 'object'
        ? { ...DEFAULT_AGENCY_BRAND, ...parsed.brand }
        : fallback.brand,
      kickoff: parsed.kickoff && typeof parsed.kickoff === 'object'
        ? { ...BLANK_KICKOFF, ...parsed.kickoff, targetPrintInches: Math.max(1, Number(parsed.kickoff.targetPrintInches || 6)) }
        : fallback.kickoff,
      activePresetId: typeof parsed.activePresetId === 'string' ? parsed.activePresetId : fallback.activePresetId,
      standardId: VALIDATION_STANDARDS.some((s) => s.id === parsed.standardId) ? parsed.standardId : 'print_300',
      assets: restoredAssets,
      palette: Array.isArray(parsed.palette) && parsed.palette.length > 0 ? parsed.palette : fallback.palette,
      paletteSourceName: typeof parsed.paletteSourceName === 'string'
        ? parsed.paletteSourceName
        : restoredAssets[0]?.name || 'Custom Palette',
      activeAssetId: typeof parsed.activeAssetId === 'string' && restoredAssets.some((a) => a.id === parsed.activeAssetId)
        ? parsed.activeAssetId
        : restoredAssets[0]?.id || '',
    };
  } catch {
    return fallback;
  }
}

export default function OnboardingValidatorStudio({ isProUnlocked, isAdmin, openLicenseModal }) {
  const initialState = useMemo(() => loadPersistedState(), []);

  const [brand, setBrand] = useState(initialState.brand);
  const [kickoff, setKickoff] = useState(initialState.kickoff);
  const [activePresetId, setActivePresetId] = useState(initialState.activePresetId);
  const [standardId, setStandardId] = useState(initialState.standardId);
  const [assets, setAssets] = useState(initialState.assets);
  const [palette, setPalette] = useState(initialState.palette);
  const [paletteSourceName, setPaletteSourceName] = useState(initialState.paletteSourceName);
  const [activeAssetId, setActiveAssetId] = useState(initialState.activeAssetId);

  const [inspectModalAssetId, setInspectModalAssetId] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [copiedTokens, setCopiedTokens] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState('');

  const fileInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const customColorInputRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  }, []);

  const flashCopyKey = useCallback((key) => {
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((cur) => (cur === key ? '' : cur)), 1800);
  }, []);

  const extractPaletteFromSrc = useCallback((src, sourceLabel) => {
    if (!src) return;
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      const extracted = extractPaletteFromImage(img);
      if (extracted.length >= 3) {
        setPalette(extracted);
        if (sourceLabel) setPaletteSourceName(sourceLabel);
      }
    };
    img.src = src;
  }, []);

  // Re-extract dominant palette from the active image on initial mount if using default demo
  useEffect(() => {
    const active = assets.find((a) => a.id === activeAssetId) || assets[0];
    if (!active?.src) return;
    extractPaletteFromSrc(active.src, active.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save state to localStorage (with safe quota fallback)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const payload = {
      brand,
      kickoff,
      activePresetId,
      standardId,
      assets,
      palette,
      paletteSourceName,
      activeAssetId,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch {
      // Fallback if large user-uploaded base64 files exceed storage quota: keep non-huge assets & all form/palette state
      try {
        const trimmedAssets = assets.filter((a) => !String(a.src || '').startsWith('data:') || String(a.src).length < 180000);
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...payload, assets: trimmedAssets })
        );
        setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch {
        // Ignore storage errors in private browsing modes
      }
    }
  }, [brand, kickoff, activePresetId, standardId, assets, palette, paletteSourceName, activeAssetId]);

  const activeStandard = useMemo(
    () => VALIDATION_STANDARDS.find((s) => s.id === standardId) || VALIDATION_STANDARDS[0],
    [standardId]
  );

  const evaluatedAssets = useMemo(() => {
    return assets.map((a) => ({
      ...a,
      aspect: formatAspect(a.width, a.height),
      grade: gradeAsset({
        width: a.width,
        height: a.height,
        role: a.role,
        hasAlpha: a.hasAlpha,
        hasExif: a.hasExif,
        targetPrintInches: kickoff.targetPrintInches,
        standardId,
        statusOverride: a.statusOverride,
        customInstruction: a.customInstruction,
      }),
    }));
  }, [assets, kickoff.targetPrintInches, standardId]);

  const activeAsset = useMemo(
    () => evaluatedAssets.find((a) => a.id === activeAssetId) || evaluatedAssets[0] || null,
    [evaluatedAssets, activeAssetId]
  );

  const inspectModalAsset = useMemo(
    () => evaluatedAssets.find((a) => a.id === inspectModalAssetId) || null,
    [evaluatedAssets, inspectModalAssetId]
  );

  const selectedSrc = activeAsset?.src || '';

  const counts = useMemo(() => {
    let verified = 0;
    let warning = 0;
    let rejected = 0;
    evaluatedAssets.forEach((a) => {
      if (a.grade.bucket === 'VERIFIED MASTER') verified++;
      else if (a.grade.bucket === 'WARNING') warning++;
      else rejected++;
    });
    return { verified, warning, rejected };
  }, [evaluatedAssets]);

  const inspectFile = useCallback(async (file, role = 'hero') => {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const exifInfo = detectExifInBytes(bytes);
    const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

    const dataUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });

    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });

    const hasAlpha = isSvg ? true : inspectImageAlpha(img);
    const extracted = extractPaletteFromImage(img);
    const cleanName = file.name || `Clipboard_Asset_${Date.now()}.png`;

    const newAsset = {
      id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      src: dataUrl,
      role: cleanName.toLowerCase().includes('logo') || isSvg ? 'logo' : role,
      width: img.naturalWidth || img.width || 0,
      height: img.naturalHeight || img.height || 0,
      bytes: file.size || bytes.length,
      hasAlpha,
      hasExif: exifInfo.hasExif,
      exifMarkers: exifInfo.markers,
      isV10Stock: false,
      bundle: 'Client Upload',
      statusOverride: 'auto',
      customInstruction: '',
    };

    return { newAsset, extracted };
  }, []);

  const handleFiles = useCallback(
    async (fileList, sourceLabel = 'Upload') => {
      const arr = Array.from(fileList || []).filter(
        (f) => f && (f.type.startsWith('image/') || /\.(png|jpe?g|webp|svg)$/i.test(f.name || ''))
      );
      if (!arr.length) {
        notify('Please drop or paste PNG, JPG, WebP, or SVG image files.');
        return;
      }

      const added = [];
      let latestPalette = null;
      let latestName = '';

      for (const file of arr) {
        try {
          const { newAsset, extracted } = await inspectFile(file);
          if (sourceLabel === 'Clipboard') {
            newAsset.bundle = 'Ctrl+V Paste';
          }
          added.push(newAsset);
          if (extracted.length >= 3) {
            latestPalette = extracted;
            latestName = newAsset.name;
          }
        } catch {
          notify(`Could not decode ${file.name || 'image'}`);
        }
      }

      if (added.length > 0) {
        setAssets((prev) => [...added, ...prev]);
        setActiveAssetId(added[0].id);
        if (latestPalette) {
          setPalette(latestPalette);
          setPaletteSourceName(latestName || added[0].name);
        }
        if (added.length === 1) {
          notify(`Inspected ${added[0].name} (${added[0].width}×${added[0].height}px)`);
        } else {
          notify(`Batch inspected ${added.length} client assets & refreshed brand palette.`);
        }
      }
    },
    [inspectFile, notify]
  );

  // Global Ctrl+V clipboard image paste anywhere in the studio
  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles = [];
      for (const item of items) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            const ext = file.type.split('/')[1]?.replace('jpeg', 'jpg') || 'png';
            const renamed = new File(
              [file],
              file.name && file.name !== 'image.png' ? file.name : `Clipboard_Asset_${Date.now()}.${ext}`,
              { type: file.type }
            );
            imageFiles.push(renamed);
          }
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        handleFiles(imageFiles, 'Clipboard');
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFiles]);

  // Close inspect modal on Escape
  useEffect(() => {
    if (!inspectModalAssetId) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setInspectModalAssetId('');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectModalAssetId]);

  const handleSelectAssetForPalette = useCallback(
    (asset) => {
      if (!asset) return;
      setActiveAssetId(asset.id);
      extractPaletteFromSrc(asset.src, asset.name);
      notify(`Extracted dominant brand palette from ${asset.name}`);
    },
    [extractPaletteFromSrc, notify]
  );

  const handleRemoveAsset = useCallback(
    (assetId, assetName) => {
      setAssets((prev) => {
        const next = prev.filter((x) => x.id !== assetId);
        if (activeAssetId === assetId) {
          const fallbackNext = next[0];
          setActiveAssetId(fallbackNext?.id || '');
          if (fallbackNext?.src) {
            extractPaletteFromSrc(fallbackNext.src, fallbackNext.name);
          } else {
            setPaletteSourceName('Custom Brand Palette');
          }
        }
        return next;
      });
      if (inspectModalAssetId === assetId) setInspectModalAssetId('');
      notify(`Removed ${assetName || 'asset'} from intake queue`);
    },
    [activeAssetId, extractPaletteFromSrc, inspectModalAssetId, notify]
  );

  const handleStartBlankIntake = () => {
    setAssets([]);
    setActiveAssetId('');
    setInspectModalAssetId('');
    setKickoff({ ...BLANK_KICKOFF });
    setActivePresetId('custom-blank');
    setPaletteSourceName('Custom Brand Palette (Blank Intake)');
    notify('Started Blank Client Intake — drop or Ctrl+V your client files now.');
  };

  const handleResetDemo = () => {
    const demoAssets = buildInitialDemoAssets();
    setBrand({ ...DEFAULT_AGENCY_BRAND });
    setKickoff({ ...B2B_KICKOFF_PRESETS[0].kickoff });
    setActivePresetId(B2B_KICKOFF_PRESETS[0].id);
    setStandardId('print_300');
    setAssets(demoAssets);
    setActiveAssetId(demoAssets[0]?.id || '');
    setInspectModalAssetId('');
    if (demoAssets[0]?.src) {
      extractPaletteFromSrc(demoAssets[0].src, demoAssets[0].name);
    }
    notify('Restored clean luxury demo intake queue & default Horology preset.');
  };

  const handleApplyKickoffPreset = (preset) => {
    setActivePresetId(preset.id);
    setKickoff({ ...preset.kickoff });
    notify(`Loaded B2B Kickoff Preset: ${preset.label}`);
  };

  const handleAddV10Sample = (item) => {
    if (!item?.src) return;
    const img = new Image();
    if (/^https?:\/\//i.test(item.src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      const hasAlpha = inspectImageAlpha(img);
      const extracted = extractPaletteFromImage(img);
      const cleanLabel = `${item.label.replace(/\s+/g, '_')}.webp`;
      if (extracted.length >= 3) {
        setPalette(extracted);
        setPaletteSourceName(cleanLabel);
      }
      const natW = img.naturalWidth || 2400;
      const natH = img.naturalHeight || 1600;
      const next = {
        id: `v10-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: cleanLabel,
        src: item.src,
        role: 'hero',
        width: natW,
        height: natH,
        bytes: Math.round(natW * natH * 0.28),
        hasAlpha,
        hasExif: false,
        exifMarkers: [],
        isV10Stock: true,
        bundle: item.bundle || 'V10 Luxury Clean Vault',
        statusOverride: 'auto',
        customInstruction: '',
      };
      setAssets((prev) => [next, ...prev]);
      setActiveAssetId(next.id);
      notify(`Loaded & inspected ${item.label} from V10 Clean Archive`);
    };
    img.src = item.src;
  };

  const handleUpdateSwatchColor = (idx, nextHex) => {
    const updated = buildSwatchFromHex(nextHex);
    setPalette((prev) => prev.map((sw, i) => (i === idx ? updated : sw)));
    setPaletteSourceName((cur) => (cur.includes('(Edited)') ? cur : `${cur} (Edited)`));
  };

  const handleAddCustomSwatch = (hex = '#D4AF37') => {
    const swatch = buildSwatchFromHex(hex);
    setPalette((prev) => [...prev, swatch]);
    notify(`Added custom brand swatch ${swatch.hex}`);
  };

  const handleRemoveSwatch = (idx) => {
    setPalette((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const buildCssTokensText = useCallback(() => {
    const agencyLabel = brand.enabled && brand.agencyName ? brand.agencyName : 'V10 Client Onboarding Validator';
    const clientLabel = kickoff.clientBrand || 'Client Brand';
    return [
      `/* ${clientLabel} — Brand Color Tokens (${agencyLabel}) */`,
      `/* Source: ${paletteSourceName} */`,
      ':root {',
      ...palette.map((p, i) => `  --brand-color-${i + 1}: ${p.hex}; /* ${p.rgb} | ${p.cmyk} */`),
      '}',
      '',
    ].join('\n');
  }, [brand, kickoff.clientBrand, palette, paletteSourceName]);

  const handleCopyCssTokens = () => {
    const css = buildCssTokensText();
    navigator.clipboard?.writeText(css).catch(() => {});
    setCopiedTokens(true);
    setTimeout(() => setCopiedTokens(false), 2000);
    notify('Copied CSS / Brand Palette Tokens to clipboard!');
  };

  const buildRemediationSummaryText = useCallback(() => {
    const agencyName = brand.enabled && brand.agencyName ? brand.agencyName : 'Production Onboarding Desk';
    const agencyEmail = brand.enabled && brand.email ? brand.email : '';
    const clientName = kickoff.clientBrand || 'Client Team';
    const campaign = kickoff.campaignName || 'Upcoming Production Kickoff';

    const passedList = evaluatedAssets.filter((a) => a.grade.bucket === 'VERIFIED MASTER');
    const warnList = evaluatedAssets.filter((a) => a.grade.bucket === 'WARNING');
    const rejectedList = evaluatedAssets.filter((a) => a.grade.bucket === 'REJECTED');

    const lines = [
      `SUBJECT: Client Asset Intake Audit — ${clientName} (${campaign})`,
      `FROM: ${agencyName}${agencyEmail ? ` <${agencyEmail}>` : ''}`,
      `VALIDATION STANDARD: ${activeStandard.label} | Print Width Target: ${kickoff.targetPrintInches}"`,
      `SUMMARY: ${passedList.length} Verified Masters · ${warnList.length} Warnings · ${rejectedList.length} Action Required (Rejected)`,
      '',
    ];

    if (rejectedList.length > 0) {
      lines.push('❌ ACTION REQUIRED — PLEASE RE-UPLOAD THE FOLLOWING ASSETS:');
      rejectedList.forEach((a, i) => {
        lines.push(`${i + 1}. ${a.name} (${a.width}×${a.height}px, ${a.role.toUpperCase()})`);
        lines.push(`   Status: ${a.grade.status}`);
        lines.push(`   Required Fix: ${a.grade.fixInstructions}`);
      });
      lines.push('');
    }

    if (warnList.length > 0) {
      lines.push('⚠️ ADVISORIES / WARNINGS (CONFIRM BEFORE PRODUCTION):');
      warnList.forEach((a, i) => {
        lines.push(`${i + 1}. ${a.name} (${a.width}×${a.height}px, ${a.grade.effectiveDpi} DPI @ ${kickoff.targetPrintInches}")`);
        lines.push(`   Note: ${a.grade.fixInstructions}`);
      });
      lines.push('');
    }

    if (passedList.length > 0) {
      lines.push('✅ VERIFIED MASTERS (CLEARED FOR PRODUCTION):');
      passedList.forEach((a, i) => {
        lines.push(`${i + 1}. ${a.name} — ${a.width}×${a.height}px (${a.aspect}, ${a.grade.effectiveDpi} DPI)`);
      });
      lines.push('');
    }

    lines.push(`🎨 EXTRACTED BRAND PALETTE (${paletteSourceName}):`);
    palette.forEach((sw, i) => {
      lines.push(`  • Swatch ${i + 1}: ${sw.hex} | ${sw.rgb} | ${sw.cmyk}`);
    });
    lines.push('');
    lines.push(`Target Launch Date: ${kickoff.launchDate || 'TBD'} | Markets: ${kickoff.targetMarkets || 'TBD'}`);
    return lines.join('\n');
  }, [activeStandard.label, brand, evaluatedAssets, kickoff, palette, paletteSourceName]);

  const handleCopyRemediationSummary = () => {
    const summary = buildRemediationSummaryText();
    navigator.clipboard?.writeText(summary).catch(() => {});
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2200);
    notify('Copied Client Remediation Summary (ready for Email / Slack)!');
  };

  const buildCertificatePdfBlob = async () => {
    const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
    const logoJpeg =
      brand.enabled && brand.logoDataUrl
        ? await imageUrlToPdfJpeg(brand.logoDataUrl, 160, 160, 0.92, '#090b10')
        : null;
    const accent = brand.enabled && brand.accentColor ? brand.accentColor : '#10B981';

    drawAgencyPdfHeader(pdf, brand, {
      title: 'CLIENT ONBOARDING & ASSET INTAKE AUDIT CERTIFICATE',
      subtitle: `${activeStandard.shortLabel.toUpperCase()} · PRINT TARGET ${kickoff.targetPrintInches}"`,
      docRef: `INTAKE-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
      logoJpeg,
      isProUnlocked,
    });

    let y = 112;
    pdf.rect(40, y, 515, 76, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.7 });
    pdf.text('KICKOFF ENGAGEMENT BRIEF', 52, y + 16, { size: 8, font: 'F2', color: '#64748b' });
    pdf.text(`${kickoff.clientBrand || 'Custom Client'}  —  ${kickoff.campaignName || 'Client Asset Intake'}`, 52, y + 32, { size: 10.5, font: 'F2', color: '#0f172a' });
    pdf.text(`Stakeholder: ${kickoff.contactName || 'TBD'} (${kickoff.contactEmail || 'TBD'})  |  Launch Target: ${kickoff.launchDate || 'TBD'}`, 52, y + 48, { size: 8.2, font: 'F1', color: '#334155' });
    pdf.text(`Target Markets: ${(kickoff.targetMarkets || 'Global').slice(0, 42)}  |  Standard: ${activeStandard.shortLabel}`, 52, y + 63, { size: 8, font: 'F1', color: '#475569' });
    y += 90;

    // Summary KPIs
    const kpis = [
      ['VERIFIED MASTERS', String(counts.verified), '#059669', '#ecfdf5'],
      ['WARNINGS', String(counts.warning), '#d97706', '#fffbeb'],
      ['REJECTED ASSETS', String(counts.rejected), '#dc2626', '#fef2f2'],
      ['PALETTE SWATCHES', String(palette.length), '#0f172a', '#f1f5f9'],
    ];
    kpis.forEach(([lbl, val, fg, bg], i) => {
      const x = 40 + i * 131;
      pdf.rect(x, y, 122, 46, { fill: bg, stroke: '#cbd5e1', lineWidth: 0.5 });
      pdf.text(lbl, x + 10, y + 16, { size: 7, font: 'F2', color: '#475569' });
      pdf.text(val, x + 10, y + 36, { size: 16, font: 'F2', color: fg });
    });
    y += 60;

    // Extracted Brand Palette
    pdf.text(`EXTRACTED BRAND COLOR MATRIX (${paletteSourceName.slice(0, 46)})`, 40, y, { size: 8.8, font: 'F2', color: '#0f172a' });
    y += 10;
    const shownSwatches = palette.slice(0, 5);
    shownSwatches.forEach((sw, i) => {
      const x = 40 + i * 104;
      pdf.rect(x, y, 96, 26, { fill: sw.hex, stroke: '#cbd5e1', lineWidth: 0.6 });
      pdf.text(sw.hex, x, y + 38, { size: 8.5, font: 'F2', color: '#0f172a' });
      pdf.text(sw.cmyk, x, y + 49, { size: 6.8, font: 'F1', color: '#475569' });
    });
    y += 66;

    // Asset Inspection Ledger
    pdf.text(`ASSET TECHNICAL VALIDATION LEDGER (${evaluatedAssets.length} FILES)`, 40, y, { size: 9, font: 'F2', color: '#0f172a' });
    y += 10;
    pdf.rect(40, y, 515, 20, { fill: '#0f172a' });
    pdf.text('FILENAME & ROLE', 48, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('GEOMETRY / DPI', 238, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('ALPHA / EXIF', 350, y + 13, { size: 7.5, font: 'F2', color: '#ffffff' });
    pdf.text('GRADE', 545, y + 13, { size: 7.5, font: 'F2', color: accent, align: 'right' });
    y += 20;

    if (evaluatedAssets.length === 0) {
      pdf.rect(40, y, 515, 30, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.5 });
      pdf.text('No client assets currently queued in this intake audit.', 48, y + 18, { size: 8.2, font: 'F1', color: '#64748b' });
      y += 34;
    } else {
      evaluatedAssets.forEach((a, idx) => {
        if (y > 700) {
          pdf.addPage('#ffffff');
          drawAgencyPdfHeader(pdf, brand, {
            title: 'ASSET INTAKE AUDIT LEDGER (CONTINUED)',
            subtitle: kickoff.clientBrand || 'Client Intake',
            docRef: 'INTAKE-CERT',
            logoJpeg,
            isProUnlocked,
          });
          y = 114;
        }
        const rowH = 46;
        pdf.rect(40, y, 515, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.4 });
        const gradeColor =
          a.grade.bucket === 'VERIFIED MASTER' ? '#059669' : a.grade.bucket === 'WARNING' ? '#d97706' : '#dc2626';
        pdf.text(a.name.slice(0, 32), 48, y + 13, { size: 8.2, font: 'F2', color: '#0f172a' });
        pdf.text(`${a.role.toUpperCase()}  |  ${formatBytes(a.bytes)}  |  ${a.aspect}`, 48, y + 24, { size: 7, font: 'F1', color: '#64748b' });
        pdf.text(`${a.width}x${a.height}px (${a.grade.effectiveDpi} DPI)`, 238, y + 14, { size: 7.8, font: 'F1', color: '#1e293b' });
        pdf.text(`Alpha: ${a.hasAlpha ? 'YES' : 'NO'} | EXIF: ${a.hasExif ? 'FOUND' : 'CLEAN'}`, 350, y + 14, { size: 7.5, font: 'F1', color: '#334155' });
        pdf.text(a.grade.status, 545, y + 14, { size: 7.3, font: 'F2', color: gradeColor, align: 'right' });
        pdf.text(`Note: ${a.grade.fixInstructions.slice(0, 94)}`, 48, y + 37, { size: 7, font: 'F1', color: '#475569' });
        y += rowH;
      });
    }

    if (y < 700 && (kickoff.toneAndGuardrails || kickoff.deliverables)) {
      y += 14;
      pdf.rect(40, y, 515, 64, { fill: '#090b10', stroke: accent, lineWidth: 0.9 });
      pdf.text('CREATIVE GUARDRAILS, DELIVERABLES & BRAND TONE', 52, y + 16, { size: 8, font: 'F2', color: accent });
      pdf.paragraph(
        kickoff.toneAndGuardrails || kickoff.deliverables || 'Production guardrails pending client confirmation.',
        52,
        y + 30,
        { size: 8, leading: 11, maxChars: 88, color: '#e2e8f0' }
      );
    }

    return pdf.buildBlob();
  };

  const handleExportPdf = async () => {
    setBusy(true);
    try {
      const blob = await buildCertificatePdfBlob();
      const safeSlug = (kickoff.clientBrand || 'Client-Intake').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'Client-Intake';
      triggerDownload(blob, `${safeSlug}-Intake-Audit-Certificate.pdf`);
      notify('Exported White-Label Intake Audit Certificate Vector PDF');
    } catch (err) {
      console.error(err);
      notify('PDF export error');
    } finally {
      setBusy(false);
    }
  };

  const handleExportZip = async () => {
    setBusy(true);
    try {
      const files = {};
      const pdfBlob = await buildCertificatePdfBlob();
      files['00-Intake-Audit-Certificate.pdf'] = new Uint8Array(await pdfBlob.arrayBuffer());
      files['01-kickoff-questionnaire.json'] = strToU8(
        JSON.stringify(
          {
            schema: 'v10-onboarding-validator-v2',
            exportedAt: new Date().toISOString(),
            agencyBrand: brand.enabled ? {
              agencyName: brand.agencyName,
              tagline: brand.tagline,
              email: brand.email,
              website: brand.website,
              accentColor: brand.accentColor,
              hasCustomLogo: Boolean(brand.logoDataUrl),
            } : { enabled: false },
            validationStandard: activeStandard,
            kickoff,
            paletteSourceName,
            palette,
            summary: counts,
          },
          null,
          2
        )
      );
      files['02-brand-palette-tokens.css'] = strToU8(buildCssTokensText());
      files['03-client-remediation-summary.txt'] = strToU8(buildRemediationSummaryText());

      const manifestLines = evaluatedAssets.map(
        (a) =>
          `${a.name} | ${a.width}x${a.height}px | ${a.grade.effectiveDpi} DPI | Alpha:${a.hasAlpha} | EXIF:${a.hasExif} | ${a.grade.status}\n  Instruction: ${a.grade.fixInstructions}`
      );
      files['04-asset-validation-log.txt'] = strToU8(manifestLines.join('\n\n') || 'No assets queued.');

      // Include Agency Logo in white-label branding folder when uploaded
      if (brand.enabled && brand.logoDataUrl) {
        const logoJpeg = await imageUrlToPdfJpeg(brand.logoDataUrl, 512, 512, 0.94, '#090b10');
        if (logoJpeg?.bytes) {
          files['agency-branding/agency-logo.jpg'] = logoJpeg.bytes;
        }
      }

      // Re-render sanitized sRGB copies of each image into the intake pack
      for (let i = 0; i < evaluatedAssets.length; i++) {
        const a = evaluatedAssets[i];
        const jpeg = await imageUrlToPdfJpeg(a.src, 1920, 1920, 0.92);
        if (jpeg?.bytes) {
          const folder = a.grade.bucket === 'VERIFIED MASTER' ? 'verified-masters' : 'needs-client-fix';
          const cleanName = a.name.replace(/\.[^.]+$/, '') + '.jpg';
          files[`assets/${folder}/${String(i + 1).padStart(2, '0')}-${cleanName}`] = jpeg.bytes;
        }
      }

      const zipped = zipSync(files, { level: 6 });
      const blob = new Blob([zipped], { type: 'application/zip' });
      const safeSlug = (kickoff.clientBrand || 'Client-Intake').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'Client-Intake';
      triggerDownload(blob, `${safeSlug}-Validated-Intake-Pack.zip`);
      notify('Exported 1-Click Validated Production Intake .ZIP Pack');
    } catch (err) {
      console.error(err);
      notify('ZIP generation error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            schema: 'v10-onboarding-validator-v2',
            savedAt: new Date().toISOString(),
            brand,
            kickoff,
            activePresetId,
            standardId,
            palette,
            paletteSourceName,
            activeAssetId,
            assets,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const safeSlug = (kickoff.clientBrand || 'Client-Intake').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'Client-Intake';
    triggerDownload(blob, `${safeSlug}-onboarding.v10.json`);
    notify('Saved Onboarding Intake Project (.JSON)');
  };

  const handleLoadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.brand) setBrand({ ...DEFAULT_AGENCY_BRAND, ...parsed.brand });
        if (parsed.kickoff) setKickoff({ ...BLANK_KICKOFF, ...parsed.kickoff });
        if (parsed.activePresetId) setActivePresetId(parsed.activePresetId);
        if (parsed.standardId && VALIDATION_STANDARDS.some((s) => s.id === parsed.standardId)) {
          setStandardId(parsed.standardId);
        }
        if (Array.isArray(parsed.palette) && parsed.palette.length > 0) setPalette(parsed.palette);
        if (typeof parsed.paletteSourceName === 'string') setPaletteSourceName(parsed.paletteSourceName);
        if (Array.isArray(parsed.assets)) {
          setAssets(parsed.assets);
          setActiveAssetId(parsed.activeAssetId || parsed.assets[0]?.id || '');
        }
        notify('Loaded Onboarding Project (.JSON)');
      } catch {
        notify('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#101d28_0%,#07090e_62%)] min-w-0 overflow-x-hidden">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5 space-y-5 min-w-0">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-black text-xs shadow-2xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <WhiteLabelAgencyBar
          brand={brand}
          onChange={setBrand}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
        />

        {/* Top KPI + Actions Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 min-w-0">
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Verified Masters</div>
            <div className="text-3xl font-black text-white mt-1" data-v10-kpi-verified={counts.verified}>{counts.verified}</div>
            <div className="text-[10px] text-zinc-400">Cleared for production</div>
          </div>
          <div className="rounded-2xl border border-amber-500/35 bg-amber-950/20 p-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">Warnings</div>
            <div className="text-3xl font-black text-white mt-1" data-v10-kpi-warning={counts.warning}>{counts.warning}</div>
            <div className="text-[10px] text-zinc-400">DPI / Resolution / EXIF</div>
          </div>
          <div className="rounded-2xl border border-rose-500/35 bg-rose-950/20 p-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-rose-400">Rejected</div>
            <div className="text-3xl font-black text-white mt-1" data-v10-kpi-rejected={counts.rejected}>{counts.rejected}</div>
            <div className="text-[10px] text-zinc-400">Low-Res / No Alpha</div>
          </div>
          <div className="col-span-2 rounded-2xl border border-white/10 bg-[#0d1119] p-4 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                <ScanSearch className="w-3.5 h-3.5" />
                Intake Export &amp; Client Actions
                {lastSavedAt && (
                  <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-400/25 text-[9px] text-emerald-300 font-semibold normal-case tracking-normal">
                    Auto-Saved {lastSavedAt}
                  </span>
                )}
              </span>
              <V10StockMasterBadge src={selectedSrc} compact />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleExportZip}
                className="flex-1 min-w-[165px] py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileArchive className="w-4 h-4 shrink-0" />
                <span>{busy ? 'Packing...' : 'Export Intake .ZIP Pack'}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleExportPdf}
                className="py-2 px-3 rounded-xl bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black border border-amber-400/40 font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Audit Cert PDF</span>
              </button>
              <button
                type="button"
                onClick={handleCopyRemediationSummary}
                title="Copy Client Remediation Summary for Email or Slack"
                className={`py-2 px-3 rounded-xl border font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                  copiedSummary
                    ? 'bg-emerald-400 text-black border-emerald-300'
                    : 'bg-sky-500/15 hover:bg-sky-400 text-sky-200 hover:text-black border-sky-400/35'
                }`}
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                <span>{copiedSummary ? 'Copied Summary!' : 'Copy Email / Slack'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveJson}
                title="Save Onboarding Intake (.JSON)"
                className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5 text-emerald-400" />
                <span>Save .JSON</span>
              </button>
              <input ref={jsonInputRef} type="file" accept=".json" onChange={handleLoadJson} className="hidden" />
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                title="Load Onboarding Intake (.JSON)"
                className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>Load .JSON</span>
              </button>
            </div>
          </div>
        </div>

        {/* Studio Intake Mode & Target Validation Standard Bar */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1119]/95 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-v10-blank-intake-btn="true"
              onClick={handleStartBlankIntake}
              className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
            >
              <FilePlus2 className="w-3.5 h-3.5 shrink-0" />
              <span>+ Start Blank Client Intake (Clear Sample Queue)</span>
            </button>
            <button
              type="button"
              data-v10-reset-demo-btn="true"
              onClick={handleResetDemo}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 hover:text-white font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>↺ Reset Demo</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2" data-v10-validation-standards="true">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1 mr-1">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              Target Standard:
            </span>
            {VALIDATION_STANDARDS.map((std) => {
              const active = std.id === standardId;
              return (
                <button
                  key={std.id}
                  type="button"
                  data-v10-standard-btn={std.id}
                  onClick={() => {
                    setStandardId(std.id);
                    notify(`Recalculated all queued files against ${std.label}`);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[10.5px] font-black transition-all cursor-pointer border ${
                    active
                      ? 'bg-cyan-400 text-black border-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.3)]'
                      : 'bg-black/45 text-zinc-300 border-white/10 hover:text-white hover:border-cyan-400/40'
                  }`}
                >
                  {std.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          {/* Left 7 Cols: Drop Gate + Dominant Palette + Audited Files */}
          <div className="xl:col-span-7 space-y-5 min-w-0">
            {/* Drag & Drop + Ctrl+V Intake Gate */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFiles(e.dataTransfer.files, 'Drag & Drop');
              }}
              className={`rounded-2xl border-2 border-dashed p-5 sm:p-6 text-center transition-all ${
                dragOver
                  ? 'border-emerald-400 bg-emerald-500/15 scale-[1.005]'
                  : 'border-white/15 bg-[#0d1119]/90 hover:border-emerald-400/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/svg+xml,image/*"
                onChange={(e) => {
                  handleFiles(e.target.files, 'File Picker');
                  e.target.value = '';
                }}
                className="hidden"
              />
              <div className="flex flex-col items-center gap-2">
                <span className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-400">
                  <Upload className="w-6 h-6" />
                </span>
                <h1 className="text-base font-black text-white">
                  Drop Client Brand Assets Here (Batch Upload or Press Ctrl+V Anywhere)
                </h1>
                <p className="text-xs text-zinc-400 max-w-xl">
                  100% browser-local preflight against <strong className="text-cyan-300">{activeStandard.label}</strong>: checks dimensions, effective DPI, PNG/SVG alpha transparency, aspect ratio &amp; residual EXIF metadata — and extracts dominant HEX / RGB / CMYK swatches.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Select Multiple Client Files (PNG / JPG / WebP / SVG)
                  </button>
                  <span className="px-2.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-[10.5px] font-bold text-cyan-200">
                    Ctrl+V Clipboard Paste Ready
                  </span>
                  <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-[11px] text-zinc-300">
                    <span>Print Width Target (in):</span>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={kickoff.targetPrintInches}
                      onChange={(e) => setKickoff((k) => ({ ...k, targetPrintInches: Math.max(1, Number(e.target.value || 1)) }))}
                      className="w-12 bg-transparent text-amber-300 font-black text-right outline-none"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Auto-Extracted Dominant Brand Palette */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                    <Palette className="w-4 h-4 shrink-0" />
                    <span>Auto-Extracted Dominant Brand Palette (HEX · RGB · CMYK)</span>
                  </h2>
                  <p className="text-[10.5px] text-zinc-400 mt-0.5 truncate" data-v10-palette-source="true">
                    Active Source File: <strong className="text-emerald-300">{paletteSourceName}</strong> · Click any asset below to re-extract
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    ref={customColorInputRef}
                    type="color"
                    defaultValue="#D4AF37"
                    onChange={(e) => handleAddCustomSwatch(e.target.value)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddCustomSwatch('#D4AF37')}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[10px] font-black uppercase tracking-wider text-zinc-200 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-amber-400" />
                    <span>Add Brand Color</span>
                  </button>
                  <button
                    type="button"
                    data-v10-copy-css-tokens="true"
                    onClick={handleCopyCssTokens}
                    className={`px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                      copiedTokens
                        ? 'bg-emerald-400 text-black border-emerald-300'
                        : 'bg-amber-400/15 hover:bg-amber-400 text-amber-200 hover:text-black border-amber-400/40'
                    }`}
                  >
                    {copiedTokens ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedTokens ? 'Copied CSS Tokens!' : 'Copy CSS / Brand Palette Tokens'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {palette.map((sw, idx) => {
                  const hexCopied = copiedKey === `hex-${idx}`;
                  const rgbCopied = copiedKey === `rgb-${idx}`;
                  const cmykCopied = copiedKey === `cmyk-${idx}`;
                  return (
                    <div
                      key={`sw-${idx}`}
                      className="rounded-xl border border-white/10 bg-black/45 overflow-hidden flex flex-col hover:border-amber-400/50 transition-colors"
                    >
                      <div
                        className="h-14 w-full border-b border-white/10 relative group"
                        style={{ backgroundColor: sw.hex }}
                      >
                        <label
                          title="Fine-tune brand color"
                          className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 hover:bg-black text-[9px] font-bold text-white border border-white/20 cursor-pointer flex items-center gap-1"
                        >
                          <span>Tune</span>
                          <input
                            type="color"
                            value={sw.hex}
                            onChange={(e) => handleUpdateSwatchColor(idx, e.target.value)}
                            className="w-3 h-3 p-0 border-0 bg-transparent cursor-pointer"
                          />
                        </label>
                        {palette.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSwatch(idx)}
                            title="Remove swatch"
                            className="absolute top-1.5 right-1.5 p-1 rounded bg-black/70 hover:bg-rose-500 text-zinc-200 hover:text-white transition-colors cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                      <div className="p-2 space-y-1.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-[11px] font-mono font-black text-white">{sw.hex}</div>
                          <div className="text-[9px] font-mono text-zinc-400 truncate">{sw.rgb}</div>
                          <div className="text-[9px] font-mono text-amber-300/90 truncate">{sw.cmyk}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1 pt-1 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(sw.hex).catch(() => {});
                              flashCopyKey(`hex-${idx}`);
                              notify(`Copied HEX ${sw.hex}`);
                            }}
                            className={`py-1 rounded text-[8.5px] font-black uppercase transition-colors cursor-pointer ${
                              hexCopied
                                ? 'bg-emerald-400 text-black'
                                : 'bg-white/5 hover:bg-amber-400 text-zinc-200 hover:text-black'
                            }`}
                          >
                            {hexCopied ? 'Copied!' : 'HEX'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(sw.rgb).catch(() => {});
                              flashCopyKey(`rgb-${idx}`);
                              notify(`Copied ${sw.rgb}`);
                            }}
                            className={`py-1 rounded text-[8.5px] font-black uppercase transition-colors cursor-pointer ${
                              rgbCopied
                                ? 'bg-emerald-400 text-black'
                                : 'bg-white/5 hover:bg-amber-400 text-zinc-200 hover:text-black'
                            }`}
                          >
                            {rgbCopied ? 'Copied!' : 'RGB'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(sw.cmyk).catch(() => {});
                              flashCopyKey(`cmyk-${idx}`);
                              notify(`Copied ${sw.cmyk}`);
                            }}
                            className={`py-1 rounded text-[8.5px] font-black uppercase transition-colors cursor-pointer ${
                              cmykCopied
                                ? 'bg-emerald-400 text-black'
                                : 'bg-white/5 hover:bg-amber-400 text-zinc-200 hover:text-black'
                            }`}
                          >
                            {cmykCopied ? 'Copied!' : 'CMYK'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Asset Grading Queue */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-white">
                  Live Asset Grading Queue ({evaluatedAssets.length} {evaluatedAssets.length === 1 ? 'File' : 'Files'})
                </h2>
                <span className="text-[10px] text-zinc-400">
                  Click any file to extract its brand palette · Edit remediation notes inline
                </span>
              </div>

              {evaluatedAssets.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-black/35 p-8 text-center space-y-3">
                  <p className="text-sm font-bold text-white">Blank Client Intake Queue Ready</p>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto">
                    Drop client PNG/JPG/WebP/SVG files above, press <strong className="text-cyan-300">Ctrl+V</strong> to paste from clipboard, or pick clean luxury scenes from the V10 Archive on the right.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Upload Client Files
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-bold text-xs uppercase tracking-wider cursor-pointer"
                    >
                      ↺ Restore Clean Demo Batch
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {evaluatedAssets.map((a) => {
                    const isPass = a.grade.bucket === 'VERIFIED MASTER';
                    const isWarn = a.grade.bucket === 'WARNING';
                    const isActive = activeAsset?.id === a.id;
                    return (
                      <div
                        key={a.id}
                        data-v10-queue-item={a.id}
                        onClick={() => handleSelectAssetForPalette(a)}
                        className={`rounded-xl border p-3.5 flex flex-col sm:flex-row gap-3.5 min-w-0 transition-all cursor-pointer ${
                          isActive
                            ? 'ring-2 ring-amber-400/70 shadow-[0_0_24px_rgba(245,158,11,0.14)]'
                            : 'hover:border-white/25'
                        } ${
                          isPass
                            ? 'border-emerald-500/35 bg-emerald-950/10'
                            : isWarn
                            ? 'border-amber-500/35 bg-amber-950/10'
                            : 'border-rose-500/45 bg-rose-950/15'
                        }`}
                      >
                        {/* Thumbnail + Zoom Inspector trigger */}
                        <div className="relative w-full sm:w-32 h-28 rounded-lg overflow-hidden bg-black/70 border border-white/10 shrink-0 group">
                          <img src={a.src} alt={a.name} className="w-full h-full object-cover" />
                          {isActive && (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-400 text-black text-[8px] font-black uppercase tracking-wider shadow">
                              Palette Src
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setInspectModalAssetId(a.id);
                            }}
                            title="Quick Zoom & Dimension Inspector"
                            className="absolute bottom-1.5 right-1.5 px-1.5 py-1 rounded-md bg-black/80 hover:bg-cyan-400 text-white hover:text-black border border-white/20 text-[9px] font-black flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <ZoomIn className="w-3 h-3" />
                            <span>Inspect</span>
                          </button>
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-black text-white truncate flex items-center gap-1.5">
                                <span className="truncate">{a.name}</span>
                              </div>
                              <div className="text-[10px] font-mono text-zinc-400">
                                {a.width}×{a.height}px · {a.aspect} · {formatBytes(a.bytes)} · {a.grade.effectiveDpi} DPI @ {kickoff.targetPrintInches}&quot;
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${
                                  isPass
                                    ? 'bg-emerald-400 text-black'
                                    : isWarn
                                    ? 'bg-amber-400 text-black'
                                    : 'bg-rose-500 text-white'
                                }`}
                              >
                                {isPass ? (
                                  <ShieldCheck className="w-3 h-3" />
                                ) : isWarn ? (
                                  <AlertTriangle className="w-3 h-3" />
                                ) : (
                                  <XCircle className="w-3 h-3" />
                                )}
                                {a.grade.status}
                              </span>
                              <button
                                type="button"
                                data-v10-remove-asset={a.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveAsset(a.id, a.name);
                                }}
                                title="Remove file from queue"
                                className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500 border border-rose-400/35 text-rose-200 hover:text-white text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>

                          {/* Role, Manual Status Override, Alpha, EXIF, Max Print */}
                          <div
                            className="flex flex-wrap items-center gap-1.5 text-[10px]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <select
                              value={a.role}
                              onChange={(e) =>
                                setAssets((prev) =>
                                  prev.map((x) => (x.id === a.id ? { ...x, role: e.target.value } : x))
                                )
                              }
                              className="px-2 py-0.5 rounded bg-black/60 border border-white/10 text-zinc-200 font-bold outline-none cursor-pointer"
                            >
                              <option value="hero">Role: Hero Visual</option>
                              <option value="logo">Role: Brand Logo (Requires Alpha)</option>
                              <option value="print">Role: 300 DPI Print Master</option>
                            </select>

                            <select
                              value={a.statusOverride || 'auto'}
                              aria-label="Manual status override"
                              onChange={(e) =>
                                setAssets((prev) =>
                                  prev.map((x) => (x.id === a.id ? { ...x, statusOverride: e.target.value } : x))
                                )
                              }
                              className={`px-2 py-0.5 rounded border font-bold outline-none cursor-pointer ${
                                a.grade.isOverridden
                                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                                  : 'bg-black/60 border-white/10 text-zinc-300'
                              }`}
                            >
                              <option value="auto">Grade: Auto ({a.grade.autoBucket})</option>
                              <option value="VERIFIED MASTER">Override: Verified</option>
                              <option value="WARNING">Override: Warning</option>
                              <option value="REJECTED">Override: Rejected</option>
                            </select>

                            <span
                              className={`px-2 py-0.5 rounded border ${
                                a.hasAlpha
                                  ? 'border-emerald-400/35 text-emerald-300 bg-emerald-500/10'
                                  : 'border-white/10 text-zinc-400 bg-white/5'
                              }`}
                            >
                              Alpha: {a.hasAlpha ? 'Transparent' : 'Opaque'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded border ${
                                a.hasExif
                                  ? 'border-amber-400/40 text-amber-300 bg-amber-500/10'
                                  : 'border-emerald-400/30 text-emerald-300 bg-emerald-500/10'
                              }`}
                            >
                              EXIF: {a.hasExif ? a.exifMarkers.join(', ') : '0 Residual EXIF'}
                            </span>
                            <span className="px-2 py-0.5 rounded border border-white/10 bg-white/5 text-zinc-300 font-mono">
                              Max 300 DPI: {a.grade.maxPrint300}
                            </span>
                          </div>

                          {/* Editable Client Instruction / Remediation Note */}
                          <div
                            className="p-2 rounded-lg bg-black/45 border border-white/10 space-y-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[10px] font-black uppercase tracking-wider ${
                                  isPass ? 'text-emerald-400' : isWarn ? 'text-amber-300' : 'text-rose-300'
                                }`}
                              >
                                Client Instruction / Remediation Note:
                              </span>
                              {a.customInstruction && a.customInstruction.trim() && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAssets((prev) =>
                                      prev.map((x) => (x.id === a.id ? { ...x, customInstruction: '' } : x))
                                    )
                                  }
                                  className="text-[9.5px] font-bold text-amber-300 hover:text-amber-200 cursor-pointer"
                                >
                                  ↺ Reset to Auto Note
                                </button>
                              )}
                            </div>
                            <input
                              type="text"
                              value={a.customInstruction || ''}
                              placeholder={a.grade.autoFixInstructions}
                              onChange={(e) =>
                                setAssets((prev) =>
                                  prev.map((x) => (x.id === a.id ? { ...x, customInstruction: e.target.value } : x))
                                )
                              }
                              className="w-full px-2 py-1 rounded bg-black/55 border border-white/10 focus:border-emerald-400/60 text-[11px] text-zinc-100 placeholder:text-zinc-400 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Kickoff Questionnaire (4 B2B Presets) + Clean V10 Archive Picker (1,366+) */}
          <div className="xl:col-span-5 space-y-5 min-w-0">
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 space-y-3.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4" />
                  B2B Project Kickoff Questionnaire
                </h2>
                <span className="text-[10px] text-zinc-400">Auto-Saved · Bundled in .ZIP &amp; PDF</span>
              </div>

              {/* 4 Quick B2B Onboarding Presets */}
              <div className="space-y-1.5" data-v10-kickoff-presets="true">
                <div className="text-[9.5px] font-black uppercase tracking-widest text-amber-300/90 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Quick B2B Onboarding Presets</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {B2B_KICKOFF_PRESETS.map((preset) => {
                    const isSelected = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        data-v10-preset-btn={preset.id}
                        onClick={() => handleApplyKickoffPreset(preset)}
                        className={`px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-500/15 border-emerald-400/60 text-white'
                            : 'bg-black/45 border-white/10 text-zinc-300 hover:border-amber-400/40 hover:text-white'
                        }`}
                      >
                        <div className="text-[10.5px] font-black leading-tight truncate">{preset.label}</div>
                        <div className="text-[9px] text-zinc-400 truncate mt-0.5">
                          {preset.badge} · {preset.kickoff.clientBrand}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Client Brand</span>
                  <input
                    type="text"
                    value={kickoff.clientBrand}
                    placeholder="Enter Client Brand Name"
                    onChange={(e) => setKickoff((k) => ({ ...k, clientBrand: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Target Launch Date</span>
                  <input
                    type="date"
                    value={kickoff.launchDate}
                    onChange={(e) => setKickoff((k) => ({ ...k, launchDate: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-white outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Campaign / Project Name</span>
                <input
                  type="text"
                  value={kickoff.campaignName}
                  placeholder="e.g. Global Flagship Product Launch Q4"
                  onChange={(e) => setKickoff((k) => ({ ...k, campaignName: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-white placeholder:text-zinc-500 outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Primary Stakeholder</span>
                  <input
                    type="text"
                    value={kickoff.contactName}
                    placeholder="Client Decision Maker"
                    onChange={(e) => setKickoff((k) => ({ ...k, contactName: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Stakeholder Email</span>
                  <input
                    type="email"
                    value={kickoff.contactEmail}
                    placeholder="client@company.com"
                    onChange={(e) => setKickoff((k) => ({ ...k, contactEmail: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Required Deliverables</span>
                <input
                  type="text"
                  value={kickoff.deliverables}
                  placeholder="OOH Print, Paid Social, 3D Web Hero, Brand Book..."
                  onChange={(e) => setKickoff((k) => ({ ...k, deliverables: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-zinc-200 placeholder:text-zinc-500 outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Target Geographic Markets</span>
                  <input
                    type="text"
                    value={kickoff.targetMarkets}
                    placeholder="CH, UK, UAE, USA, JP..."
                    onChange={(e) => setKickoff((k) => ({ ...k, targetMarkets: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-zinc-200 placeholder:text-zinc-500 outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Competitor / Visual Refs</span>
                  <input
                    type="text"
                    value={kickoff.competitorRefs || ''}
                    placeholder="Benchmark luxury houses..."
                    onChange={(e) => setKickoff((k) => ({ ...k, competitorRefs: e.target.value }))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-zinc-200 placeholder:text-zinc-500 outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Creative Guardrails &amp; Brand Tone</span>
                <textarea
                  rows={3}
                  value={kickoff.toneAndGuardrails}
                  placeholder="Lighting, typography, color discipline, forbidden visual clichés..."
                  onChange={(e) => setKickoff((k) => ({ ...k, toneAndGuardrails: e.target.value }))}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-emerald-400/60 text-xs text-zinc-200 placeholder:text-zinc-500 outline-none resize-none"
                />
              </label>

              {/* Questionnaire Action Strip: Copy Client Remediation Summary */}
              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-v10-copy-remediation-btn="true"
                  onClick={handleCopyRemediationSummary}
                  className={`flex-1 py-2 px-3 rounded-xl border font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    copiedSummary
                      ? 'bg-emerald-400 text-black border-emerald-300'
                      : 'bg-sky-500/15 hover:bg-sky-400 text-sky-200 hover:text-black border-sky-400/35'
                  }`}
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedSummary
                      ? 'Copied Remediation Summary!'
                      : 'Copy Client Remediation Summary (Email / Slack)'}
                  </span>
                </button>
              </div>
            </div>

            {/* 1-Click Clean V10 Archive Sample Loader (1,366+ Clean Luxury Scenes — ZERO Plaques/Billboards) */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1119] p-5 min-w-0">
              <V10AssetPicker
                title={`1-Click Sample Intake from V10 Archive (${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Scenes)`}
                groups={CATALOG_GROUPS}
                itemFilter={isAdCampaignCleanScene}
                selectedSrc={selectedSrc}
                onSelect={handleAddV10Sample}
                searchPlaceholder="Search 1,366+ clean luxury scenes (Watches, Villas, Automotive, Culinary, Yachts...)"
                pageSize={24}
                columns={3}
                compact
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Asset Dimension & Zoom Inspector Modal */}
      {inspectModalAsset && (
        <div
          className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setInspectModalAssetId('')}
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-white/15 bg-[#0b0f17] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <Eye className="w-4 h-4" />
                  <span>Quick Asset Dimension &amp; Preflight Inspector</span>
                </div>
                <div className="text-sm font-black text-white truncate mt-0.5">{inspectModalAsset.name}</div>
              </div>
              <button
                type="button"
                onClick={() => setInspectModalAssetId('')}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              <div className="rounded-xl overflow-hidden border border-white/10 bg-black/80 flex items-center justify-center max-h-[46vh]">
                <img
                  src={inspectModalAsset.src}
                  alt={inspectModalAsset.name}
                  className="max-h-[46vh] w-auto object-contain"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-xl bg-black/50 border border-white/10 p-3">
                  <div className="text-[9.5px] uppercase text-zinc-400 font-bold">Pixel Geometry</div>
                  <div className="text-sm font-mono font-black text-white mt-0.5">
                    {inspectModalAsset.width} × {inspectModalAsset.height}px
                  </div>
                  <div className="text-[10px] text-zinc-400">Aspect {inspectModalAsset.aspect}</div>
                </div>
                <div className="rounded-xl bg-black/50 border border-white/10 p-3">
                  <div className="text-[9.5px] uppercase text-zinc-400 font-bold">Effective Density</div>
                  <div className="text-sm font-mono font-black text-amber-300 mt-0.5">
                    {inspectModalAsset.grade.effectiveDpi} DPI
                  </div>
                  <div className="text-[10px] text-zinc-400">Max 300 DPI: {inspectModalAsset.grade.maxPrint300}</div>
                </div>
                <div className="rounded-xl bg-black/50 border border-white/10 p-3">
                  <div className="text-[9.5px] uppercase text-zinc-400 font-bold">Alpha &amp; Weight</div>
                  <div className="text-sm font-black text-white mt-0.5">
                    {inspectModalAsset.hasAlpha ? 'Transparent' : 'Opaque'}
                  </div>
                  <div className="text-[10px] text-zinc-400">{formatBytes(inspectModalAsset.bytes)}</div>
                </div>
                <div className="rounded-xl bg-black/50 border border-white/10 p-3">
                  <div className="text-[9.5px] uppercase text-zinc-400 font-bold">EXIF / Metadata</div>
                  <div className={`text-sm font-black mt-0.5 ${inspectModalAsset.hasExif ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {inspectModalAsset.hasExif ? 'Detected' : 'Clean (0 Tags)'}
                  </div>
                  <div className="text-[10px] text-zinc-400 truncate">
                    {inspectModalAsset.hasExif ? inspectModalAsset.exifMarkers.join(', ') : 'Safe to publish'}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-black/45 border border-white/10 p-3.5 text-xs text-zinc-200">
                <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300 mb-1">
                  Active Grade ({activeStandard.label}) — {inspectModalAsset.grade.status}
                </div>
                <p className="leading-relaxed">{inspectModalAsset.grade.fixInstructions}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
