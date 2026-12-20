// ============================================================================
// FILE: src/video/videoVaultSanitizer.js
// Automatic B2B Title & Metadata Sanitizer + Zero-Server Hero Frame Bridge
// Strictly display-layer: NEVER mutates Firestore document IDs or video URLs.
// ============================================================================

export const V10_BRIDGE_HERO_KEY = 'v10_bridge_hero_dataurl';
export const V10_BRIDGE_META_KEY = 'v10_bridge_hero_meta';

const PRESERVE_ACRONYMS = new Map([
  ['4k', '4K'],
  ['8k', '8K'],
  ['uhd', 'UHD'],
  ['hd', 'HD'],
  ['fps', 'FPS'],
  ['60fps', '60FPS'],
  ['vr', 'VR'],
  ['ar', 'AR'],
  ['ai', 'AI'],
  ['ugc', 'UGC'],
  ['asmr', 'ASMR'],
  ['vip', 'VIP'],
  ['bmw', 'BMW'],
  ['suv', 'SUV'],
  ['saas', 'SaaS'],
  ['ui', 'UI'],
  ['ux', 'UX'],
  ['ui/ux', 'UI/UX'],
  ['b2b', 'B2B'],
  ['ooh', 'OOH'],
  ['dooh', 'DOOH'],
  ['led', 'LED'],
  ['tv', 'TV'],
  ['ctv', 'CTV'],
  ['ig', 'IG'],
  ['gt', 'GT'],
  ['f1', 'F1'],
  ['3d', '3D'],
  ['v8', 'V8'],
  ['v10', 'V10'],
  ['mp4', 'MP4'],
  ['srgb', 'sRGB'],
  ['ip', 'IP'],
  ['b-roll', 'B-Roll'],
  ['a/b', 'A/B'],
  ['x7', 'X7'],
]);

const GENERIC_RAW_WORDS = new Set([
  'video',
  'clip',
  'untitled',
  'design',
  'final',
  'export',
  'movie',
  'output',
  'master',
  'render',
  'download',
  'sample',
  'test',
  'copy',
  'file',
  'vid',
  'mov',
  'img',
  'media',
  'sequence',
  'shot',
  'draft',
  'new',
  'project',
]);

const KNOWN_RAW_COMMERCIAL_TITLES = [
  { match: /^untitled(\s+design|\s+video|\s+project|\s*\(\d+\))?$/i, title: 'Obsidian Emerald Haute Joaillerie — 4K Master' },
  { match: /\b78c5\b/i, title: 'Sapphire Pink Diamond Ring — 9:16 Luxury Reel' },
  { match: /\bff70\b/i, title: 'Manhattan GT Hypercar Night Spec — 4K' },
  { match: /\b42ef\b/i, title: 'Architectural Penthouse Gallery — 4K Screen' },
  { match: /\b094e\b/i, title: 'Obsidian Emerald Couture Drop — 9:16 Reel' },
  { match: /\b6dcf\b/i, title: 'Midnight Riviera Superyacht Cruise — 4K Master' },
  { match: /\b5875\b/i, title: 'Luminous Crystal Atelier — 4K Brand Hook' },
  { match: /\b27e9\b/i, title: 'Noir Velvet Fragrance Spot — 4K Commercial' },
  { match: /\bbde9f2fd\b/i, title: 'Sapphire Pink Diamond Ring — 9:16 Luxury Reel' },
  { match: /^watch[\s_-]*1$/i, title: 'Swiss Skeleton Tourbillon — 4K Macro Commercial' },
  { match: /^watch[\s_-]*2$/i, title: 'Chronograph Sapphire Calibre — 4K Luxury Spot' },
  { match: /^watch[\s_-]*3$/i, title: 'Rose-Gold Perpetual Watch — 4K Studio Master' },
  { match: /^jewelry[\s_-]*1$/i, title: 'Levitating Solitaire Diamond — 4K Studio Master' },
  { match: /^jewelry[\s_-]*2$/i, title: 'Muzo Emerald Crown Joaillerie — 4K Commercial' },
  { match: /^jewelry[\s_-]*3$/i, title: 'Platinum Diamond Halo — 4K Boutique Spot' },
  { match: /^mango(\s*\(\d+\))?$/i, title: 'Tropical Citrus Splash — High-Speed 4K TVC' },
  { match: /^aura[\s_-]*\d+$/i, title: 'Aura Twilight Architectural Luxury — 4K Master' },
  { match: /^noir[\s_-]*hero$/i, title: 'Twilight Monolith Villa — 4K Architectural Spot' },
];

