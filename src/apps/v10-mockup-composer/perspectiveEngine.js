import catalogData from '../shared/v10AssetCatalog.json';

/**
 * V10 Perspective & Curved-Billboard Homography Compositor Engine
 * Pure HTML5 Canvas 2D projective homography + subdivided triangle mesh warp +
 * Horizontal & Vertical Bezier Arch/Cylinder Warp + Glass Specular Sheen & Ambient Occlusion.
 */

const BILLBOARD_DEFAULTS = {
  curve: 0.04,
  curveV: 0,
  blendMode: 'source-over',
  opacity: 0.96,
  glassReflection: 0.16,
  reflectionAngle: 28,
  ambientShadow: 0.28,
  brightness: 100,
  contrast: 104,
  saturation: 100,
  warmth: 0,
  blur: 0,
};

const GLASS_DEFAULTS = {
  curve: 0,
  curveV: 0,
  blendMode: 'source-over',
  opacity: 0.88,
  glassReflection: 0.54,
  reflectionAngle: 32,
  ambientShadow: 0.22,
  brightness: 104,
  contrast: 108,
  saturation: 105,
  warmth: 0,
  blur: 0,
};

const WALL_DEFAULTS = {
  curve: 0,
  curveV: 0,
  blendMode: 'multiply',
  opacity: 0.92,
  glassReflection: 0.08,
  reflectionAngle: 35,
  ambientShadow: 0.36,
  brightness: 98,
  contrast: 106,
  saturation: 96,
  warmth: 4,
  blur: 0,
};

const DISPLAY_DEFAULTS = {
  curve: 0.02,
  curveV: 0,
  blendMode: 'screen',
  opacity: 0.95,
  glassReflection: 0.34,
  reflectionAngle: 24,
  ambientShadow: 0.18,
  brightness: 106,
  contrast: 108,
  saturation: 108,
  warmth: 0,
  blur: 0,
};

const Q_WIDE = [
  { x: 0.16, y: 0.16 },
  { x: 0.84, y: 0.19 },
  { x: 0.84, y: 0.64 },
  { x: 0.16, y: 0.67 },
];
const Q_CENTER = [
  { x: 0.22, y: 0.19 },
  { x: 0.78, y: 0.19 },
  { x: 0.78, y: 0.71 },
  { x: 0.22, y: 0.71 },
];
const Q_PLAQUE = [
  { x: 0.25, y: 0.22 },
  { x: 0.75, y: 0.22 },
  { x: 0.75, y: 0.72 },
  { x: 0.25, y: 0.72 },
];
const Q_TALL = [
  { x: 0.27, y: 0.12 },
  { x: 0.73, y: 0.14 },
  { x: 0.73, y: 0.84 },
  { x: 0.27, y: 0.86 },
];

export const SURFACE_CATEGORIES = [
  'All',
  'Architectural Billboards',
  'Executive Glass Plaques',
  'Luxury Walls & Galleries',
  'Hospitality & Lounge Walls',
  'Urban & Digital Displays',
];

