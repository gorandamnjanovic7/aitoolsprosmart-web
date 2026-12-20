import { strToU8, zipSync } from 'fflate';

const MAX_BYTES = 650000;
const MAX_EDGE = 3200;
const WM_STORAGE_PREFIX = 'v10_client_vault_wm_';

export const WATERMARK_DENSITIES = {
  subtle: { label: 'Subtle', opacity: 0.16, tileW: 268, tileH: 122, strokeWidth: 1.2 },
  standard: { label: 'Standard', opacity: 0.34, tileW: 218, tileH: 94, strokeWidth: 1.6 },
  heavy: { label: 'Heavy Protection', opacity: 0.58, tileW: 168, tileH: 74, strokeWidth: 2.0 },
};

export function loadWatermarkPrefs(roomId = 'default') {
  const fallback = { watermarkText: '', watermarkDensity: 'standard' };
  try {
    const raw = window.localStorage.getItem(WM_STORAGE_PREFIX + roomId);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      watermarkText: typeof parsed?.watermarkText === 'string' ? parsed.watermarkText.slice(0, 64) : '',
      watermarkDensity: WATERMARK_DENSITIES[parsed?.watermarkDensity] ? parsed.watermarkDensity : 'standard',
    };
  } catch {
    return fallback;
  }
}

export function saveWatermarkPrefs(roomId = 'default', prefs = {}) {
  try {
    const safe = {
      watermarkText: typeof prefs.watermarkText === 'string' ? prefs.watermarkText.slice(0, 64) : '',
      watermarkDensity: WATERMARK_DENSITIES[prefs.watermarkDensity] ? prefs.watermarkDensity : 'standard',
    };
    window.localStorage.setItem(WM_STORAGE_PREFIX + roomId, JSON.stringify(safe));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function isProofFile(file) {
  if (!file?.size || typeof file.name !== 'string') return false;
  return file.type
    ? ['image/jpeg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())
    : /\.(jpe?g|png|webp)$/i.test(file.name);
}

export function httpsUrl(value, label) {
  const text = value.trim();
  if (!text) return '';
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new Error('Enter a complete HTTPS URL for ' + label + '.');
  }
  if (!/^https:\/\//i.test(text) || url.protocol !== 'https:' || url.username || url.password || url.href.length > 2048) {
    throw new Error('Use an HTTPS URL without login details, up to 2,048 characters, for ' + label + '.');
  }
  return url.href;
}

export function loadImage(src, { cors = false } = {}) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    if (cors && /^https?:\/\//i.test(src)) {
      image.crossOrigin = 'anonymous';
    }
    const fail = () => {
      clearTimeout(timeout);
      image.onerror = image.onload = null;
      image.removeAttribute('src');
      reject(new Error('Could not open this image. Choose a valid file or a direct, accessible image URL.'));
    };
    const timeout = setTimeout(fail, 20000);
    image.onerror = fail;
    image.onload = () => {
      clearTimeout(timeout);
      if (image.naturalWidth && image.naturalHeight) resolve(image);
      else fail();
    };
    image.src = src;
  });
}

function proofName(filename) {
  return String(filename || '')
    .replace(/\.(jpe?g|png|webp|avif|gif)$/i, '')
    .trim()
    .slice(0, 120) || 'Proof';
}

function safeDownloadSlug(name) {
  return String(name || 'v10-master-proof')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'v10-master-proof';
}

async function encodeImageElementToWebpBlob(image) {
  const canvas = document.createElement('canvas');
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot prepare image previews.');
    const { naturalWidth: width, naturalHeight: height } = image;
    let scale = Math.min(1, MAX_EDGE / Math.max(width, height));
    for (let pass = 0; pass < 5; pass++) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      let blob;
      for (const quality of [0.94, 0.84, 0.76]) {
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
        if (!blob?.size || blob.type !== 'image/webp') {
          throw new Error('This browser cannot create WebP proofs. Use a direct image URL instead.');
        }
        if (blob.size <= MAX_BYTES) return blob;
      }
      scale *= Math.min(0.85, Math.sqrt(MAX_BYTES / blob.size) * 0.96);
    }
    throw new Error('This proof is too large. Try a smaller image.');
  } finally {
    canvas.width = canvas.height = 0;
  }
}