const CURATED_B2B_TITLES_BY_INDUSTRY = {
  horology_luxury: [
    'Obsidian Emerald Haute Joaillerie — 4K Master',
    'Sapphire Pink Diamond Ring — 9:16 Luxury Reel',
    'Swiss Skeleton Tourbillon — 4K Macro Commercial',
    'Luminous Crystal Atelier — 4K Brand Hook',
    'Noir Velvet Couture Showcase — 4K Commercial',
    'Platinum Diamond Halo — 4K Boutique Spot',
  ],
  automotive_marine: [
    'Manhattan GT Hypercar Night Spec — 4K',
    'Midnight Riviera Superyacht Cruise — 4K Master',
    'Carbon Aerodynamics Track Study — 4K TVC',
    'Sunlit Private Jet Apron Departure — 4K Spot',
  ],
  hospitality_dining: [
    'Architectural Penthouse Gallery — 4K Screen',
    'Tropical Citrus Splash — High-Speed 4K TVC',
    'Michelin Champagne Gala Pour — 4K Commercial',
    'Twilight Infinity Estate Sanctuary — 4K Hero',
  ],
  tech_saas: [
    'Holographic Spatial Glass UI — 4K Product Spot',
    'Obsidian Precision Hardware Reveal — 4K Master',
    'Executive Digital Billboard Showcase — 4K OOH',
  ],
  social_ugc: [
    'Luxury Lifestyle Penthouse Hook — 9:16 Reel',
    'High-Contrast Studio Scroll-Stopper — 9:16 Ad',
    'Couture Runway Spotlight Cut — 9:16 Reels Master',
  ],
  cinema_gaming: [
    'Obsidian Cinema Trailer Hook — 4K Anamorphic',
    'Luminous Crystal Symphony Sequence — 4K Spot',
    'Imperial Dark Cinema Spec — 4K UHD Master',
  ],
  commercial_motion: [
    'Obsidian Emerald Haute Joaillerie — 4K Master',
    'Manhattan GT Hypercar Night Spec — 4K',
    'Architectural Penthouse Gallery — 4K Screen',
    'Sapphire Pink Diamond Ring — 9:16 Luxury Reel',
    'Tropical Citrus Splash — High-Speed 4K TVC',
    'Swiss Skeleton Tourbillon — 4K Macro Commercial',
    'Luminous Crystal Atelier — 4K Brand Hook',
    'Noir Velvet Fragrance Spot — 4K Commercial',
  ],
};

