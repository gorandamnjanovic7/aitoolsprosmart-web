import catalogData from '../shared/v10AssetCatalog.json';

/**
 * V10 Perspective & Curved-Billboard Homography Compositor Engine
 * Pure HTML5 Canvas 2D projective homography + subdivided triangle mesh warp +
 * Horizontal & Vertical Bezier Arch/Cylinder Warp + Glass Specular Sheen & Ambient Occlusion +
 * Clean /standard-mockup Blank Surface Registry + Web Hero <250KB WebP Optimizer.
 */

export const BILLBOARD_DEFAULTS = {
  curve: 0,
  curveV: 0,
  blendMode: 'source-over',
  opacity: 0.96,
  glassReflection: 0.14,
  reflectionAngle: 28,
  ambientShadow: 0.24,
  brightness: 100,
  contrast: 104,
  saturation: 100,
  warmth: 0,
  blur: 0,
};

export const GLASS_DEFAULTS = {
  curve: 0,
  curveV: 0,
  blendMode: 'source-over',
  opacity: 0.9,
  glassReflection: 0.42,
  reflectionAngle: 30,
  ambientShadow: 0.18,
  brightness: 102,
  contrast: 106,
  saturation: 104,
  warmth: 0,
  blur: 0,
};

export const WALL_DEFAULTS = {
  curve: 0,
  curveV: 0,
  blendMode: 'source-over',
  opacity: 0.95,
  glassReflection: 0.1,
  reflectionAngle: 32,
  ambientShadow: 0.28,
  brightness: 100,
  contrast: 104,
  saturation: 100,
  warmth: 0,
  blur: 0,
};

export const DEVICE_DEFAULTS = {
  curve: 0,
  curveV: 0,
  blendMode: 'source-over',
  opacity: 0.98,
  glassReflection: 0.18,
  reflectionAngle: 26,
  ambientShadow: 0.14,
  brightness: 101,
  contrast: 104,
  saturation: 102,
  warmth: 0,
  blur: 0,
};

const Q_BILLBOARD_FLAT = [
  { x: 0.22, y: 0.22 },
  { x: 0.78, y: 0.22 },
  { x: 0.78, y: 0.64 },
  { x: 0.22, y: 0.64 },
];
const Q_BILLBOARD_CENTER = [
  { x: 0.358, y: 0.285 },
  { x: 0.642, y: 0.285 },
  { x: 0.642, y: 0.565 },
  { x: 0.358, y: 0.565 },
];
const Q_WALL_FLAT = [
  { x: 0.24, y: 0.2 },
  { x: 0.76, y: 0.2 },
  { x: 0.76, y: 0.7 },
  { x: 0.24, y: 0.7 },
];
const Q_PLAQUE_FLAT = [
  { x: 0.24, y: 0.22 },
  { x: 0.76, y: 0.22 },
  { x: 0.76, y: 0.72 },
  { x: 0.24, y: 0.72 },
];
const Q_DEVICE_FLAT = [
  { x: 0.26, y: 0.24 },
  { x: 0.74, y: 0.24 },
  { x: 0.74, y: 0.66 },
  { x: 0.26, y: 0.66 },
];

export const SURFACE_CATEGORIES = [
  'ALL CLEAN',
  'BILLBOARDS',
  'WALL MOCKUPS',
  'EXECUTIVE PLAQUES',
  'DEVICE SCREENS',
];

export function canonicalSurfaceUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const s = url.trim();
  if (s.includes('res.cloudinary.com') && s.includes('/upload/')) {
    return s
      .replace(/\/upload\/(?:f_[^/]+|q_[^/]+|w_[^/]+|c_[^/]+)(?:,[^/]+)*\//, '/upload/')
      .replace(/\?.*$/, '')
      .toLowerCase();
  }
  return s.replace(/\?.*$/, '').toLowerCase();
}

export function normalizeCleanMockupPreset(item) {
  if (!item || !item.src) return null;
  const rawCat = String(item.category || '').toUpperCase();
  const key =
    item.categoryKey ||
    (rawCat.includes('DEVICE') || rawCat.includes('SCREEN') || rawCat.includes('SAAS')
      ? 'deviceMockups'
      : rawCat.includes('GLASS') || rawCat.includes('PLAQUE')
        ? 'glassPlaques'
        : rawCat.includes('WALL')
          ? 'walls'
          : 'billboards');
  const category =
    key === 'deviceMockups'
      ? 'DEVICE SCREENS'
      : key === 'glassPlaques'
        ? 'EXECUTIVE PLAQUES'
        : key === 'walls'
          ? 'WALL MOCKUPS'
          : 'BILLBOARDS';
  const defaults =
    key === 'deviceMockups'
      ? { ...DEVICE_DEFAULTS }
      : key === 'glassPlaques'
        ? { ...GLASS_DEFAULTS }
        : key === 'walls'
          ? { ...WALL_DEFAULTS }
          : { ...BILLBOARD_DEFAULTS };
  const defaultCorners =
    key === 'deviceMockups'
      ? Q_DEVICE_FLAT
      : key === 'glassPlaques'
        ? Q_PLAQUE_FLAT
        : key === 'walls'
          ? Q_WALL_FLAT
          : Q_BILLBOARD_FLAT;

  // Give the flagship centered luxury outdoor pedestal billboard its exact frame quad
  const isFlagshipCenteredBillboard = String(item.id || '').includes('clqoebsdrdi3zxb7fvaq-1');
  const corners = isFlagshipCenteredBillboard
    ? Q_BILLBOARD_CENTER
    : Array.isArray(item.corners) && item.corners.length === 4
      ? item.corners
      : defaultCorners;

  return {
    id: item.id,
    name: item.name || item.label || 'Clean Mockup Surface',
    category,
    categoryKey: key,
    bundle: item.bundle || category,
    bundleId: item.bundleId || '',
    bundlePrice: item.bundlePrice || '',
    stockRoute: item.stockRoute || '/standard-mockup',
    src: item.src,
    thumb: item.thumb || item.src,
    isStockVault: item.isStockVault !== false,
    isCleanBlank: true,
    corners: corners.map((pt) => ({ x: pt.x, y: pt.y })),
    defaults,
  };
}

export const LIGHTING_MODES = [
  { id: 'day', label: 'Daylight', shortLabel: 'Daylight', desc: 'Crisp natural studio ambient' },
  { id: 'golden', label: 'Golden Hour', shortLabel: 'Golden Hour', desc: 'Warm 3400K raking sun & deep shadows' },
  { id: 'night', label: 'Night Neon Backlit', shortLabel: 'Night Backlit', desc: 'Nocturnal indigo street + LED lightbox bloom' },
];

export const DISTANCE_PRESETS = [
  {
    meters: 0,
    label: '0m Studio',
    fullLabel: '0m (Studio Full)',
    scale: 1,
    blurFactor: 0,
    hazeAlpha: 0,
    contrast: 100,
    fovLabel: '1:1 Studio Master',
  },
  {
    meters: 20,
    label: '20m Urban',
    fullLabel: '20m (Pedestrian / Urban)',
    scale: 0.62,
    blurFactor: 0.00052,
    hazeAlpha: 0.07,
    contrast: 96,
    fovLabel: 'Pedestrian · 20m Sightline',
  },
  {
    meters: 50,
    label: '50m Avenue',
    fullLabel: '50m (City Avenue)',
    scale: 0.38,
    blurFactor: 0.00105,
    hazeAlpha: 0.14,
    contrast: 90,
    fovLabel: 'City Avenue · 50m Sightline',
  },
  {
    meters: 100,
    label: '100m Highway',
    fullLabel: '100m (Highway OOH)',
    scale: 0.22,
    blurFactor: 0.00175,
    hazeAlpha: 0.23,
    contrast: 83,
    fovLabel: 'Highway OOH · 100m Sightline',
  },
];

// Verified 100% clean blank local fallback surface (zero baked-in demo ads)
const VERIFIED_CLEAN_LOCAL_FALLBACKS = [
  {
    id: 'local-clean-hotel-billboard',
    name: 'Luxury Hotel Entrance Billboard',
    category: 'BILLBOARDS',
    categoryKey: 'billboards',
    bundle: 'V10 Clean Blank Billboard',
    stockRoute: '/standard-mockup',
    src: '/bilboard.webp',
    thumb: '/bilboard.webp',
    isStockVault: false,
    isCleanBlank: true,
    corners: [
      { x: 0.2, y: 0.26 },
      { x: 0.49, y: 0.31 },
      { x: 0.49, y: 0.63 },
      { x: 0.2, y: 0.64 },
    ],
    defaults: { ...BILLBOARD_DEFAULTS },
  },
];

// STRICT: Pull ONLY clean blank thumbnail mockups (`primeri`) from `/standard-mockup`
// across Billboards, Wall Mockups, Executive Plaques, and Standard Device Screens
// (ZERO `IMAGES`-tab packages, ZERO filled showcases, ZERO pre-composited hero covers).
const _cleanBuckets = catalogData?.cleanStandardMockups || {};
const _seenSurfaceSrcs = new Set();
const _harvestedCleanSurfaces = [
  ...(_cleanBuckets.billboards || []),
  ...(_cleanBuckets.walls || []),
  ...(_cleanBuckets.glassPlaques || []),
  ...(_cleanBuckets.deviceMockups || []),
]
  .map((item) => normalizeCleanMockupPreset(item))
  .filter((preset) => {
    if (!preset?.src) return false;
    const key = canonicalSurfaceUrl(preset.src);
    if (!key || _seenSurfaceSrcs.has(key)) return false;
    _seenSurfaceSrcs.add(key);
    return true;
  });

export const SURFACE_PRESETS = [
  ..._harvestedCleanSurfaces,
  ...VERIFIED_CLEAN_LOCAL_FALLBACKS.filter((p) => !_seenSurfaceSrcs.has(canonicalSurfaceUrl(p.src))),
];

export const DEMO_ARTWORKS = [
  {
    id: 'aurelia',
    label: 'Aurelia Horology',
    bg1: '#0a0d14',
    bg2: '#1f160c',
    accent: '#e4bd7a',
    eyebrow: 'GENÈVE · CALIBRE V10',
    title: 'AURELIA',
    subtitle: 'CHRONOGRAPHE PERPÉTUEL',
    footer: 'LIMITED EDITION · TITANIUM GRADE 5',
  },
  {
    id: 'aeroprive',
    label: 'Aero Privé Aviation',
    bg1: '#07131f',
    bg2: '#0f2940',
    accent: '#7dd3fc',
    eyebrow: 'PRIVATE JET CHARTER · 24/7',
    title: 'AERO PRIVÉ',
    subtitle: 'SUNLIT TRANSCONTINENTAL FLEET',
    footer: 'GENEVA · MONACO · DUBAI · NEW YORK',
  },
  {
    id: 'maison',
    label: 'Maison Lumière',
    bg1: '#f7f3eb',
    bg2: '#e8dfd0',
    accent: '#9a7133',
    darkText: true,
    eyebrow: 'HAUTE JOAILLERIE · PARIS',
    title: 'MAISON LUMIÈRE',
    subtitle: 'SOLITAIRE COLLECTION 2026',
    footer: 'PLACE VENDÔME · PRIVATE SALON',
  },
];