export async function linkedProof(value, customName = '') {
  const url = httpsUrl(value, 'the image');
  if (!url) throw new Error('Enter a direct image URL.');
  await loadImage(url);
  if (customName && customName.trim()) {
    return { name: customName.trim().slice(0, 120), url };
  }
  const filename = new URL(url).pathname.split('/').pop();
  let name = filename;
  try { name = decodeURIComponent(filename); } catch { /* Keep a literal percent sign. */ }
  return { name: proofName(name), url };
}

// Convert any V10 Luxury Vault catalog item (HTTPS Cloudinary or local /public asset) into a Firestore-ready proof.
export async function catalogProof(item) {
  const src = String(item?.src || '').trim();
  const label = String(item?.label || item?.name || 'V10 Luxury Scene').trim().slice(0, 120);
  if (!src) throw new Error('Invalid V10 Vault asset.');
  if (/^https:\/\//i.test(src)) {
    return linkedProof(src, label);
  }
  const image = await loadImage(src);
  const blob = await encodeImageElementToWebpBlob(image);
  return { name: label, blob };
}

// Only the encoded proof goes to Firestore. Retain neither the original nor a local object URL.
export async function uploadedProof(file) {
  if (!isProofFile(file)) {
    throw new Error('Choose a JPEG, PNG or WebP image.');
  }
  const src = URL.createObjectURL(file);
  try {
    const image = await loadImage(src);
    const blob = await encodeImageElementToWebpBlob(image);
    return { name: proofName(file.name), blob };
  } finally {
    URL.revokeObjectURL(src);
  }
}

async function renderCleanMasterPngBlob(asset) {
  if (!asset?.url) throw new Error('No proof image loaded.');
  try {
    const img = await loadImage(asset.url, { cors: true });
    const canvas = document.createElement('canvas');
    const w = Math.min(3840, img.naturalWidth || 1920);
    const h = Math.round((w / (img.naturalWidth || 16)) * (img.naturalHeight || 9));
    canvas.width = Math.max(1, w);
    canvas.height = Math.max(1, h);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable.');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    canvas.width = canvas.height = 0;
    if (blob && blob.size > 0) return { blob, ext: 'png' };
  } catch {
    // Fallback to direct fetch when remote host restricts canvas CORS extraction.
  }
  const res = await fetch(asset.url);
  if (!res.ok) throw new Error('Could not fetch master file for download.');
  const blob = await res.blob();
  const ext = blob.type.includes('webp') ? 'webp' : blob.type.includes('jpeg') ? 'jpg' : 'png';
  return { blob, ext };
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadCleanMasterPng(asset) {
  const { blob, ext } = await renderCleanMasterPngBlob(asset);
  const slug = safeDownloadSlug(asset.name);
  triggerDownload(blob, `${slug}-UNLOCKED-MASTER.${ext}`);
}

export async function downloadUnlockedMasterZip({ asset, comments = [], signature = '', watermarkText = '' }) {
  const { blob, ext } = await renderCleanMasterPngBlob(asset);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const slug = safeDownloadSlug(asset.name);
  const nowIso = new Date().toISOString();

  const manifestLines = [
    '====================================================================',
    'V10 CLIENT PROOFING VAULT — UNLOCKED COMMERCIAL MASTER DELIVERY',
    '====================================================================',
    `Asset Name:          ${asset.name}`,
    `Delivery Status:     INVOICE PAID · WATERMARK REMOVED · ZIP UNLOCKED`,
    `Studio Watermark:    ${watermarkText || 'MAISON STUDIO · UNPAID PROOF'}`,
    `Client Sign-Off:     ${signature || 'Verified in Studio Release'}`,
    `Exported At (UTC):   ${nowIso}`,
    `Total Review Pins:   ${comments.length}`,
    '',
    '--- REVIEW PINS & REVISION AUDIT LOG ---',
    ...(comments.length
      ? comments.map(
          (pin, idx) =>
            `#${idx + 1} [X ${Number(pin.x || 0).toFixed(1)}% · Y ${Number(pin.y || 0).toFixed(1)}%] (${pin.role || 'client'}): ${pin.text}`
        )
      : ['No revision comments attached.']),
    '',
    'Delivered via V10 Client Proofing Vault (aitoolsprosmart.com/apps/client-vault)',
  ];

  const zipped = zipSync({
    [`${slug}-UNLOCKED-MASTER.${ext}`]: [bytes, { level: 0 }],
    'V10-Approval-Delivery-Receipt.txt': strToU8(manifestLines.join('\n')),
  });

  const zipBlob = new Blob([zipped], { type: 'application/zip' });
  triggerDownload(zipBlob, `${slug}-V10-Unlocked-Master.zip`);
}