function stableTitleHash(seed = '') {
  const str = String(seed || '');
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function withBrightPreviewFragment(videoUrl = '', previewSeconds = 1.5) {
  const clean = String(videoUrl || '').trim();
  if (!clean) return '';
  if (clean.startsWith('blob:') || clean.startsWith('data:') || clean.includes('#t=')) {
    return clean;
  }
  return `${clean}#t=${previewSeconds}`;
}

const INDUSTRY_RULES = [
  {
    key: 'horology_luxury',
    label: 'Luxury & Horology',
    regex: /watch|chrono|horolog|diamond|jewel|gold|couture|fashion|runway|swimwear|perfum|maison|luxury|silk|atelier|handbag|eyewear|skincare/i,
  },
  {
    key: 'automotive_marine',
    label: 'Automotive, Aviation & Marine',
    regex: /car|bmw|suv|supercar|ferrari|porsche|auto|jet|aviation|yacht|marine|shark|whale|ocean|pelagic|expedition|nordic|arctic|storm/i,
  },
  {
    key: 'hospitality_dining',
    label: 'Hospitality, Estates & Culinary',
    regex: /dining|restaurant|champagne|gala|coffee|espresso|food|culinary|michelin|resort|villa|penthouse|estate|interior|hotel|beverage|soda|drink/i,
  },
  {
    key: 'tech_saas',
    label: 'Tech, Spatial VR & SaaS',
    regex: /tech|vr|spatial|saas|neural|cyber|glass|plaque|billboard|digital|software|app|hud|smartwatch|ai\b|kling|seedance|obsidian/i,
  },
  {
    key: 'social_ugc',
    label: 'Paid Social, Reels & UGC',
    regex: /ugc|asmr|reels|tiktok|social|hook|lifestyle|studio|dance|mic|golf|gallery|candy|vertical|9:16/i,
  },
  {
    key: 'cinema_gaming',
    label: 'Cinema, Surreal & Gaming',
    regex: /cinema|gaming|knight|gothic|warrior|roman|praetorian|galleon|crystal|orchestra|symphony|surreal|trailer|arcane|luminous|throne/i,
  },
];

export function detectIndustryMeta(item = {}) {
  const haystack = [
    item.title,
    item.badge,
    item.categoryTag,
    item.category,
    item.desc,
    item.defaultAdBrand,
    item.formats,
  ]
    .filter(Boolean)
    .join(' ');

  for (const rule of INDUSTRY_RULES) {
    if (rule.regex.test(haystack)) {
      return { key: rule.key, label: rule.label };
    }
  }
  return { key: 'commercial_motion', label: 'Commercial Motion' };
}

export function normalizeAspectMeta(item = {}) {
  const raw = `${item.aspect || ''} ${item.format || ''} ${item.formats || ''} ${item.title || ''}`.toLowerCase();
  if (/9\s*[:x_]\s*16|4\s*[:x_]\s*5|3\s*[:x_]\s*4|vertical|reels|tiktok|shorts/.test(raw) && !/16\s*[:x_]\s*9/.test(String(item.aspect || '').toLowerCase())) {
    return {
      code: '9:16',
      pill: '9:16 Vertical Reels/TikTok',
      shortPill: '9:16 Vertical',
      isVertical: true,
    };
  }
  if (/1\s*[:x_]\s*1|square/.test(raw) && !/16\s*[:x_]\s*9|9\s*[:x_]\s*16/.test(String(item.aspect || '').toLowerCase())) {
    return {
      code: '1:1',
      pill: '1:1 Feed',
      shortPill: '1:1 Feed',
      isVertical: false,
    };
  }
  if (/21\s*[:x_]\s*9|ultra[-\s]?cinema|anamorphic/.test(String(item.aspect || '').toLowerCase())) {
    return {
      code: '21:9',
      pill: '21:9 Ultra-Cinema',
      shortPill: '21:9 Cinema',
      isVertical: false,
    };
  }
  return {
    code: '16:9',
    pill: '16:9 Widescreen',
    shortPill: '16:9 Widescreen',
    isVertical: false,
  };
}

function smartTitleCase(str) {
  const minor = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'via', 'with']);
  return str
    .split(/\s+/)
    .filter(Boolean)
    .map((word, idx) => {
      const lower = word.toLowerCase();
      if (PRESERVE_ACRONYMS.has(lower)) return PRESERVE_ACRONYMS.get(lower);
      if (idx > 0 && minor.has(lower)) return lower;
      if (/^[A-Z0-9&/+-]{2,5}$/.test(word) && !/^\d+$/.test(word)) {
        // Keep short deliberate uppercase words unless whole string was ALL CAPS
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function formatCleanCommercialTitle(rawTitle = '', category = 'commercial_motion', index = 0, item = {}) {
  let s = String(rawTitle || '').trim();

  // Strip URL/path prefix if someone pasted a file path or CDN URL as title
  if (/^https?:\/\//i.test(s) || s.includes('/') || s.includes('\\')) {
    const segs = s.split(/[\\/]/).filter(Boolean);
    const last = segs[segs.length - 1] || s;
    if (/\.(mp4|webm|mov|mkv|avi|m4v|gif)(\?.*)?$/i.test(last) || last.includes('_')) {
      s = last.split('?')[0];
    }
  }

  // Strip video/media file extensions & trailing copy counters like (1), (2)
  s = s.replace(/\.(mp4|webm|mov|mkv|avi|m4v|gif|wmv|flv|mpeg|mpg)(\b|$)/gi, '');
  const normalizedForLookup = s.replace(/\(\s*\d+\s*\)/g, '').replace(/\s+/g, ' ').trim();

  // 1. Direct luxury B2B mapping for known raw upload / UUID names
  for (const rule of KNOWN_RAW_COMMERCIAL_TITLES) {
    if (rule.match.test(normalizedForLookup) || rule.match.test(s)) {
      return rule.title;
    }
  }

  // Detect 4-char hex UUID chunks (e.g. "78C5 4C5B B325 (1)", "FF70 4CEE 8FCB")
  const hexChunks = normalizedForLookup.match(/\b(?=[a-f0-9]*\d)(?=[a-f0-9]*[a-f])[a-f0-9]{4,}\b/gi) || [];
  const hasMultipleHexChunks =
    hexChunks.length >= 2 ||
    /^(?:[a-f0-9]{4}[\s_-]+){2,}[a-f0-9]{4}/i.test(normalizedForLookup);

  // Detect whether title looks like a raw machine filename, UUID, or generic upload string
  const looksRaw =
    hasMultipleHexChunks ||
    /^untitled\b/i.test(normalizedForLookup) ||
    /\(\s*\d+\s*\)\s*$/.test(s) ||
    /[_]/.test(s) ||
    /\b[a-f0-9]{8,}\b/i.test(s) ||
    /^[0-9]{1,4}[_\-.\s]/.test(s) ||
    /\b(hf|vid|img|mov|clip|raw|final|export|render|copy|kling|seedance)[_\-\d]/i.test(s) ||
    /\b20\d{6}\b/.test(s) ||
    /\.(mp4|webm|mov)/i.test(String(rawTitle || '')) ||
    /^[a-z]+\s*\d{1,2}$/i.test(normalizedForLookup) ||
    normalizedForLookup.split(/\s+/).filter(Boolean).length <= 1;

  if (!looksRaw && normalizedForLookup.length >= 6) {
    return normalizedForLookup.replace(/\s{2,}/g, ' ').trim();
  }

  // Strip full UUIDs and spaced 4-char hex chunks
  s = s.replace(/(?:^|[^a-z0-9])[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}(?=$|[^a-z0-9])/gi, ' ');
  s = s.replace(/\(\s*\d+\s*\)/g, ' ');
  s = s.replace(/[_]+/g, ' ').replace(/(?<=[^\s])-(?=[^\s])/g, ' ').replace(/\./g, ' ');
  s = s.replace(/\b20\d{2}(?:\s?\d{2}){2,5}\b/g, ' ');
  s = s.replace(/\b(?:hf|vid|img|mov|clip|shot|seq|raw|draft|copy|export|render|untitled|design)\s*\d*\b/gi, ' ');
  s = s.replace(/\b(?=[a-f0-9]*\d)(?=[a-f0-9]*[a-f])[a-f0-9]{4,}\b/gi, ' ');
  s = s.replace(/\b[a-f0-9]{7,}\b/gi, ' ');
  s = s.replace(/\b[a-z0-9]{8,}\b/gi, (tok) => (/[a-z]/i.test(tok) && /\d/.test(tok) ? ' ' : tok));

  // Strip leading numbered / version prefixes and trailing junk
  s = s.replace(/^(?:(?:#?\d{1,6}|v\d{1,2})\s*[-–—.)]?\s*)+/i, '');
  s = s.replace(/(?:\s+\b(?:final|v\d+|copy|master|export|render|raw|draft|edit|rev\d+)\b)+$/gi, '');
  s = s.replace(/\b(?:16\s*9|9\s*16|1\s*1|1080p|2160p|720p)\b/gi, '');
  s = s.replace(/[-–—]+$/g, '').replace(/\s{2,}/g, ' ').trim();

  const meaningfulTokens = s
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^\d+$/.test(w) && !GENERIC_RAW_WORDS.has(w.toLowerCase()));

  if (meaningfulTokens.length < 2) {
    const industryKey =
      typeof category === 'string' && CURATED_B2B_TITLES_BY_INDUSTRY[category]
        ? category
        : detectIndustryMeta(item).key;
    const pool =
      CURATED_B2B_TITLES_BY_INDUSTRY[industryKey] || CURATED_B2B_TITLES_BY_INDUSTRY.commercial_motion;
    const seedVal = stableTitleHash(`${item.id || ''}_${rawTitle || ''}_${index}`);
    return pool[(seedVal + Math.max(0, Number(index) || 0)) % pool.length];
  }

  return smartTitleCase(s);
}

export function sanitizeB2BTitle(rawTitle = '', item = {}, industryLabel = 'Commercial Motion', index = 0) {
  const industry = detectIndustryMeta(item);
  const cleaned = formatCleanCommercialTitle(rawTitle, industry.key || industryLabel, index, item);
  return cleaned || `${industryLabel} — 4K Commercial Motion Master`;
}

export function sanitizeB2BDescription(rawDesc = '', item = {}, industryLabel = 'Commercial Motion', aspectPill = '16:9 Widescreen') {
  const cleaned = String(rawDesc || '')
    .replace(/\.(mp4|webm|mov|mkv)\b/gi, '')
    .replace(/\b[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (cleaned.length >= 24) return cleaned;

  const isSpec = item.forSale === false || item.itemType === 'showcase_only' || item.itemType === 'want_ad_showcase';
  if (isSpec) {
    return `Executive ${industryLabel} 4K UHD directorial spec commercial (${aspectPill}). Engineered for luxury brand campaigns, agency pitch decks, and bespoke 48–72h production commissions.`;
  }
  const count = Number(item.clipsCount) || 1;
  return `${count}x IP-safe unbranded ${industryLabel} 4K UHD / 60FPS commercial motion master${count > 1 ? 's' : ''} (${aspectPill}) with zero watermarks, ready for paid social, CTV, and flagship web hero headers.`;
}

export function formatVideoItemForB2B(item, index = 0) {
  if (!item) return null;
  const industry = detectIndustryMeta(item);
  const aspectMeta = normalizeAspectMeta(item);
  const isShowcaseOnly =
    item.forSale === false ||
    item.itemType === 'showcase_only' ||
    item.itemType === 'want_ad_showcase';
  const clipsCount = Number(item.clipsCount) || 1;

  const cleanTitle = sanitizeB2BTitle(item.title, item, industry.label, index);
  const cleanDesc = sanitizeB2BDescription(item.desc, item, industry.label, aspectMeta.pill);

  const licenseSummary = isShowcaseOnly
    ? 'Directorial Spec Concept • Available for Exclusive Bespoke Commission (48–72h)'
    : clipsCount > 1 || item.itemType === 'bundle_pack'
    ? 'IP-Safe Commercial License • Standard, Global Enterprise & Exclusive Buyout'
    : 'IP-Safe Single 4K Commercial Master • Instant License + Exclusive Buyout';

  const resolutionBadge = '4K UHD / 60FPS Commercial Master';

  return {
    cleanTitle,
    cleanDesc,
    industryKey: industry.key,
    industryBadge: industry.label,
    aspectCode: aspectMeta.code,
    aspectPill: aspectMeta.pill,
    aspectShortPill: aspectMeta.shortPill,
    isVertical: aspectMeta.isVertical,
    resolutionBadge,
    licenseSummary,
    isShowcaseOnly,
  };
}

// ============================================================================
// ZERO-SERVER ($0 COST) CLEAN sRGB FRAME CAPTURE & SESSION STORAGE BRIDGE
// ============================================================================

export function formatVideoTimecode(seconds = 0) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00.00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const cs = Math.floor((seconds - Math.floor(seconds)) * 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export function canUseAnonymousCors(url = '') {
  if (!url) return false;
  if (url.startsWith('blob:') || url.startsWith('data:') || url.startsWith('/')) return true;
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.origin === window.location.origin) return true;
    if (parsed.hostname.endsWith('cloudinary.com')) return true;
    return false;
  } catch {
    return false;
  }
}

/**
 * Captures the exact current frame from an HTMLVideoElement into a fresh HTML5 Canvas
 * (clean sRGB pixels, 0 EXIF metadata). Returns both full-res canvas and bridge-ready dataURL.
 */
export function captureCleanFrameFromVideo(videoEl, options = {}) {
  if (!videoEl || videoEl.readyState < 2) {
    return {
      ok: false,
      reason: 'not_ready',
      message: 'Video frame is still buffering. Press Play or wait a moment, then click Capture.',
    };
  }

  const rawW = videoEl.videoWidth || 1920;
  const rawH = videoEl.videoHeight || 1080;
  if (!rawW || !rawH) {
    return {
      ok: false,
      reason: 'no_dimensions',
      message: 'Unable to read video dimensions for this stream.',
    };
  }

  // Full-resolution clean sRGB still (capped at 4K UHD for browser memory safety)
  const maxFullDim = options.maxFullDim || 3840;
  const fullScale = Math.min(1, maxFullDim / Math.max(rawW, rawH));
  const fullW = Math.max(2, Math.round(rawW * fullScale));
  const fullH = Math.max(2, Math.round(rawH * fullScale));

  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = fullW;
  fullCanvas.height = fullH;
  const fullCtx = fullCanvas.getContext('2d', { colorSpace: 'srgb' });
  fullCtx.drawImage(videoEl, 0, 0, fullW, fullH);

  // Test pixel exportability (detects cross-origin canvas taint cleanly)
  try {
    fullCtx.getImageData(0, 0, 1, 1);
  } catch (err) {
    return {
      ok: false,
      reason: 'cors_tainted',
      message:
        'This external CDN stream restricts cross-origin canvas pixel export. Drop any local .MP4 / .WEBM clip below (100% private, zero upload) or use a CORS-enabled V10 master to extract full 4K sRGB stills.',
      errorName: err?.name || 'SecurityError',
    };
  }

  // Generate sessionStorage-safe bridge dataURL (max 1920px, < 2.2 MB)
  const maxBridgeDim = options.maxBridgeDim || 1920;
  const bridgeScale = Math.min(1, maxBridgeDim / Math.max(fullW, fullH));
  const bridgeW = Math.max(2, Math.round(fullW * bridgeScale));
  const bridgeH = Math.max(2, Math.round(fullH * bridgeScale));

  const bridgeCanvas = document.createElement('canvas');
  bridgeCanvas.width = bridgeW;
  bridgeCanvas.height = bridgeH;
  const bridgeCtx = bridgeCanvas.getContext('2d', { colorSpace: 'srgb' });
  bridgeCtx.drawImage(fullCanvas, 0, 0, bridgeW, bridgeH);

  // Prefer high-quality WebP (clean sRGB, 0 EXIF, compact for sessionStorage), fallback to JPEG/PNG
  let bridgeDataUrl = '';
  try {
    const webpAttempt = bridgeCanvas.toDataURL('image/webp', 0.92);
    if (webpAttempt.startsWith('data:image/webp') && webpAttempt.length < 3_200_000) {
      bridgeDataUrl = webpAttempt;
    } else {
      bridgeDataUrl = bridgeCanvas.toDataURL('image/jpeg', 0.92);
    }
  } catch {
    bridgeDataUrl = bridgeCanvas.toDataURL('image/png');
  }

  return {
    ok: true,
    canvas: fullCanvas,
    bridgeCanvas,
    previewDataUrl: bridgeDataUrl,
    width: fullW,
    height: fullH,
    bridgeWidth: bridgeW,
    bridgeHeight: bridgeH,
    timecode: formatVideoTimecode(videoEl.currentTime || 0),
    currentTime: videoEl.currentTime || 0,
  };
}

export function exportCanvasCleanStill(canvas, format = 'png', filenameBase = 'V10_Hero_Frame_sRGB') {
  return new Promise((resolve, reject) => {
    if (!canvas) {
      reject(new Error('No captured frame canvas available.'));
      return;
    }
    const safeFormat = format === 'webp' ? 'webp' : 'png';
    const mime = safeFormat === 'webp' ? 'image/webp' : 'image/png';
    const safeSlug =
      String(filenameBase || 'V10_Hero_Frame')
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 64) || 'V10_Hero_Frame';

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode clean sRGB image.'));
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${safeSlug}_${canvas.width}x${canvas.height}_0EXIF.${safeFormat}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        resolve({ sizeBytes: blob.size, filename: a.download });
      },
      mime,
      0.95
    );
  });
}

export function saveBridgedHeroToSession(captureResult, meta = {}) {
  if (!captureResult?.previewDataUrl) return false;
  const payloadMeta = {
    title: meta.title || 'Bridged Video Hero Frame',
    source: meta.source || '/video-ads',
    width: captureResult.width || 1920,
    height: captureResult.height || 1080,
    timecode: captureResult.timecode || '00:00.00',
    savedAt: Date.now(),
  };

  // Try full bridgeDataUrl first, then progressively compress if sessionStorage is tight
  const candidates = [captureResult.previewDataUrl];
  if (captureResult.bridgeCanvas) {
    try {
      candidates.push(captureResult.bridgeCanvas.toDataURL('image/webp', 0.8));
      candidates.push(captureResult.bridgeCanvas.toDataURL('image/jpeg', 0.8));
    } catch {
      // ignore
    }
  }

  for (const dataUrl of candidates) {
    try {
      window.sessionStorage.removeItem('v10_bridge_hero_url');
      window.sessionStorage.removeItem('v10_bridge_bundle_meta');
      window.sessionStorage.setItem(V10_BRIDGE_HERO_KEY, dataUrl);
      window.sessionStorage.setItem(V10_BRIDGE_META_KEY, JSON.stringify(payloadMeta));
      return true;
    } catch {
      // Try next smaller representation
    }
  }
  return false;
}

export function readBridgedHeroFromSession() {
  try {
    const dataUrl = window.sessionStorage.getItem(V10_BRIDGE_HERO_KEY);
    if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
    let meta = null;
    try {
      const rawMeta = window.sessionStorage.getItem(V10_BRIDGE_META_KEY);
      if (rawMeta) meta = JSON.parse(rawMeta);
    } catch {
      meta = null;
    }
    return { dataUrl, meta };
  } catch {
    return null;
  }
}

export function clearBridgedHeroFromSession() {
  try {
    window.sessionStorage.removeItem(V10_BRIDGE_HERO_KEY);
    window.sessionStorage.removeItem(V10_BRIDGE_META_KEY);
  } catch {
    // ignore
  }
}
