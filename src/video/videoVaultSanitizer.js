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
]);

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

export function sanitizeB2BTitle(rawTitle = '', item = {}, industryLabel = 'Commercial Motion') {
  let s = String(rawTitle || '').trim();

  // Strip URL/path prefix if someone pasted a file path or CDN URL as title
  if (/^https?:\/\//i.test(s) || s.includes('/') || s.includes('\\')) {
    const segs = s.split(/[\\/]/).filter(Boolean);
    const last = segs[segs.length - 1] || s;
    if (/\.(mp4|webm|mov|mkv|avi|m4v|gif)(\?.*)?$/i.test(last) || last.includes('_')) {
      s = last.split('?')[0];
    }
  }

  // Strip video/media file extensions
  s = s.replace(/\.(mp4|webm|mov|mkv|avi|m4v|gif|wmv|flv|mpeg|mpg)(\b|$)/gi, '');

  // Detect whether title looks like a raw machine filename or dirty upload string
  const looksRaw =
    /[_]/.test(s) ||
    /\b[a-f0-9]{8,}\b/i.test(s) ||
    /^[0-9]{1,4}[_\-.\s]/.test(s) ||
    /\b(hf|vid|img|mov|clip|raw|final|export|render|copy|kling|seedance)[_\-\d]/i.test(s) ||
    /\b20\d{6}\b/.test(s) ||
    /\.(mp4|webm|mov)/i.test(String(rawTitle || ''));

  if (!looksRaw && s.length >= 6) {
    // Already clean human title — just normalize stray whitespace/extensions
    return s.replace(/\s{2,}/g, ' ').trim();
  }

  // Strip UUIDs first (matching even when bounded by underscores)
  s = s.replace(/(?:^|[^a-z0-9])[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}(?=$|[^a-z0-9])/gi, ' ');

  // Normalize separators to spaces so word-boundary regexes catch every machine token cleanly
  s = s.replace(/[_]+/g, ' ').replace(/(?<=[^\s])-(?=[^\s])/g, ' ').replace(/\./g, ' ');

  // Strip machine timestamps, dates, UUID fragments, and hex/alphanumeric hashes
  s = s.replace(/\b20\d{2}(?:\s?\d{2}){2,5}\b/g, ' ');
  s = s.replace(/\b(?:hf|vid|img|mov|clip|shot|seq|raw|draft|copy|export|render)\s*\d*\b/gi, ' ');
  s = s.replace(/\b[a-f0-9]{7,}\b/gi, ' ');
  s = s.replace(/\b[a-z0-9]{8,}\b/gi, (tok) => (/[a-z]/i.test(tok) && /\d/.test(tok) ? ' ' : tok));

  // Strip leading numbered / version prefixes (01, 002, #3, v8, v10) and trailing version/ratio junk
  s = s.replace(/^(?:(?:#?\d{1,6}|v\d{1,2})\s*[-–—.)]?\s*)+/i, '');
  s = s.replace(/(?:\s+\b(?:final|v\d+|copy|master|export|render|raw|draft|edit|rev\d+)\b)+$/gi, '');
  s = s.replace(/\b(?:16\s*9|9\s*16|1\s*1|1080p|2160p|720p)\b/gi, '');
  s = s.replace(/[-–—]+$/g, '').replace(/\s{2,}/g, ' ').trim();

  const meaningfulTokens = s
    .split(/\s+/)
    .filter((w) => w.length > 1 && !/^\d+$/.test(w) && !GENERIC_RAW_WORDS.has(w.toLowerCase()));

  if (meaningfulTokens.length === 0) {
    const aspectMeta = normalizeAspectMeta(item);
    const isSpec = item.forSale === false || item.itemType === 'showcase_only' || item.itemType === 'want_ad_showcase';
    return isSpec
      ? `${industryLabel} — 4K Directorial Spec Commercial (${aspectMeta.code})`
      : `${industryLabel} — 4K Commercial Motion Master (${aspectMeta.code})`;
  }

  return smartTitleCase(s);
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

export function formatVideoItemForB2B(item) {
  if (!item) return null;
  const industry = detectIndustryMeta(item);
  const aspectMeta = normalizeAspectMeta(item);
  const isShowcaseOnly =
    item.forSale === false ||
    item.itemType === 'showcase_only' ||
    item.itemType === 'want_ad_showcase';
  const clipsCount = Number(item.clipsCount) || 1;

  const cleanTitle = sanitizeB2BTitle(item.title, item, industry.label);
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
