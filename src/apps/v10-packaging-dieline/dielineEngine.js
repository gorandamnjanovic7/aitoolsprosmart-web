/**
 * Parametric Packaging Die-Line geometry generator, SVG exporter, and
 * 24K Foil / Spot-UV canvas rendering engine for V10 Packaging Die-Line Studio.
 */

export const PACKAGING_TEMPLATES = [
  {
    id: 'tuck-perfume',
    name: 'Tuck-End Perfume Carton',
    shortName: 'Perfume Carton',
    category: 'Fragrance & Cosmetics',
    defaults: { w: 62, h: 138, d: 42, bleed: 3, caliper: 0.45 },
    boardSpec: '350gsm SBS Ivory Luxury Board',
    description: 'Reverse tuck-end folding carton with dust flaps, lock tongue, and 14mm glue tab.',
  },
  {
    id: 'rigid-magnetic',
    name: 'Rigid Magnetic Gift Box',
    shortName: 'Magnetic Gift Box',
    category: 'Haute Horology & Spirits',
    defaults: { w: 180, h: 95, d: 130, bleed: 5, caliper: 2.0 },
    boardSpec: '1200gsm Greyboard + 150gsm Linen Wrap',
    description: 'Clamshell hinged presentation box with concealed neodymium magnetic flap closure.',
  },
  {
    id: 'cosmetic-label',
    name: 'Wrap-Around Cosmetic Label',
    shortName: 'Cosmetic Label',
    category: 'Skincare & Serum Bottles',
    defaults: { w: 145, h: 72, d: 28, bleed: 3, caliper: 0.18 },
    boardSpec: '110gsm Waterproof Textured Cotton Stock',
    description: 'Die-cut cylindrical wrap label with safe-margin alignment notch and back-seam overlap.',
  },
  {
    id: 'boutique-bag',
    name: 'Boutique Shopping Bag',
    shortName: 'Boutique Bag',
    category: 'Luxury Retail Flagship',
    defaults: { w: 220, h: 260, d: 95, bleed: 5, caliper: 0.35 },
    boardSpec: '250gsm Matte Laminated Art Paper',
    description: 'Reinforced turnover top cuff, side gussets, rope-handle punch eyelets & glued base.',
  },
  {
    id: 'horology-sleeve',
    name: 'Horology Slide-Sleeve Box',
    shortName: 'Watch Slide-Sleeve',
    category: 'Fine Watches & Jewelry',
    defaults: { w: 120, h: 78, d: 120, bleed: 3, caliper: 1.5 },
    boardSpec: '900gsm Rigid Core + Matte Soft-Touch Sleeve',
    description: 'Precision two-piece outer slipcase + thumb-notch friction tray with caliper compensation.',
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

/**
 * Generates normalized millimeter geometry for any of the 5 packaging templates:
 * - flatWidthMm / flatHeightMm
 * - cutPaths: array of polylines [{ points: [[x,y], ...], closed: bool }]
 * - foldLines: array of segments [[x1,y1,x2,y2], ...]
 * - gluePolys: array of polygons [[[x,y], ...]]
 * - bleedRect: { x, y, w, h }
 * - primaryPanel: { x, y, w, h } (front hero artwork + foil zone)
 * - labels: array of { x, y, text, sub }
 * - dimensions: array of { x1, y1, x2, y2, label, orientation: 'h'|'v' }
 */
export function buildDielineGeometry(templateId, params) {
  const W = Math.max(20, Math.min(420, Number(params.w) || 80));
  const H = Math.max(20, Math.min(420, Number(params.h) || 120));
  const D = Math.max(12, Math.min(300, Number(params.d) || 45));
  const bleed = Number(params.bleed) || 3;
  const caliper = Number(params.caliper) || 0.45;
  const calComp = Number((caliper * 1.5).toFixed(2));
  const glueW = Math.max(12, Math.min(22, Math.round(D * 0.28)));

  const cutPaths = [];
  const foldLines = [];
  const gluePolys = [];
  const labels = [];
  const dimensions = [];
  const punchCircles = [];

  let flatW = 0;
  let flatH = 0;
  let primaryPanel = { x: 0, y: 0, w: W, h: H };

  if (templateId === 'tuck-perfume') {
    const tuckH = Math.max(14, Math.round(D * 0.36));
    const topH = D + tuckH;
    const botH = D + tuckH;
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

    // Glue flap polygon
    gluePolys.push([
      [0, oy + 5],
      [ox, oy],
      [ox, oy + H],
      [0, oy + H - 5],
    ]);

    // Main perimeter outline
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

    // Fold / crease lines
    foldLines.push([ox, oy, ox, oy + H]);
    foldLines.push([xSide1, oy, xSide1, oy + H]);
    foldLines.push([xBack, oy, xBack, oy + H]);
    foldLines.push([xSide2, oy, xSide2, oy + H]);
    foldLines.push([xFront, oy, xEnd, oy]);
    foldLines.push([xFront, oy + H, xEnd, oy + H]);
    foldLines.push([xFront, oy - D, xSide1, oy - D]);
    foldLines.push([xBack, oy + H + D, xSide2, oy + H + D]);

    labels.push(
      { x: ox / 2, y: oy + H / 2, text: 'GLUE', sub: `${glueW}mm` },
      { x: xFront + W / 2, y: oy + H / 2, text: 'FRONT HERO', sub: `${W}×${H}mm` },
      { x: xSide1 + D / 2, y: oy + H / 2, text: 'SIDE A', sub: `${D}mm` },
      { x: xBack + W / 2, y: oy + H / 2, text: 'BACK PANEL', sub: `${W}×${H}mm` },
      { x: xSide2 + D / 2, y: oy + H / 2, text: 'SIDE B', sub: `${D}mm` },
      { x: xFront + W / 2, y: oy - D / 2, text: 'TOP TUCK', sub: `${D}mm` },
      { x: xBack + W / 2, y: oy + H + D / 2, text: 'BASE TUCK', sub: `${D}mm` }
    );
    dimensions.push(
      { x1: xFront, y1: -10, x2: xSide1, y2: -10, label: `W = ${W}mm`, orientation: 'h' },
      { x1: xSide1, y1: -10, x2: xBack, y2: -10, label: `D = ${D}mm`, orientation: 'h' },
      { x1: xEnd + 10, y1: oy, x2: xEnd + 10, y2: oy + H, label: `H = ${H}mm`, orientation: 'v' }
    );
  } else if (templateId === 'rigid-magnetic') {
    const lipH = Math.max(28, Math.round(H * 0.52));
    const wall = Math.round(H + calComp);
    const ox = wall;
    const oy = wall;
    const lidY = oy + D + wall;
    const flapY = lidY + D;

    flatW = wall + W + wall;
    flatH = wall + D + wall + D + lipH;
    primaryPanel = { x: ox, y: lidY, w: W, h: D };

    // Base tray + hinged spine + top magnetic lid + closure flap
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

    // Fold lines
    foldLines.push([ox, oy, ox + W, oy]);
    foldLines.push([ox, oy + D, ox + W, oy + D]);
    foldLines.push([ox, oy, ox, oy + D]);
    foldLines.push([ox + W, oy, ox + W, oy + D]);
    foldLines.push([ox, lidY, ox + W, lidY]);
    foldLines.push([ox, flapY, ox + W, flapY]);

    // Concealed magnet disc indicators
    punchCircles.push(
      { cx: ox + W * 0.25, cy: flapY + lipH * 0.55, r: 4.5 },
      { cx: ox + W * 0.75, cy: flapY + lipH * 0.55, r: 4.5 }
    );

    labels.push(
      { x: ox + W / 2, y: oy + D / 2, text: 'RIGID BASE TRAY', sub: `${W}×${D}mm` },
      { x: ox + W / 2, y: oy + D + wall / 2, text: 'SPINE WALL', sub: `${wall}mm (+cal)` },
      { x: ox + W / 2, y: lidY + D / 2, text: 'HERO LID PANEL', sub: `${W}×${D}mm` },
      { x: ox + W / 2, y: flapY + lipH / 2, text: 'MAGNETIC FLAP', sub: `2× Neodymium` }
    );
    dimensions.push(
      { x1: ox, y1: -10, x2: ox + W, y2: -10, label: `W = ${W}mm`, orientation: 'h' },
      { x1: flatW + 10, y1: lidY, x2: flatW + 10, y2: flapY, label: `D = ${D}mm`, orientation: 'v' }
    );
  } else if (templateId === 'cosmetic-label') {
    const overlap = Math.max(8, Math.round(D * 0.35));
    const safeInset = 4;
    flatW = W + overlap;
    flatH = H;
    primaryPanel = { x: safeInset, y: safeInset, w: W - safeInset * 2, h: H - safeInset * 2 };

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

    foldLines.push([W, 0, W, H]);
    foldLines.push([W * 0.33, 0, W * 0.33, H]);
    foldLines.push([W * 0.67, 0, W * 0.67, H]);

    labels.push(
      { x: W * 0.165, y: H / 2, text: 'LEFT WRAP', sub: 'Ingredients' },
      { x: W * 0.5, y: H / 2, text: 'FRONT BRAND FACE', sub: `${W}×${H}mm` },
      { x: W * 0.835, y: H / 2, text: 'RIGHT WRAP', sub: 'Barcode / Batch' },
      { x: W + overlap / 2, y: H / 2, text: 'SEAM', sub: `${overlap}mm` }
    );
    dimensions.push(
      { x1: 0, y1: -10, x2: W, y2: -10, label: `Wrap W = ${W}mm`, orientation: 'h' },
      { x1: flatW + 10, y1: 0, x2: flatW + 10, y2: H, label: `H = ${H}mm`, orientation: 'v' }
    );
  } else if (templateId === 'boutique-bag') {
    const cuffH = Math.max(28, Math.round(H * 0.16));
    const baseH = Math.round(D * 0.72);
    const ox = glueW;
    const xFront = ox;
    const xGus1 = xFront + W;
    const xBack = xGus1 + D;
    const xGus2 = xBack + W;
    const xEnd = xGus2 + D;

    flatW = xEnd;
    flatH = cuffH + H + baseH;
    primaryPanel = { x: xFront, y: cuffH, w: W, h: H };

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

    // Vertical panel folds + gusset center creases
    foldLines.push([ox, 0, ox, flatH]);
    foldLines.push([xGus1, 0, xGus1, flatH]);
    foldLines.push([xGus1 + D / 2, 0, xGus1 + D / 2, flatH]);
    foldLines.push([xBack, 0, xBack, flatH]);
    foldLines.push([xGus2, 0, xGus2, flatH]);
    foldLines.push([xGus2 + D / 2, 0, xGus2 + D / 2, flatH]);
    // Horizontal cuff & base folds
    foldLines.push([ox, cuffH, xEnd, cuffH]);
    foldLines.push([ox, cuffH + H, xEnd, cuffH + H]);
    foldLines.push([ox, cuffH + H + baseH * 0.5, xEnd, cuffH + H + baseH * 0.5]);

    // Rope handle punch holes
    const eyeletY = cuffH + Math.round(cuffH * 0.45);
    punchCircles.push(
      { cx: xFront + W * 0.3, cy: eyeletY, r: 4 },
      { cx: xFront + W * 0.7, cy: eyeletY, r: 4 },
      { cx: xBack + W * 0.3, cy: eyeletY, r: 4 },
      { cx: xBack + W * 0.7, cy: eyeletY, r: 4 }
    );

    labels.push(
      { x: xFront + W / 2, y: cuffH + H / 2, text: 'FRONT FACE', sub: `${W}×${H}mm` },
      { x: xGus1 + D / 2, y: cuffH + H / 2, text: 'GUSSET', sub: `${D}mm` },
      { x: xBack + W / 2, y: cuffH + H / 2, text: 'BACK FACE', sub: `${W}×${H}mm` },
      { x: xGus2 + D / 2, y: cuffH + H / 2, text: 'GUSSET', sub: `${D}mm` },
      { x: xFront + W / 2, y: cuffH / 2, text: 'TURNOVER CUFF', sub: `${cuffH}mm` }
    );
    dimensions.push(
      { x1: xFront, y1: -10, x2: xGus1, y2: -10, label: `W = ${W}mm`, orientation: 'h' },
      { x1: xEnd + 10, y1: cuffH, x2: xEnd + 10, y2: cuffH + H, label: `H = ${H}mm`, orientation: 'v' }
    );
  } else {
    // Horology Slide-Sleeve Box
    const sW = Math.round(W + calComp * 2);
    const sH = Math.round(H + calComp * 2);
    const ox = glueW;
    const xTop = ox;
    const xWall1 = xTop + sW;
    const xBot = xWall1 + sH;
    const xWall2 = xBot + sW;
    const xEnd = xWall2 + sH;

    flatW = xEnd;
    flatH = D;
    primaryPanel = { x: xTop, y: 0, w: sW, h: D };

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
      { x: ox / 2, y: D / 2, text: 'GLUE', sub: `${glueW}mm` },
      { x: xTop + sW / 2, y: D / 2, text: 'SLEEVE TOP HERO', sub: `${sW}×${D}mm` },
      { x: xWall1 + sH / 2, y: D / 2, text: 'WALL', sub: `${sH}mm` },
      { x: xBot + sW / 2, y: D / 2, text: 'SLEEVE BASE', sub: `${sW}×${D}mm` },
      { x: xWall2 + sH / 2, y: D / 2, text: 'NOTCH WALL', sub: `${sH}mm` }
    );
    dimensions.push(
      { x1: xTop, y1: -10, x2: xWall1, y2: -10, label: `W+cal = ${sW}mm`, orientation: 'h' },
      { x1: xEnd + 10, y1: 0, x2: xEnd + 10, y2: D, label: `Depth D = ${D}mm`, orientation: 'v' }
    );
  }

  return {
    flatWidthMm: Number(flatW.toFixed(1)),
    flatHeightMm: Number(flatH.toFixed(1)),
    bleedMm: bleed,
    caliperMm: caliper,
    bleedRect: { x: -bleed, y: -bleed, w: flatW + bleed * 2, h: flatH + bleed * 2 },
    primaryPanel,
    cutPaths,
    foldLines,
    gluePolys,
    punchCircles,
    labels,
    dimensions,
  };
}

/**
 * Generates an industry-standard separated Pre-Press SVG with clean groups:
 * BLEED, GLUE_FLAP, FOLD_CREASES, CUT_LINES, DIMENSIONS.
 */
export function buildPrepressSvg(geo, { templateName, brandTitle, foilLabel }) {
  const pad = 26;
  const vbX = -geo.bleedMm - pad;
  const vbY = -geo.bleedMm - pad;
  const vbW = geo.flatWidthMm + (geo.bleedMm + pad) * 2;
  const vbH = geo.flatHeightMm + (geo.bleedMm + pad) * 2;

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
      const my = ((d.y1 + d.y2) / 2 - (d.orientation === 'h' ? 2.5 : 0)).toFixed(2);
      return `<line x1="${d.x1.toFixed(2)}" y1="${d.y1.toFixed(2)}" x2="${d.x2.toFixed(2)}" y2="${d.y2.toFixed(2)}" stroke="#94A3B8" stroke-width="0.4" />
    <text x="${mx}" y="${my}" fill="#CBD5E1" font-family="Arial, sans-serif" font-size="4.6" text-anchor="middle">${d.label}</text>`;
    })
    .join('\n    ');

  const panelMarkup = geo.labels
    .map(
      (l) =>
        `<text x="${l.x.toFixed(2)}" y="${l.y.toFixed(2)}" fill="#E2E8F0" font-family="Arial, sans-serif" font-size="4.4" font-weight="bold" text-anchor="middle">${l.text}</text>
    <text x="${l.x.toFixed(2)}" y="${(l.y + 5.5).toFixed(2)}" fill="#94A3B8" font-family="Arial, sans-serif" font-size="3.4" text-anchor="middle">${l.sub}</text>`
    )
    .join('\n    ');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${vbW.toFixed(1)}mm" height="${vbH.toFixed(1)}mm" viewBox="${vbX.toFixed(2)} ${vbY.toFixed(2)} ${vbW.toFixed(2)} ${vbH.toFixed(2)}">
  <title>${templateName} — ${brandTitle} (${geo.flatWidthMm}x${geo.flatHeightMm}mm)</title>
  <rect x="${vbX.toFixed(2)}" y="${vbY.toFixed(2)}" width="${vbW.toFixed(2)}" height="${vbH.toFixed(2)}" fill="#090B10" />
  <g id="BLEED">
    <rect x="${geo.bleedRect.x.toFixed(2)}" y="${geo.bleedRect.y.toFixed(2)}" width="${geo.bleedRect.w.toFixed(2)}" height="${geo.bleedRect.h.toFixed(2)}" fill="none" stroke="#10B981" stroke-width="0.55" stroke-dasharray="4,2" />
  </g>
  <g id="FOIL_STAMP_ZONE" data-finish="${foilLabel}">
    <rect x="${(geo.primaryPanel.x + 4).toFixed(2)}" y="${(geo.primaryPanel.y + 4).toFixed(2)}" width="${Math.max(8, geo.primaryPanel.w - 8).toFixed(2)}" height="${Math.max(8, geo.primaryPanel.h - 8).toFixed(2)}" fill="none" stroke="#D4AF37" stroke-width="0.45" stroke-dasharray="1.5,1.5" />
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
  <g id="DIMENSIONS">
    ${dimMarkup}
    ${panelMarkup}
  </g>
