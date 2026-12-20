import { VectorPdfBuilder, imageUrlToPdfJpeg } from '../shared/vectorPdf';

export function hexToRgb(hex = '#000000') {
  const c = String(hex).replace('#', '').trim();
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c.padEnd(6, '0');
  const n = parseInt(full.slice(0, 6), 16) || 0;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToCmyk({ r, g, b }) {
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

const PANTONE_REF = [
  { code: 'PMS Black 6 C', hex: '#0B0D12' },
  { code: 'PMS 433 C', hex: '#1E242E' },
  { code: 'PMS 871 C (18K Gold)', hex: '#D4AF37' },
  { code: 'PMS 4515 C (Champagne)', hex: '#C9B37E' },
  { code: 'PMS 3305 C (Emerald)', hex: '#0D5C46' },
  { code: 'PMS 3395 C (Mint)', hex: '#10B981' },
  { code: 'PMS 295 C (Royal Navy)', hex: '#0F2544' },
  { code: 'PMS 2995 C (Azure)', hex: '#38BDF8' },
  { code: 'PMS 200 C (Crimson)', hex: '#B91C1C' },
  { code: 'PMS Warm Gray 1 C', hex: '#E8E3D9' },
  { code: 'PMS Cool Gray 2 C', hex: '#CBD5E1' },
  { code: 'PMS 7527 C (Ivory)', hex: '#F5F2EB' },
  { code: 'PMS Pure White', hex: '#FFFFFF' },
];

export function nearestPantoneCode(hex) {
  const { r, g, b } = hexToRgb(hex);
  let best = PANTONE_REF[0];
  let bestDist = Infinity;
  for (const p of PANTONE_REF) {
    const pr = hexToRgb(p.hex);
    const d = (r - pr.r) ** 2 + (g - pr.g) ** 2 + (b - pr.b) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best.code;
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function wcagBadge(ratio) {
  if (ratio >= 7) return { label: 'AAA', pass: true, tone: 'emerald' };
  if (ratio >= 4.5) return { label: 'AA', pass: true, tone: 'amber' };
  if (ratio >= 3) return { label: 'AA Large', pass: true, tone: 'sky' };
  return { label: 'FAIL', pass: false, tone: 'rose' };
}

export const TYPOGRAPHY_PAIRINGS = [
  {
    id: 'haute-serif',
    name: 'Haute Editorial · Playfair & Inter',
    displayFont: 'Georgia, "Times New Roman", serif',
    bodyFont: 'Inter, system-ui, sans-serif',
    monoFont: 'ui-monospace, SFMono-Regular, monospace',
    displayLabel: 'Editorial Serif Display (700 · Tight Tracking)',
    bodyLabel: 'Inter Neo-Grotesk Body (400 / 600)',
    personality: 'Architectural authority for luxury watchmaking, private aviation & estates.',
  },
  {
    id: 'swiss-grotesk',
    name: 'Swiss Precision · Helvetica Neue & Mono',
    displayFont: 'Inter, "Helvetica Neue", Arial, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
    monoFont: 'ui-monospace, SFMono-Regular, monospace',
    displayLabel: 'Swiss Neo-Grotesk Black (900 · Uppercase)',
    bodyLabel: 'Inter Regular + Technical Mono Captions',
    personality: 'Precision industrial clarity for FinTech, SaaS & executive B2B agencies.',
  },
  {
    id: 'monolith-classic',
    name: 'Atelier Classic · Baskerville & Humanist',
    displayFont: '"Palatino Linotype", "Book Antiqua", Georgia, serif',
    bodyFont: 'system-ui, -apple-system, sans-serif',
    monoFont: 'ui-monospace, SFMono-Regular, monospace',
    displayLabel: 'Classical Roman Display (600 · Wide Tracking)',
    bodyLabel: 'Humanist Sans-Serif Body (400)',
    personality: 'Timeless heritage elegance for hospitality, fine dining & haute joaillerie.',
  },
];

export const ETCH_MODES = [
  { id: 'auto', label: 'Auto', desc: 'Auto-detect central surface brightness' },
  { id: 'obsidian', label: 'Dark', desc: 'Obsidian Etch — deep etched charcoal for white & light glass' },
  { id: 'frosted', label: 'Frost', desc: 'Frosted Etch — satin frosted glass plate high-contrast finish' },
  { id: 'gold', label: 'Gold', desc: '18K Gold Foil — metallic gold foil for dark marble & walls' },
];

export function pickClientDarkHex(swatches = []) {
  const darkSwatch = swatches.find((s) => s?.hex && relativeLuminance(s.hex) <= 0.16);
  if (darkSwatch?.hex) return darkSwatch.hex;
  let darkest = null;
  let minLum = Infinity;
  for (const s of swatches) {
    if (!s?.hex) continue;
    const lum = relativeLuminance(s.hex);
    if (lum < minLum) {
      minLum = lum;
      darkest = s.hex;
    }
  }
  return darkest && minLum <= 0.28 ? darkest : '#0B0D12';
}

export function pickClientGoldAccentHex(swatches = []) {
  const candidate = swatches[1]?.hex || '#D4AF37';
  if (relativeLuminance(candidate) >= 0.22) return candidate;
  const brighter = swatches.find((s) => s?.hex && relativeLuminance(s.hex) >= 0.35);
  return brighter?.hex || '#D4AF37';
}

const SURFACE_LUMINANCE_CACHE = new Map();

/**
 * Samples perceptual relative luminance inside the central logo zone (x: 26%..74%, y: 22%..74%)
 * of a surface image using an offscreen HTML5 canvas.
 * Automatically recommends 'obsidian' deep-etched dark ink on white/bright glass plaques
 * and 'gold' 18K metallic foil on dark marble / obsidian walls.
 */
export function sampleSurfaceCenterLuminance(src) {
  if (!src || typeof window === 'undefined') {
    return Promise.resolve({ avgLum: 0.2, brightPct: 0, darkPct: 0.8, tone: 'dark', recommendedEtch: 'gold' });
  }
  if (SURFACE_LUMINANCE_CACHE.has(src)) {
    return Promise.resolve(SURFACE_LUMINANCE_CACHE.get(src));
  }

  return new Promise((resolve) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      SURFACE_LUMINANCE_CACHE.set(src, result);
      resolve(result);
    };

    const timer = window.setTimeout(() => {
      finish({ avgLum: 0.24, brightPct: 0, darkPct: 0.72, tone: 'dark', recommendedEtch: 'gold', fallback: true });
    }, 6500);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const w = 96;
        const h = 60;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('no-ctx');
        ctx.drawImage(img, 0, 0, w, h);

        const x0 = Math.floor(w * 0.26);
        const y0 = Math.floor(h * 0.22);
        const cw = Math.max(8, Math.floor(w * 0.48));
        const ch = Math.max(8, Math.floor(h * 0.52));
        const { data } = ctx.getImageData(x0, y0, cw, ch);

        let sumLum = 0;
        let brightCount = 0;
        let darkCount = 0;
        const total = data.length / 4;

        for (let i = 0; i < data.length; i += 4) {
          const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
          sumLum += lum;
          if (lum >= 0.7) brightCount += 1;
          if (lum <= 0.28) darkCount += 1;
        }

        const avgLum = total > 0 ? sumLum / total : 0.24;
        const brightPct = total > 0 ? brightCount / total : 0;
        const darkPct = total > 0 ? darkCount / total : 0.72;
        const isLight = avgLum >= 0.48 || brightPct >= 0.34;
        const tone = isLight ? 'light' : avgLum >= 0.34 ? 'mid' : 'dark';
        const recommendedEtch = isLight ? 'obsidian' : 'gold';

        finish({ avgLum, brightPct, darkPct, tone, recommendedEtch });
      } catch {
        finish({ avgLum: 0.24, brightPct: 0, darkPct: 0.72, tone: 'dark', recommendedEtch: 'gold', fallback: true });
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      finish({ avgLum: 0.24, brightPct: 0, darkPct: 0.72, tone: 'dark', recommendedEtch: 'gold', fallback: true });
    };

    img.src = src;
  });
}

export const BRAND_APPLICATIONS = [
  {
    id: 'glass-plaque',
    label: 'Executive Glass Plaque',
    src: '/glass_1.webp',
    etchMode: 'auto',
    overlay: { xPct: 50, yPct: 48, scale: 0.34, tint: 'rgba(255,255,255,0.92)', blend: 'screen' },
  },
  {
    id: 'marble-wall',
    label: 'Architectural Marble Wall',
    src: '/wall_1.webp',
    etchMode: 'auto',
    overlay: { xPct: 50, yPct: 44, scale: 0.36, tint: 'rgba(212,175,55,0.94)', blend: 'normal' },
  },
  {
    id: 'lobby-facade',
    label: 'Headquarters Lobby Wall',
    src: '/wall_2.webp',
    etchMode: 'auto',
    overlay: { xPct: 50, yPct: 45, scale: 0.34, tint: 'rgba(248,250,252,0.94)', blend: 'normal' },
  },
];

export function buildMonogramSvgDataUrl({
  monogram = 'VA',
  shape = 'diamond',
  accent = '#D4AF37',
  bg = '#0B0D12',
  strokeWidth = 2.5,
  etchMode = 'default',
}) {
  const safe = String(monogram || 'VA').toUpperCase().slice(0, 3);
  const fontSize = safe.length > 2 ? 48 : 58;

  const buildShapeMarkup = (fillVal, strokeVal, sw, innerStrokeVal, innerOp = '0.4') => {
    if (shape === 'diamond') {
      return `<polygon points="100,12 188,100 100,188 12,100" fill="${fillVal}" stroke="${strokeVal}" stroke-width="${sw}"/>
              <polygon points="100,24 176,100 100,176 24,100" fill="none" stroke="${innerStrokeVal}" stroke-opacity="${innerOp}" stroke-width="1.2"/>`;
    }
    if (shape === 'hexagon') {
      return `<polygon points="100,12 178,56 178,144 100,188 22,144 22,56" fill="${fillVal}" stroke="${strokeVal}" stroke-width="${sw}"/>
              <polygon points="100,24 166,62 166,138 100,176 34,138 34,62" fill="none" stroke="${innerStrokeVal}" stroke-opacity="${innerOp}" stroke-width="1.2"/>`;
    }
    if (shape === 'shield') {
      return `<path d="M100 14 L176 42 L166 132 C160 162 132 180 100 190 C68 180 40 162 34 132 L24 42 Z" fill="${fillVal}" stroke="${strokeVal}" stroke-width="${sw}"/>
              <path d="M100 26 L165 50 L156 128 C151 153 127 169 100 177 C73 169 49 153 44 128 L35 50 Z" fill="none" stroke="${innerStrokeVal}" stroke-opacity="${innerOp}" stroke-width="1.2"/>`;
    }
    return `<rect x="16" y="16" width="168" height="168" rx="18" fill="${fillVal}" stroke="${strokeVal}" stroke-width="${sw}"/>
            <rect x="28" y="28" width="144" height="144" rx="12" fill="none" stroke="${innerStrokeVal}" stroke-opacity="${innerOp}" stroke-width="1.2"/>`;
  };

  if (etchMode === 'obsidian') {
    const ink = bg || '#0B0D12';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
      <g transform="translate(1.5,1.5)" opacity="0.65">
        ${buildShapeMarkup('none', '#FFFFFF', 4.5, '#FFFFFF', '0.55')}
        <text x="100" y="114" text-anchor="middle" font-family="Georgia, serif" font-size="${fontSize}" font-weight="700" letter-spacing="4" fill="#FFFFFF">${safe}</text>
      </g>
      ${buildShapeMarkup('rgba(255,255,255,0.22)', ink, 4.2, ink, '0.62')}
      <text x="100" y="114" text-anchor="middle" font-family="Georgia, serif" font-size="${fontSize}" font-weight="700" letter-spacing="4" fill="${ink}">${safe}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  if (etchMode === 'frosted') {
    const ink = bg || '#0B0D12';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
      ${buildShapeMarkup('rgba(248,250,252,0.82)', ink, 3.6, accent, '0.85')}
      <text x="100" y="114" text-anchor="middle" font-family="Georgia, serif" font-size="${fontSize}" font-weight="700" letter-spacing="4" fill="${ink}">${safe}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  if (etchMode === 'gold') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
      <defs>
        <linearGradient id="v10GoldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF2B2"/>
          <stop offset="45%" stop-color="${accent}"/>
          <stop offset="100%" stop-color="#A67C1E"/>
        </linearGradient>
      </defs>
      ${buildShapeMarkup('rgba(11,13,18,0.78)', 'url(#v10GoldFoil)', 3.6, '#FFF2B2', '0.55')}
      <text x="100" y="114" text-anchor="middle" font-family="Georgia, serif" font-size="${fontSize}" font-weight="700" letter-spacing="4" fill="url(#v10GoldFoil)">${safe}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const frame = buildShapeMarkup(bg, accent, strokeWidth, accent, '0.4');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
    ${frame}
    <text x="100" y="114" text-anchor="middle" font-family="Georgia, serif" font-size="${fontSize}" font-weight="700" letter-spacing="4" fill="${accent}">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function buildCssDesignTokens(brandName, swatches, pairing) {
  const slug = String(brandName || 'brand').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const lines = [
    `/* ${brandName} — Executive Design Tokens (Generated by V10 Brand Book Studio) */`,
    `:root {`,
    ...swatches.map((s) => {
      const rgb = hexToRgb(s.hex);
      const cmyk = rgbToCmyk(rgb);
      const token = s.role.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return `  --${slug}-${token}: ${s.hex}; /* RGB(${rgb.r},${rgb.g},${rgb.b}) | CMYK(${cmyk.c},${cmyk.m},${cmyk.y},${cmyk.k}) | ${nearestPantoneCode(s.hex)} */`;
    }),
    `  --${slug}-font-display: ${pairing.displayFont};`,
    `  --${slug}-font-body: ${pairing.bodyFont};`,
    `  --${slug}-font-mono: ${pairing.monoFont};`,
    `  --${slug}-clearspace-unit: 1rem;`,
    `  --${slug}-min-logo-px: 32px;`,
    `}`,
  ];
  return lines.join('\n');
}

export async function generateBrandBookVectorPdf({
  brandName,
  tagline,
  mission,
  story,
  voicePillars,
  swatches,
  pairing,
  clearSpaceMult,
  minPrintMm,
  minDigitalPx,
  logoDataUrl,
  applications,
  isProUnlocked,
}) {
  const primary = swatches[0]?.hex || '#0B0D12';
  const accent = swatches[1]?.hex || '#D4AF37';
  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#0B0D12' });

  // PAGE 1: EXECUTIVE COVER
  pdf.rect(0, 0, 595.28, 12, { fill: accent });
  pdf.rect(36, 36, 523.28, 769.89, { stroke: '#2A3040', lineWidth: 1 });
  pdf.text('EXECUTIVE BRAND IDENTITY & GUIDELINES MANUAL', 60, 88, { size: 9, font: 'F2', color: accent });
  pdf.line(60, 102, 260, 102, { stroke: accent, lineWidth: 1.5 });

  if (logoDataUrl) {
    const logoJpeg = await imageUrlToPdfJpeg(logoDataUrl, 360, 360, 0.9);
    if (logoJpeg) pdf.addJpegImage(logoJpeg, 60, 130, 110, 110);
  }

  pdf.text(brandName.toUpperCase(), 60, 290, { size: 30, font: 'F4', color: '#FFFFFF' });
  pdf.text(tagline, 60, 322, { size: 13, font: 'F1', color: '#CBD5E1' });

  pdf.rect(60, 368, 475, 132, { fill: '#121622', stroke: '#2A3040', lineWidth: 0.75 });
  pdf.text('BRAND MISSION & POSITIONING', 78, 394, { size: 9, font: 'F2', color: accent });
  pdf.paragraph(mission, 78, 416, { size: 10.5, leading: 15, maxChars: 68, font: 'F1', color: '#E2E8F0' });

  pdf.text('BRAND NARRATIVE', 60, 535, { size: 9, font: 'F2', color: accent });
  pdf.paragraph(story, 60, 558, { size: 10, leading: 15, maxChars: 74, font: 'F1', color: '#CBD5E1' });

  pdf.text('VOICE & AUTHORITY PILLARS', 60, 650, { size: 9, font: 'F2', color: accent });
  voicePillars.slice(0, 4).forEach((pillar, idx) => {
    const px = 60 + (idx % 2) * 242;
    const py = 668 + Math.floor(idx / 2) * 44;
    pdf.rect(px, py, 230, 34, { fill: '#141926', stroke: '#2A3040', lineWidth: 0.6 });
    pdf.text(`${idx + 1}. ${pillar}`, px + 12, py + 21, { size: 9.5, font: 'F2', color: '#FFFFFF' });
  });

  pdf.text(
    isProUnlocked ? `${brandName} · Official Brand Standards` : `${brandName} · V10 Brand Book Preview`,
    60,
    790,
    { size: 8.5, font: 'F1', color: '#94A3B8' }
  );
  pdf.text('PAGE 01 / 04', 535, 790, { size: 8.5, font: 'F2', color: accent, align: 'right' });

  // PAGE 2: COLOR SYSTEM & WCAG 2.1 MATRIX
  pdf.addPage('#FFFFFF');
  pdf.rect(0, 0, 595.28, 72, { fill: primary });
  pdf.text('02 · COLOR ARCHITECTURE & WCAG 2.1 CONTRAST MATRIX', 46, 44, { size: 12, font: 'F2', color: '#FFFFFF' });

  let y = 104;
  swatches.forEach((s) => {
    const rgb = hexToRgb(s.hex);
    const cmyk = rgbToCmyk(rgb);
    const pms = nearestPantoneCode(s.hex);
    pdf.rect(46, y, 86, 56, { fill: s.hex, stroke: '#CBD5E1', lineWidth: 0.75 });
    pdf.text(`${s.name} (${s.role})`, 148, y + 18, { size: 11, font: 'F2', color: '#0F172A' });
    pdf.text(`HEX: ${s.hex.toUpperCase()}   |   RGB: ${rgb.r}, ${rgb.g}, ${rgb.b}`, 148, y + 35, { size: 9, font: 'F1', color: '#334155' });
    pdf.text(`CMYK: ${cmyk.c}/${cmyk.m}/${cmyk.y}/${cmyk.k}   |   ${pms}`, 148, y + 50, { size: 9, font: 'F1', color: '#475569' });
    y += 72;
  });

  pdf.text('WCAG 2.1 ACCESSIBILITY CONTRAST MATRIX', 46, y + 18, { size: 10.5, font: 'F2', color: '#0F172A' });
  let my = y + 38;
  swatches.forEach((bgSwatch, rIdx) => {
    pdf.text(bgSwatch.name.slice(0, 12), 46, my + 14, { size: 8, font: 'F2', color: '#334155' });
    swatches.forEach((fgSwatch, cIdx) => {
      const cx = 135 + cIdx * 84;
      const ratio = contrastRatio(bgSwatch.hex, fgSwatch.hex);
      const badge = wcagBadge(ratio);
      pdf.rect(cx, my, 78, 24, {
        fill: rIdx === cIdx ? '#F1F5F9' : badge.pass ? '#ECFDF5' : '#FEF2F2',
        stroke: '#CBD5E1',
        lineWidth: 0.5,
      });
      pdf.text(
        rIdx === cIdx ? '—' : `${ratio.toFixed(1)}:1 ${badge.label}`,
        cx + 39,
        my + 15,
        { size: 7.5, font: 'F2', color: rIdx === cIdx ? '#94A3B8' : badge.pass ? '#065F46' : '#991B1B', align: 'center' }
      );
    });
    my += 28;
  });
  pdf.text('PAGE 02 / 04', 549, 810, { size: 8.5, font: 'F2', color: '#64748B', align: 'right' });

  // PAGE 3: LOGO GEOMETRY, CLEAR-SPACE & TYPOGRAPHY
  pdf.addPage('#FFFFFF');
  pdf.rect(0, 0, 595.28, 72, { fill: primary });
  pdf.text('03 · LOGO CLEAR-SPACE, MINIMUM SCALE & TYPOGRAPHY', 46, 44, { size: 12, font: 'F2', color: '#FFFFFF' });

  pdf.rect(46, 100, 503, 180, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.8 });
  pdf.text(`CLEAR-SPACE EXCLUSION ZONE (${clearSpaceMult}x X-HEIGHT)`, 64, 126, { size: 9.5, font: 'F2', color: '#0F172A' });
  pdf.rect(195, 145, 200, 110, { stroke: accent, lineWidth: 1 });
  pdf.rect(225, 168, 140, 64, { fill: primary });
  pdf.text(brandName.toUpperCase(), 295, 204, { size: 13, font: 'F4', color: accent, align: 'center' });
  pdf.text(`Minimum Print Width: ${minPrintMm} mm   |   Minimum Digital Width: ${minDigitalPx} px`, 64, 268, { size: 9, font: 'F1', color: '#475569' });

  pdf.text('TYPOGRAPHY SYSTEM', 46, 316, { size: 10.5, font: 'F2', color: '#0F172A' });
  pdf.rect(46, 330, 503, 175, { fill: '#0F172A' });
  pdf.text(pairing.name, 64, 358, { size: 11, font: 'F2', color: accent });
  pdf.text('Aa Bb Cc Dd Ee Ff 0123456789', 64, 396, { size: 22, font: 'F4', color: '#FFFFFF' });
  pdf.paragraph(`Display: ${pairing.displayLabel} | Body: ${pairing.bodyLabel}. ${pairing.personality}`, 64, 434, {
    size: 9.5,
    leading: 14,
    maxChars: 72,
    font: 'F1',
    color: '#CBD5E1',
  });

  pdf.text('LOGO USAGE GOVERNANCE (DO / DO NOT)', 46, 540, { size: 10.5, font: 'F2', color: '#0F172A' });
  const rules = [
    ['DO: Use official dark obsidian or pure white field', '#065F46'],
    ['DO: Maintain clear-space exclusion zone around mark', '#065F46'],
    ['DO NOT: Stretch, skew, or distort aspect geometry', '#991B1B'],
    ['DO NOT: Rotate mark or apply unauthorized neon gradients', '#991B1B'],
    ['DO NOT: Place over busy photography without contrast scrim', '#991B1B'],
    ['DO NOT: Render smaller than stated print/digital minimum', '#991B1B'],
  ];
  rules.forEach(([txt, col], idx) => {
    const ry = 562 + idx * 32;
    pdf.rect(46, ry, 503, 24, { fill: idx < 2 ? '#ECFDF5' : '#FEF2F2', stroke: '#E2E8F0', lineWidth: 0.5 });
    pdf.text(txt, 58, ry + 15, { size: 9, font: 'F2', color: col });
  });
  pdf.text('PAGE 03 / 04', 549, 810, { size: 8.5, font: 'F2', color: '#64748B', align: 'right' });

  // PAGE 4: ARCHITECTURAL APPLICATIONS
  pdf.addPage('#0B0D12');
  pdf.rect(0, 0, 595.28, 72, { fill: '#121622' });
  pdf.text('04 · ARCHITECTURAL & EXECUTIVE SIGNAGE APPLICATIONS', 46, 44, { size: 12, font: 'F2', color: accent });

  const slot1 = applications?.[0] || { src: '/glass_1.webp', label: 'Executive Glass Plaque — Reception & Boardroom Specification' };
  const slot2 = applications?.[1] || { src: '/wall_1.webp', label: 'Architectural Flagship Wall — Brushed Metallic Signage Finish' };
  const plaqueImg = (await imageUrlToPdfJpeg(slot1.src, 720, 480, 0.85)) || (await imageUrlToPdfJpeg('/glass_1.webp', 720, 480, 0.85));
  const wallImg = (await imageUrlToPdfJpeg(slot2.src, 720, 480, 0.85)) || (await imageUrlToPdfJpeg('/wall_1.webp', 720, 480, 0.85));
  if (plaqueImg) {
    pdf.addJpegImage(plaqueImg, 46, 98, 503, 280);
    pdf.text(`SLOT #1 · ${slot1.label}`, 46, 396, { size: 9.5, font: 'F2', color: '#E2E8F0' });
  }
  if (wallImg) {
    pdf.addJpegImage(wallImg, 46, 424, 503, 280);
    pdf.text(`SLOT #2 · ${slot2.label}`, 46, 722, { size: 9.5, font: 'F2', color: '#E2E8F0' });
  }
  pdf.text('Generated 100% Client-Side by V10 Executive Brand Book Studio · info@aitoolsprosmart.com', 46, 796, { size: 8, font: 'F1', color: '#94A3B8' });
  pdf.text('PAGE 04 / 04', 549, 796, { size: 8.5, font: 'F2', color: accent, align: 'right' });

  return pdf.buildBlob();
}