export function createDemoArtworkCanvas(presetId = 'aurelia', width = 1600, height = 960) {
  const preset = DEMO_ARTWORKS.find((d) => d.id === presetId) || DEMO_ARTWORKS[0];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, preset.bg1);
  grad.addColorStop(1, preset.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.45, width * 0.55);
  glow.addColorStop(0, preset.darkText ? 'rgba(154,113,51,0.16)' : 'rgba(228,189,122,0.22)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = preset.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, width - 128, height - 128);
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(width / 2, height * 0.26);
  ctx.strokeStyle = preset.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(46, 0);
  ctx.lineTo(0, 46);
  ctx.lineTo(-46, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const textColor = preset.darkText ? '#191714' : '#ffffff';
  const mutedColor = preset.darkText ? '#574e42' : '#c6ccd8';

  ctx.textAlign = 'center';
  ctx.fillStyle = preset.accent;
  ctx.font = '700 28px Inter, system-ui, sans-serif';
  ctx.fillText(preset.eyebrow, width / 2, height * 0.41);

  ctx.fillStyle = textColor;
  ctx.font = '900 132px Georgia, serif';
  ctx.fillText(preset.title, width / 2, height * 0.58);

  ctx.fillStyle = mutedColor;
  ctx.font = '600 34px Inter, system-ui, sans-serif';
  ctx.fillText(preset.subtitle, width / 2, height * 0.69);

  ctx.fillStyle = preset.accent;
  ctx.fillRect(width / 2 - 90, height * 0.75, 180, 3);

  ctx.fillStyle = mutedColor;
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  ctx.fillText(preset.footer, width / 2, height * 0.84);

  return canvas;
}

export function solveUnitSquareHomography(p0, p1, p2, p3) {
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const sy = p0.y - p1.y + p2.y - p3.y;

  const det = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(det) < 1e-8) {
    return [p1.x - p0.x, p3.x - p0.x, p0.x, p1.y - p0.y, p3.y - p0.y, p0.y, 0, 0, 1];
  }
  const g = (sx * dy2 - sy * dx2) / det;
  const h = (dx1 * sy - dy1 * sx) / det;
  const a = p1.x - p0.x + g * p1.x;
  const b = p3.x - p0.x + h * p3.x;
  const c = p0.x;
  const d = p1.y - p0.y + g * p1.y;
  const e = p3.y - p0.y + h * p3.y;
  const f = p0.y;
  return [a, b, c, d, e, f, g, h, 1];
}

export function projectPoint(H, u, v, curveH = 0, curveV = 0) {
  const denom = H[6] * u + H[7] * v + H[8];
  let x = (H[0] * u + H[1] * v + H[2]) / denom;
  let y = (H[3] * u + H[4] * v + H[5]) / denom;

  if (Math.abs(curveH) > 0.0005) {
    const topDen = H[6] * u + H[8];
    const botDen = H[6] * u + H[7] + H[8];
    const tx = (H[0] * u + H[2]) / topDen;
    const ty = (H[3] * u + H[5]) / topDen;
    const bx = (H[0] * u + H[1] + H[2]) / botDen;
    const by = (H[3] * u + H[4] + H[5]) / botDen;
    const archH = Math.sin(Math.PI * u) * curveH;
    x -= (bx - tx) * archH;
    y -= (by - ty) * archH;
  }

  if (Math.abs(curveV) > 0.0005) {
    const leftDen = H[7] * v + H[8];
    const rightDen = H[6] + H[7] * v + H[8];
    const lx = (H[1] * v + H[2]) / leftDen;
    const ly = (H[4] * v + H[5]) / leftDen;
    const rx = (H[0] + H[1] * v + H[2]) / rightDen;
    const ry = (H[3] + H[4] * v + H[5]) / rightDen;
    const archV = Math.sin(Math.PI * v) * curveV;
    x += (rx - lx) * archV;
    y += (ry - ly) * archV;
  }

  return { x, y };
}

function drawTexturedTriangle(ctx, img, sx0, sy0, sx1, sy1, sx2, sy2, dx0, dy0, dx1, dy1, dx2, dy2) {
  const cx = (dx0 + dx1 + dx2) / 3;
  const cy = (dy0 + dy1 + dy2) / 3;
  const expand = (px, py) => {
    const vx = px - cx;
    const vy = py - cy;
    const len = Math.hypot(vx, vy) || 1;
    return [px + (vx / len) * 0.65, py + (vy / len) * 0.65];
  };
  const [ex0, ey0] = expand(dx0, dy0);
  const [ex1, ey1] = expand(dx1, dy1);
  const [ex2, ey2] = expand(dx2, dy2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ex0, ey0);
  ctx.lineTo(ex1, ey1);
  ctx.lineTo(ex2, ey2);
  ctx.closePath();
  ctx.clip();

  const denom = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
  if (Math.abs(denom) < 1e-6) {
    ctx.restore();
    return;
  }

  const m11 = -(sy0 * (dx2 - dx1) - sy1 * dx2 + sy2 * dx1 + (sy1 - sy2) * dx0) / denom;
  const m12 = (sy1 * dy2 + sy0 * (dy1 - dy2) - sy2 * dy1 + (sy2 - sy1) * dy0) / denom;
  const m21 = (sx0 * (dx2 - dx1) - sx1 * dx2 + sx2 * dx1 + (sx1 - sx2) * dx0) / denom;
  const m22 = -(sx1 * dy2 + sx0 * (dy1 - dy2) - sx2 * dy1 + (sx2 - sx1) * dy0) / denom;
  const dx = (sx0 * (sy2 * dx1 - sy1 * dx2) + sy0 * (sx1 * dx2 - sx2 * dx1) + (sx2 * sy1 - sx1 * sy2) * dx0) / denom;
  const dy = (sx0 * (sy2 * dy1 - sy1 * dy2) + sy0 * (sx1 * dy2 - sx2 * dy1) + (sx2 * sy1 - sx1 * sy2) * dy0) / denom;

  ctx.transform(m11, m12, m21, m22, dx, dy);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

const _scratchPool = new Map();

function getScratchCanvas(key, w, h) {
  let c = _scratchPool.get(key);
  if (!c) {
    c = document.createElement('canvas');
    _scratchPool.set(key, c);
  }
  const tw = Math.max(1, Math.round(w));
  const th = Math.max(1, Math.round(h));
  if (c.width !== tw || c.height !== th) {
    c.width = tw;
    c.height = th;
  }
  return c;
}

function buildPreparedArtwork(artworkSource, targetW, targetH, settings) {
  const c = getScratchCanvas('prep', targetW, targetH);
  const ctx = c.getContext('2d', { colorSpace: 'srgb' });
  ctx.clearRect(0, 0, targetW, targetH);

  const sw = artworkSource.naturalWidth || artworkSource.width || targetW;
  const sh = artworkSource.naturalHeight || artworkSource.height || targetH;
  const fit = settings.fitMode || 'cover';
  const zoom = settings.artworkZoom || 1;
  const offsetX = (settings.artworkOffsetX || 0) * targetW;
  const offsetY = (settings.artworkOffsetY || 0) * targetH;

  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, targetW, targetH);

  const lightingMode = settings.lightingMode || 'day';
  const intensity = Math.max(0, Math.min(1, (settings.lightingIntensity ?? 75) / 100));

  let brightness = settings.brightness ?? 100;
  let contrast = settings.contrast ?? 100;
  let saturation = settings.saturation ?? 100;
  let warmth = Math.max(0, settings.warmth || 0);
  const blurPx = Math.max(0, settings.blur || 0);

  if (lightingMode === 'night' && intensity > 0.01) {
    // Self-illuminated backlit LED lightbox punch without blowing out highlights
    brightness = Math.round(brightness * (1 + 0.14 * intensity));
    contrast = Math.round(contrast * (1 + 0.1 * intensity));
    saturation = Math.round(saturation * (1 + 0.12 * intensity));
  } else if (lightingMode === 'golden' && intensity > 0.01) {
    warmth = Math.min(70, warmth + Math.round(10 * intensity));
    contrast = Math.round(contrast * (1 + 0.05 * intensity));
  }

  ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${warmth}%) blur(${blurPx}px)`;

  if (fit === 'stretch') {
    const dw = targetW * zoom;
    const dh = targetH * zoom;
    ctx.drawImage(artworkSource, (targetW - dw) / 2 + offsetX, (targetH - dh) / 2 + offsetY, dw, dh);
  } else {
    const scale = fit === 'contain' ? Math.min(targetW / sw, targetH / sh) : Math.max(targetW / sw, targetH / sh);
    const dw = sw * scale * zoom;
    const dh = sh * scale * zoom;
    ctx.drawImage(artworkSource, (targetW - dw) / 2 + offsetX, (targetH - dh) / 2 + offsetY, dw, dh);
  }
  ctx.filter = 'none';
  return c;
}

function traceCurvedQuadPath(ctx, H, curveH, curveV, cols = 28, rows = 16) {
  ctx.beginPath();
  for (let i = 0; i <= cols; i++) {
    const p = projectPoint(H, i / cols, 0, curveH, curveV);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  for (let j = 1; j <= rows; j++) {
    const p = projectPoint(H, 1, j / rows, curveH, curveV);
    ctx.lineTo(p.x, p.y);
  }
  for (let i = cols - 1; i >= 0; i--) {
    const p = projectPoint(H, i / cols, 1, curveH, curveV);
    ctx.lineTo(p.x, p.y);
  }
  for (let j = rows - 1; j >= 0; j--) {
    const p = projectPoint(H, 0, j / rows, curveH, curveV);
    ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
}

function traceSunlitRimEdges(ctx, H, curveH, curveV, cols = 24, rows = 14) {
  // Trace left edge (bottom -> top) and top edge (left -> right) for directional 3400K rim catchlight
  ctx.beginPath();
  for (let j = rows; j >= 0; j--) {
    const p = projectPoint(H, 0, j / rows, curveH, curveV);
    if (j === rows) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  for (let i = 1; i <= cols; i++) {
    const p = projectPoint(H, i / cols, 0, curveH, curveV);
    ctx.lineTo(p.x, p.y);
  }
}

function drawGradedBackdrop(ctx, backdropImg, W, Hh, lightingMode, intensity) {
  if (!backdropImg) {
    ctx.fillStyle = lightingMode === 'night' ? '#060913' : '#0f131a';
    ctx.fillRect(0, 0, W, Hh);
    return;
  }

  if (lightingMode === 'day' || intensity <= 0.005) {
    ctx.drawImage(backdropImg, 0, 0, W, Hh);
    return;
  }

  if (lightingMode === 'golden') {
    ctx.save();
    const bright = (100 + intensity * 4).toFixed(1);
    const cont = (100 + intensity * 9).toFixed(1);
    const sat = (100 + intensity * 24).toFixed(1);
    const sep = (intensity * 26).toFixed(1);
    ctx.filter = `brightness(${bright}%) contrast(${cont}%) saturate(${sat}%) sepia(${sep}%)`;
    ctx.drawImage(backdropImg, 0, 0, W, Hh);
    ctx.filter = 'none';

    // Warm 3200K-3800K raking sunlight directional sweep across environment
    const rake = ctx.createLinearGradient(0, 0, W * 0.92, Hh * 0.88);
    rake.addColorStop(0, `rgba(255, 198, 106, ${(0.34 * intensity).toFixed(3)})`);
    rake.addColorStop(0.36, `rgba(255, 150, 62, ${(0.18 * intensity).toFixed(3)})`);
    rake.addColorStop(0.72, `rgba(116, 62, 34, ${(0.08 * intensity).toFixed(3)})`);
    rake.addColorStop(1, `rgba(22, 16, 36, ${(0.28 * intensity).toFixed(3)})`);
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = rake;
    ctx.fillRect(0, 0, W, Hh);

    // Subtle low-angle golden solar flare bloom from upper-left sky
    const sun = ctx.createRadialGradient(W * 0.08, Hh * 0.08, 0, W * 0.08, Hh * 0.08, Math.max(W, Hh) * 0.68);
    sun.addColorStop(0, `rgba(255, 212, 130, ${(0.24 * intensity).toFixed(3)})`);
    sun.addColorStop(0.42, `rgba(255, 152, 68, ${(0.09 * intensity).toFixed(3)})`);
    sun.addColorStop(1, 'rgba(255, 140, 60, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, Hh);
    ctx.restore();
    return;
  }

  if (lightingMode === 'night') {
    ctx.save();
    const darkBright = Math.round(100 - intensity * 66);
    const nightSat = Math.round(100 - intensity * 30);
    const nightCont = Math.round(100 + intensity * 14);
    ctx.filter = `brightness(${darkBright}%) contrast(${nightCont}%) saturate(${nightSat}%)`;
    ctx.drawImage(backdropImg, 0, 0, W, Hh);
    ctx.filter = 'none';

    // Realistic nocturnal blue-indigo ambient grade
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(14, 24, 62, ${(0.64 * intensity).toFixed(3)})`;
    ctx.fillRect(0, 0, W, Hh);

    // Deep night sky & peripheral vignette so the backlit OOH display pops naturally
    ctx.globalCompositeOperation = 'source-over';
    const sky = ctx.createLinearGradient(0, 0, 0, Hh);
    sky.addColorStop(0, `rgba(6, 12, 34, ${(0.48 * intensity).toFixed(3)})`);
    sky.addColorStop(0.55, `rgba(10, 18, 44, ${(0.22 * intensity).toFixed(3)})`);
    sky.addColorStop(1, `rgba(5, 8, 20, ${(0.38 * intensity).toFixed(3)})`);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, Hh);
    ctx.restore();
  }
}