</svg>`;
}

/**
 * Draws the interactive 2D Pre-Press Vector Die-Line onto an HTML5 Canvas.
 */
export function drawDielineCanvas(ctx, width, height, geo, options = {}) {
  const { artworkImg = null, artworkOpacity = 0.85, showBleed = true, showDimensions = true, showLabels = true, foilPreset = FOIL_PRESETS[0], brandTitle = 'MAISON AURELIA', brandSub = 'EXTRAIT DE PARFUM · 100ML' } = options;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#07090F';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 32) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, height); ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 32) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(width, gy); ctx.stroke();
  }

  const margin = 52;
  const totalW = geo.flatWidthMm + geo.bleedMm * 2 + 24;
  const totalH = geo.flatHeightMm + geo.bleedMm * 2 + 24;
  const scale = Math.min((width - margin * 2) / totalW, (height - margin * 2) / totalH);
  const ox = (width - geo.flatWidthMm * scale) / 2;
  const oy = (height - geo.flatHeightMm * scale) / 2 + 6;
  const px = (mm) => ox + mm * scale;
  const py = (mm) => oy + mm * scale;

  // Bleed boundary
  if (showBleed) {
    ctx.save();
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 4]);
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

  // Artwork drop-in clipped inside Primary Hero Panel
  const pp = geo.primaryPanel;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px(pp.x), py(pp.y), pp.w * scale, pp.h * scale);
  ctx.clip();
  if (artworkImg && artworkImg.complete && artworkImg.naturalWidth > 0) {
    ctx.globalAlpha = artworkOpacity;
    const imgRatio = artworkImg.naturalWidth / artworkImg.naturalHeight;
    const boxW = pp.w * scale;
    const boxH = pp.h * scale;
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
      px(pp.x) + (boxW - dw) / 2,
      py(pp.y) + (boxH - dh) / 2,
      dw,
      dh
    );
    ctx.globalAlpha = 1;
    // Subtle dark vignette for legible foil typography
    const vig = ctx.createLinearGradient(0, py(pp.y), 0, py(pp.y + pp.h));
    vig.addColorStop(0, 'rgba(6,8,14,0.45)');
    vig.addColorStop(0.5, 'rgba(6,8,14,0.20)');
    vig.addColorStop(1, 'rgba(6,8,14,0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(px(pp.x), py(pp.y), boxW, boxH);
  }
  // Foil stamp preview frame inside primary panel
  ctx.strokeStyle = foilPreset.accent;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(px(pp.x) + 8, py(pp.y) + 8, Math.max(4, pp.w * scale - 16), Math.max(4, pp.h * scale - 16));
  ctx.fillStyle = foilPreset.accent;
  ctx.textAlign = 'center';
  ctx.font = `800 ${Math.max(10, Math.min(18, pp.w * scale * 0.11))}px Inter, system-ui, sans-serif`;
  ctx.fillText(brandTitle.toUpperCase(), px(pp.x + pp.w / 2), py(pp.y + pp.h * 0.44));
  ctx.font = `600 ${Math.max(8, Math.min(11, pp.w * scale * 0.062))}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.fillText(brandSub.toUpperCase(), px(pp.x + pp.w / 2), py(pp.y + pp.h * 0.44) + 16);
  ctx.restore();

  // Glue flaps (hatched amber)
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
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();

  // Fold / crease lines (cyan dashed)
  ctx.save();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 4]);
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
  ctx.lineWidth = 2.1;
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
    ctx.arc(px(c.cx), py(c.cy), Math.max(3, c.r * scale), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Panel Labels
  if (showLabels) {
    ctx.save();
    ctx.textAlign = 'center';
    for (const l of geo.labels) {
      ctx.font = '700 10px Inter, system-ui, sans-serif';
      ctx.fillStyle = 'rgba(226,232,240,0.85)';
      ctx.fillText(l.text, px(l.x), py(l.y) + 18);
      ctx.font = '600 9px monospace';
      ctx.fillStyle = 'rgba(148,163,184,0.9)';
      ctx.fillText(l.sub, px(l.x), py(l.y) + 30);
    }
    ctx.restore();
  }

  // Millimeter Callouts
  if (showDimensions) {
    ctx.save();
    ctx.strokeStyle = '#94A3B8';
    ctx.fillStyle = '#F8FAFC';
    ctx.lineWidth = 1.1;
    ctx.font = '700 10.5px monospace';
    ctx.textAlign = 'center';
    for (const d of geo.dimensions) {
      ctx.beginPath();
      ctx.moveTo(px(d.x1), py(d.y1));
      ctx.lineTo(px(d.x2), py(d.y2));
      ctx.stroke();
      const mx = px((d.x1 + d.x2) / 2);
      const my = py((d.y1 + d.y2) / 2);
      if (d.orientation === 'v') {
        ctx.save();
        ctx.translate(mx + 14, my);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(d.label, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(d.label, mx, my - 6);
      }
    }
    ctx.restore();
  }
}

/**
 * Draws the 24K Gold / Silver / Rose-Gold Foil & Spot-UV Light Sweep Simulator
 * on a realistic luxury substrate panel.
 */
export function drawFoilSweepCanvas(ctx, width, height, options = {}) {
  const {
    artworkImg = null,
    foilPreset = FOIL_PRESETS[0],
    lightAngle = 35, // 0..100 sweep progress
    brandTitle = 'MAISON AURELIA',
    brandSub = 'EXTRAIT DE PARFUM · 100ML',
    monogram = 'MA',
    spotUvIntensity = 0.85,
  } = options;

  ctx.clearRect(0, 0, width, height);

  // Studio dark pedestal background
  const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.35, 20, width * 0.5, height * 0.5, width * 0.72);
  bgGrad.addColorStop(0, '#1C2233');
  bgGrad.addColorStop(1, '#06080E');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Box face geometry (centered luxury packaging card with 3D edge bevel)
  const cardW = Math.min(width * 0.62, height * 0.68);
  const cardH = Math.min(height * 0.82, cardW * 1.24);
  const cx = (width - cardW) / 2;
  const cy = (height - cardH) / 2;

  // Ambient shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 22;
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

  // Compute dynamic specular sweep gradient based on lightAngle (0..100)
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

  // Double hairline embossed foil border
  ctx.strokeStyle = foilGrad;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(cx + 16, cy + 16, cardW - 32, cardH - 32);
  ctx.lineWidth = 1;
  ctx.strokeRect(cx + 22, cy + 22, cardW - 44, cardH - 44);

  // Foil crest ring + monogram
  const crestY = cy + cardH * 0.34;
  ctx.beginPath();
  ctx.arc(cx + cardW / 2, crestY, Math.min(cardW, cardH) * 0.145, 0, Math.PI * 2);
  ctx.strokeStyle = foilGrad;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = foilGrad;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(cardW * 0.14)}px Georgia, serif`;
  ctx.fillText(monogram.slice(0, 3).toUpperCase(), cx + cardW / 2, crestY + 2);

  // Brand headline & subtitle in metallic foil
  ctx.font = `900 ${Math.round(cardW * 0.088)}px Inter, system-ui, sans-serif`;
  ctx.fillText(brandTitle.toUpperCase(), cx + cardW / 2, cy + cardH * 0.62);

  ctx.font = `700 ${Math.round(cardW * 0.042)}px Inter, system-ui, sans-serif`;
  ctx.fillText(brandSub.toUpperCase(), cx + cardW / 2, cy + cardH * 0.70);

  // Fine foil horizontal rule
  ctx.fillRect(cx + cardW * 0.32, cy + cardH * 0.76, cardW * 0.36, 1.5);

  ctx.font = `700 ${Math.round(cardW * 0.036)}px monospace`;
  ctx.fillText('PARIS · GENEVA · MILAN', cx + cardW / 2, cy + cardH * 0.83);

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
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(cx + 0.5, cy + 0.5, cardW - 1, cardH - 1);
}
