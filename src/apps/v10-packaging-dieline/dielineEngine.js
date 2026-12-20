/**
 * Parametric Packaging Die-Line geometry generator, separated Pre-Press SVG exporter,
 * and proportional 24K Foil / Spot-UV canvas rendering engine for V10 Packaging Die-Line Studio.
 */

export const PACKAGING_TEMPLATES = [
  {
    id: 'tuck-perfume',
    name: 'Tuck-End Perfume Carton',
    shortName: 'Perfume Carton',
    category: 'Fragrance & Cosmetics',
    defaults: { w: 62, h: 138, d: 42, bleed: 3, caliper: 0.45 },
    dimFields: {
      w: { label: 'Width W (mm)', short: 'W', min: 30, max: 320 },
      h: { label: 'Height H (mm)', short: 'H', min: 35, max: 360 },
      d: { label: 'Depth D (mm)', short: 'D', min: 18, max: 200 },
    },
    brandingDefaults: {
      brandTitle: 'MAISON AURELIA',
      brandSub: 'EXTRAIT DE PARFUM · 100ML',
      monogram: 'MA',
      brandOrigin: 'PARIS · GENÈVE · MILAN',
    },
    boardSpec: '350gsm SBS Ivory Luxury Board',
    description: 'Reverse tuck-end folding carton with dust flaps, lock tongue, and 14mm glue tab.',
  },
  {
    id: 'rigid-magnetic',
    name: 'Rigid Magnetic Gift Box',
    shortName: 'Magnetic Gift Box',
    category: 'Haute Horology & Spirits',
    defaults: { w: 180, h: 95, d: 130, bleed: 5, caliper: 2.0 },
    dimFields: {
      w: { label: 'Width W (mm)', short: 'W', min: 50, max: 360 },
      h: { label: 'Box Height H (mm)', short: 'H', min: 30, max: 220 },
      d: { label: 'Depth D (mm)', short: 'D', min: 50, max: 300 },
    },
    brandingDefaults: {
      brandTitle: 'MAISON AURELIA',
      brandSub: 'LIMITED COLLECTOR EDITION',
      monogram: 'MA',
      brandOrigin: 'PARIS · GENÈVE · LONDON',
    },
    boardSpec: '1200gsm Greyboard + 150gsm Linen Wrap',
    description: 'Clamshell hinged presentation box with concealed neodymium magnetic flap closure.',
  },
  {
    id: 'cosmetic-label',
    name: 'Wrap-Around Cosmetic Label',
    shortName: 'Cosmetic Label',
    category: 'Skincare & Serum Bottles',
    defaults: { w: 145, h: 72, d: 18, bleed: 3, caliper: 0.18 },
    dimFields: {
      w: { label: 'Wrap Width W (mm)', short: 'Wrap W', min: 45, max: 360 },
      h: { label: 'Label Height H (mm)', short: 'H', min: 25, max: 260 },
      d: { label: 'Side Wrap / Overlap (mm)', short: 'Overlap', min: 8, max: 80 },
    },
    brandingDefaults: {
      brandTitle: 'MAISON AURELIA',
      brandSub: 'ELIXIR BOTANIQUE · 50ML',
      monogram: 'MA',
      brandOrigin: 'GRASSE · PARIS · GENÈVE',
    },
    boardSpec: '110gsm Waterproof Textured Cotton Stock',
    description: 'Die-cut cylindrical wrap label with safe-margin alignment zones and exact adhesive seam overlap.',
  },
  {
    id: 'boutique-bag',
    name: 'Boutique Shopping Bag',
    shortName: 'Boutique Bag',
    category: 'Luxury Retail Flagship',
    defaults: { w: 220, h: 260, d: 95, bleed: 5, caliper: 0.35 },
    dimFields: {
      w: { label: 'Width W (mm)', short: 'W', min: 80, max: 360 },
      h: { label: 'Height H (mm)', short: 'H', min: 100, max: 400 },
      d: { label: 'Gusset Depth D (mm)', short: 'D', min: 35, max: 200 },
    },
    brandingDefaults: {
      brandTitle: 'MAISON AURELIA',
      brandSub: 'HAUTE COUTURE · FLAGSHIP EDITION',
      monogram: 'MA',
      brandOrigin: 'PARIS · MILAN · TOKYO',
    },
    boardSpec: '250gsm Matte Laminated Art Paper',
    description: 'Reinforced turnover top cuff, side gussets, rope-handle punch eyelets & glued base.',
  },
  {
    id: 'horology-sleeve',
    name: 'Horology Slide-Sleeve Box',
    shortName: 'Watch Slide-Sleeve',
    category: 'Fine Watches & Jewelry',
    defaults: { w: 120, h: 78, d: 120, bleed: 3, caliper: 1.5 },
    dimFields: {
      w: { label: 'Width W (mm)', short: 'W', min: 50, max: 320 },
      h: { label: 'Wall Height H (mm)', short: 'H', min: 30, max: 220 },
      d: { label: 'Sleeve Depth D (mm)', short: 'D', min: 50, max: 300 },
    },
    brandingDefaults: {
      brandTitle: 'MAISON AURELIA',
      brandSub: 'CHRONOGRAPHE AUTOMATIQUE · GENÈVE',
      monogram: 'MA',
      brandOrigin: 'GENÈVE · VALLÉE DE JOUX · ZÜRICH',
    },
    boardSpec: '900gsm Rigid Core + Matte Soft-Touch Sleeve',
    description: 'Precision outer slipcase with caliper compensation, glue flap, top hero face & right thumb-notch wall.',
  },
];

export const FOIL_PRESETS = [
  {
    id: 'gold-24k',
    name: '24K Champagne Gold Foil',
    short: '24K Gold',
    stops: ['#7A5412', '#C99B3B', '#FFF0B8', '#D4AF37', '#6E4A0E'],
    accent: '#D4AF37',
    uvOnly: false,
  },
  {
    id: 'silver-platinum',
    name: 'Mirror Platinum Silver Foil',
    short: 'Platinum Silver',
    stops: ['#475569', '#94A3B8', '#F8FAFC', '#CBD5E1', '#334155'],
    accent: '#CBD5E1',
    uvOnly: false,
  },
  {
    id: 'rose-gold',
    name: '18K Rose-Gold Foil',
    short: 'Rose Gold',
    stops: ['#7C3A2D', '#C97B63', '#FFE2D6', '#E5A38F', '#6B2F23'],
    accent: '#E5A38F',
    uvOnly: false,
  },
  {
    id: 'spot-uv',
    name: 'Raised Gloss Spot-UV',
    short: 'Spot-UV Gloss',
    stops: ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.16)', 'rgba(255,255,255,0.62)', 'rgba(255,255,255,0.18)', 'rgba(255,255,255,0.05)'],
    accent: '#38BDF8',
    uvOnly: true,
  },
];

export function getPackagingTemplate(templateId) {
  return PACKAGING_TEMPLATES.find((t) => t.id === templateId) || PACKAGING_TEMPLATES[0];
}

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function clampTemplateDims(templateId, rawDims = {}) {
  const tpl = getPackagingTemplate(templateId);
  const f = tpl.dimFields;
  const def = tpl.defaults;
  const w = Number(clampNum(rawDims.w, f.w.min, f.w.max, def.w).toFixed(1));
  const h = Number(clampNum(rawDims.h, f.h.min, f.h.max, def.h).toFixed(1));
  const d = Number(clampNum(rawDims.d, f.d.min, f.d.max, def.d).toFixed(1));
  const rawBleed = Number(rawDims.bleed);
  const bleed = rawBleed === 5 ? 5 : rawBleed === 3 ? 3 : def.bleed;
  const caliper = Number(clampNum(rawDims.caliper, 0.1, 4.0, def.caliper).toFixed(2));
  return { w, h, d, bleed, caliper };
}

function fmtMm(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0';
  return Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1);
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates normalized millimeter geometry for any of the 5 packaging templates:
 * - flatWidthMm / flatHeightMm / withBleedWidthMm / withBleedHeightMm
 * - cutPaths, foldLines, gluePolys, punchCircles
 * - artworkPanel (where artwork photo clips) & primaryPanel (hero foil/brand typography box)
 * - frontFace: { w, h } (front elevation mm for proportional Foil preview)
 * - labels: [{ x, y, w, h, text, sub, isHero, rotate }]
 * - dimensions: [{ x1, y1, x2, y2, label, orientation: 'h'|'v' }]
 */