function drawNightNeonSpill(ctx, layerCanvas, W, Hh, intensity) {
  if (intensity <= 0.01) return;
  const maxBloomW = 240;
  const scale = Math.min(1, maxBloomW / W);
  const bw = Math.max(32, Math.round(W * scale));
  const bh = Math.max(24, Math.round(Hh * scale));

  const bloomBuf = getScratchCanvas('bloom', bw, bh);
  const bctx = bloomBuf.getContext('2d', { colorSpace: 'srgb' });
  bctx.clearRect(0, 0, bw, bh);
  bctx.drawImage(layerCanvas, 0, 0, bw, bh);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Pass 1: Wide atmospheric neon/LED light spill onto surrounding architecture
  const wideBlur = Math.max(10, Math.round(W * 0.022));
  ctx.globalAlpha = Math.min(0.75, 0.56 * intensity);
  ctx.filter = `blur(${wideBlur}px) saturate(135%)`;
  ctx.drawImage(bloomBuf, 0, 0, W, Hh);

  // Pass 2: Tight frame-edge luminous backlight halo
  const tightBlur = Math.max(4, Math.round(W * 0.0075));
  ctx.globalAlpha = Math.min(0.65, 0.44 * intensity);
  ctx.filter = `blur(${tightBlur}px) brightness(120%)`;
  ctx.drawImage(bloomBuf, 0, 0, W, Hh);

  ctx.filter = 'none';
  ctx.restore();
}

function applyHorizontalMotionBlur(srcCanvas, W, Hh, spanPx) {
  const out = getScratchCanvas('motion', W, Hh);
  const octx = out.getContext('2d', { colorSpace: 'srgb' });
  octx.clearRect(0, 0, W, Hh);
  if (spanPx < 0.8) {
    octx.drawImage(srcCanvas, 0, 0);
    return out;
  }

  // GPU-accelerated 11-tap tapered directional horizontal convolution (exact normalized running mean)
  const halfTaps = 5;
  let weightSum = 0;
  octx.save();
  for (let k = -halfTaps; k <= halfTaps; k++) {
    const t = k / (halfTaps + 1);
    const w = Math.cos(t * (Math.PI / 2));
    weightSum += w;
    octx.globalAlpha = w / weightSum;
    const dx = (k / halfTaps) * spanPx;
    octx.drawImage(srcCanvas, dx, 0);
  }
  octx.restore();
  return out;
}