const LOCAL_SURFACE_PRESETS = [
  // Architectural Billboards (8)
  { id: 'billboard', name: 'Urban Highway Billboard', category: 'Architectural Billboards', src: '/bilboard.webp', thumb: '/bilboard.webp', bundle: 'V10 Local Billboards', corners: Q_WIDE, defaults: BILLBOARD_DEFAULTS },
  { id: 'bilbord_1', name: 'Metropolitan Flagship OOH', category: 'Architectural Billboards', src: '/bilbord_1.webp', thumb: '/bilbord_1.webp', bundle: 'V10 Local Billboards', corners: Q_WIDE, defaults: { ...BILLBOARD_DEFAULTS, curve: 0.03 } },
  { id: 'bil_1', name: 'Boulevard Skyline Board I', category: 'Architectural Billboards', src: '/bil_1.webp', thumb: '/bil_1.webp', bundle: 'V10 Local Billboards', corners: Q_WIDE, defaults: BILLBOARD_DEFAULTS },
  { id: 'bil_2', name: 'Downtown Expressway Board II', category: 'Architectural Billboards', src: '/bil_2.webp', thumb: '/bil_2.webp', bundle: 'V10 Local Billboards', corners: Q_WIDE, defaults: { ...BILLBOARD_DEFAULTS, curve: 0.06 } },
  { id: 'bil_3', name: 'Night District Illuminated OOH', category: 'Architectural Billboards', src: '/bil_3.webp', thumb: '/bil_3.webp', bundle: 'V10 Local Billboards', corners: Q_WIDE, defaults: { ...BILLBOARD_DEFAULTS, blendMode: 'screen', glassReflection: 0.26 } },
  { id: 'mocup_1_bilbord', name: 'Panoramic Plaza Billboard I', category: 'Architectural Billboards', src: '/mocup_1_bilbord.webp', thumb: '/mocup_1_bilbord.webp', bundle: 'V10 Local Billboards', corners: Q_WIDE, defaults: BILLBOARD_DEFAULTS },
  { id: 'mocup_2_bilbord', name: 'Architectural Overpass Board II', category: 'Architectural Billboards', src: '/mocup_2_bilbord.webp', thumb: '/mocup_2_bilbord.webp', bundle: 'V10 Local Billboards', corners: Q_WIDE, defaults: BILLBOARD_DEFAULTS },
  { id: 'mocup_3_bilbord', name: 'Curved Corner Tower Board III', category: 'Architectural Billboards', src: '/mocup_3_bilbord.webp', thumb: '/mocup_3_bilbord.webp', bundle: 'V10 Local Billboards', corners: Q_WIDE, defaults: { ...BILLBOARD_DEFAULTS, curve: 0.12 } },

  // Executive Glass Plaques (5)
  { id: 'glass_1', name: '3D Glass Executive Plaque I', category: 'Executive Glass Plaques', src: '/glass_1.webp', thumb: '/glass_1.webp', bundle: 'V10 Local Glass Plaques', corners: Q_PLAQUE, defaults: GLASS_DEFAULTS },
  { id: 'glass_2', name: 'Smoked Crystal Award Slab II', category: 'Executive Glass Plaques', src: '/glass_2.png', thumb: '/glass_2.png', bundle: 'V10 Local Glass Plaques', corners: Q_PLAQUE, defaults: { ...GLASS_DEFAULTS, glassReflection: 0.62 } },
  { id: 'glass_3', name: 'Beveled Obsidian Glass III', category: 'Executive Glass Plaques', src: '/glass_3.webp', thumb: '/glass_3.webp', bundle: 'V10 Local Glass Plaques', corners: Q_PLAQUE, defaults: GLASS_DEFAULTS },
  { id: 'pague', name: 'Architectural Lobby Plaque', category: 'Executive Glass Plaques', src: '/pague.webp', thumb: '/pague.webp', bundle: 'V10 Local Glass Plaques', corners: Q_PLAQUE, defaults: GLASS_DEFAULTS },
  { id: 'promo_mockup', name: 'Executive Showcase Glass Stand', category: 'Executive Glass Plaques', src: '/promo-mockup.webp', thumb: '/promo-mockup.webp', bundle: 'V10 Local Glass Plaques', corners: Q_CENTER, defaults: GLASS_DEFAULTS },

  // Luxury Walls & Galleries (11)
  { id: 'wall_1', name: 'Executive Marble Wall I', category: 'Luxury Walls & Galleries', src: '/wall_1.webp', thumb: '/wall_1.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'wall', name: 'Architectural Gallery Wall', category: 'Luxury Walls & Galleries', src: '/wall.webp', thumb: '/wall.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'wall1_2', name: 'Atrium Monolith Wall II', category: 'Luxury Walls & Galleries', src: '/wall1_2.webp', thumb: '/wall1_2.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'wall_2', name: 'Minimalist Concrete Facade', category: 'Luxury Walls & Galleries', src: '/wall_2.webp', thumb: '/wall_2.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'wall_3', name: 'Flagship Boutique Wall III', category: 'Luxury Walls & Galleries', src: '/wall_3.webp', thumb: '/wall_3.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'mocup_1', name: 'Studio Interior Frame I', category: 'Luxury Walls & Galleries', src: '/mocup_1.webp', thumb: '/mocup_1.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'mocup_2', name: 'Studio Interior Frame II', category: 'Luxury Walls & Galleries', src: '/mocup_2.webp', thumb: '/mocup_2.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'mocup_3', name: 'Studio Interior Frame III', category: 'Luxury Walls & Galleries', src: '/mocup_3.webp', thumb: '/mocup_3.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'mocup_11', name: 'Gallery Hallway Signage I', category: 'Luxury Walls & Galleries', src: '/mocup_11.webp', thumb: '/mocup_11.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'mocup_22', name: 'Gallery Hallway Signage II', category: 'Luxury Walls & Galleries', src: '/mocup_22.webp', thumb: '/mocup_22.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { id: 'mocup_33', name: 'Gallery Hallway Signage III', category: 'Luxury Walls & Galleries', src: '/mocup_33.webp', thumb: '/mocup_33.webp', bundle: 'V10 Local Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },

  // Urban & Digital Displays (10)
  { id: 'red5_mocup_1', name: 'Editorial Urban Display I', category: 'Urban & Digital Displays', src: '/red5_mocup_1.webp', thumb: '/red5_mocup_1.webp', bundle: 'V10 Local Urban', corners: Q_CENTER, defaults: DISPLAY_DEFAULTS },
  { id: 'red5_mocup_2', name: 'Editorial Urban Display II', category: 'Urban & Digital Displays', src: '/red5_mocup_2.webp', thumb: '/red5_mocup_2.webp', bundle: 'V10 Local Urban', corners: Q_CENTER, defaults: DISPLAY_DEFAULTS },
  { id: 'red_2_mocup_1', name: 'City Lightbox Signage I', category: 'Urban & Digital Displays', src: '/red_2_mocup_1.jpeg', thumb: '/red_2_mocup_1.jpeg', bundle: 'V10 Local Urban', corners: Q_CENTER, defaults: DISPLAY_DEFAULTS },
  { id: 'red_3_mocup_1', name: 'Luxury Retail Kiosk I', category: 'Urban & Digital Displays', src: '/red_3_mocup_1.jpeg', thumb: '/red_3_mocup_1.jpeg', bundle: 'V10 Local Urban', corners: Q_CENTER, defaults: DISPLAY_DEFAULTS },
  { id: 'red_3_mocup_2', name: 'Luxury Retail Kiosk II', category: 'Urban & Digital Displays', src: '/red_3_mocup_2.jpeg', thumb: '/red_3_mocup_2.jpeg', bundle: 'V10 Local Urban', corners: Q_CENTER, defaults: DISPLAY_DEFAULTS },
  { id: 'red_4_mocup_2', name: 'High-Street LED Display', category: 'Urban & Digital Displays', src: '/red_4_mocup_2.jpeg', thumb: '/red_4_mocup_2.jpeg', bundle: 'V10 Local Urban', corners: Q_CENTER, defaults: DISPLAY_DEFAULTS },
  { id: 'vertikal_1', name: 'Vertical Street Totem I', category: 'Urban & Digital Displays', src: '/vertikal_1.webp', thumb: '/vertikal_1.webp', bundle: 'V10 Local Urban', corners: Q_TALL, defaults: DISPLAY_DEFAULTS },
  { id: 'vertical_2', name: 'Vertical Mall Monolith II', category: 'Urban & Digital Displays', src: '/vertical_2.webp', thumb: '/vertical_2.webp', bundle: 'V10 Local Urban', corners: Q_TALL, defaults: DISPLAY_DEFAULTS },
  { id: 'vertical_3', name: 'Vertical Airport Totem III', category: 'Urban & Digital Displays', src: '/vertical_3.webp', thumb: '/vertical_3.webp', bundle: 'V10 Local Urban', corners: Q_TALL, defaults: DISPLAY_DEFAULTS },
  { id: 'vertical_4', name: 'Vertical Luxury Display IV', category: 'Urban & Digital Displays', src: '/vertical_4.webp', thumb: '/vertical_4.webp', bundle: 'V10 Local Urban', corners: Q_TALL, defaults: DISPLAY_DEFAULTS },
];

const CATALOG_SURFACE_MAP = [
  { key: 'billboards', category: 'Architectural Billboards', corners: Q_WIDE, defaults: BILLBOARD_DEFAULTS },
  { key: 'glassPlaques', category: 'Executive Glass Plaques', corners: Q_PLAQUE, defaults: GLASS_DEFAULTS },
  { key: 'walls', category: 'Luxury Walls & Galleries', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { key: 'hospitalityWalls', category: 'Hospitality & Lounge Walls', corners: Q_CENTER, defaults: WALL_DEFAULTS },
  { key: 'urbanDisplays', category: 'Urban & Digital Displays', corners: Q_CENTER, defaults: DISPLAY_DEFAULTS },
];

const _seenSurfaceSrcs = new Set(LOCAL_SURFACE_PRESETS.map((p) => p.src));
const HARVESTED_SURFACE_PRESETS = CATALOG_SURFACE_MAP.flatMap(({ key, category, corners, defaults }) =>
  (catalogData?.categories?.[key] || [])
    .filter((item) => item?.src && !_seenSurfaceSrcs.has(item.src))
    .map((item) => {
      _seenSurfaceSrcs.add(item.src);
      return {
        id: item.id,
        name: item.label,
        category,
        bundle: item.bundle || category,
        src: item.src,
        thumb: item.thumb || item.src,
        isStockVault: Boolean(item.isStockVault),
        corners: Array.isArray(item.corners) && item.corners.length === 4 ? item.corners : corners,
        defaults,
      };
    })
);

export const SURFACE_PRESETS = [...LOCAL_SURFACE_PRESETS, ...HARVESTED_SURFACE_PRESETS];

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

function buildPreparedArtwork(artworkSource, targetW, targetH, settings) {
  const c = document.createElement('canvas');
  c.width = targetW;
  c.height = targetH;
  const ctx = c.getContext('2d', { colorSpace: 'srgb' });

  const sw = artworkSource.naturalWidth || artworkSource.width || targetW;
  const sh = artworkSource.naturalHeight || artworkSource.height || targetH;
  const fit = settings.fitMode || 'cover';
  const zoom = settings.artworkZoom || 1;
  const offsetX = (settings.artworkOffsetX || 0) * targetW;
  const offsetY = (settings.artworkOffsetY || 0) * targetH;

  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, targetW, targetH);

  const warmth = Math.max(0, settings.warmth || 0);
  const blurPx = Math.max(0, settings.blur || 0);
  ctx.filter = `brightness(${settings.brightness ?? 100}%) contrast(${settings.contrast ?? 100}%) saturate(${settings.saturation ?? 100}%) sepia(${warmth}%) blur(${blurPx}px)`;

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

export function renderMockupComposite(canvas, backdropImg, artworkSource, cornersNorm, settings, options = {}) {
  const { showMesh = false, watermarkDemo = false, cols = 24, rows = 14 } = options;
  const W = canvas.width;
  const Hh = canvas.height;
  const ctx = canvas.getContext('2d', { colorSpace: 'srgb' });

  ctx.clearRect(0, 0, W, Hh);

  if (backdropImg) {
    ctx.drawImage(backdropImg, 0, 0, W, Hh);
  } else {
    ctx.fillStyle = '#0f131a';
    ctx.fillRect(0, 0, W, Hh);
  }

  if (!artworkSource || !cornersNorm || cornersNorm.length !== 4) return;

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

  const layer = document.createElement('canvas');
  layer.width = W;
  layer.height = Hh;
  const lctx = layer.getContext('2d', { colorSpace: 'srgb' });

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

  ctx.save();
  ctx.globalCompositeOperation = settings.blendMode || 'source-over';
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

  const shadow = settings.ambientShadow ?? 0;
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

    const lipGrad = ctx.createLinearGradient(0, minY, 0, minY + (maxY - minY) * 0.16);
    lipGrad.addColorStop(0, `rgba(0,0,0,${(shadow * 0.55).toFixed(3)})`);
    lipGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lipGrad;
    ctx.fillRect(minX - 10, minY - 10, maxX - minX + 20, (maxY - minY) * 0.25);
    ctx.restore();
  }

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

    const sheen = ctx.createLinearGradient(x0, y0, x1, y1);
    sheen.addColorStop(0.0, `rgba(255,255,255,${(refl * 0.18).toFixed(3)})`);
    sheen.addColorStop(0.24, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.38, `rgba(255,255,255,${(refl * 0.52).toFixed(3)})`);
    sheen.addColorStop(0.46, `rgba(255,255,255,${(refl * 0.12).toFixed(3)})`);
    sheen.addColorStop(0.54, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.76, `rgba(230,244,255,${(refl * 0.28).toFixed(3)})`);
    sheen.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(minX - 20, minY - 20, maxX - minX + 40, maxY - minY + 40);

    ctx.strokeStyle = `rgba(255,255,255,${(refl * 0.45).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, W * 0.0014);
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