export function buildDielineGeometry(templateId, params = {}) {
  const safe = clampTemplateDims(templateId, params);
  const W = safe.w;
  const H = safe.h;
  const D = safe.d;
  const bleed = safe.bleed;
  const caliper = safe.caliper;
  const calComp = Number((caliper * 1.5).toFixed(2));
  const glueW = Math.max(12, Math.min(22, Math.round(D * 0.28)));
  const dimTopY = -(bleed + 7);

  const cutPaths = [];
  const foldLines = [];
  const gluePolys = [];
  const labels = [];
  const dimensions = [];
  const punchCircles = [];

  let flatW = 0;
  let flatH = 0;
  let primaryPanel = { x: 0, y: 0, w: W, h: H };
  let artworkPanel = { x: 0, y: 0, w: W, h: H };
  const frontFace = { w: W, h: H };

  if (templateId === 'tuck-perfume') {
    const tuckH = Math.max(14, Number((D * 0.36).toFixed(1)));
    const topH = Number((D + tuckH).toFixed(1));
    const botH = topH;
    const ox = glueW;
    const oy = topH;
    const xFront = ox;
    const xSide1 = xFront + W;
    const xBack = xSide1 + D;
    const xSide2 = xBack + W;
    const xEnd = xSide2 + D;

    flatW = xEnd;
    flatH = topH + H + botH;
    primaryPanel = { x: xFront, y: oy, w: W, h: H };
    artworkPanel = { ...primaryPanel };

    gluePolys.push([
      [0, oy + 5],
      [ox, oy],
      [ox, oy + H],
      [0, oy + H - 5],
    ]);

    cutPaths.push({
      closed: true,
      points: [
        [0, oy + 5],
        [ox, oy],
        [xFront, oy - D],
        [xFront + 4, oy - D - tuckH],
        [xSide1 - 4, oy - D - tuckH],
        [xSide1, oy - D],
        [xSide1, oy],
        [xSide1 + 2, oy - D * 0.65],
        [xBack - 2, oy - D * 0.65],
        [xBack, oy],
        [xSide2, oy],
        [xSide2 + 2, oy - D * 0.65],
        [xEnd - 2, oy - D * 0.65],
        [xEnd, oy],
        [xEnd, oy + H],
        [xEnd - 2, oy + H + D * 0.65],
        [xSide2 + 2, oy + H + D * 0.65],
        [xSide2, oy + H],
        [xSide2, oy + H + D],
        [xSide2 - 4, oy + H + D + tuckH],
        [xBack + 4, oy + H + D + tuckH],
        [xBack, oy + H + D],
        [xBack, oy + H],
        [xBack - 2, oy + H + D * 0.65],
        [xSide1 + 2, oy + H + D * 0.65],
        [xSide1, oy + H],
        [xFront, oy + H],
        [0, oy + H - 5],
      ],
    });

    foldLines.push([ox, oy, ox, oy + H]);
    foldLines.push([xSide1, oy, xSide1, oy + H]);
    foldLines.push([xBack, oy, xBack, oy + H]);
    foldLines.push([xSide2, oy, xSide2, oy + H]);
    foldLines.push([xFront, oy, xEnd, oy]);
    foldLines.push([xFront, oy + H, xEnd, oy + H]);
    foldLines.push([xFront, oy - D, xSide1, oy - D]);
    foldLines.push([xBack, oy + H + D, xSide2, oy + H + D]);

    labels.push(
      { x: ox / 2, y: oy + H / 2, w: ox, h: H, text: 'GLUE FLAP', sub: `${fmtMm(glueW)}mm`, rotate: true },
      { x: xFront + W / 2, y: oy + H / 2, w: W, h: H, text: 'FRONT HERO', sub: `${fmtMm(W)}×${fmtMm(H)}mm`, isHero: true },
      { x: xSide1 + D / 2, y: oy + H / 2, w: D, h: H, text: 'SIDE A', sub: `${fmtMm(D)}mm` },
      { x: xBack + W / 2, y: oy + H / 2, w: W, h: H, text: 'BACK PANEL', sub: `${fmtMm(W)}×${fmtMm(H)}mm` },
      { x: xSide2 + D / 2, y: oy + H / 2, w: D, h: H, text: 'SIDE B', sub: `${fmtMm(D)}mm` },
      { x: xFront + W / 2, y: oy - D / 2, w: W, h: D, text: 'TOP TUCK', sub: `${fmtMm(D)}mm` },
      { x: xBack + W / 2, y: oy + H + D / 2, w: W, h: D, text: 'BASE TUCK', sub: `${fmtMm(D)}mm` }
    );
    dimensions.push(
      { x1: xFront, y1: dimTopY, x2: xSide1, y2: dimTopY, label: `W = ${fmtMm(W)}mm`, orientation: 'h' },
      { x1: xSide1, y1: dimTopY, x2: xBack, y2: dimTopY, label: `D = ${fmtMm(D)}mm`, orientation: 'h' },
      { x1: xEnd + bleed + 7, y1: oy, x2: xEnd + bleed + 7, y2: oy + H, label: `H = ${fmtMm(H)}mm`, orientation: 'v' }
    );
  } else if (templateId === 'rigid-magnetic') {
    const wall = Number((H + calComp).toFixed(1));
    const lipH = Math.max(24, Number((H * 0.52).toFixed(1)));
    const ox = wall;
    const oy = wall;
    const lidY = oy + D + wall;
    const flapY = lidY + D;

    flatW = wall + W + wall;
    flatH = wall + D + wall + D + lipH;
    primaryPanel = { x: ox, y: lidY, w: W, h: D };
    artworkPanel = { ...primaryPanel };

    cutPaths.push({
      closed: true,
      points: [
        [ox, 0],
        [ox + W, 0],
        [ox + W, oy],
        [flatW, oy],
        [flatW, oy + D],
        [ox + W, oy + D],
        [ox + W, flapY],
        [ox + W - 8, flatH],
        [ox + 8, flatH],
        [ox, flapY],
        [ox, oy + D],
        [0, oy + D],
        [0, oy],
        [ox, oy],
      ],
    });

    foldLines.push([ox, oy, ox + W, oy]);
    foldLines.push([ox, oy + D, ox + W, oy + D]);
    foldLines.push([ox, oy, ox, oy + D]);
    foldLines.push([ox + W, oy, ox + W, oy + D]);
    foldLines.push([ox, lidY, ox + W, lidY]);
    foldLines.push([ox, flapY, ox + W, flapY]);

    punchCircles.push(
      { cx: ox + W * 0.25, cy: flapY + lipH * 0.55, r: 4.5 },
      { cx: ox + W * 0.75, cy: flapY + lipH * 0.55, r: 4.5 }
    );

    labels.push(
      { x: ox / 2, y: oy + D / 2, w: ox, h: D, text: 'LEFT WALL', sub: `${fmtMm(wall)}mm` },
      { x: ox + W + ox / 2, y: oy + D / 2, w: ox, h: D, text: 'RIGHT WALL', sub: `${fmtMm(wall)}mm` },
      { x: ox + W / 2, y: oy + D / 2, w: W, h: D, text: 'RIGID BASE TRAY', sub: `${fmtMm(W)}×${fmtMm(D)}mm` },
      { x: ox + W / 2, y: oy + D + wall / 2, w: W, h: wall, text: 'SPINE WALL', sub: `${fmtMm(wall)}mm (+cal)` },
      { x: ox + W / 2, y: lidY + D / 2, w: W, h: D, text: 'HERO LID PANEL', sub: `${fmtMm(W)}×${fmtMm(D)}mm`, isHero: true },
      { x: ox + W / 2, y: flapY + lipH / 2, w: W, h: lipH, text: 'MAGNETIC FLAP', sub: '2× Neodymium' }
    );
    dimensions.push(
      { x1: 0, y1: dimTopY, x2: ox, y2: dimTopY, label: `H+cal = ${fmtMm(wall)}mm`, orientation: 'h' },
      { x1: ox, y1: dimTopY, x2: ox + W, y2: dimTopY, label: `W = ${fmtMm(W)}mm`, orientation: 'h' },
      { x1: flatW + bleed + 7, y1: lidY, x2: flatW + bleed + 7, y2: flapY, label: `D = ${fmtMm(D)}mm`, orientation: 'v' }
    );
  } else if (templateId === 'cosmetic-label') {
    // D directly specifies the exact adhesive Side Wrap / Overlap seam width in mm
    const overlap = D;
    const leftW = Number((W * 0.25).toFixed(1));
    const centerW = Number((W * 0.5).toFixed(1));
    const rightStart = leftW + centerW;
    const rightW = Number((W - rightStart).toFixed(1));

    flatW = W + overlap;
    flatH = H;
    artworkPanel = { x: 0, y: 0, w: W, h: H };
    primaryPanel = { x: leftW, y: 0, w: centerW, h: H };

    gluePolys.push([
      [W, 0],
      [flatW, 2],
      [flatW, H - 2],
      [W, H],
    ]);

    cutPaths.push({
      closed: true,
      points: [
        [2, 0],
        [W, 0],
        [flatW, 2],
        [flatW, H - 2],
        [W, H],
        [2, H],
        [0, H - 2],
        [0, 2],
      ],
    });

    foldLines.push([leftW, 0, leftW, H]);
    foldLines.push([rightStart, 0, rightStart, H]);
    foldLines.push([W, 0, W, H]);

    labels.push(
      { x: leftW / 2, y: H / 2, w: leftW, h: H, text: 'LEFT WRAP', sub: `${fmtMm(leftW)}mm · INCI` },
      { x: leftW + centerW / 2, y: H / 2, w: centerW, h: H, text: 'FRONT BRAND FACE', sub: `${fmtMm(centerW)}×${fmtMm(H)}mm`, isHero: true },
      { x: rightStart + rightW / 2, y: H / 2, w: rightW, h: H, text: 'RIGHT WRAP', sub: `${fmtMm(rightW)}mm · Batch` },
      { x: W + overlap / 2, y: H / 2, w: overlap, h: H, text: 'OVERLAP SEAM', sub: `${fmtMm(overlap)}mm`, rotate: overlap < 34 }
    );
    dimensions.push(
      { x1: 0, y1: dimTopY, x2: W, y2: dimTopY, label: `Wrap W = ${fmtMm(W)}mm`, orientation: 'h' },
      { x1: W, y1: dimTopY, x2: flatW, y2: dimTopY, label: `Overlap = ${fmtMm(overlap)}mm`, orientation: 'h' },
      { x1: flatW + bleed + 7, y1: 0, x2: flatW + bleed + 7, y2: H, label: `H = ${fmtMm(H)}mm`, orientation: 'v' }
    );
  } else if (templateId === 'boutique-bag') {
    const cuffH = Math.max(28, Number((H * 0.16).toFixed(1)));
    const baseH = Number((D * 0.72).toFixed(1));
    const ox = glueW;
    const xFront = ox;
    const xGus1 = xFront + W;
    const xBack = xGus1 + D;
    const xGus2 = xBack + W;
    const xEnd = xGus2 + D;

    flatW = xEnd;
    flatH = cuffH + H + baseH;
    primaryPanel = { x: xFront, y: cuffH, w: W, h: H };
    artworkPanel = { ...primaryPanel };

    gluePolys.push([
      [0, cuffH + 6],
      [ox, cuffH],
      [ox, cuffH + H + baseH],
      [0, cuffH + H + baseH - 6],
    ]);

    cutPaths.push({
      closed: true,
      points: [
        [0, cuffH + 6],
        [ox, cuffH],
        [ox, 0],
        [xEnd, 0],
        [xEnd, flatH],
        [ox, flatH],
        [0, flatH - 6],
      ],
    });

    foldLines.push([ox, 0, ox, flatH]);
    foldLines.push([xGus1, 0, xGus1, flatH]);
    foldLines.push([xGus1 + D / 2, 0, xGus1 + D / 2, flatH]);
    foldLines.push([xBack, 0, xBack, flatH]);
    foldLines.push([xGus2, 0, xGus2, flatH]);
    foldLines.push([xGus2 + D / 2, 0, xGus2 + D / 2, flatH]);
    foldLines.push([ox, cuffH, xEnd, cuffH]);
    foldLines.push([ox, cuffH + H, xEnd, cuffH + H]);
    foldLines.push([ox, cuffH + H + baseH * 0.5, xEnd, cuffH + H + baseH * 0.5]);

    const eyeletY = cuffH + Math.round(cuffH * 0.45);
    punchCircles.push(
      { cx: xFront + W * 0.3, cy: eyeletY, r: 4 },
      { cx: xFront + W * 0.7, cy: eyeletY, r: 4 },
      { cx: xBack + W * 0.3, cy: eyeletY, r: 4 },
      { cx: xBack + W * 0.7, cy: eyeletY, r: 4 }
    );

    labels.push(
      { x: ox / 2, y: cuffH + H / 2, w: ox, h: H, text: 'GLUE FLAP', sub: `${fmtMm(glueW)}mm`, rotate: true },
      { x: xFront + W / 2, y: cuffH + H / 2, w: W, h: H, text: 'FRONT FACE', sub: `${fmtMm(W)}×${fmtMm(H)}mm`, isHero: true },
      { x: xGus1 + D / 2, y: cuffH + H / 2, w: D, h: H, text: 'LEFT GUSSET', sub: `${fmtMm(D)}mm` },
      { x: xBack + W / 2, y: cuffH + H / 2, w: W, h: H, text: 'BACK FACE', sub: `${fmtMm(W)}×${fmtMm(H)}mm` },
      { x: xGus2 + D / 2, y: cuffH + H / 2, w: D, h: H, text: 'RIGHT GUSSET', sub: `${fmtMm(D)}mm` },
      { x: xFront + W / 2, y: cuffH / 2, w: W, h: cuffH, text: 'TURNOVER CUFF', sub: `${fmtMm(cuffH)}mm` }
    );
    dimensions.push(
      { x1: xFront, y1: dimTopY, x2: xGus1, y2: dimTopY, label: `W = ${fmtMm(W)}mm`, orientation: 'h' },
      { x1: xGus1, y1: dimTopY, x2: xBack, y2: dimTopY, label: `D = ${fmtMm(D)}mm`, orientation: 'h' },
      { x1: xEnd + bleed + 7, y1: cuffH, x2: xEnd + bleed + 7, y2: cuffH + H, label: `H = ${fmtMm(H)}mm`, orientation: 'v' }
    );
  } else {
    // Horology Slide-Sleeve Box (exact sleeve die-line order: Glue Flap -> Top Hero Sleeve Face -> Left Wall -> Sleeve Base -> Right Wall)
    const sW = Number((W + calComp * 2).toFixed(1));
    const sH = Number((H + calComp * 2).toFixed(1));
    const ox = glueW;
    const xTop = ox;
    const xWall1 = xTop + sW;
    const xBot = xWall1 + sH;
    const xWall2 = xBot + sW;
    const xEnd = xWall2 + sH;

    flatW = xEnd;
    flatH = D;
    primaryPanel = { x: xTop, y: 0, w: sW, h: D };
    artworkPanel = { ...primaryPanel };

    gluePolys.push([
      [0, 6],
      [ox, 0],
      [ox, D],
      [0, D - 6],
    ]);

    cutPaths.push({
      closed: true,
      points: [
        [0, 6],
        [ox, 0],
        [xEnd, 0],
        [xEnd, D * 0.38],
        [xEnd - 9, D * 0.5],
        [xEnd, D * 0.62],
        [xEnd, D],
        [ox, D],
        [0, D - 6],
      ],
    });

    foldLines.push([ox, 0, ox, D]);
    foldLines.push([xWall1, 0, xWall1, D]);
    foldLines.push([xBot, 0, xBot, D]);
    foldLines.push([xWall2, 0, xWall2, D]);

    labels.push(
      { x: ox / 2, y: D / 2, w: ox, h: D, text: 'GLUE FLAP', sub: `${fmtMm(glueW)}mm`, rotate: true },
      { x: xTop + sW / 2, y: D / 2, w: sW, h: D, text: 'TOP HERO SLEEVE FACE', sub: `${fmtMm(sW)}×${fmtMm(D)}mm`, isHero: true },
      { x: xWall1 + sH / 2, y: D / 2, w: sH, h: D, text: 'LEFT WALL', sub: `${fmtMm(sH)}mm` },
      { x: xBot + sW / 2, y: D / 2, w: sW, h: D, text: 'SLEEVE BASE', sub: `${fmtMm(sW)}×${fmtMm(D)}mm` },
      { x: xWall2 + sH / 2, y: D / 2, w: sH, h: D, text: 'RIGHT WALL', sub: `${fmtMm(sH)}mm · Notch` }
    );
    dimensions.push(
      { x1: xTop, y1: dimTopY, x2: xWall1, y2: dimTopY, label: `W+cal = ${fmtMm(sW)}mm`, orientation: 'h' },
      { x1: xWall1, y1: dimTopY, x2: xBot, y2: dimTopY, label: `H+cal = ${fmtMm(sH)}mm`, orientation: 'h' },
      { x1: xEnd + bleed + 7, y1: 0, x2: xEnd + bleed + 7, y2: D, label: `Depth D = ${fmtMm(D)}mm`, orientation: 'v' }
    );
  }

  const flatWidthMm = Number(flatW.toFixed(1));
  const flatHeightMm = Number(flatH.toFixed(1));
  const withBleedWidthMm = Number((flatWidthMm + bleed * 2).toFixed(1));
  const withBleedHeightMm = Number((flatHeightMm + bleed * 2).toFixed(1));

  return {
    templateId,
    inputW: W,
    inputH: H,
    inputD: D,
    flatWidthMm,
    flatHeightMm,
    withBleedWidthMm,
    withBleedHeightMm,
    bleedMm: bleed,
    caliperMm: caliper,
    calComp,
    bleedRect: { x: -bleed, y: -bleed, w: flatW + bleed * 2, h: flatH + bleed * 2 },
    artworkPanel,
    primaryPanel,
    frontFace,
    cutPaths,
    foldLines,
    gluePolys,
    punchCircles,
    labels,
    dimensions,
  };
}