function renderCompositeCore(targetCanvas, backdropImg, artworkSource, cornersNorm, settings, options = {}) {
  const { showMesh = false, watermarkDemo = false, cols = 24, rows = 14 } = options;
  const W = targetCanvas.width;
  const Hh = targetCanvas.height;
  const ctx = targetCanvas.getContext('2d', { colorSpace: 'srgb' });

  const lightingMode = settings.lightingMode || 'day';
  const lightingIntensity = Math.max(0, Math.min(1, (settings.lightingIntensity ?? 75) / 100));

  ctx.clearRect(0, 0, W, Hh);
  drawGradedBackdrop(ctx, backdropImg, W, Hh, lightingMode, lightingIntensity);

  if (!artworkSource || !cornersNorm || cornersNorm.length !== 4) {
    if (watermarkDemo) {
      ctx.save();
      const pad = Math.round(W * 0.018);
      ctx.font = `700 ${Math.max(14, Math.round(W * 0.014))}px Inter, system-ui, sans-serif`;
      const label = 'V10 MOCKUP COMPOSER · DEMO PREVIEW';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(9,11,16,0.72)';
      ctx.fillRect(W - tw - pad * 2.4, Hh - pad * 2.5, tw + pad * 1.4, pad * 1.6);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(label, W - tw - pad * 1.7, Hh - pad * 1.45);
      ctx.restore();
    }
    return;
  }

  const pts = cornersNorm.map((p) => ({ x: p.x * W, y: p.y * Hh }));
  const H = solveUnitSquareHomography(pts[0], pts[1], pts[2], pts[3]);
  const curveH = settings.curve ?? 0;
  const curveV = settings.curveV ?? 0;

  const topW = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  const botW = Math.hypot(pts[2].x - pts[3].x, pts[2].y - pts[3].y);
  const leftH = Math.hypot(pts[3].x - pts[0].x, pts[3].y - pts[0].y);
  const rightH = Math.hypot(pts[2].x - pts[1].x, pts[2].y - pts[1].y);
  const avgW = Math.max(64, (topW + botW) / 2);
  const avgH = Math.max(64, (leftH + rightH) / 2);
  const prepW = Math.min(2048, Math.max(800, Math.round(avgW * 1.35)));
  const prepH = Math.min(2048, Math.max(480, Math.round(prepW * (avgH / avgW))));

  const preparedArt = buildPreparedArtwork(artworkSource, prepW, prepH, settings);

  const layer = getScratchCanvas('layer', W, Hh);
  const lctx = layer.getContext('2d', { colorSpace: 'srgb' });
  lctx.clearRect(0, 0, W, Hh);

  const grid = [];
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const rowPts = [];
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const p = projectPoint(H, u, v, curveH, curveV);
      rowPts.push({ x: p.x, y: p.y, sx: u * prepW, sy: v * prepH });
    }
    grid.push(rowPts);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = grid[r][c];
      const b = grid[r][c + 1];
      const d = grid[r + 1][c];
      const e = grid[r + 1][c + 1];
      drawTexturedTriangle(lctx, preparedArt, a.sx, a.sy, b.sx, b.sy, d.sx, d.sy, a.x, a.y, b.x, b.y, d.x, d.y);
      drawTexturedTriangle(lctx, preparedArt, b.sx, b.sy, e.sx, e.sy, d.sx, d.sy, b.x, b.y, e.x, e.y, d.x, d.y);
    }
  }

  // Pre-artwork environmental lighting effects around the frame
  if (lightingMode === 'golden' && lightingIntensity > 0.01) {
    // Deepened directional long ambient cast shadow opposite raking sunlight
    ctx.save();
    const dx = Math.max(4, avgW * 0.026 * lightingIntensity);
    const dy = Math.max(6, avgH * 0.042 * lightingIntensity);
    ctx.translate(dx, dy);
    ctx.filter = `blur(${Math.max(6, Math.round(W * 0.011))}px)`;
    ctx.fillStyle = `rgba(18, 11, 20, ${(0.44 * lightingIntensity).toFixed(3)})`;
    traceCurvedQuadPath(ctx, H, curveH, curveV, cols, rows);
    ctx.fill();
    ctx.filter = 'none';
    ctx.restore();
  } else if (lightingMode === 'night' && lightingIntensity > 0.01) {
    // Outer color-accurate neon/LED lightbox bloom spill onto surrounding frame & street
    drawNightNeonSpill(ctx, layer, W, Hh, lightingIntensity);
  }

  // Composite warped artwork
  ctx.save();
  const requestedBlend = settings.blendMode || 'source-over';
  // In Night Backlit mode, prevent 'multiply' from crushing a self-illuminated LED display into darkness
  const effectiveBlend =
    lightingMode === 'night' && lightingIntensity > 0.2 && requestedBlend === 'multiply'
      ? 'source-over'
      : requestedBlend;
  ctx.globalCompositeOperation = effectiveBlend;
  ctx.globalAlpha = settings.opacity ?? 0.95;
  ctx.drawImage(layer, 0, 0);
  ctx.restore();

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const row of grid) {
    for (const pt of row) {
      if (pt.x < minX) minX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y > maxY) maxY = pt.y;
    }
  }

  // Night self-illuminated lightbox emission & subtle LED diffuser falloff
  if (lightingMode === 'night' && lightingIntensity > 0.01) {
    ctx.save();
    traceCurvedQuadPath(ctx, H, curveH, curveV, cols, rows);
    ctx.clip();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = Math.min(0.32, 0.24 * lightingIntensity);
    ctx.drawImage(layer, 0, 0);

    // Subtle cool-white backlit diffuser glow in center
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const rad = Math.hypot(maxX - minX, maxY - minY) * 0.56;
    const ledGlow = ctx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
    ledGlow.addColorStop(0, `rgba(225, 240, 255, ${(0.12 * lightingIntensity).toFixed(3)})`);
    ledGlow.addColorStop(0.75, `rgba(180, 210, 255, ${(0.04 * lightingIntensity).toFixed(3)})`);
    ledGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = ledGlow;
    ctx.fillRect(minX - 10, minY - 10, maxX - minX + 20, maxY - minY + 20);
    ctx.restore();
  }

  // Golden Hour raking sunlight wash across warped artwork face
  if (lightingMode === 'golden' && lightingIntensity > 0.01) {
    ctx.save();
    traceCurvedQuadPath(ctx, H, curveH, curveV, cols, rows);
    ctx.clip();
    const faceGrad = ctx.createLinearGradient(minX, minY, maxX, maxY);
    faceGrad.addColorStop(0, `rgba(255, 208, 128, ${(0.28 * lightingIntensity).toFixed(3)})`);
    faceGrad.addColorStop(0.45, `rgba(255, 165, 82, ${(0.1 * lightingIntensity).toFixed(3)})`);
    faceGrad.addColorStop(1, `rgba(28, 18, 36, ${(0.24 * lightingIntensity).toFixed(3)})`);
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = faceGrad;
    ctx.fillRect(minX - 10, minY - 10, maxX - minX + 20, maxY - minY + 20);
    ctx.restore();
  }

  // Ambient shadow & AO (deepened in Golden Hour, softened for self-lit LEDs in Night mode)
  const baseShadow = settings.ambientShadow ?? 0;
  const shadow =
    lightingMode === 'golden'
      ? Math.min(1, baseShadow + 0.2 * lightingIntensity)
      : lightingMode === 'night'
        ? baseShadow * (1 - 0.55 * lightingIntensity)
        : baseShadow;

  if (shadow > 0.01) {
    ctx.save();
    traceCurvedQuadPath(ctx, H, curveH, curveV, cols, rows);
    ctx.clip();
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const rad = Math.hypot(maxX - minX, maxY - minY) * 0.58;
    const vig = ctx.createRadialGradient(cx, cy, rad * 0.32, cx, cy, rad);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.72, `rgba(0,0,0,${(shadow * 0.35).toFixed(3)})`);
    vig.addColorStop(1, `rgba(0,0,0,${(shadow * 0.78).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(minX - 10, minY - 10, maxX - minX + 20, maxY - minY + 20);

    const lipSpan = lightingMode === 'golden' ? 0.22 : 0.16;
    const lipGrad = ctx.createLinearGradient(0, minY, 0, minY + (maxY - minY) * lipSpan);
    lipGrad.addColorStop(0, `rgba(0,0,0,${(shadow * 0.58).toFixed(3)})`);
    lipGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lipGrad;
    ctx.fillRect(minX - 10, minY - 10, maxX - minX + 20, (maxY - minY) * (lipSpan + 0.09));
    ctx.restore();
  }

  // Glass Specular Sheen (preserved across all lighting modes, color-matched to time-of-day)
  const refl = settings.glassReflection ?? 0;
  if (refl > 0.01) {
    ctx.save();
    traceCurvedQuadPath(ctx, H, curveH, curveV, cols, rows);
    ctx.clip();
    ctx.globalCompositeOperation = 'screen';
    const angleRad = ((settings.reflectionAngle ?? 30) * Math.PI) / 180;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const span = Math.hypot(maxX - minX, maxY - minY) * 0.65;
    const x0 = cx - Math.cos(angleRad) * span;
    const y0 = cy - Math.sin(angleRad) * span;
    const x1 = cx + Math.cos(angleRad) * span;
    const y1 = cy + Math.sin(angleRad) * span;

    const sheenRgb =
      lightingMode === 'golden' && lightingIntensity > 0.15
        ? '255,232,188'
        : lightingMode === 'night' && lightingIntensity > 0.15
          ? '216,236,255'
          : '255,255,255';
    const sheenAccentRgb =
      lightingMode === 'golden' && lightingIntensity > 0.15
        ? '255,204,132'
        : '230,244,255';

    const sheen = ctx.createLinearGradient(x0, y0, x1, y1);
    sheen.addColorStop(0.0, `rgba(${sheenRgb},${(refl * 0.18).toFixed(3)})`);
    sheen.addColorStop(0.24, `rgba(${sheenRgb},0)`);
    sheen.addColorStop(0.38, `rgba(${sheenRgb},${(refl * 0.52).toFixed(3)})`);
    sheen.addColorStop(0.46, `rgba(${sheenRgb},${(refl * 0.12).toFixed(3)})`);
    sheen.addColorStop(0.54, `rgba(${sheenRgb},0)`);
    sheen.addColorStop(0.76, `rgba(${sheenAccentRgb},${(refl * 0.28).toFixed(3)})`);
    sheen.addColorStop(1.0, `rgba(${sheenRgb},0)`);
    ctx.fillStyle = sheen;
    ctx.fillRect(minX - 20, minY - 20, maxX - minX + 40, maxY - minY + 40);

    ctx.strokeStyle = `rgba(${sheenRgb},${(refl * 0.45).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, W * 0.0014);
    traceCurvedQuadPath(ctx, H, curveH, curveV, cols, rows);
    ctx.stroke();
    ctx.restore();
  }

  // Golden Hour warm directional rim highlight along sunlit frame/quad edge
  if (lightingMode === 'golden' && lightingIntensity > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(255, 214, 134, ${(0.52 * lightingIntensity).toFixed(3)})`;
    ctx.lineWidth = Math.max(2, W * 0.0022);
    ctx.shadowColor = `rgba(255, 174, 72, ${(0.75 * lightingIntensity).toFixed(3)})`;
    ctx.shadowBlur = Math.max(6, W * 0.009);
    traceSunlitRimEdges(ctx, H, curveH, curveV, cols, rows);
    ctx.stroke();
    ctx.restore();
  } else if (lightingMode === 'night' && lightingIntensity > 0.01) {
    // Crisp luminous bezel edge on backlit OOH housing
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = `rgba(210, 232, 255, ${(0.28 * lightingIntensity).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, W * 0.0014);
    traceCurvedQuadPath(ctx, H, curveH, curveV, cols, rows);
    ctx.stroke();
    ctx.restore();
  }

  if (showMesh) {
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = Math.max(1, W * 0.001);
    for (let r = 0; r <= rows; r += 2) {
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const pt = grid[r][c];
        if (c === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }
    for (let c = 0; c <= cols; c += 3) {
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        const pt = grid[r][c];
        if (r === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = Math.max(2, W * 0.002);
    traceCurvedQuadPath(ctx, H, curveH, curveV, cols, rows);
    ctx.stroke();
    ctx.restore();
  }

  if (watermarkDemo) {
    ctx.save();
    const pad = Math.round(W * 0.018);
    ctx.font = `700 ${Math.max(14, Math.round(W * 0.014))}px Inter, system-ui, sans-serif`;
    const label = 'V10 MOCKUP COMPOSER · DEMO PREVIEW';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(9,11,16,0.72)';
    ctx.fillRect(W - tw - pad * 2.4, Hh - pad * 2.5, tw + pad * 1.4, pad * 1.6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(label, W - tw - pad * 1.7, Hh - pad * 1.45);
    ctx.restore();
  }
}

function drawDistanceViewfinderHud(ctx, W, Hh, dx, dy, dw, dh, preset, driveByMotion, hideHudText = false) {
  ctx.save();
  // Subtle frame hairline around scaled OOH scene
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(dx + 0.5, dy + 0.5, dw - 1, dh - 1);

  // Corner optical reticle ticks
  const tick = Math.max(10, Math.round(Math.min(dw, dh) * 0.065));
  const gap = 8;
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  // TL
  ctx.moveTo(dx - gap, dy - gap + tick);
  ctx.lineTo(dx - gap, dy - gap);
  ctx.lineTo(dx - gap + tick, dy - gap);
  // TR
  ctx.moveTo(dx + dw + gap - tick, dy - gap);
  ctx.lineTo(dx + dw + gap, dy - gap);
  ctx.lineTo(dx + dw + gap, dy - gap + tick);
  // BR
  ctx.moveTo(dx + dw + gap, dy + dh + gap - tick);
  ctx.lineTo(dx + dw + gap, dy + dh + gap);
  ctx.lineTo(dx + dw + gap - tick, dy + dh + gap);
  // BL
  ctx.moveTo(dx - gap + tick, dy + dh + gap);
  ctx.lineTo(dx - gap, dy + dh + gap);
  ctx.lineTo(dx - gap, dy + dh + gap - tick);
  ctx.stroke();

  if (!hideHudText) {
    // Calibrated optical readout below scaled frame
    const fontSize = Math.max(11, Math.round(W * 0.0105));
    ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    const motionSuffix = driveByMotion ? '  ·  DRIVE-BY 60 km/h' : '';
    const readout = `OPTICAL SIM · ${preset.fovLabel.toUpperCase()} · ANGULAR SCALE ${Math.round(preset.scale * 100)}%${motionSuffix}`;
    ctx.fillText(readout, W / 2, Math.min(Hh - 14, dy + dh + gap + fontSize + 14));
  }
  ctx.restore();
}

export function renderMockupComposite(canvas, backdropImg, artworkSource, cornersNorm, settings, options = {}) {
  const { distanceMeters = 0, driveByMotion = false, hideHudText = false } = options;
  const W = canvas.width;
  const Hh = canvas.height;
  const distPreset = DISTANCE_PRESETS.find((d) => d.meters === distanceMeters) || DISTANCE_PRESETS[0];
  const needsOpticalPass = distPreset.meters > 0 || Boolean(driveByMotion);

  if (!needsOpticalPass) {
    renderCompositeCore(canvas, backdropImg, artworkSource, cornersNorm, settings, options);
    return;
  }

  // Render crisp full-res studio composite into reusable scratch scene buffer first
  const sceneCanvas = getScratchCanvas('scene', W, Hh);
  renderCompositeCore(sceneCanvas, backdropImg, artworkSource, cornersNorm, settings, {
    ...options,
    showMesh: distPreset.meters > 0 ? false : options.showMesh,
  });

  // Optional 60 km/h directional horizontal drive-by motion blur kernel
  let sourceForViewport = sceneCanvas;
  if (driveByMotion) {
    const motionScaleMap = { 0: 0.011, 20: 0.0135, 50: 0.0105, 100: 0.008 };
    const spanPx = Math.max(3, W * (motionScaleMap[distPreset.meters] ?? 0.01));
    sourceForViewport = applyHorizontalMotionBlur(sceneCanvas, W, Hh, spanPx);
  }

  const ctx = canvas.getContext('2d', { colorSpace: 'srgb' });
  ctx.clearRect(0, 0, W, Hh);

  if (distPreset.meters === 0) {
    ctx.drawImage(sourceForViewport, 0, 0, W, Hh);
    // Subtle corner indicator for 60 km/h motion preview at 0m
    ctx.save();
    const fontSize = Math.max(11, Math.round(W * 0.0105));
    ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
    const tag = 'DRIVE-BY MOTION · 60 km/h GLANCE SIM';
    const tw = ctx.measureText(tag).width;
    const padX = 12;
    const padY = 7;
    ctx.fillStyle = 'rgba(7, 10, 16, 0.82)';
    ctx.fillRect(16, 16, tw + padX * 2, fontSize + padY * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(16.5, 16.5, tw + padX * 2 - 1, fontSize + padY * 2 - 1);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(tag, 16 + padX, 16 + padY + fontSize - 2);
    ctx.restore();
    return;
  }

  // Dark neutral calibrated street-distance viewing frame
  const bgGrad = ctx.createLinearGradient(0, 0, 0, Hh);
  bgGrad.addColorStop(0, '#090c13');
  bgGrad.addColorStop(0.5, '#0c1019');
  bgGrad.addColorStop(1, '#06080d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, Hh);

  // Faint optical sightline axis guides on surround
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, Hh / 2);
  ctx.lineTo(W, Hh / 2);
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, Hh);
  ctx.stroke();
  ctx.restore();

  const dw = Math.max(64, Math.round(W * distPreset.scale));
  const dh = Math.max(40, Math.round(Hh * distPreset.scale));
  const dx = Math.round((W - dw) / 2);
  const dy = Math.round((Hh - dh) / 2);

  // Calibrated optical MTF micro-blur + atmospheric aerial contrast softening
  const mtfBlurPx = Math.max(0.35, W * distPreset.blurFactor);
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  ctx.filter = `blur(${mtfBlurPx.toFixed(2)}px) contrast(${distPreset.contrast}%)`;
  ctx.drawImage(sourceForViewport, dx, dy, dw, dh);
  ctx.filter = 'none';

  // Atmospheric aerial scatter veil tuned to time-of-day
  const lightingMode = settings.lightingMode || 'day';
  const hazeRgb =
    lightingMode === 'golden'
      ? '235, 192, 140'
      : lightingMode === 'night'
        ? '24, 34, 62'
        : '196, 212, 232';
  ctx.fillStyle = `rgba(${hazeRgb}, ${distPreset.hazeAlpha.toFixed(3)})`;
  ctx.fillRect(dx, dy, dw, dh);
  ctx.restore();

  drawDistanceViewfinderHud(ctx, W, Hh, dx, dy, dw, dh, distPreset, driveByMotion, hideHudText);
}

function srgbToLinear(c) {
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function computeGradientMetrics(lum, w, h, strongThresh) {
  let sumGrad = 0;
  let strongCount = 0;
  let strongSum = 0;
  let count = 0;
  for (let y = 0; y < h - 1; y++) {
    const row = y * w;
    for (let x = 0; x < w - 1; x++) {
      const idx = row + x;
      const gx = Math.abs(lum[idx + 1] - lum[idx]);
      const gy = Math.abs(lum[idx + w] - lum[idx]);
      const g = gx + gy;
      sumGrad += g;
      if (g > strongThresh) {
        strongCount++;
        strongSum += g;
      }
      count++;
    }
  }
  return {
    meanGrad: count ? sumGrad / count : 0,
    strongRatio: count ? strongCount / count : 0,
    strongMean: strongCount ? strongSum / strongCount : 0,
  };
}

function buildDistanceVerdict(score, contrastRatio, minRatio, passScore, cautionScore) {
  if (contrastRatio < minRatio * 0.72 || score < cautionScore) {
    return { status: 'LOW CONTRAST', tone: 'rose', score: Math.round(score) };
  }
  if (contrastRatio < minRatio || score < passScore) {
    return { status: 'SOFT', tone: 'amber', score: Math.round(score) };
  }
  return { status: 'PASS', tone: 'emerald', score: Math.round(score) };
}

/**
 * Fast OOH creative legibility analyzer (<2ms on 160x100 + 40x25 multi-scale buffers).
 * Evaluates perceptual luminance contrast, high-frequency edge clarity, and macro retention
 * across 20m, 50m, and 100m viewing thresholds.
 */
export function analyzeCreativeLegibility(artworkSource, settings = {}, options = {}) {
  if (!artworkSource) return null;
  const { driveByMotion = false } = options;

  const hiW = 160;
  const hiH = 100;
  const loW = 40;
  const loH = 25;

  const hiCanvas = getScratchCanvas('analysisHi', hiW, hiH);
  const hiCtx = hiCanvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
  hiCtx.clearRect(0, 0, hiW, hiH);

  const lightingMode = settings.lightingMode || 'day';
  const intensity = Math.max(0, Math.min(1, (settings.lightingIntensity ?? 75) / 100));
  let brightness = settings.brightness ?? 100;
  let contrast = settings.contrast ?? 100;
  let saturation = settings.saturation ?? 100;
  const warmth = Math.max(0, settings.warmth || 0);
  const blurPx = Math.max(0, (settings.blur || 0) * 0.5);

  if (lightingMode === 'night' && intensity > 0.01) {
    brightness = Math.round(brightness * (1 + 0.1 * intensity));
    contrast = Math.round(contrast * (1 + 0.08 * intensity));
  }

  hiCtx.fillStyle = '#090b10';
  hiCtx.fillRect(0, 0, hiW, hiH);
  hiCtx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${warmth}%) blur(${blurPx.toFixed(2)}px)`;
  hiCtx.drawImage(artworkSource, 0, 0, hiW, hiH);
  hiCtx.filter = 'none';

  let hiData;
  let loData;
  try {
    hiData = hiCtx.getImageData(0, 0, hiW, hiH).data;
    const loCanvas = getScratchCanvas('analysisLo', loW, loH);
    const loCtx = loCanvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
    loCtx.clearRect(0, 0, loW, loH);
    loCtx.drawImage(hiCanvas, 0, 0, loW, loH);
    loData = loCtx.getImageData(0, 0, loW, loH).data;
  } catch {
    return {
      corsProtected: true,
      contrastRatio: null,
      contrastScore: null,
      edgeClarity: null,
      d20: { status: 'SIM ACTIVE', tone: 'emerald', score: 0 },
      d50: { status: 'SIM ACTIVE', tone: 'sky', score: 0 },
      d100: { status: 'VISUAL CHECK', tone: 'amber', score: 0 },
    };
  }

  const totalHi = hiW * hiH;
  const lumHi = new Float32Array(totalHi);
  const hist = new Uint32Array(256);
  let lumSum = 0;

  for (let i = 0; i < totalHi; i++) {
    const o = i * 4;
    const y = (0.2126 * hiData[o] + 0.7152 * hiData[o + 1] + 0.0722 * hiData[o + 2]) / 255;
    lumHi[i] = y;
    lumSum += y;
    hist[Math.min(255, Math.max(0, Math.round(y * 255)))]++;
  }

  const meanLum = lumSum / totalHi;
  let varSum = 0;
  for (let i = 0; i < totalHi; i++) {
    const d = lumHi[i] - meanLum;
    varSum += d * d;
  }
  const stdDev = Math.sqrt(varSum / totalHi);

  // Fast O(256) percentile luminance lookup (p08 dark vs p92 highlight)
  const targetLow = totalHi * 0.08;
  const targetHigh = totalHi * 0.92;
  let acc = 0;
  let p08 = 0;
  let p92 = 1;
  let foundLow = false;
  for (let b = 0; b < 256; b++) {
    acc += hist[b];
    if (!foundLow && acc >= targetLow) {
      p08 = b / 255;
      foundLow = true;
    }
    if (acc >= targetHigh) {
      p92 = b / 255;
      break;
    }
  }

  const lDark = srgbToLinear(p08);
  const lLight = srgbToLinear(p92);
  const contrastRatio = Math.min(21, Math.max(1, (lLight + 0.05) / (lDark + 0.05)));

  const totalLo = loW * loH;
  const lumLo = new Float32Array(totalLo);
  for (let i = 0; i < totalLo; i++) {
    const o = i * 4;
    lumLo[i] = (0.2126 * loData[o] + 0.7152 * loData[o + 1] + 0.0722 * loData[o + 2]) / 255;
  }

  const hiGrad = computeGradientMetrics(lumHi, hiW, hiH, 0.12);
  const loGrad = computeGradientMetrics(lumLo, loW, loH, 0.1);

  // Normalized 0..100 metrics
  const ratioNorm = Math.min(100, Math.max(0, (Math.log2(contrastRatio) / Math.log2(12)) * 100));
  const stdNorm = Math.min(100, Math.max(0, (stdDev / 0.28) * 100));
  const contrastScore = Math.round(ratioNorm * 0.7 + stdNorm * 0.3);

  // Edge crispness rewards clean high-contrast typography/logo edges even with generous negative space
  const edgeSharpnessNorm = Math.min(100, Math.max(0, (hiGrad.strongMean / 0.58) * 72 + (hiGrad.strongRatio / 0.08) * 28));
  const macroRetention = hiGrad.meanGrad > 0.008 ? Math.min(1.18, loGrad.meanGrad / (hiGrad.meanGrad * 0.72)) : 0;
  const macroScore = Math.min(100, Math.max(0, macroRetention * 88));
  const blurPenalty = Math.min(34, (settings.blur || 0) * 9);
  const edgeClarity = Math.round(Math.max(0, Math.min(100, edgeSharpnessNorm * 0.62 + macroScore * 0.38 - blurPenalty)));

  const motionPenalty = driveByMotion ? 9 : 0;
  const score20 = Math.max(0, contrastScore * 0.58 + edgeClarity * 0.42 - motionPenalty * 0.6);
  const score50 = Math.max(0, contrastScore * 0.55 + edgeClarity * 0.27 + macroScore * 0.18 - motionPenalty);
  const score100 = Math.max(0, contrastScore * 0.5 + macroScore * 0.34 + edgeClarity * 0.16 - motionPenalty * 1.25);

  return {
    corsProtected: false,
    contrastRatio: Number(contrastRatio.toFixed(1)),
    contrastScore,
    edgeClarity,
    d20: buildDistanceVerdict(score20, contrastRatio, 3.0, 56, 40),
    d50: buildDistanceVerdict(score50, contrastRatio, 4.4, 62, 46),
    d100: buildDistanceVerdict(score100, contrastRatio, 6.2, 68, 52),
  };
}

export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgbComponents(hex, fallback = { r: 212, g: 175, b: 55 }) {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

/**
 * Extracts up to `count` visually distinct dominant brand color swatches (HEX + RGB + share %)
 * from the active creative canvas or uploaded image.
 */
export function extractDominantBrandPalette(artworkSource, count = 5) {
  const FALLBACK_PALETTE = [
    { hex: '#0A0D14', r: 10, g: 13, b: 20, rgbLabel: '10, 13, 20', pct: 34, fallback: true },
    { hex: '#D4AF37', r: 212, g: 175, b: 55, rgbLabel: '212, 175, 55', pct: 24, fallback: true },
    { hex: '#1E293B', r: 30, g: 41, b: 59, rgbLabel: '30, 41, 59', pct: 18, fallback: true },
    { hex: '#94A3B8', r: 148, g: 163, b: 184, rgbLabel: '148, 163, 184', pct: 14, fallback: true },
    { hex: '#F8FAFC', r: 248, g: 250, b: 252, rgbLabel: '248, 250, 252', pct: 10, fallback: true },
  ];

  if (!artworkSource) return FALLBACK_PALETTE.slice(0, count);

  const sampleW = 96;
  const sampleH = 64;
  const sc = getScratchCanvas('paletteSample', sampleW, sampleH);
  const sctx = sc.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
  sctx.clearRect(0, 0, sampleW, sampleH);
  sctx.drawImage(artworkSource, 0, 0, sampleW, sampleH);

  let data;
  try {
    data = sctx.getImageData(0, 0, sampleW, sampleH).data;
  } catch {
    return FALLBACK_PALETTE.slice(0, count);
  }

  const buckets = new Map();
  let totalValid = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 180) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let entry = buckets.get(key);
    if (!entry) {
      entry = { rSum: 0, gSum: 0, bSum: 0, count: 0 };
      buckets.set(key, entry);
    }
    entry.rSum += r;
    entry.gSum += g;
    entry.bSum += b;
    entry.count++;
    totalValid++;
  }

  if (totalValid === 0 || buckets.size === 0) {
    return FALLBACK_PALETTE.slice(0, count);
  }

  const candidates = Array.from(buckets.values())
    .map((e) => {
      const r = Math.round(e.rSum / e.count);
      const g = Math.round(e.gSum / e.count);
      const b = Math.round(e.bSum / e.count);
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const satBoost = 1 + ((maxC - minC) / 255) * 0.45;
      return {
        r,
        g,
        b,
        count: e.count,
        score: e.count * satBoost,
      };
    })
    .sort((a, b) => b.score - a.score);

  const selected = [];
  const thresholds = [52, 34, 20, 10, 0];
  for (const minDist of thresholds) {
    if (selected.length >= count) break;
    for (const c of candidates) {
      if (selected.length >= count) break;
      const tooClose = selected.some((s) => {
        const dr = s.r - c.r;
        const dg = s.g - c.g;
        const db = s.b - c.b;
        return Math.hypot(dr * 0.92, dg * 1.08, db * 0.85) < minDist;
      });
      if (!tooClose) selected.push(c);
    }
  }

  // Assign each valid pixel bucket to its nearest selected centroid for accurate coverage %
  const clusterCounts = new Array(selected.length).fill(0);
  for (const c of candidates) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < selected.length; i++) {
      const s = selected[i];
      const d = Math.hypot(s.r - c.r, s.g - c.g, s.b - c.b);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    clusterCounts[bestIdx] += c.count;
  }

  const swatches = selected
    .map((s, idx) => ({
      hex: rgbToHex(s.r, s.g, s.b),
      r: s.r,
      g: s.g,
      b: s.b,
      rgbLabel: `${s.r}, ${s.g}, ${s.b}`,
      pct: Math.max(1, Math.round((clusterCounts[idx] / totalValid) * 100)),
      fallback: false,
    }))
    .sort((a, b) => b.pct - a.pct);

  while (swatches.length < count) {
    swatches.push(FALLBACK_PALETTE[swatches.length % FALLBACK_PALETTE.length]);
  }
  return swatches.slice(0, count);
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function fitTruncatedText(ctx, text, maxW) {
  const str = String(text || '');
  if (ctx.measureText(str).width <= maxW) return str;
  let end = str.length;
  while (end > 1 && ctx.measureText(`${str.slice(0, end)}…`).width > maxW) {
    end--;
  }
  return `${str.slice(0, Math.max(1, end))}…`;
}

function getToneStyles(tone) {
  if (tone === 'emerald') {
    return { bg: 'rgba(16, 185, 129, 0.18)', border: 'rgba(52, 211, 153, 0.65)', text: '#6EE7B7', bar: '#10B981' };
  }
  if (tone === 'amber') {
    return { bg: 'rgba(245, 158, 11, 0.18)', border: 'rgba(251, 191, 36, 0.65)', text: '#FCD34D', bar: '#F59E0B' };
  }
  if (tone === 'rose') {
    return { bg: 'rgba(244, 63, 94, 0.18)', border: 'rgba(251, 113, 133, 0.68)', text: '#FDA4AF', bar: '#F43F5E' };
  }
  return { bg: 'rgba(56, 189, 248, 0.16)', border: 'rgba(125, 211, 252, 0.55)', text: '#7DD3FC', bar: '#38BDF8' };
}

/**
 * Generates an executive 3840 × 2160 px (4K UHD) dark-obsidian architectural Client Pitch Board PNG.
 * Includes:
 * - Top White-Label Agency Header (active WhiteLabelAgencyBar state)
 * - Main Hero Composited Preview in active Lighting Mode (day / golden / night)
 * - 3 auto-rendered distance legibility thumbnails (20m, 50m, 100m) + PASS / SOFT / LOW CONTRAST badges
 * - Active lighting & surface optics metadata telemetry
 * - Top 5 extracted dominant HEX/RGB brand color swatches from the active creative
 * - Specimen watermark overlay when locked (isProUnlocked === false); clean 4K unwatermarked board when unlocked
 */
export async function renderClientPitchBoard4K({
  backdropImg,
  backdropMeta = { w: 1920, h: 1080, name: 'Architectural Billboard' },
  artworkSource,
  artworkName = 'Campaign Creative',
  corners,
  settings = {},
  driveByMotion = false,
  agencyBrand = null,
  isProUnlocked = false,
}) {
  const W = 3840;
  const H = 2160;
  const board = document.createElement('canvas');
  board.width = W;
  board.height = H;
  const ctx = board.getContext('2d', { colorSpace: 'srgb' });

  const brandEnabled = Boolean(agencyBrand?.enabled);
  const accentHex = brandEnabled && agencyBrand?.accentColor ? agencyBrand.accentColor : '#D4AF37';
  const accentRgb = hexToRgbComponents(accentHex);
  const accentRgba = (a) => `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, ${a})`;

  const agencyTitle = brandEnabled && agencyBrand?.agencyName?.trim()
    ? agencyBrand.agencyName.trim()
    : 'V10 ARCHITECTURAL MOCKUP STUDIO';
  const agencyTagline = brandEnabled && agencyBrand?.tagline?.trim()
    ? agencyBrand.tagline.trim()
    : 'OOH Spatial Compositing & Executive Visual Presentation';
  const agencyEmail = brandEnabled && agencyBrand?.email?.trim()
    ? agencyBrand.email.trim()
    : 'info@aitoolsprosmart.com';
  const agencyWeb = brandEnabled && agencyBrand?.website?.trim()
    ? agencyBrand.website.trim()
    : 'aitoolsprosmart.com';

  let logoImg = null;
  if (brandEnabled && agencyBrand?.logoDataUrl) {
    logoImg = await loadImageElement(agencyBrand.logoDataUrl).catch(() => null);
  }

  const lightingMode = settings.lightingMode || 'day';
  const lightingIntensity = settings.lightingIntensity ?? 75;
  const lightingDef = LIGHTING_MODES.find((m) => m.id === lightingMode) || LIGHTING_MODES[0];
  const legibility = analyzeCreativeLegibility(artworkSource, settings, { driveByMotion });
  const palette = extractDominantBrandPalette(artworkSource || backdropImg, 5);
  const dateIso = new Date().toISOString().slice(0, 10);
  const dateRef = dateIso.replace(/-/g, '');

  // ── 1. Dark-Obsidian Architectural Canvas Base ────────────────────────────
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#06080E');
  bgGrad.addColorStop(0.45, '#090D16');
  bgGrad.addColorStop(1, '#04060B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient architectural glow behind header & hero
  const ambientGlow = ctx.createRadialGradient(540, 140, 40, 540, 140, 1650);
  ambientGlow.addColorStop(0, accentRgba(0.11));
  ambientGlow.addColorStop(0.5, accentRgba(0.03));
  ambientGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ambientGlow;
  ctx.fillRect(0, 0, W, H);

  // Faint architectural blueprint grid lines
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.022)';
  ctx.lineWidth = 1;
  for (let gx = 120; gx < W; gx += 120) {
    ctx.beginPath();
    ctx.moveTo(gx, 214);
    ctx.lineTo(gx, H - 84);
    ctx.stroke();
  }
  for (let gy = 300; gy < H - 84; gy += 120) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Outer presentation border hairline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // ── 2. Top White-Label Agency Header Band (y: 0..214) ─────────────────────
  const headerH = 214;
  const headerGrad = ctx.createLinearGradient(0, 0, W, 0);
  headerGrad.addColorStop(0, '#0A0E18');
  headerGrad.addColorStop(0.55, '#0C111D');
  headerGrad.addColorStop(1, '#080B13');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, headerH);

  // Accent structural rule under header
  const ruleGrad = ctx.createLinearGradient(0, 0, W, 0);
  ruleGrad.addColorStop(0, accentHex);
  ruleGrad.addColorStop(0.55, accentRgba(0.65));
  ruleGrad.addColorStop(1, accentRgba(0.18));
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(0, headerH - 4, W, 4);

  // Agency Logo / Monogram Medallion
  const logoX = 76;
  const logoY = 48;
  const logoSize = 114;
  ctx.save();
  traceRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 22);
  ctx.fillStyle = '#06080E';
  ctx.fill();
  ctx.strokeStyle = accentRgba(0.55);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.clip();

  if (logoImg) {
    const pad = 12;
    const avail = logoSize - pad * 2;
    const lw = logoImg.naturalWidth || logoImg.width || avail;
    const lh = logoImg.naturalHeight || logoImg.height || avail;
    const ls = Math.min(avail / lw, avail / lh);
    const dw = lw * ls;
    const dh = lh * ls;
    ctx.drawImage(logoImg, logoX + (logoSize - dw) / 2, logoY + (logoSize - dh) / 2, dw, dh);
  } else {
    const monogram = agencyTitle
      .split(/[\s&·-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'V10';
    ctx.fillStyle = accentRgba(0.14);
    ctx.fillRect(logoX, logoY, logoSize, logoSize);
    ctx.fillStyle = accentHex;
    ctx.font = '900 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(monogram, logoX + logoSize / 2, logoY + logoSize / 2 + 2);
  }
  ctx.restore();

  // Agency Header Left Copy
  const titleX = logoX + logoSize + 36;
  const maxHeaderLeftW = 1950;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = accentHex;
  ctx.font = '800 20px Inter, system-ui, sans-serif';
  const headerEyebrow = isProUnlocked
    ? '4K ARCHITECTURAL CLIENT PITCH BOARD  ·  OOH SPATIAL & LEGIBILITY DOSSIER'
    : '4K ARCHITECTURAL PITCH BOARD  ·  DEMO SPECIMEN PREVIEW';
  ctx.fillText(headerEyebrow, titleX, 74);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 48px Inter, system-ui, sans-serif';
  ctx.fillText(fitTruncatedText(ctx, agencyTitle.toUpperCase(), maxHeaderLeftW), titleX, 130);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 23px Inter, system-ui, sans-serif';
  const subLine = `${agencyTagline}   ·   ${agencyEmail}${agencyWeb ? `   ·   ${agencyWeb}` : ''}`;
  ctx.fillText(fitTruncatedText(ctx, subLine, maxHeaderLeftW), titleX, 168);

  // Agency Header Right Dossier Stamp
  const rightEdge = W - 76;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '800 22px Inter, system-ui, sans-serif';
  ctx.fillText(`BOARD REF · V10-OOH-${dateRef}`, rightEdge, 76);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 30px Inter, system-ui, sans-serif';
  ctx.fillText(
    fitTruncatedText(ctx, `${backdropMeta.name || 'Architectural Surface'}  ·  ${artworkName}`, 1280),
    rightEdge,
    122
  );

  ctx.fillStyle = accentHex;
  ctx.font = '700 21px Inter, system-ui, sans-serif';
  ctx.fillText(
    `LIGHTING: ${lightingDef.label.toUpperCase()} (${lightingIntensity}%)   ·   3840 × 2160 UHD sRGB   ·   ISSUED ${dateIso}`,
    rightEdge,
    164
  );

  // ── 3. Main Hero Composited Preview Card (Left Column) ────────────────────
  const bodyY = 250;
  const bodyH = 1800;
  const heroX = 76;
  const heroW = 2460;

  ctx.save();
  traceRoundedRect(ctx, heroX, bodyY, heroW, bodyH, 28);
  ctx.fillStyle = '#0B0F19';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Hero Card Top Bar
  const heroTopH = 88;
  ctx.save();
  traceRoundedRect(ctx, heroX, bodyY, heroW, heroTopH, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(heroX + 24, bodyY + heroTopH, heroW - 48, 1.5);

  // Accent dot + Hero title
  ctx.beginPath();
  ctx.arc(heroX + 42, bodyY + 45, 8, 0, Math.PI * 2);
  ctx.fillStyle = accentHex;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 24px Inter, system-ui, sans-serif';
  ctx.fillText('PRIMARY COMPOSITED HERO STAGE', heroX + 66, bodyY + 53);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 21px Inter, system-ui, sans-serif';
  ctx.fillText(
    fitTruncatedText(ctx, `Surface: ${backdropMeta.name || 'Custom Backdrop'} (${backdropMeta.w}×${backdropMeta.h} Native)`, 920),
    heroX + 540,
    bodyY + 53
  );

  // Lighting Mode Pill on Hero Top Right
  const lightPillText =
    lightingMode === 'night'
      ? `NIGHT NEON BACKLIT · ${lightingIntensity}%`
      : lightingMode === 'golden'
        ? `GOLDEN HOUR 3400K · ${lightingIntensity}%`
        : `DAYLIGHT STUDIO · ${lightingIntensity}%`;
  const lightPillTone =
    lightingMode === 'night'
      ? { bg: 'rgba(99, 102, 241, 0.20)', border: 'rgba(129, 140, 248, 0.65)', text: '#C7D2FE' }
      : lightingMode === 'golden'
        ? { bg: 'rgba(249, 115, 22, 0.20)', border: 'rgba(251, 146, 60, 0.65)', text: '#FED7AA' }
        : { bg: accentRgba(0.18), border: accentRgba(0.65), text: '#FDE68A' };

  ctx.font = '800 19px Inter, system-ui, sans-serif';
  const lpW = ctx.measureText(lightPillText).width + 44;
  const lpX = heroX + heroW - lpW - 32;
  const lpY = bodyY + 21;
  ctx.save();
  traceRoundedRect(ctx, lpX, lpY, lpW, 46, 12);
  ctx.fillStyle = lightPillTone.bg;
  ctx.fill();
  ctx.strokeStyle = lightPillTone.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = lightPillTone.text;
  ctx.textAlign = 'center';
  ctx.fillText(lightPillText, lpX + lpW / 2, lpY + 30);
  ctx.restore();

  // Render High-Res Hero Composite preserving backdrop natural aspect ratio
  const heroPad = 28;
  const heroFooterH = 84;
  const vpX = heroX + heroPad;
  const vpY = bodyY + heroTopH + heroPad;
  const vpW = heroW - heroPad * 2;
  const vpH = bodyH - heroTopH - heroFooterH - heroPad * 2;

  // Recessed dark gallery matte inside hero viewport
  ctx.save();
  traceRoundedRect(ctx, vpX, vpY, vpW, vpH, 20);
  ctx.fillStyle = '#05070C';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.clip();

  const natW = backdropImg?.naturalWidth || backdropMeta.w || 1920;
  const natH = backdropImg?.naturalHeight || backdropMeta.h || 1080;
  const natAspect = natW / natH;
  const vpAspect = vpW / vpH;

  let drawW = vpW;
  let drawH = vpH;
  if (natAspect > vpAspect) {
    drawW = vpW;
    drawH = Math.round(vpW / natAspect);
  } else {
    drawH = vpH;
    drawW = Math.round(vpH * natAspect);
  }
  const drawX = vpX + Math.round((vpW - drawW) / 2);
  const drawY = vpY + Math.round((vpH - drawH) / 2);

  const heroCanvas = document.createElement('canvas');
  heroCanvas.width = Math.max(640, drawW);
  heroCanvas.height = Math.max(400, drawH);

  renderMockupComposite(heroCanvas, backdropImg, artworkSource, corners, settings, {
    showMesh: false,
    watermarkDemo: false,
    cols: 36,
    rows: 20,
    distanceMeters: 0,
    driveByMotion: false,
  });

  ctx.drawImage(heroCanvas, drawX, drawY, drawW, drawH);

  // Subtle architectural framing border around rendered plate
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(drawX + 1, drawY + 1, drawW - 2, drawH - 2);

  // Specimen diagonal watermark inside Hero stage when locked (free mode)
  if (!isProUnlocked) {
    ctx.save();
    ctx.translate(vpX + vpW / 2, vpY + vpH / 2);
    ctx.rotate(-Math.PI / 10);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 108px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.24)';
    ctx.lineWidth = 3;
    for (let row = -1; row <= 1; row++) {
      const yy = row * 380;
      const mark = 'SPECIMEN PREVIEW · V10 DEMO';
      ctx.fillText(mark, 0, yy);
      ctx.strokeText(mark, 0, yy);
    }
    ctx.restore();

    // Bottom-right specimen badge inside hero
    const badgeLabel = 'FREE SPECIMEN WATERMARK · UNLOCK PRO FOR CLEAN 4K WHITE-LABEL BOARD';
    ctx.font = '800 20px Inter, system-ui, sans-serif';
    const bw = ctx.measureText(badgeLabel).width + 52;
    const bx = vpX + vpW - bw - 28;
    const by = vpY + vpH - 74;
    traceRoundedRect(ctx, bx, by, bw, 48, 12);
    ctx.fillStyle = 'rgba(7, 10, 16, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#FCD34D';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeLabel, bx + bw / 2, by + 25);
  }
  ctx.restore();

  // Hero Card Bottom Spec Bar
  const heroFootY = bodyY + bodyH - heroFooterH;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(heroX + 24, heroFootY, heroW - 48, 1.5);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '800 21px Inter, system-ui, sans-serif';
  ctx.fillText(
    fitTruncatedText(ctx, `CREATIVE ASSET: ${artworkName}`, 1150),
    heroX + 34,
    heroFootY + 51
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 20px Inter, system-ui, sans-serif';
  ctx.fillText(
    `HOMOGRAPHY 36×20 MESH  ·  ARCH H ${Math.round((settings.curve || 0) * 100)}% / V ${Math.round((settings.curveV || 0) * 100)}%  ·  BLEND ${(settings.blendMode || 'source-over').toUpperCase()}  ·  SHEEN ${Math.round((settings.glassReflection || 0) * 100)}%`,
    heroX + heroW - 34,
    heroFootY + 51
  );

  // ── 4. Right Technical Sidebar Strip (x: 2576..3764, w: 1188) ─────────────
  const sideX = heroX + heroW + 40;
  const sideW = W - 76 - sideX; // 1188px

  // ── 4A. Distance Legibility Matrix (20m, 50m, 100m) ───────────────────────
  const distCardY = bodyY;
  const distCardH = 928;

  ctx.save();
  traceRoundedRect(ctx, sideX, distCardY, sideW, distCardH, 28);
  ctx.fillStyle = '#0B0F19';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Distance Panel Header
  ctx.textAlign = 'left';
  ctx.fillStyle = accentHex;
  ctx.font = '800 18px Inter, system-ui, sans-serif';
  ctx.fillText('OOH OPTICAL TELEMETRY · ANALYZECREATIVELEGIBILITY()', sideX + 32, distCardY + 42);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 28px Inter, system-ui, sans-serif';
  ctx.fillText('Distance Legibility Audit', sideX + 32, distCardY + 78);

  // Contrast & Clarity Telemetry Pill on right of Distance header
  const teleStr = legibility?.corsProtected
    ? 'OPTICAL SIM ACTIVE'
    : `CONTRAST ${legibility?.contrastRatio ?? '--'}:1  ·  CLARITY ${legibility?.edgeClarity ?? '--'}%`;
  ctx.font = '800 18px Inter, system-ui, sans-serif';
  const teleW = ctx.measureText(teleStr).width + 34;
  const teleX = sideX + sideW - teleW - 30;
  const teleY = distCardY + 34;
  ctx.save();
  traceRoundedRect(ctx, teleX, teleY, teleW, 42, 10);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.textAlign = 'center';
  ctx.fillText(teleStr, teleX + teleW / 2, teleY + 27);
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(sideX + 28, distCardY + 98, sideW - 56, 1.5);

  const distanceSpecs = [
    {
      meters: 20,
      preset: DISTANCE_PRESETS.find((d) => d.meters === 20) || DISTANCE_PRESETS[1],
      title: '20m · Pedestrian / Urban',
      subtitle: 'Close-range street & retail fascia legibility',
      verdict: legibility?.d20 || { status: 'PASS', tone: 'emerald', score: 80 },
    },
    {
      meters: 50,
      preset: DISTANCE_PRESETS.find((d) => d.meters === 50) || DISTANCE_PRESETS[2],
      title: '50m · City Avenue',
      subtitle: 'Boulevard traffic & intersection sightline',
      verdict: legibility?.d50 || { status: 'PASS', tone: 'emerald', score: 72 },
    },
    {
      meters: 100,
      preset: DISTANCE_PRESETS.find((d) => d.meters === 100) || DISTANCE_PRESETS[3],
      title: '100m · Highway OOH',
      subtitle: 'Expressway high-speed macro silhouette retention',
      verdict: legibility?.d100 || { status: 'SOFT', tone: 'amber', score: 62 },
    },
  ];

  // Offscreen thumbnail canvas sized to natural backdrop aspect ratio
  const thumbSlotW = 420;
  const thumbSlotH = 212;
  const thumbRenderW = natAspect >= 1 ? 640 : Math.max(260, Math.round(420 * natAspect));
  const thumbRenderH = natAspect >= 1 ? Math.max(260, Math.round(640 / natAspect)) : 420;
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = thumbRenderW;
  thumbCanvas.height = thumbRenderH;

  const rowStartY = distCardY + 120;
  const rowH = 248;
  const rowGap = 20;

  distanceSpecs.forEach((item, idx) => {
    const ry = rowStartY + idx * (rowH + rowGap);
    const rx = sideX + 28;
    const rw = sideW - 56;

    // Row container card
    ctx.save();
    traceRoundedRect(ctx, rx, ry, rw, rowH, 18);
    ctx.fillStyle = '#070A12';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Render calibrated optical distance simulation thumbnail
    renderMockupComposite(thumbCanvas, backdropImg, artworkSource, corners, settings, {
      showMesh: false,
      watermarkDemo: false,
      cols: 20,
      rows: 12,
      distanceMeters: item.meters,
      driveByMotion,
      hideHudText: true,
    });

    const tx = rx + 18;
    const ty = ry + 18;
    ctx.save();
    traceRoundedRect(ctx, tx, ty, thumbSlotW, thumbSlotH, 14);
    ctx.fillStyle = '#06080E';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.clip();

    const tScale = Math.min(thumbSlotW / thumbRenderW, thumbSlotH / thumbRenderH);
    const tdw = Math.round(thumbRenderW * tScale);
    const tdh = Math.round(thumbRenderH * tScale);
    ctx.drawImage(
      thumbCanvas,
      tx + Math.round((thumbSlotW - tdw) / 2),
      ty + Math.round((thumbSlotH - tdh) / 2),
      tdw,
      tdh
    );

    // Corner distance tag inside thumbnail
    traceRoundedRect(ctx, tx + 12, ty + 12, 86, 32, 8);
    ctx.fillStyle = 'rgba(6, 8, 14, 0.86)';
    ctx.fill();
    ctx.strokeStyle = accentRgba(0.6);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = accentHex;
    ctx.font = '900 17px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${item.meters}m`, tx + 55, ty + 34);
    ctx.restore();

    // Right side of distance row: Verdict badge, title, score bar, optical parameters
    const infoX = tx + thumbSlotW + 26;
    const infoW = rx + rw - infoX - 22;
    const tone = getToneStyles(item.verdict.tone);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 25px Inter, system-ui, sans-serif';
    ctx.fillText(item.title, infoX, ry + 50);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText(fitTruncatedText(ctx, item.subtitle, infoW), infoX, ry + 80);

    // Status Badge (PASS / SOFT / LOW CONTRAST)
    const badgeText = item.verdict.status;
    ctx.font = '900 20px Inter, system-ui, sans-serif';
    const badgeW = Math.max(138, ctx.measureText(badgeText).width + 44);
    const badgeY = ry + 100;
    ctx.save();
    traceRoundedRect(ctx, infoX, badgeY, badgeW, 44, 10);
    ctx.fillStyle = tone.bg;
    ctx.fill();
    ctx.strokeStyle = tone.border;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = tone.text;
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, infoX + badgeW / 2, badgeY + 29);
    ctx.restore();

    // Numeric Score next to badge
    ctx.textAlign = 'right';
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '800 21px Inter, system-ui, sans-serif';
    const scoreText = legibility?.corsProtected ? 'VISUAL CHECK' : `SCORE ${item.verdict.score} / 100`;
    ctx.fillText(scoreText, rx + rw - 22, badgeY + 30);

    // Progress Meter Bar
    const barY = ry + 166;
    const barH = 12;
    ctx.save();
    traceRoundedRect(ctx, infoX, barY, infoW, barH, 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    const fillRatio = legibility?.corsProtected ? 0.72 : Math.max(0.06, Math.min(1, (item.verdict.score || 0) / 100));
    traceRoundedRect(ctx, infoX, barY, Math.round(infoW * fillRatio), barH, 6);
    ctx.fillStyle = tone.bar;
    ctx.fill();
    ctx.restore();

    // Optical Scale / Haze Readout
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748B';
    ctx.font = '700 16px Inter, system-ui, sans-serif';
    ctx.fillText(
      `ANGULAR SCALE ${Math.round(item.preset.scale * 100)}%   ·   HAZE ${Math.round(item.preset.hazeAlpha * 100)}%   ·   ${driveByMotion ? '60 km/h MOTION' : 'STATIC VIEW'}`,
      infoX,
      ry + 214
    );
  });

  // ── 4B. Active Lighting & Surface Optics Metadata Panel ───────────────────
  const optCardY = distCardY + distCardH + 30;
  const optCardH = 382;

  ctx.save();
  traceRoundedRect(ctx, sideX, optCardY, sideW, optCardH, 28);
  ctx.fillStyle = '#0B0F19';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = accentHex;
  ctx.font = '800 18px Inter, system-ui, sans-serif';
  ctx.fillText('SPATIAL CALIBRATION TELEMETRY', sideX + 32, optCardY + 42);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 26px Inter, system-ui, sans-serif';
  ctx.fillText('Active Lighting & Surface Optics', sideX + 32, optCardY + 76);

  const opticsItems = [
    {
      k: 'LIGHTING MODE',
      v: `${lightingDef.label}`,
      sub: `Intensity ${lightingIntensity}%`,
    },
    {
      k: 'CURVED WARP',
      v: `H ${Math.round((settings.curve || 0) * 100)}% · V ${Math.round((settings.curveV || 0) * 100)}%`,
      sub: '4-Corner Projective Mesh',
    },
    {
      k: 'SURFACE BLEND',
      v: `${(settings.blendMode || 'source-over').toUpperCase()}`,
      sub: `Opacity ${Math.round((settings.opacity ?? 0.95) * 100)}% · Fit ${(settings.fitMode || 'cover').toUpperCase()}`,
    },
    {
      k: 'SPECULAR & AO',
      v: `Sheen ${Math.round((settings.glassReflection || 0) * 100)}% @ ${settings.reflectionAngle ?? 30}°`,
      sub: `Ambient Occlusion ${Math.round((settings.ambientShadow || 0) * 100)}%`,
    },
    {
      k: 'COLOR GRADING',
      v: `EXP ${settings.brightness ?? 100}% · CON ${settings.contrast ?? 100}%`,
      sub: `SAT ${settings.saturation ?? 100}% · WARM ${settings.warmth || 0}%`,
    },
    {
      k: 'OPTICS & MOTION',
      v: driveByMotion ? '60 km/h Drive-By Sim' : 'Static Architectural',
      sub: `Lens Blur ${(settings.blur || 0).toFixed(1)}px · sRGB Clean`,
    },
  ];

  const tileCols = 3;
  const tileGap = 16;
  const tilePadX = 28;
  const tileW = Math.floor((sideW - tilePadX * 2 - tileGap * (tileCols - 1)) / tileCols);
  const tileH = 118;
  const tileStartY = optCardY + 102;

  opticsItems.forEach((metric, idx) => {
    const col = idx % tileCols;
    const row = Math.floor(idx / tileCols);
    const mx = sideX + tilePadX + col * (tileW + tileGap);
    const my = tileStartY + row * (tileH + tileGap);

    ctx.save();
    traceRoundedRect(ctx, mx, my, tileW, tileH, 16);
    ctx.fillStyle = '#070A12';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748B';
    ctx.font = '800 15px Inter, system-ui, sans-serif';
    ctx.fillText(metric.k, mx + 18, my + 32);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 22px Inter, system-ui, sans-serif';
    ctx.fillText(fitTruncatedText(ctx, metric.v, tileW - 34), mx + 18, my + 67);

    ctx.fillStyle = accentHex;
    ctx.font = '700 16px Inter, system-ui, sans-serif';
    ctx.fillText(fitTruncatedText(ctx, metric.sub, tileW - 34), mx + 18, my + 98);
  });

  // ── 4C. Top 5 Extracted Dominant Brand Color Swatches Panel ───────────────
  const palCardY = optCardY + optCardH + 30;
  const palCardH = bodyY + bodyH - palCardY; // 430px

  ctx.save();
  traceRoundedRect(ctx, sideX, palCardY, sideW, palCardH, 28);
  ctx.fillStyle = '#0B0F19';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = accentHex;
  ctx.font = '800 18px Inter, system-ui, sans-serif';
  ctx.fillText('AUTOMATED CHROMATIC EXTRACTION · CREATIVE DNA', sideX + 32, palCardY + 42);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 26px Inter, system-ui, sans-serif';
  ctx.fillText('Top 5 Dominant Brand Swatches (HEX / RGB)', sideX + 32, palCardY + 76);

  const swGap = 16;
  const swPadX = 28;
  const swW = Math.floor((sideW - swPadX * 2 - swGap * 4) / 5);
  const swY = palCardY + 102;
  const swH = palCardH - 130;

  palette.forEach((sw, idx) => {
    const sx = sideX + swPadX + idx * (swW + swGap);

    ctx.save();
    traceRoundedRect(ctx, sx, swY, swW, swH, 16);
    ctx.fillStyle = '#070A12';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Swatch color well
    const wellH = Math.round(swH * 0.56);
    ctx.save();
    traceRoundedRect(ctx, sx + 10, swY + 10, swW - 20, wellH, 12);
    ctx.fillStyle = sw.hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Coverage % chip in top-right of color well
    const pctText = `${sw.pct}%`;
    ctx.font = '800 15px Inter, system-ui, sans-serif';
    const pctW = ctx.measureText(pctText).width + 20;
    traceRoundedRect(ctx, sx + swW - 18 - pctW, swY + 18, pctW, 28, 7);
    ctx.fillStyle = 'rgba(6, 8, 14, 0.78)';
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.fillText(pctText, sx + swW - 18 - pctW / 2, swY + 37);

    // Rank pill in top-left of color well
    traceRoundedRect(ctx, sx + 18, swY + 18, 38, 28, 7);
    ctx.fillStyle = 'rgba(6, 8, 14, 0.78)';
    ctx.fill();
    ctx.fillStyle = accentHex;
    ctx.fillText(`0${idx + 1}`, sx + 37, swY + 37);
    ctx.restore();

    // HEX + RGB labels below well
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 22px Consolas, "Courier New", monospace';
    ctx.fillText(sw.hex, sx + 14, swY + wellH + 46);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 15px Consolas, "Courier New", monospace';
    ctx.fillText(`RGB(${sw.rgbLabel})`, sx + 14, swY + wellH + 76);

    ctx.fillStyle = '#64748B';
    ctx.font = '700 14px Inter, system-ui, sans-serif';
    ctx.fillText(sw.fallback ? 'STUDIO SPEC' : 'EXTRACTED', sx + 14, swY + wellH + 104);
  });

  // ── 5. Bottom Architectural Footer Bar (y: 2076..2160) ────────────────────
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(76, 2076, W - 152, 1.5);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 19px Inter, system-ui, sans-serif';
  const footerLeft = isProUnlocked && brandEnabled
    ? `${agencyTitle.toUpperCase()}   ·   ${agencyEmail}${agencyWeb ? `   ·   ${agencyWeb}` : ''}   ·   CONFIDENTIAL CLIENT PRESENTATION`
    : 'V10 BILLBOARD & PERSPECTIVE MOCKUP STUDIO   ·   AITOOLSPROSMART.COM   ·   UNLOCK PRO FOR UNWATERMARKED WHITE-LABEL 4K PITCH BOARDS';
  ctx.fillText(fitTruncatedText(ctx, footerLeft, 2400), 76, 2122);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '700 19px Inter, system-ui, sans-serif';
  ctx.fillText(
    `sRGB IEC61966-2.1   ·   3840 × 2160 UHD   ·   ZERO METADATA   ·   ${dateIso}`,
    W - 76,
    2122
  );

  return board;
}

export const WEB_HERO_RESOLUTIONS = [
  { id: '1920x1080', label: '1920×1080 (FHD)', width: 1920, height: 1080 },
  { id: '2560x1440', label: '2560×1440 (QHD)', width: 2560, height: 1440 },
];

function applySubtleWebSharpen(canvas, amount = 0.24) {
  if (!canvas || amount <= 0) return;
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
  let srcData;
  try {
    srcData = ctx.getImageData(0, 0, w, h);
  } catch {
    return; // Gracefully skip pixel sharpening if image is CORS-tainted
  }
  const src = srcData.data;
  const out = new Uint8ClampedArray(src.length);
  const center = 1 + 4 * amount;
  const side = -amount;

  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const idx = (row + x) * 4;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        out[idx] = src[idx];
        out[idx + 1] = src[idx + 1];
        out[idx + 2] = src[idx + 2];
        out[idx + 3] = src[idx + 3];
        continue;
      }
      const up = idx - w * 4;
      const dn = idx + w * 4;
      const lt = idx - 4;
      const rt = idx + 4;
      out[idx] = Math.max(0, Math.min(255, src[idx] * center + (src[up] + src[dn] + src[lt] + src[rt]) * side));
      out[idx + 1] = Math.max(
        0,
        Math.min(255, src[idx + 1] * center + (src[up + 1] + src[dn + 1] + src[lt + 1] + src[rt + 1]) * side)
      );
      out[idx + 2] = Math.max(
        0,
        Math.min(255, src[idx + 2] * center + (src[up + 2] + src[dn + 2] + src[lt + 2] + src[rt + 2]) * side)
      );
      out[idx + 3] = src[idx + 3];
    }
  }

  ctx.putImageData(new ImageData(out, w, h), 0, 0);
}

