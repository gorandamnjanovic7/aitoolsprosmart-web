// ============================================================================
// FILE: src/apps/shared/v10StudioBridge.js
// Unified 360° Ecosystem Bridge between /stock, /stock-2, /video-ads,
// /apps/ad-campaign-engine, and /apps/mockup-composer (100% client-side)
// ============================================================================

export const V10_BRIDGE_HERO_DATAURL_KEY = 'v10_bridge_hero_dataurl';
export const V10_BRIDGE_HERO_META_KEY = 'v10_bridge_hero_meta';
export const V10_BRIDGE_HERO_URL_KEY = 'v10_bridge_hero_url';
export const V10_BRIDGE_BUNDLE_META_KEY = 'v10_bridge_bundle_meta';

const NON_SINGLE_FRAME_RE =
  /\.(mp4|webm|mov|m4v|avi|mkv)(\?.*)?$|collage|contact[_-]?sheet|multi[_-]?panel|strip[_-]?grid|grid[_-]?preview|mosaic|sheet[_-]?\d/i;

export function isSingleFramePreviewUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || NON_SINGLE_FRAME_RE.test(trimmed)) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

/**
 * Formats a Cloudinary URL into a clean CORS-friendly high-res single-frame URL
 * (preserving non-Cloudinary URLs untouched).
 */
export function toStudioBridgeImageUrl(url, width = 1600) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/upload/')) {
    return trimmed;
  }
  const stripped = trimmed.replace(
    /\/upload\/(?:(?:[a-z]{1,3}_[^/,]+(?:,[a-z]{1,3}_[^/,]+)*)\/)+/i,
    '/upload/'
  );
  return stripped.replace('/upload/', `/upload/f_jpg,q_auto:good,w_${width}/`);
}

/**
 * Extracts a verified single-frame preview URL from a /stock or /stock-2 bundle.
 * Prefers single-frame `primeri` / `images` first so multi-panel collage covers
 * are automatically skipped whenever single-frame previews exist.
 */
export function pickVerifiedBundlePreviewUrl(paket) {
  if (!paket || typeof paket !== 'object') return '';
  const singleFrameCandidates = [
    ...(Array.isArray(paket.primeri) ? paket.primeri : []),
    ...(Array.isArray(paket.images) ? paket.images : []),
  ].filter(Boolean);

  const verifiedSingle = singleFrameCandidates.find(isSingleFramePreviewUrl);
  if (verifiedSingle) return toStudioBridgeImageUrl(verifiedSingle, 1600);

  if (isSingleFramePreviewUrl(paket.previewUrl)) {
    return toStudioBridgeImageUrl(paket.previewUrl, 1600);
  }

  const fallbackAny = singleFrameCandidates[0] || paket.previewUrl || '';
  return fallbackAny ? toStudioBridgeImageUrl(fallbackAny, 1600) : '';
}

/**
 * Persists a /stock or /stock-2 bundle preview into sessionStorage for
 * /apps/ad-campaign-engine and /apps/mockup-composer, clearing stale /video-ads data.
 */