/**
 * Fits a Canvas font size cleanly inside maxWidth so text never crosses cut/crease lines.
 */
function fitCanvasFont(ctx, text, { weight = 700, family = 'Inter, system-ui, sans-serif', maxPx = 16, minPx = 7, maxWidth = 200 }) {
  const clean = String(text || '');
  let size = Math.max(minPx, maxPx);
  ctx.font = `${weight} ${size.toFixed(2)}px ${family}`;
  if (!clean) return size;
  const measured = ctx.measureText(clean).width;
  if (measured > maxWidth && measured > 0) {
    size = Math.max(minPx, size * (maxWidth / measured));
    ctx.font = `${weight} ${size.toFixed(2)}px ${family}`;
  }
  return size;
}

/**
 * Generates an industry-standard separated Pre-Press SVG with clean groups:
 * METADATA_HEADER, ARTWORK, BLEED, GLUE_FLAP, FOLD_CREASES, CUT_LINES, FOIL_SPOT_UV, DIMENSIONS.
 */
export function buildPrepressSvg(
  geo,
  {
    templateName = '',
    boardSpec = '',
    brandTitle = 'MAISON AURELIA',
    brandSub = '',
    monogram = '',
    brandOrigin = '',
    foilLabel = '24K Champagne Gold Foil',
    foilAccent = '#D4AF37',
    agencyBrand = null,
    artworkDataUrl = '',
    artworkOpacity = 0.75,
  } = {}
) {
  const padSide = 26;
  const padTop = 44;
  const padBottom = 24;
  const vbX = -geo.bleedMm - padSide;
  const vbY = -geo.bleedMm - padTop;
  const vbW = geo.flatWidthMm + (geo.bleedMm + padSide) * 2;
  const vbH = geo.flatHeightMm + geo.bleedMm * 2 + padTop + padBottom;

  const agencyEnabled = Boolean(agencyBrand?.enabled);
  const agencyName = agencyEnabled && agencyBrand?.agencyName
    ? agencyBrand.agencyName
    : 'V10 PACKAGING PRE-PRESS STUDIO';
  const agencyMeta = agencyEnabled
    ? [agencyBrand?.tagline, agencyBrand?.email].filter(Boolean).join(' · ')
    : 'Zero-Server Parametric Pre-Press Vector Die-Line';
  const accentHex = agencyEnabled && agencyBrand?.accentColor ? agencyBrand.accentColor : foilAccent;

  const polyToPath = (pts, closed) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ') + (closed ? ' Z' : '');

  const glueMarkup = geo.gluePolys
    .map(
      (poly) =>
        `<path d="${polyToPath(poly, true)}" fill="#F59E0B" fill-opacity="0.22" stroke="#F59E0B" stroke-width="0.45" />`
    )
    .join('\n    ');

  const foldMarkup = geo.foldLines
    .map(
      ([x1, y1, x2, y2]) =>
        `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#38BDF8" stroke-width="0.55" stroke-dasharray="3.2,2.1" />`
    )
    .join('\n    ');

  const cutMarkup = geo.cutPaths
    .map(
      (cp) =>
        `<path d="${polyToPath(cp.points, cp.closed)}" fill="none" stroke="#F43F5E" stroke-width="0.75" />`
    )
    .join('\n    ');

  const punchMarkup = geo.punchCircles
    .map(
      (c) =>
        `<circle cx="${c.cx.toFixed(2)}" cy="${c.cy.toFixed(2)}" r="${c.r.toFixed(2)}" fill="none" stroke="#F43F5E" stroke-width="0.65" />`
    )
    .join('\n    ');

  const dimMarkup = geo.dimensions
    .map((d) => {
      const mx = ((d.x1 + d.x2) / 2).toFixed(2);
      const my = ((d.y1 + d.y2) / 2).toFixed(2);
      const textEl =
        d.orientation === 'v'
          ? `<text x="${(Number(mx) + 4.5).toFixed(2)}" y="${my}" fill="#CBD5E1" font-family="Arial, sans-serif" font-size="3.9" text-anchor="middle" transform="rotate(-90 ${(Number(mx) + 4.5).toFixed(2)} ${my})">${escapeXml(d.label)}</text>`
          : `<text x="${mx}" y="${(Number(my) - 2.2).toFixed(2)}" fill="#CBD5E1" font-family="Arial, sans-serif" font-size="3.9" text-anchor="middle">${escapeXml(d.label)}</text>`;
      return `<line x1="${d.x1.toFixed(2)}" y1="${d.y1.toFixed(2)}" x2="${d.x2.toFixed(2)}" y2="${d.y2.toFixed(2)}" stroke="#94A3B8" stroke-width="0.4" />
    ${textEl}`;
    })
    .join('\n    ');

  const panelMarkup = geo.labels
    .map((l) => {
      const boxW = l.w || 40;
      const boxH = l.h || 40;
      const vertical = Boolean(l.rotate || (boxW < 26 && boxH > boxW * 1.4));
      const availSpan = vertical ? boxH * 0.84 : boxW * 0.86;
      const maxTextH = vertical ? boxW * 0.34 : boxH * 0.18;
      const mainSize = Math.max(2.1, Math.min(4.2, maxTextH, availSpan / Math.max(5, String(l.text).length * 0.62)));
      const subSize = Math.max(1.8, mainSize * 0.78);
      const ty = l.isHero ? l.y + boxH * 0.38 : l.y;
      if (vertical) {
        return `<g transform="translate(${l.x.toFixed(2)} ${l.y.toFixed(2)}) rotate(-90)">
      <text x="0" y="${(-subSize * 0.4).toFixed(2)}" fill="#E2E8F0" font-family="Arial, sans-serif" font-size="${mainSize.toFixed(2)}" font-weight="bold" text-anchor="middle">${escapeXml(l.text)}</text>
      <text x="0" y="${(mainSize * 0.95).toFixed(2)}" fill="#94A3B8" font-family="Arial, sans-serif" font-size="${subSize.toFixed(2)}" text-anchor="middle">${escapeXml(l.sub)}</text>
    </g>`;
      }
      return `<text x="${l.x.toFixed(2)}" y="${ty.toFixed(2)}" fill="#E2E8F0" font-family="Arial, sans-serif" font-size="${mainSize.toFixed(2)}" font-weight="bold" text-anchor="middle">${escapeXml(l.text)}</text>
    <text x="${l.x.toFixed(2)}" y="${(ty + mainSize * 1.25).toFixed(2)}" fill="#94A3B8" font-family="Arial, sans-serif" font-size="${subSize.toFixed(2)}" text-anchor="middle">${escapeXml(l.sub)}</text>`;
    })
    .join('\n    ');

  // Auto-fitted FOIL / SPOT-UV branding inside primaryPanel
  const pp = geo.primaryPanel;
  const ap = geo.artworkPanel || pp;
  const inset = Math.max(2.5, Math.min(5, Math.min(pp.w, pp.h) * 0.08));
  const foilW = Math.max(8, pp.w - inset * 2);
  const foilH = Math.max(8, pp.h - inset * 2);
  const titleClean = String(brandTitle || '').trim().toUpperCase();
  const subClean = String(brandSub || '').trim().toUpperCase();
  const originClean = String(brandOrigin || '').trim().toUpperCase();
  const monoClean = String(monogram || '').trim().slice(0, 3).toUpperCase();

  const svgTitleSize = Math.max(
    2.4,
    Math.min(7.2, foilH * 0.16, (foilW * 0.86) / Math.max(4, titleClean.length * 0.62))
  );
  const svgSubSize = Math.max(
    1.8,
    Math.min(4.0, foilH * 0.09, svgTitleSize * 0.56, (foilW * 0.88) / Math.max(4, subClean.length * 0.58))
  );
  const svgOriginSize = Math.max(
    1.6,
    Math.min(3.2, foilH * 0.075, svgSubSize * 0.86, (foilW * 0.86) / Math.max(4, originClean.length * 0.58))
  );
  const cxHero = pp.x + pp.w / 2;
  const cyHero = pp.y + pp.h * 0.42;

  const artworkLayer = artworkDataUrl
    ? `<defs>
    <clipPath id="v10-artwork-clip">
      <rect x="${ap.x.toFixed(2)}" y="${ap.y.toFixed(2)}" width="${ap.w.toFixed(2)}" height="${ap.h.toFixed(2)}" />
    </clipPath>
  </defs>
  <g id="ARTWORK" clip-path="url(#v10-artwork-clip)">
    <image href="${escapeXml(artworkDataUrl)}" x="${ap.x.toFixed(2)}" y="${ap.y.toFixed(2)}" width="${ap.w.toFixed(2)}" height="${ap.h.toFixed(2)}" preserveAspectRatio="xMidYMid slice" opacity="${Number(artworkOpacity || 0.75).toFixed(2)}" />
  </g>`
    : `<g id="ARTWORK">
    <rect x="${ap.x.toFixed(2)}" y="${ap.y.toFixed(2)}" width="${ap.w.toFixed(2)}" height="${ap.h.toFixed(2)}" fill="#101521" />
  </g>`;

  const headerY = vbY + 7;
  const headerSize = Math.max(3.2, Math.min(5.2, vbW * 0.014));
  const headerSubSize = headerSize * 0.72;
  const headerSpecLine = `FLAT: ${geo.flatWidthMm}x${geo.flatHeightMm}mm  |  WITH BLEED: ${geo.withBleedWidthMm}x${geo.withBleedHeightMm}mm  |  BLEED: ${geo.bleedMm}mm  |  CALIPER: ${geo.caliperMm}mm  |  FINISH: ${foilLabel}`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${vbW.toFixed(1)}mm" height="${vbH.toFixed(1)}mm" viewBox="${vbX.toFixed(2)} ${vbY.toFixed(2)} ${vbW.toFixed(2)} ${vbH.toFixed(2)}">
  <title>${escapeXml(`${templateName} — ${brandTitle} (${geo.flatWidthMm}x${geo.flatHeightMm}mm)`)}</title>
  <rect x="${vbX.toFixed(2)}" y="${vbY.toFixed(2)}" width="${vbW.toFixed(2)}" height="${vbH.toFixed(2)}" fill="#090B10" />
  <g id="METADATA_HEADER">
    <text x="${(vbX + 8).toFixed(2)}" y="${headerY.toFixed(2)}" fill="${escapeXml(accentHex)}" font-family="Arial, sans-serif" font-size="${headerSize.toFixed(2)}" font-weight="bold">${escapeXml(agencyName.toUpperCase())}</text>
    <text x="${(vbX + 8).toFixed(2)}" y="${(headerY + headerSize * 1.25).toFixed(2)}" fill="#CBD5E1" font-family="Arial, sans-serif" font-size="${headerSubSize.toFixed(2)}">${escapeXml(`${templateName}${boardSpec ? ` · ${boardSpec}` : ''}${agencyMeta ? ` · ${agencyMeta}` : ''}`)}</text>
    <text x="${(vbX + 8).toFixed(2)}" y="${(headerY + headerSize * 2.4).toFixed(2)}" fill="#94A3B8" font-family="monospace" font-size="${(headerSubSize * 0.92).toFixed(2)}">${escapeXml(headerSpecLine)}</text>
  </g>
  ${artworkLayer}
  <g id="BLEED">
    <rect x="${geo.bleedRect.x.toFixed(2)}" y="${geo.bleedRect.y.toFixed(2)}" width="${geo.bleedRect.w.toFixed(2)}" height="${geo.bleedRect.h.toFixed(2)}" fill="none" stroke="#10B981" stroke-width="0.55" stroke-dasharray="4,2" />
  </g>
  <g id="GLUE_FLAP">
    ${glueMarkup}
  </g>
  <g id="FOLD_CREASES">
    ${foldMarkup}
  </g>
  <g id="CUT_LINES">
    ${cutMarkup}
    ${punchMarkup}
  </g>
  <g id="FOIL_SPOT_UV" data-finish="${escapeXml(foilLabel)}" data-monogram="${escapeXml(monoClean)}">
    <rect x="${(pp.x + inset).toFixed(2)}" y="${(pp.y + inset).toFixed(2)}" width="${foilW.toFixed(2)}" height="${foilH.toFixed(2)}" fill="none" stroke="${escapeXml(foilAccent)}" stroke-width="0.45" stroke-dasharray="1.5,1.5" />
    ${titleClean ? `<text x="${cxHero.toFixed(2)}" y="${cyHero.toFixed(2)}" fill="${escapeXml(foilAccent)}" font-family="Arial, sans-serif" font-size="${svgTitleSize.toFixed(2)}" font-weight="bold" text-anchor="middle">${escapeXml(titleClean)}</text>` : ''}
    ${subClean ? `<text x="${cxHero.toFixed(2)}" y="${(cyHero + svgTitleSize * 1.15).toFixed(2)}" fill="#F8FAFC" font-family="Arial, sans-serif" font-size="${svgSubSize.toFixed(2)}" text-anchor="middle">${escapeXml(subClean)}</text>` : ''}
    ${originClean ? `<text x="${cxHero.toFixed(2)}" y="${(cyHero + svgTitleSize * 1.15 + svgSubSize * 1.45).toFixed(2)}" fill="#CBD5E1" font-family="monospace" font-size="${svgOriginSize.toFixed(2)}" text-anchor="middle">${escapeXml(originClean)}</text>` : ''}
  </g>
  <g id="DIMENSIONS">
    ${dimMarkup}
    ${panelMarkup}
  </g>
</svg>`;
}

/**
 * Draws the interactive 2D Pre-Press Vector Die-Line onto an HTML5 Canvas with
 * full auto-fit typography and rotated narrow-panel labels so text never crosses CAD lines.
 */
export function drawDielineCanvas(ctx, width, height, geo, options = {}) {
  const {
    artworkImg = null,
    artworkOpacity = 0.85,
    showBleed = true,
    showDimensions = true,
    showLabels = true,
    foilPreset = FOIL_PRESETS[0],
    brandTitle = 'MAISON AURELIA',
    brandSub = 'EXTRAIT DE PARFUM · 100ML',
    brandOrigin = '',
  } = options;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#07090F';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid
  const gridStep = Math.max(28, Math.round(width / 36));
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  const marginLeft = Math.max(48, width * 0.055);
  const marginRight = Math.max(70, width * 0.075);
  const marginTop = Math.max(66, height * 0.115);
  const marginBottom = Math.max(44, height * 0.075);

  const totalW = geo.flatWidthMm + geo.bleedMm * 2 + 18;
  const totalH = geo.flatHeightMm + geo.bleedMm * 2 + 18;
  const scale = Math.min(
    (width - marginLeft - marginRight) / totalW,
    (height - marginTop - marginBottom) / totalH
  );
  const ox = marginLeft + ((width - marginLeft - marginRight) - geo.flatWidthMm * scale) / 2;
  const oy = marginTop + ((height - marginTop - marginBottom) - geo.flatHeightMm * scale) / 2;
  const px = (mm) => ox + mm * scale;
  const py = (mm) => oy + mm * scale;
  const uiScale = Math.max(1, width / 1160);

  // Bleed boundary
  if (showBleed) {
    ctx.save();
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 1.6 * uiScale;
    ctx.setLineDash([7 * uiScale, 4 * uiScale]);
    ctx.strokeRect(
      px(geo.bleedRect.x),
      py(geo.bleedRect.y),
      geo.bleedRect.w * scale,
      geo.bleedRect.h * scale
    );
    ctx.fillStyle = 'rgba(16,185,129,0.035)';
    ctx.fillRect(
      px(geo.bleedRect.x),
      py(geo.bleedRect.y),
      geo.bleedRect.w * scale,
      geo.bleedRect.h * scale
    );
    ctx.restore();
  }

  // Fill cut body dark obsidian substrate
  ctx.save();
  for (const cp of geo.cutPaths) {
    ctx.beginPath();
    cp.points.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(px(x), py(y));
      else ctx.lineTo(px(x), py(y));
    });
    if (cp.closed) ctx.closePath();
    ctx.fillStyle = '#101521';
    ctx.fill();
  }
  ctx.restore();

  // Artwork drop-in clipped inside artworkPanel (covers full wrap on labels, primary hero on boxes)
  const ap = geo.artworkPanel || geo.primaryPanel;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px(ap.x), py(ap.y), ap.w * scale, ap.h * scale);
  ctx.clip();
  if (artworkImg && artworkImg.complete && artworkImg.naturalWidth > 0) {
    ctx.globalAlpha = artworkOpacity;
    const imgRatio = artworkImg.naturalWidth / artworkImg.naturalHeight;
    const boxW = ap.w * scale;
    const boxH = ap.h * scale;
    const boxRatio = boxW / boxH;
    let dw = boxW;
    let dh = boxH;
    if (imgRatio > boxRatio) {
      dw = boxH * imgRatio;
    } else {
      dh = boxW / imgRatio;
    }
    ctx.drawImage(
      artworkImg,
      px(ap.x) + (boxW - dw) / 2,
      py(ap.y) + (boxH - dh) / 2,
      dw,
      dh
    );
    ctx.globalAlpha = 1;
    const vig = ctx.createLinearGradient(0, py(ap.y), 0, py(ap.y + ap.h));
    vig.addColorStop(0, 'rgba(6,8,14,0.48)');
    vig.addColorStop(0.5, 'rgba(6,8,14,0.24)');
    vig.addColorStop(1, 'rgba(6,8,14,0.68)');
    ctx.fillStyle = vig;
    ctx.fillRect(px(ap.x), py(ap.y), boxW, boxH);
  }
  ctx.restore();

  // Foil stamp preview frame + auto-fitted brand typography strictly inside primaryPanel
  const pp = geo.primaryPanel;
  const ppX = px(pp.x);
  const ppY = py(pp.y);
  const ppW = pp.w * scale;
  const ppH = pp.h * scale;

  ctx.save();
  ctx.beginPath();
  ctx.rect(ppX, ppY, ppW, ppH);
  ctx.clip();

  const inset = Math.max(4 * uiScale, Math.min(10 * uiScale, Math.min(ppW, ppH) * 0.075));
  const innerW = Math.max(8, ppW - inset * 2);
  const innerH = Math.max(8, ppH - inset * 2);

  ctx.strokeStyle = foilPreset.accent;
  ctx.lineWidth = 1.4 * uiScale;
  ctx.strokeRect(ppX + inset, ppY + inset, innerW, innerH);

  const labelReserve = showLabels ? Math.min(innerH * 0.34, 28 * uiScale) : 0;
  const textAreaTop = ppY + inset + 3 * uiScale;
  const textAreaH = Math.max(12, innerH - labelReserve - 6 * uiScale);

  const titleText = String(brandTitle || '').trim().toUpperCase();
  const subText = String(brandSub || '').trim().toUpperCase();
  const originText = String(brandOrigin || '').trim().toUpperCase();
  const showOriginLine = Boolean(originText && textAreaH >= 42 * uiScale);

  const maxTitlePx = Math.min(19 * uiScale, innerW * 0.135, textAreaH * (showOriginLine ? 0.27 : 0.34));
  const titleSize = titleText
    ? fitCanvasFont(ctx, titleText, {
        weight: 800,
        maxPx: maxTitlePx,
        minPx: 6.5 * uiScale,
        maxWidth: innerW * 0.88,
      })
    : 0;

  const maxSubPx = Math.min(11 * uiScale, titleSize ? titleSize * 0.62 : 10 * uiScale, textAreaH * 0.19);
  const subSize = subText
    ? fitCanvasFont(ctx, subText, {
        weight: 600,
        maxPx: maxSubPx,
        minPx: 5.5 * uiScale,
        maxWidth: innerW * 0.9,
      })
    : 0;

  const maxOriginPx = Math.min(9 * uiScale, subSize ? subSize * 0.86 : 8 * uiScale, textAreaH * 0.15);
  const originSize = showOriginLine
    ? fitCanvasFont(ctx, originText, {
        weight: 600,
        family: 'monospace',
        maxPx: maxOriginPx,
        minPx: 5 * uiScale,
        maxWidth: innerW * 0.88,
      })
    : 0;

  const gap1 = titleSize && subSize ? Math.max(3 * uiScale, titleSize * 0.34) : 0;
  const gap2 = originSize ? Math.max(3 * uiScale, subSize * 0.45) : 0;
  const totalStackH = titleSize + gap1 + subSize + gap2 + originSize;
  let curY = textAreaTop + Math.max(0, (textAreaH - totalStackH) / 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const centerX = ppX + ppW / 2;

  if (titleText && titleSize > 0) {
    ctx.fillStyle = foilPreset.accent;
    ctx.font = `800 ${titleSize.toFixed(2)}px Inter, system-ui, sans-serif`;
    ctx.fillText(titleText, centerX, curY + titleSize / 2, innerW * 0.9);
    curY += titleSize + gap1;
  }
  if (subText && subSize > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = `600 ${subSize.toFixed(2)}px Inter, system-ui, sans-serif`;
    ctx.fillText(subText, centerX, curY + subSize / 2, innerW * 0.92);
    curY += subSize + gap2;
  }
  if (showOriginLine && originSize > 0) {
    ctx.fillStyle = 'rgba(226,232,240,0.72)';
    ctx.font = `600 ${originSize.toFixed(2)}px monospace`;
    ctx.fillText(originText, centerX, curY + originSize / 2, innerW * 0.9);
  }
  ctx.restore();

  // Glue flaps (tinted amber)
  ctx.save();
  for (const poly of geo.gluePolys) {
    ctx.beginPath();
    poly.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(px(x), py(y));
      else ctx.lineTo(px(x), py(y));
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(245,158,11,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 1.2 * uiScale;
    ctx.stroke();
  }
  ctx.restore();

  // Fold / crease lines (cyan dashed)
  ctx.save();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 1.6 * uiScale;
  ctx.setLineDash([6 * uiScale, 4 * uiScale]);
  for (const [x1, y1, x2, y2] of geo.foldLines) {
    ctx.beginPath();
    ctx.moveTo(px(x1), py(y1));
    ctx.lineTo(px(x2), py(y2));
    ctx.stroke();
  }
  ctx.restore();

  // Cut lines (crimson solid)
  ctx.save();
  ctx.strokeStyle = '#F43F5E';
  ctx.lineWidth = 2.1 * uiScale;
  for (const cp of geo.cutPaths) {
    ctx.beginPath();
    cp.points.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(px(x), py(y));
      else ctx.lineTo(px(x), py(y));
    });
    if (cp.closed) ctx.closePath();
    ctx.stroke();
  }
  for (const c of geo.punchCircles) {
    ctx.beginPath();
    ctx.arc(px(c.cx), py(c.cy), Math.max(3 * uiScale, c.r * scale), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Panel Labels (auto-fitted strictly inside each panel's bounding box)
  if (showLabels) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const l of geo.labels) {
      const bw = (l.w || 40) * scale;
      const bh = (l.h || 40) * scale;
      const lx = px(l.x);
      const ly = py(l.y);

      if (l.isHero) {
        // Place hero panel label cleanly in a compact bottom badge so it never hits brand copy
        const pillMaxW = Math.max(24, bw - 16 * uiScale);
        const badgeText = `${l.text} · ${l.sub}`;
        const fSize = fitCanvasFont(ctx, badgeText, {
          weight: 700,
          maxPx: Math.min(9.5 * uiScale, bh * 0.14),
          minPx: 6 * uiScale,
          maxWidth: pillMaxW - 10 * uiScale,
        });
        const tw = Math.min(pillMaxW - 8 * uiScale, ctx.measureText(badgeText).width);
        const pillW = tw + 12 * uiScale;
        const pillH = fSize + 7 * uiScale;
        const pillY = ly + bh / 2 - inset - pillH - 2 * uiScale;
        if (bh >= pillH * 2.2) {
          ctx.fillStyle = 'rgba(6, 9, 16, 0.78)';
          ctx.fillRect(lx - pillW / 2, pillY, pillW, pillH);
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 0.9 * uiScale;
          ctx.strokeRect(lx - pillW / 2, pillY, pillW, pillH);
          ctx.fillStyle = 'rgba(226,232,240,0.92)';
          ctx.fillText(badgeText, lx, pillY + pillH / 2, pillMaxW - 8 * uiScale);
        }
        continue;
      }

      const vertical = Boolean(l.rotate || (bw < 50 * uiScale && bh > bw * 1.35));
      const availW = (vertical ? bh : bw) * 0.86;
      const availH = (vertical ? bw : bh) * 0.84;

      if (availW < 14 || availH < 12) continue;

      const mainSize = fitCanvasFont(ctx, l.text, {
        weight: 700,
        maxPx: Math.min(10.5 * uiScale, availH * 0.34),
        minPx: 5.5 * uiScale,
        maxWidth: availW,
      });
      const subSize = fitCanvasFont(ctx, l.sub, {
        weight: 600,
        family: 'monospace',
        maxPx: Math.min(9 * uiScale, mainSize * 0.88, availH * 0.26),
        minPx: 5 * uiScale,
        maxWidth: availW,
      });
      const gap = Math.max(2 * uiScale, mainSize * 0.25);
      const showSub = availH >= mainSize + subSize + gap + 2;

      ctx.save();
      ctx.translate(lx, ly);
      if (vertical) ctx.rotate(-Math.PI / 2);

      if (showSub) {
        const halfBlock = (mainSize + gap + subSize) / 2;
        ctx.font = `700 ${mainSize.toFixed(2)}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(226,232,240,0.88)';
        ctx.fillText(l.text, 0, -halfBlock + mainSize / 2, availW);

        ctx.font = `600 ${subSize.toFixed(2)}px monospace`;
        ctx.fillStyle = 'rgba(148,163,184,0.92)';
        ctx.fillText(l.sub, 0, halfBlock - subSize / 2, availW);
      } else {
        ctx.font = `700 ${mainSize.toFixed(2)}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(226,232,240,0.88)';
        ctx.fillText(l.text, 0, 0, availW);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Millimeter Callouts (positioned outside bleed with end ticks)
  if (showDimensions) {
    ctx.save();
    ctx.strokeStyle = '#94A3B8';
    ctx.fillStyle = '#F8FAFC';
    ctx.lineWidth = 1.1 * uiScale;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tick = 4.5 * uiScale;

    for (const d of geo.dimensions) {
      const x1 = px(d.x1);
      const y1 = py(d.y1);
      const x2 = px(d.x2);
      const y2 = py(d.y2);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      if (d.orientation === 'v') {
        ctx.moveTo(x1 - tick, y1);
        ctx.lineTo(x1 + tick, y1);
        ctx.moveTo(x2 - tick, y2);
        ctx.lineTo(x2 + tick, y2);
      } else {
        ctx.moveTo(x1, y1 - tick);
        ctx.lineTo(x1, y1 + tick);
        ctx.moveTo(x2, y2 - tick);
        ctx.lineTo(x2, y2 + tick);
      }
      ctx.stroke();

      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const span = Math.max(28 * uiScale, Math.hypot(x2 - x1, y2 - y1));
      const dimFont = fitCanvasFont(ctx, d.label, {
        weight: 700,
        family: 'monospace',
        maxPx: 10.5 * uiScale,
        minPx: 7.5 * uiScale,
        maxWidth: Math.max(span * 1.15, 72 * uiScale),
      });
      ctx.font = `700 ${dimFont.toFixed(2)}px monospace`;

      if (d.orientation === 'v') {
        ctx.save();
        ctx.translate(mx + 14 * uiScale, my);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(d.label, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(d.label, mx, my - 10 * uiScale);
      }
    }
    ctx.restore();
  }
}

/**
 * Draws the 24K Gold / Silver / Rose-Gold Foil & Spot-UV Light Sweep Simulator
 * dynamically proportioned to the active template's front-face aspect ratio (W x H).
 */
export function drawFoilSweepCanvas(ctx, width, height, options = {}) {
  const {
    artworkImg = null,
    foilPreset = FOIL_PRESETS[0],
    lightAngle = 35,
    brandTitle = 'MAISON AURELIA',
    brandSub = 'EXTRAIT DE PARFUM · 100ML',
    monogram = 'MA',
    brandOrigin = '',
    spotUvIntensity = 0.85,
    frontW = 62,
    frontH = 138,
  } = options;

  ctx.clearRect(0, 0, width, height);

  // Studio dark pedestal background
  const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.35, 20, width * 0.5, height * 0.5, width * 0.72);
  bgGrad.addColorStop(0, '#1C2233');
  bgGrad.addColorStop(1, '#06080E');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Proportional card dimensions derived from active template front W x H (clamped safely for viewport legibility)
  const rawAspect = (Number(frontW) || 80) / Math.max(10, Number(frontH) || 100);
  const aspect = Math.max(0.48, Math.min(2.85, rawAspect));
  const maxW = width * 0.84;
  const maxH = height * 0.80;
  let cardW = maxW;
  let cardH = cardW / aspect;
  if (cardH > maxH) {
    cardH = maxH;
    cardW = cardH * aspect;
  }
  const cx = (width - cardW) / 2;
  const cy = (height - cardH) / 2;
  const minSide = Math.min(cardW, cardH);

  // Ambient shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.82)';
  ctx.shadowBlur = Math.max(24, minSide * 0.14);
  ctx.shadowOffsetY = Math.max(12, minSide * 0.07);
  ctx.fillStyle = '#0D1018';
  ctx.fillRect(cx, cy, cardW, cardH);
  ctx.restore();

  // Clip card face
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx, cy, cardW, cardH);
  ctx.clip();

  if (artworkImg && artworkImg.complete && artworkImg.naturalWidth > 0) {
    const ratio = Math.max(cardW / artworkImg.naturalWidth, cardH / artworkImg.naturalHeight);
    const dw = artworkImg.naturalWidth * ratio;
    const dh = artworkImg.naturalHeight * ratio;
    ctx.globalAlpha = 0.45;
    ctx.drawImage(artworkImg, cx + (cardW - dw) / 2, cy + (cardH - dh) / 2, dw, dh);
    ctx.globalAlpha = 1;
  }

  // Matte luxury substrate overlay
  const subGrad = ctx.createLinearGradient(cx, cy, cx + cardW, cy + cardH);
  subGrad.addColorStop(0, 'rgba(10,12,18,0.72)');
  subGrad.addColorStop(0.5, 'rgba(15,18,28,0.52)');
  subGrad.addColorStop(1, 'rgba(7,9,14,0.82)');
  ctx.fillStyle = subGrad;
  ctx.fillRect(cx, cy, cardW, cardH);

  // Dynamic specular metallic sweep gradient based on lightAngle (0..100)
  const sweepOffset = (lightAngle / 100) * 1.8 - 0.4;
  const foilGrad = ctx.createLinearGradient(
    cx + cardW * (sweepOffset - 0.5),
    cy,
    cx + cardW * (sweepOffset + 0.5),
    cy + cardH * 0.7
  );
  const s = foilPreset.stops;
  foilGrad.addColorStop(0, s[0]);
  foilGrad.addColorStop(0.28, s[1]);
  foilGrad.addColorStop(0.5, s[2]);
  foilGrad.addColorStop(0.72, s[3]);
  foilGrad.addColorStop(1, s[4]);

  // Double hairline embossed foil border scaled smoothly to card dimensions
  const padOuter = Math.max(8, Math.min(20, minSide * 0.065));
  const padInner = padOuter + Math.max(4, Math.min(7, padOuter * 0.38));
  ctx.strokeStyle = foilGrad;
  ctx.lineWidth = Math.max(1.5, Math.min(2.8, minSide * 0.009));
  ctx.strokeRect(cx + padOuter, cy + padOuter, cardW - padOuter * 2, cardH - padOuter * 2);
  ctx.lineWidth = Math.max(0.8, Math.min(1.2, minSide * 0.004));
  ctx.strokeRect(cx + padInner, cy + padInner, cardW - padInner * 2, cardH - padInner * 2);

  const safeX = cx + padInner + Math.max(8, minSide * 0.04);
  const safeY = cy + padInner + Math.max(8, minSide * 0.04);
  const safeW = Math.max(24, cardW - (padInner + Math.max(8, minSide * 0.04)) * 2);
  const safeH = Math.max(24, cardH - (padInner + Math.max(8, minSide * 0.04)) * 2);

  const monoClean = String(monogram || '').trim().slice(0, 3).toUpperCase();
  const titleClean = String(brandTitle || '').trim().toUpperCase();
  const subClean = String(brandSub || '').trim().toUpperCase();
  const originClean = String(brandOrigin || '').trim().toUpperCase();

  ctx.fillStyle = foilGrad;
  ctx.strokeStyle = foilGrad;
  ctx.textBaseline = 'middle';

  if (aspect >= 1.85) {
    // Wide horizontal luxury layout (Cosmetic Wrap Label / Low Rigid Box):
    // Left monogram crest + vertical hairline + right stacked brand typography
    const hasCrest = Boolean(monoClean);
    const crestR = hasCrest ? Math.min(safeH * 0.36, safeW * 0.125) : 0;
    const dividerX = hasCrest ? safeX + crestR * 2 + Math.max(12, safeW * 0.045) : safeX;

    if (hasCrest && crestR >= 10) {
      const crestCx = safeX + crestR + 4;
      const crestCy = safeY + safeH / 2;
      ctx.beginPath();
      ctx.arc(crestCx, crestCy, crestR, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1.8, Math.min(3.2, crestR * 0.08));
      ctx.stroke();

      ctx.textAlign = 'center';
      const monoPx = fitCanvasFont(ctx, monoClean, {
        weight: 900,
        family: 'Georgia, serif',
        maxPx: crestR * 0.96,
        minPx: 8,
        maxWidth: crestR * 1.48,
      });
      ctx.font = `900 ${monoPx.toFixed(2)}px Georgia, serif`;
      ctx.fillText(monoClean, crestCx, crestCy + 1);

      // Subtle vertical foil divider
      ctx.fillRect(dividerX, safeY + safeH * 0.14, 1.3, safeH * 0.72);
    }

    const textBoxX = hasCrest ? dividerX + Math.max(14, safeW * 0.045) : safeX;
    const textBoxW = Math.max(30, safeX + safeW - textBoxX);
    const textCenterX = textBoxX + textBoxW / 2;
    ctx.textAlign = 'center';

    const titlePx = titleClean
      ? fitCanvasFont(ctx, titleClean, {
          weight: 900,
          maxPx: Math.min(safeH * 0.28, textBoxW * 0.105),
          minPx: 9,
          maxWidth: textBoxW * 0.94,
        })
      : 0;
    const subPx = subClean
      ? fitCanvasFont(ctx, subClean, {
          weight: 700,
          maxPx: Math.min(safeH * 0.15, titlePx ? titlePx * 0.54 : safeH * 0.14),
          minPx: 7.5,
          maxWidth: textBoxW * 0.94,
        })
      : 0;
    const originPx = originClean
      ? fitCanvasFont(ctx, originClean, {
          weight: 700,
          family: 'monospace',
          maxPx: Math.min(safeH * 0.125, subPx ? subPx * 0.88 : safeH * 0.12),
          minPx: 7,
          maxWidth: textBoxW * 0.9,
        })
      : 0;

    const gap1 = titlePx && subPx ? Math.max(5, safeH * 0.08) : 0;
    const ruleGap = originPx ? Math.max(7, safeH * 0.1) : 0;
    const ruleGap2 = originPx ? Math.max(7, safeH * 0.09) : 0;
    const stackH = titlePx + gap1 + subPx + (originPx ? ruleGap + 1.5 + ruleGap2 + originPx : 0);
    let y = safeY + Math.max(0, (safeH - stackH) / 2);

    if (titleClean) {
      ctx.font = `900 ${titlePx.toFixed(2)}px Inter, system-ui, sans-serif`;
      ctx.fillText(titleClean, textCenterX, y + titlePx / 2, textBoxW * 0.96);
      y += titlePx + gap1;
    }
    if (subClean) {
      ctx.font = `700 ${subPx.toFixed(2)}px Inter, system-ui, sans-serif`;
      ctx.fillText(subClean, textCenterX, y + subPx / 2, textBoxW * 0.96);
      y += subPx;
    }
    if (originClean) {
      y += ruleGap;
      const ruleW = Math.min(textBoxW * 0.42, 130);
      ctx.fillRect(textCenterX - ruleW / 2, y, ruleW, 1.5);
      y += 1.5 + ruleGap2;
      ctx.font = `700 ${originPx.toFixed(2)}px monospace`;
      ctx.fillText(originClean, textCenterX, y + originPx / 2, textBoxW * 0.92);
    }
  } else {
    // Classic vertical / square / balanced landscape layout (Perfume Carton, Boutique Bag, Watch Box, Rigid Lid)
    ctx.textAlign = 'center';
    const centerX = cx + cardW / 2;
    const hasCrest = Boolean(monoClean);
    const crestR = hasCrest ? Math.min(safeW * 0.21, safeH * 0.17) : 0;

    const titlePx = titleClean
      ? fitCanvasFont(ctx, titleClean, {
          weight: 900,
          maxPx: Math.min(safeW * 0.135, safeH * 0.115),
          minPx: 9,
          maxWidth: safeW * 0.92,
        })
      : 0;
    const subPx = subClean
      ? fitCanvasFont(ctx, subClean, {
          weight: 700,
          maxPx: Math.min(safeW * 0.068, safeH * 0.062, titlePx ? titlePx * 0.56 : 14),
          minPx: 7.5,
          maxWidth: safeW * 0.94,
        })
      : 0;
    const originPx = originClean
      ? fitCanvasFont(ctx, originClean, {
          weight: 700,
          family: 'monospace',
          maxPx: Math.min(safeW * 0.056, safeH * 0.05, subPx ? subPx * 0.88 : 12),
          minPx: 7,
          maxWidth: safeW * 0.9,
        })
      : 0;

    const crestBlockH = hasCrest ? crestR * 2 : 0;
    const gapCrest = hasCrest && (titlePx || subPx) ? Math.max(10, safeH * 0.08) : 0;
    const gapTitleSub = titlePx && subPx ? Math.max(6, safeH * 0.045) : 0;
    const gapRuleTop = originPx ? Math.max(8, safeH * 0.055) : 0;
    const gapRuleBot = originPx ? Math.max(8, safeH * 0.05) : 0;

    const totalH =
      crestBlockH +
      gapCrest +
      titlePx +
      gapTitleSub +
      subPx +
      (originPx ? gapRuleTop + 1.5 + gapRuleBot + originPx : 0);

    let y = safeY + Math.max(0, (safeH - totalH) / 2);

    if (hasCrest && crestR >= 10) {
      const crestCy = y + crestR;
      ctx.beginPath();
      ctx.arc(centerX, crestCy, crestR, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1.8, Math.min(3.4, crestR * 0.085));
      ctx.stroke();

      const monoPx = fitCanvasFont(ctx, monoClean, {
        weight: 900,
        family: 'Georgia, serif',
        maxPx: crestR * 0.95,
        minPx: 8,
        maxWidth: crestR * 1.48,
      });
      ctx.font = `900 ${monoPx.toFixed(2)}px Georgia, serif`;
      ctx.fillText(monoClean, centerX, crestCy + 1);
      y += crestBlockH + gapCrest;
    }

    if (titleClean) {
      ctx.font = `900 ${titlePx.toFixed(2)}px Inter, system-ui, sans-serif`;
      ctx.fillText(titleClean, centerX, y + titlePx / 2, safeW * 0.95);
      y += titlePx + gapTitleSub;
    }

    if (subClean) {
      ctx.font = `700 ${subPx.toFixed(2)}px Inter, system-ui, sans-serif`;
      ctx.fillText(subClean, centerX, y + subPx / 2, safeW * 0.96);
      y += subPx;
    }

    if (originClean) {
      y += gapRuleTop;
      const ruleW = Math.min(safeW * 0.45, cardW * 0.36);
      ctx.fillRect(centerX - ruleW / 2, y, ruleW, 1.5);
      y += 1.5 + gapRuleBot;
      ctx.font = `700 ${originPx.toFixed(2)}px monospace`;
      ctx.fillText(originClean, centerX, y + originPx / 2, safeW * 0.92);
    }
  }

  // Raised Spot-UV diagonal sheen gloss sweep across the entire card
  const sheenX = cx - cardW * 0.4 + (lightAngle / 100) * cardW * 1.8;
  const sheenGrad = ctx.createLinearGradient(sheenX - 60, cy, sheenX + 90, cy + cardH * 0.55);
  sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
  sheenGrad.addColorStop(0.5, `rgba(255,255,255,${(0.16 * spotUvIntensity).toFixed(3)})`);
  sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(cx, cy, cardW, cardH);

  ctx.restore();

  // Outer specular bevel highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(cx + 0.5, cy + 0.5, cardW - 1, cardH - 1);
}