function renderCover16x9WebHeroCanvas({
  backdropImg,
  artworkSource,
  corners,
  settings,
  width = 1920,
  height = 1080,
  watermarkDemo = false,
  sharpen = true,
}) {
  const natW = backdropImg?.naturalWidth || width;
  const natH = backdropImg?.naturalHeight || height;

  // Render full aspect-accurate composite first so 4-corner normalized coordinates stay exact
  const scaleToCover = Math.max(width / natW, height / natH);
  const compW = Math.max(width, Math.round(natW * scaleToCover));
  const compH = Math.max(height, Math.round(natH * scaleToCover));

  const compCanvas = document.createElement('canvas');
  compCanvas.width = compW;
  compCanvas.height = compH;

  renderMockupComposite(compCanvas, backdropImg, artworkSource, corners, settings, {
    showMesh: false,
    watermarkDemo,
    cols: 36,
    rows: 20,
    distanceMeters: 0,
    driveByMotion: false,
  });

  const outCanvas = document.createElement('canvas');
  outCanvas.width = width;
  outCanvas.height = height;
  const octx = outCanvas.getContext('2d', { colorSpace: 'srgb' });
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  const sx = Math.round((compW - width) / 2);
  const sy = Math.round((compH - height) / 2);
  octx.drawImage(compCanvas, sx, sy, width, height, 0, 0, width, height);

  if (sharpen) {
    applySubtleWebSharpen(outCanvas, 0.24);
  }
  return outCanvas;
}