export function saveStockBridgeToSession({
  imageUrl,
  title = 'V10 150MP Bundle Preview',
  division = '150MP Commercial Vault',
  returnUrl = '/stock',
  paketId = '',
} = {}) {
  const cleanUrl = toStudioBridgeImageUrl(imageUrl, 1600);
  if (!cleanUrl || typeof window === 'undefined') return false;

  const meta = {
    title: String(title || 'V10 150MP Bundle Preview').trim(),
    division: String(division || '150MP Commercial Vault').trim(),
    returnUrl: returnUrl || '/stock',
    paketId: String(paketId || ''),
    savedAt: Date.now(),
  };

  try {
    // Clear any stale video-ads dataURL so the freshly bridged /stock asset wins
    window.sessionStorage.removeItem(V10_BRIDGE_HERO_DATAURL_KEY);
    window.sessionStorage.removeItem(V10_BRIDGE_HERO_META_KEY);
    window.sessionStorage.setItem(V10_BRIDGE_HERO_URL_KEY, cleanUrl);
    window.sessionStorage.setItem(V10_BRIDGE_BUNDLE_META_KEY, JSON.stringify(meta));
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads whichever bridge payload is active in sessionStorage:
 *   - source: 'stock' (v10_bridge_hero_url + v10_bridge_bundle_meta)
 *   - source: 'video' (v10_bridge_hero_dataurl + v10_bridge_hero_meta)
 */
export function readActiveStudioBridge() {
  if (typeof window === 'undefined') return null;
  try {
    const heroUrl = window.sessionStorage.getItem(V10_BRIDGE_HERO_URL_KEY);
    const rawBundleMeta = window.sessionStorage.getItem(V10_BRIDGE_BUNDLE_META_KEY);
    const dataUrl = window.sessionStorage.getItem(V10_BRIDGE_HERO_DATAURL_KEY);
    const rawVideoMeta = window.sessionStorage.getItem(V10_BRIDGE_HERO_META_KEY);

    let bundleMeta = null;
    if (rawBundleMeta) {
      try {
        bundleMeta = JSON.parse(rawBundleMeta);
      } catch {
        bundleMeta = null;
      }
    }

    let videoMeta = null;
    if (rawVideoMeta) {
      try {
        videoMeta = JSON.parse(rawVideoMeta);
      } catch {
        videoMeta = null;
      }
    }

    const hasStock = Boolean(heroUrl && isSingleFramePreviewUrl(heroUrl));
    const hasVideo = Boolean(dataUrl && dataUrl.startsWith('data:image/'));

    if (hasStock && hasVideo) {
      const stockTs = Number(bundleMeta?.savedAt || 0);
      const videoTs = Number(videoMeta?.savedAt || 0);
      if (videoTs > stockTs) {
        return { source: 'video', src: dataUrl, videoMeta: videoMeta || { title: 'Bridged Video Hero Frame' }, bundleMeta: null };
      }
      return {
        source: 'stock',
        src: heroUrl,
        videoMeta: null,
        bundleMeta: bundleMeta || { title: 'V10 150MP Bundle', division: '150MP Vault', returnUrl: '/stock' },
      };
    }

    if (hasStock) {
      return {
        source: 'stock',
        src: heroUrl,
        videoMeta: null,
        bundleMeta: bundleMeta || { title: 'V10 150MP Bundle', division: '150MP Vault', returnUrl: '/stock' },
      };
    }

    if (hasVideo) {
      return {
        source: 'video',
        src: dataUrl,
        videoMeta: videoMeta || { title: 'Bridged Video Hero Frame' },
        bundleMeta: null,
      };
    }
  } catch {
    // Ignore storage access restrictions gracefully
  }
  return null;
}

export function clearAllStudioBridgeSession() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(V10_BRIDGE_HERO_DATAURL_KEY);
    window.sessionStorage.removeItem(V10_BRIDGE_HERO_META_KEY);
    window.sessionStorage.removeItem(V10_BRIDGE_HERO_URL_KEY);
    window.sessionStorage.removeItem(V10_BRIDGE_BUNDLE_META_KEY);
  } catch {
    // ignore
  }
}

/**
 * Loads a remote or local image with CORS anonymous first (so canvas exports
 * remain untainted), with graceful fallback to non-CORS loading if a remote
 * host omits Access-Control-Allow-Origin headers.
 */
export function loadBridgeImageGracefully(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error('Empty image URL'));
      return;
    }
    const isLocalOrData = src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('/');
    const img = new Image();
    if (!isLocalOrData) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve({ img, corsSafe: true });
    img.onerror = () => {
      if (isLocalOrData) {
        reject(new Error('Failed to load local image'));
        return;
      }
      // Graceful non-CORS fallback so preview still renders even on strict remote hosts
      const fallbackImg = new Image();
      fallbackImg.onload = () => resolve({ img: fallbackImg, corsSafe: false });
      fallbackImg.onerror = () => reject(new Error('Failed to load remote image'));
      fallbackImg.src = src;
    };
    img.src = src;
  });
}