/**
 * Exports a Core-Web-Vitals-optimized sRGB WebP (<250 KB target) sized cleanly to
 * 1920×1080 or 2560×1440 with subtle web sharpening & zero EXIF metadata.
 */
export async function exportWebHeroWebp({
  backdropImg,
  artworkSource,
  corners,
  settings,
  width = 1920,
  height = 1080,
  maxBytes = 250 * 1024,
  isProUnlocked = false,
}) {
  const outW = isProUnlocked ? width : Math.min(1920, width);
  const outH = isProUnlocked ? height : Math.round((outW * 9) / 16);

  const webCanvas = renderCover16x9WebHeroCanvas({
    backdropImg,
    artworkSource,
    corners,
    settings,
    width: outW,
    height: outH,
    watermarkDemo: !isProUnlocked,
    sharpen: true,
  });

  const qualitySteps = [0.88, 0.82, 0.76, 0.7, 0.64, 0.58, 0.52, 0.46, 0.4];
  let bestBlob = null;
  let bestQuality = qualitySteps[0];

  for (const q of qualitySteps) {
    const blob = await new Promise((resolve) => webCanvas.toBlob(resolve, 'image/webp', q));
    if (!blob) continue;
    bestBlob = blob;
    bestQuality = q;
    if (blob.size <= maxBytes) break;
  }

  if (!bestBlob) throw new Error('WebP encoding failed');

  return {
    blob: bestBlob,
    width: outW,
    height: outH,
    quality: bestQuality,
    bytes: bestBlob.size,
    kb: Math.max(1, Math.round(bestBlob.size / 1024)),
    underBudget: bestBlob.size <= maxBytes,
  };
}

/**
 * Fast asynchronous Core Web Vitals payload estimator for the live Website Hero viewport.
 */
export async function estimateWebHeroTelemetry(sourceCanvas, width = 1920, height = 1080, maxBytes = 250 * 1024) {
  if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return null;
  const probe = getScratchCanvas('webHeroProbe', width, height);
  const pctx = probe.getContext('2d', { colorSpace: 'srgb' });
  const scale = Math.max(width / sourceCanvas.width, height / sourceCanvas.height);
  const dw = Math.round(sourceCanvas.width * scale);
  const dh = Math.round(sourceCanvas.height * scale);
  pctx.clearRect(0, 0, width, height);
  pctx.drawImage(sourceCanvas, Math.round((width - dw) / 2), Math.round((height - dh) / 2), dw, dh);

  for (const q of [0.82, 0.72, 0.62, 0.52]) {
    const blob = await new Promise((resolve) => probe.toBlob(resolve, 'image/webp', q));
    if (!blob) continue;
    if (blob.size <= maxBytes || q === 0.52) {
      const kb = Math.max(1, Math.round(blob.size / 1024));
      return {
        kb,
        quality: Math.round(q * 100),
        width,
        height,
        underBudget: blob.size <= maxBytes,
        lcpEstimateMs: Math.round(420 + kb * 2.1),
      };
    }
  }
  return null;
}

export function buildWebsiteHeroSnippet({
  fileName = 'v10-web-hero-1920x1080-sRGB.webp',
  width = 1920,
  height = 1080,
  altText = 'Luxury Architectural Brand Showcase Hero',
  headline = 'ARCHITECTURAL BRAND PRESENCE',
  subheadline = 'Engineered for instant above-the-fold authority and sub-second Core Web Vitals.',
  ctaLabel = 'Explore Collection',
} = {}) {
  return `<!-- V10 Web-Ready Luxury Hero Section (Core Web Vitals Optimized · sRGB WebP <250KB) -->
<section class="relative min-h-[78vh] w-full overflow-hidden bg-[#07090f] text-white flex items-end">
  <picture class="absolute inset-0 h-full w-full">
    <source srcSet="/assets/${fileName}" type="image/webp" />
    <img
      src="/assets/${fileName}"
      alt="${altText}"
      width="${width}"
      height="${height}"
      fetchpriority="high"
      decoding="async"
      class="h-full w-full object-cover object-center"
    />
  </picture>

  <!-- Luxury editorial readability scrim -->
  <div
    class="pointer-events-none absolute inset-0"
    style="background: linear-gradient(180deg, rgba(7,9,15,0.22) 0%, rgba(7,9,15,0.38) 48%, rgba(7,9,15,0.92) 100%);"
  ></div>

  <div class="relative z-10 mx-auto w-full max-w-7xl px-6 pb-14 pt-28 md:px-12 md:pb-20">
    <span class="inline-flex items-center rounded-full border border-amber-400/40 bg-black/50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300 backdrop-blur-md">
      Flagship Campaign Showcase
    </span>
    <h1 class="mt-4 max-w-3xl text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
      ${headline}
    </h1>
    <p class="mt-3 max-w-xl text-sm text-zinc-200 sm:text-base">
      ${subheadline}
    </p>
    <div class="mt-7 flex flex-wrap items-center gap-3">
      <a
        href="#contact"
        class="inline-flex items-center justify-center rounded-xl bg-amber-400 px-6 py-3 text-xs font-black uppercase tracking-widest text-black transition hover:bg-amber-300"
      >
        ${ctaLabel}
      </a>
    </div>
  </div>
</section>`;
}
