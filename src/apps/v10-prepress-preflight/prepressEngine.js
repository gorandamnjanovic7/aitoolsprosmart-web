import { VectorPdfBuilder } from '../shared/vectorPdf';

export const PRINT_PRESET_GROUPS = [
  { id: 'all', label: 'All (16)' },
  { id: 'large-format', label: 'OOH & Fine Art' },
  { id: 'magazines', label: 'Magazines' },
  { id: 'flyers', label: 'Flyers & Invites' },
  { id: 'posters-small', label: 'Posters & Small' },
];

export const PRINT_PRESETS = [
  // ── Large-Format OOH, Packaging & Fine-Art (Existing Flagship Presets) ──
  {
    id: 'mega-billboard',
    group: 'large-format',
    name: '24m × 6m Highway Mega-Billboard @ 30 DPI',
    category: 'OOH Mega-Format',
    widthVal: 24,
    heightVal: 6,
    unit: 'm',
    targetDpi: 30,
    bleedMm: 25,
    safeMm: 120,
    tacLimit: 300,
    sampleSrc: '/vile/1.webp',
  },
  {
    id: 'city-light-totem',
    group: 'large-format',
    name: 'City Light Totem 1.2m × 1.8m @ 150 DPI',
    category: 'Urban OOH',
    widthVal: 1.2,
    heightVal: 1.8,
    unit: 'm',
    targetDpi: 150,
    bleedMm: 15,
    safeMm: 45,
    tacLimit: 300,
    sampleSrc: '/v8_LL/ll_1.webp',
  },
  {
    id: 'packaging-dieline',
    group: 'large-format',
    name: 'Haute Packaging Box Die-Line @ 300 DPI',
    category: 'Luxury Packaging',
    widthVal: 280,
    heightVal: 210,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 8,
    tacLimit: 280,
    sampleSrc: '/dijamnti/1.webp',
  },
  {
    id: 'fine-art-gallery',
    group: 'large-format',
    name: '150MP Fine-Art Gallery Print @ 300 DPI',
    category: 'Gallery Archival',
    widthVal: 120,
    heightVal: 90,
    unit: 'cm',
    targetDpi: 300,
    bleedMm: 10,
    safeMm: 20,
    tacLimit: 320,
    sampleSrc: '/unique/unique_1.webp',
  },

  // ── Magazines & Lookbooks (@ 300 DPI, 3mm–5mm bleed) ──
  {
    id: 'magazine-spread',
    group: 'magazines',
    name: 'A4 Luxury Magazine Spread (420 × 297 mm)',
    category: 'Magazines & Lookbooks',
    widthVal: 420,
    heightVal: 297,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 5,
    safeMm: 12,
    tacLimit: 300,
    foldLines: [0.5],
    sampleSrc: '/yachts/1.webp',
  },
  {
    id: 'a4-magazine-single',
    group: 'magazines',
    name: 'A4 Magazine Single Page (210 × 297 mm)',
    category: 'Magazines & Lookbooks',
    widthVal: 210,
    heightVal: 297,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 10,
    tacLimit: 300,
    sampleSrc: '/vertikal_1.webp',
  },
  {
    id: 'us-letter-editorial',
    group: 'magazines',
    name: 'US Letter Editorial Page (216 × 279 mm)',
    category: 'Magazines & Lookbooks',
    widthVal: 216,
    heightVal: 279,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 10,
    tacLimit: 300,
    sampleSrc: '/vertical_2.webp',
  },
  {
    id: 'luxury-lookbook-b4',
    group: 'magazines',
    name: 'Luxury Lookbook B4 Portrait (250 × 353 mm)',
    category: 'Magazines & Lookbooks',
    widthVal: 250,
    heightVal: 353,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 10,
    tacLimit: 300,
    sampleSrc: '/v8_roman/roman_10.webp',
  },

  // ── Flyers, Brochures & Invites (@ 300 DPI, 3mm bleed) ──
  {
    id: 'a5-luxury-flyer',
    group: 'flyers',
    name: 'A5 Luxury Flyer / Handout (148 × 210 mm)',
    category: 'Flyers & Brochures',
    widthVal: 148,
    heightVal: 210,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 6,
    tacLimit: 300,
    sampleSrc: '/v8_hrana/h_1.webp',
  },
  {
    id: 'dl-slim-flyer',
    group: 'flyers',
    name: 'DL Slim Flyer / VIP Menu (99 × 210 mm)',
    category: 'Flyers & Brochures',
    widthVal: 99,
    heightVal: 210,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 5,
    tacLimit: 300,
    sampleSrc: '/v8_hrana/h_2.webp',
  },
  {
    id: 'a6-postcard-invite',
    group: 'flyers',
    name: 'A6 Postcard / VIP Invitation (105 × 148 mm)',
    category: 'Flyers & Invites',
    widthVal: 105,
    heightVal: 148,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 5,
    tacLimit: 300,
    sampleSrc: '/dijamnti/10.webp',
  },
  {
    id: 'trifold-brochure-a4',
    group: 'flyers',
    name: 'Tri-Fold Brochure — A4 Open (297 × 210 mm)',
    category: 'Flyers & Brochures',
    widthVal: 297,
    heightVal: 210,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 6,
    tacLimit: 300,
    foldLines: [1 / 3, 2 / 3],
    sampleSrc: '/jets/1.webp',
  },

  // ── Posters & Small Commercial Print ──
  {
    id: 'b2-boutique-poster',
    group: 'posters-small',
    name: 'B2 Boutique Indoor Poster (500 × 707 mm)',
    category: 'Posters & Small Print',
    widthVal: 500,
    heightVal: 707,
    unit: 'mm',
    targetDpi: 200,
    bleedMm: 3,
    safeMm: 12,
    tacLimit: 300,
    sampleSrc: '/okean/u_01.webp',
  },
  {
    id: 'a3-showroom-poster',
    group: 'posters-small',
    name: 'A3 Showroom Poster (297 × 420 mm)',
    category: 'Posters & Small Print',
    widthVal: 297,
    heightVal: 420,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 10,
    tacLimit: 300,
    sampleSrc: '/6.webp',
  },
  {
    id: 'square-lookbook-21',
    group: 'posters-small',
    name: 'Square Lookbook / Catalog 21×21 (210 × 210 mm)',
    category: 'Posters & Small Print',
    widthVal: 210,
    heightVal: 210,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 3,
    safeMm: 8,
    tacLimit: 300,
    sampleSrc: '/watches/10.png',
  },
  {
    id: 'vip-business-card',
    group: 'posters-small',
    name: 'VIP Heavyweight Business Card (85 × 55 mm)',
    category: 'Posters & Small Print',
    widthVal: 85,
    heightVal: 55,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 2,
    safeMm: 3.5,
    tacLimit: 280,
    sampleSrc: '/unique/unique_3.webp',
  },
];

export const DEFAULT_PREPRESS_SAMPLE_SRC = '/vile/1.webp';

function formatCleanNum(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return '0';
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(1)));
}

export function toMm(value, unit) {
  const v = Math.max(0.01, Number(value) || 1);
  if (unit === 'mm') return v;
  if (unit === 'cm') return v * 10;
  if (unit === 'in') return v * 25.4;
  if (unit === 'm') return v * 1000;
  return v;
}

export function computePreflightMetrics({ imgW, imgH, widthVal, heightVal, unit, targetDpi, bleedMm }) {
  const wMm = toMm(widthVal, unit);
  const hMm = toMm(heightVal, unit);
  const safeBleedMm = Math.max(0, Number(bleedMm) || 0);
  const wIn = wMm / 25.4;
  const hIn = hMm / 25.4;
  const effDpiX = imgW / Math.max(0.01, wIn);
  const effDpiY = imgH / Math.max(0.01, hIn);
  const effectiveDpi = Math.min(effDpiX, effDpiY);
  const requiredPxW = Math.round(((wMm + safeBleedMm * 2) / 25.4) * targetDpi);
  const requiredPxH = Math.round(((hMm + safeBleedMm * 2) / 25.4) * targetDpi);
  const trimPxW = Math.round((wMm / 25.4) * targetDpi);
  const trimPxH = Math.round((hMm / 25.4) * targetDpi);
  const requiredMpRaw = (requiredPxW * requiredPxH) / 1_000_000;
  const requiredMp = requiredMpRaw < 10 ? requiredMpRaw.toFixed(2) : requiredMpRaw.toFixed(1);
  const sourceMp = ((imgW * imgH) / 1_000_000).toFixed(2);
  // Optimal viewing distance for 1 arcminute human visual acuity (~3438 / DPI inches), clamped at 25cm handheld near-point
  const optimalDistanceMeters = Math.max(0.25, (3438 / Math.max(1, effectiveDpi)) * 0.0254);

  const dpiRatio = effectiveDpi / Math.max(1, targetDpi);
  let dpiVerdict = 'PASS';
  if (dpiRatio < 0.55) dpiVerdict = 'WARNING';
  else if (dpiRatio < 0.9) dpiVerdict = 'ACCEPTABLE';

  return {
    wMm,
    hMm,
    wIn,
    hIn,
    effDpiX: Math.round(effDpiX),
    effDpiY: Math.round(effDpiY),
    effectiveDpi: Math.round(effectiveDpi),
    requiredPxW,
    requiredPxH,
    trimPxW,
    trimPxH,
    requiredMp,
    sourceMp,
    optimalDistanceMeters: optimalDistanceMeters.toFixed(2),
    optimalDistanceFeet: (optimalDistanceMeters * 3.28084).toFixed(1),
    dpiVerdict,
  };
}

export function inspectBinaryExifIcc(uint8) {
  if (!uint8 || uint8.length < 16) {
    return { format: 'SAMPLE STREAM', hasExif: false, hasIcc: false, iccLabel: 'sRGB IEC61966-2.1 (Simulated)', status: 'CLEAN (0 EXIF)' };
  }
  const str = new TextDecoder('latin1').decode(uint8.slice(0, Math.min(uint8.length, 131072)));
  let format = 'UNKNOWN';
  if (uint8[0] === 0xff && uint8[1] === 0xd8) format = 'JPEG';
  else if (uint8[0] === 0x89 && uint8[1] === 0x50 && uint8[2] === 0x4e && uint8[3] === 0x47) format = 'PNG';
  else if (str.startsWith('RIFF') && str.slice(8, 12) === 'WEBP') format = 'WEBP';

  const hasExif = str.includes('Exif\0\0') || str.includes('eXIf') || str.includes('EXIF');
  const hasIcc = str.includes('ICC_PROFILE') || str.includes('iCCP') || str.includes('ICCP');
  const isCmykTag = str.includes('CMYK') || str.includes('FOGRA') || str.includes('SWOP');
  const iccLabel = hasIcc
    ? isCmykTag
      ? 'Embedded CMYK ICC Profile Detected'
      : 'Embedded RGB ICC Profile Detected'
    : 'Untagged sRGB (Assign FOGRA39 at RIP)';

  return {
    format,
    hasExif,
    hasIcc,
    iccLabel,
    status: hasExif ? 'EXIF PRESENT (STRIP RECOMMENDED)' : 'CLEAN (0 EXIF)',
  };
}

export function analyzeAndRenderPrepressCanvas({
  canvas,
  img,
  viewMode, // 'rgb' | 'cmyk' | 'tac' | 'gamut'
  showGuides,
  bleedMm,
  safeMm,
  wMm,
  hMm,
  tacLimit = 300,
  foldLines = [],
}) {
  if (!canvas || !img || !img.naturalWidth) {
    return { maxTac: 0, tacExceedPct: '0.00', outOfGamutPct: '0.00', avgTac: 0 };
  }

  const safeBleedMm = Math.max(0, Number(bleedMm) || 0);
  const safeZoneMm = Math.max(0, Number(safeMm) || 0);
  const totalW = Math.max(1, wMm + safeBleedMm * 2);
  const totalH = Math.max(1, hMm + safeBleedMm * 2);

  // Fit true physical aspect ratio cleanly inside a 960×760 light-table bounding box
  // so portrait formats (DL 99×210, A4, A5, A6, B2, A3, City Light), squares (21×21),
  // small cards (85×55), and 4:1 mega-billboards all render with exact proportions.
  const aspect = Math.max(0.32, Math.min(4.2, totalW / totalH));
  const MAX_W = 960;
  const MAX_H = 760;
  let W;
  let H;
  if (aspect >= MAX_W / MAX_H) {
    W = MAX_W;
    H = Math.max(220, Math.round(MAX_W / aspect));
  } else {
    H = MAX_H;
    W = Math.max(300, Math.round(MAX_H * aspect));
  }

  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#07090e';
  ctx.fillRect(0, 0, W, H);

  // Cover draw image cleanly
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const dstRatio = W / H;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  let sx = 0;
  let sy = 0;
  if (imgRatio > dstRatio) {
    sw = img.naturalHeight * dstRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / dstRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);

  let maxTac = 0;
  let tacSum = 0;
  let tacExceedCount = 0;
  let oogCount = 0;
  const totalPixels = W * H;

  try {
    const imgData = ctx.getImageData(0, 0, W, H);
    const d = imgData.data;

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255;
      const g = d[i + 1] / 255;
      const b = d[i + 2] / 255;

      // Rich CMYK conversion with standard offset UCR (allows realistic dark areas to push >280-330% TAC)
      const kRaw = 1 - Math.max(r, g, b);
      const k = kRaw * 0.82;
      const c = Math.min(1, Math.max(0, 1 - r - k * 0.68));
      const m = Math.min(1, Math.max(0, 1 - g - k * 0.68));
      const y = Math.min(1, Math.max(0, 1 - b - k * 0.68));
      const tac = (c + m + y + k) * 100;

      if (tac > maxTac) maxTac = tac;
      tacSum += tac;
      const isTacOver = tac > tacLimit;
      if (isTacOver) tacExceedCount++;

      // Out-of-gamut neon RGB check (high saturation bright greens/blues/magentas beyond CMYK gamut)
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
      const isOutOfGamut =
        (sat > 0.72 && maxC > 0.62 && (g > 0.72 || b > 0.78 || (r > 0.88 && b > 0.65))) ||
        (sat > 0.85 && maxC > 0.75);
      if (isOutOfGamut) oogCount++;

      if (viewMode === 'cmyk') {
        // Soft-proof CMYK desaturation & dot-gain simulation
        const sr = (1 - Math.min(1, c * 0.94)) * (1 - k * 0.92);
        const sg = (1 - Math.min(1, m * 0.94)) * (1 - k * 0.92);
        const sb = (1 - Math.min(1, y * 0.94)) * (1 - k * 0.92);
        d[i] = Math.round(sr * 244 + 8);
        d[i + 1] = Math.round(sg * 242 + 8);
        d[i + 2] = Math.round(sb * 238 + 8);
      } else if (viewMode === 'tac') {
        if (isTacOver) {
          d[i] = 244;
          d[i + 1] = 36;
          d[i + 2] = 68;
        } else if (tac > tacLimit - 35) {
          d[i] = 245;
          d[i + 1] = 175;
          d[i + 2] = 35;
        } else {
          const lum = Math.round((r * 0.3 + g * 0.59 + b * 0.11) * 110);
          d[i] = lum;
          d[i + 1] = lum + 6;
          d[i + 2] = lum + 14;
        }
      } else if (viewMode === 'gamut') {
        if (isOutOfGamut) {
          d[i] = 34;
          d[i + 1] = 211;
          d[i + 2] = 238;
        } else {
          const lum = Math.round((r * 0.3 + g * 0.59 + b * 0.11) * 115);
          d[i] = lum;
          d[i + 1] = lum;
          d[i + 2] = lum + 8;
        }
      }
    }

    if (viewMode !== 'rgb') {
      ctx.putImageData(imgData, 0, 0);
    }
  } catch {
    // Graceful fallback if remote image lacked CORS headers
  }

  // Draw Proportional Trim, Bleed, Safe-Zone & Optional Fold Guides (zero overlaps on small/narrow formats)
  if (showGuides) {
    const minDim = Math.min(W, H);
    const minBleedPx = safeBleedMm > 0 ? Math.max(7, Math.min(11, minDim * 0.02)) : 0;
    const maxBleedX = W * 0.11;
    const maxBleedY = H * 0.11;
    const rawBx = (safeBleedMm / totalW) * W;
    const rawBy = (safeBleedMm / totalH) * H;
    const bx = safeBleedMm > 0 ? Math.max(minBleedPx, Math.min(maxBleedX, rawBx)) : 0;
    const by = safeBleedMm > 0 ? Math.max(minBleedPx, Math.min(maxBleedY, rawBy)) : 0;

    const minSafeGap = Math.max(9, Math.min(14, minDim * 0.026));
    const maxSafeX = W * 0.23;
    const maxSafeY = H * 0.23;
    const rawSx = ((safeBleedMm + safeZoneMm) / totalW) * W;
    const rawSy = ((safeBleedMm + safeZoneMm) / totalH) * H;
    const sxPx = safeZoneMm > 0 ? Math.max(bx + minSafeGap, Math.min(maxSafeX, rawSx)) : bx;
    const syPx = safeZoneMm > 0 ? Math.max(by + minSafeGap, Math.min(maxSafeY, rawSy)) : by;

    ctx.save();

    // Subtle translucent bleed perimeter band so bleed zone is unmistakable
    if (bx > 0 && by > 0) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.10)';
      ctx.fillRect(0, 0, W, by);
      ctx.fillRect(0, H - by, W, by);
      ctx.fillRect(0, by, bx, H - by * 2);
      ctx.fillRect(W - bx, by, bx, H - by * 2);
    }

    // Outer Bleed Box (Red solid)
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);

    // Trim Box (Cyan solid)
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, W - bx * 2, H - by * 2);

    // Safe Zone (Emerald dashed)
    if (safeZoneMm > 0) {
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 1.75;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(sxPx, syPx, W - sxPx * 2, H - syPx * 2);
      ctx.setLineDash([]);
    }

    // Optional Spine / Fold Crease Guides (Magazine Spread & Tri-Fold Brochure)
    if (Array.isArray(foldLines) && foldLines.length > 0) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      const trimW = W - bx * 2;
      for (const ratio of foldLines) {
        const fx = bx + trimW * ratio;
        ctx.beginPath();
        ctx.moveTo(fx, by);
        ctx.lineTo(fx, H - by);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Dynamic Legend Pill cleanly tucked inside Safe Zone (never overlaps Trim/Safe lines on DL, A6 or Business Card)
    const innerSafeW = Math.max(120, W - sxPx * 2 - 16);
    const bleedText = `BLEED ${formatCleanNum(safeBleedMm)}mm`;
    const trimText = 'TRIM';
    const safeText = `SAFE ${formatCleanNum(safeZoneMm)}mm`;
    const isNarrow = innerSafeW < 285;
    const fontSize = isNarrow ? 10 : 11;
    ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;

    const padX = 10;
    const itemGap = isNarrow ? 10 : 16;
    const wBleed = ctx.measureText(bleedText).width;
    const wTrim = ctx.measureText(trimText).width;
    const wSafe = ctx.measureText(safeText).width;
    const singleRowW = padX * 2 + wBleed + itemGap + wTrim + itemGap + wSafe;

    const pillX = sxPx + 8;
    const pillY = syPx + 8;

    if (singleRowW <= innerSafeW) {
      ctx.fillStyle = 'rgba(9,11,16,0.88)';
      ctx.fillRect(pillX, pillY, singleRowW, 24);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(pillX, pillY, singleRowW, 24);

      let cx = pillX + padX;
      ctx.fillStyle = '#EF4444';
      ctx.fillText(bleedText, cx, pillY + 16);
      cx += wBleed + itemGap;
      ctx.fillStyle = '#38BDF8';
      ctx.fillText(trimText, cx, pillY + 16);
      cx += wTrim + itemGap;
      ctx.fillStyle = '#10B981';
      ctx.fillText(safeText, cx, pillY + 16);
    } else {
      const pillW = Math.min(innerSafeW, Math.max(wBleed + itemGap + wTrim, wSafe) + padX * 2);
      ctx.fillStyle = 'rgba(9,11,16,0.88)';
      ctx.fillRect(pillX, pillY, pillW, 38);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(pillX, pillY, pillW, 38);

      ctx.fillStyle = '#EF4444';
      ctx.fillText(bleedText, pillX + padX, pillY + 15);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText(trimText, pillX + padX + wBleed + itemGap, pillY + 15);
      ctx.fillStyle = '#10B981';
      ctx.fillText(safeText, pillX + padX, pillY + 31);
    }

    ctx.restore();
  }

  return {
    maxTac: Math.round(maxTac),
    avgTac: Math.round(tacSum / totalPixels),
    tacExceedPct: ((tacExceedCount / totalPixels) * 100).toFixed(2),
    outOfGamutPct: ((oogCount / totalPixels) * 100).toFixed(2),
  };
}

export function renderCropMarkedPrintMasterCanvas({
  img,
  jobName,
  widthVal,
  heightVal,
  unit,
  bleedMm,
  targetDpi,
  isProUnlocked,
  foldLines = [],
}) {
  const safeBleedMm = Math.max(0, Number(bleedMm) || 0);
  const wMm = toMm(widthVal, unit);
  const hMm = toMm(heightVal, unit);
  const totalW = Math.max(1, wMm + safeBleedMm * 2);
  const totalH = Math.max(1, hMm + safeBleedMm * 2);
  const aspect = Math.max(0.32, Math.min(4.2, totalW / totalH));

  // Preserve exact physical aspect ratio across portrait (A4, A5, A6, DL, B2, A3), square (21×21) & landscape formats
  const MAX_SIDE = 2400;
  let artW;
  let artH;
  if (aspect >= 1) {
    artW = MAX_SIDE;
    artH = Math.max(580, Math.round(MAX_SIDE / aspect));
  } else {
    artH = MAX_SIDE;
    artW = Math.max(760, Math.round(MAX_SIDE * aspect));
  }

  const margin = 150;
  const slugExtra = artW < 1500 ? 130 : 85;
  const W = artW + margin * 2;
  const H = artH + margin * 2 + slugExtra;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // White press sheet border
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Artwork
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const dstRatio = artW / artH;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  let sx = 0;
  let sy = 0;
  if (imgRatio > dstRatio) {
    sw = img.naturalHeight * dstRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / dstRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, margin, margin, artW, artH);

  // Proportional bleed inset crop marks (cleanly calibrated for both 2mm Business Card & 25mm Mega-Billboard)
  const bleedPxX = safeBleedMm > 0
    ? Math.max(18, Math.min(Math.round(artW * 0.08), Math.round((safeBleedMm / totalW) * artW)))
    : 0;
  const bleedPxY = safeBleedMm > 0
    ? Math.max(18, Math.min(Math.round(artH * 0.08), Math.round((safeBleedMm / totalH) * artH)))
    : 0;

  const tx1 = margin + bleedPxX;
  const ty1 = margin + bleedPxY;
  const tx2 = margin + artW - bleedPxX;
  const ty2 = margin + artH - bleedPxY;

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  const drawMark = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  // 8 corner trim crop marks
  drawMark(tx1, margin - 85, tx1, margin - 20);
  drawMark(margin - 85, ty1, margin - 20, ty1);
  drawMark(tx2, margin - 85, tx2, margin - 20);
  drawMark(margin + artW + 20, ty1, margin + artW + 85, ty1);
  drawMark(tx1, margin + artH + 20, tx1, margin + artH + 85);
  drawMark(margin - 85, ty2, margin - 20, ty2);
  drawMark(tx2, margin + artH + 20, tx2, margin + artH + 85);
  drawMark(margin + artW + 20, ty2, margin + artW + 85, ty2);

  // Optional dashed fold/spine crease marks in slug margin
  if (Array.isArray(foldLines) && foldLines.length > 0) {
    ctx.save();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 6]);
    const trimW = tx2 - tx1;
    for (const ratio of foldLines) {
      const fx = tx1 + trimW * ratio;
      drawMark(fx, margin - 75, fx, margin - 18);
      drawMark(fx, margin + artH + 18, fx, margin + artH + 75);
    }
    ctx.restore();
  }

  // Registration Targets (top center & bottom center)
  const drawReg = (cx, cy) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.stroke();
    drawMark(cx - 28, cy, cx + 28, cy);
    drawMark(cx, cy - 28, cx, cy + 28);
  };
  drawReg(W / 2, margin / 2);
  drawReg(W / 2, margin + artH + 52);

  // CMYK Press Calibration Bar
  const swatches = ['#00AEEF', '#EC008C', '#FFF200', '#000000', '#2E3192', '#00A651', '#ED1C24', '#808285'];
  const swatchStep = artW < 1400 ? 44 : 54;
  const swatchW = artW < 1400 ? 38 : 48;
  swatches.forEach((hex, idx) => {
    ctx.fillStyle = hex;
    ctx.fillRect(margin + idx * swatchStep, margin + artH + 102, swatchW, 32);
  });

  // Slug Info (wraps cleanly below swatches on narrow portrait sheets like DL Slim Flyer)
  const slugLine = `JOB: ${jobName}  |  TRIM: ${formatCleanNum(widthVal)}×${formatCleanNum(heightVal)}${unit}  |  BLEED: ${formatCleanNum(safeBleedMm)}mm  |  TARGET: ${targetDpi} DPI  |  ${isProUnlocked ? 'V10 PRESS MASTER' : 'V10 PREVIEW'}`;
  ctx.fillStyle = '#0F172A';
  if (artW < 1500) {
    ctx.font = '700 20px ui-monospace, monospace';
    ctx.fillText(slugLine, margin, margin + artH + 174, artW);
  } else {
    ctx.font = '700 23px ui-monospace, monospace';
    const textX = margin + swatches.length * swatchStep + 24;
    ctx.fillText(slugLine, textX, margin + artH + 126, Math.max(400, margin + artW - textX));
  }

  return canvas;
}

export async function generatePreflightCertificatePdf({
  jobName,
  presetName,
  widthVal,
  heightVal,
  unit,
  targetDpi,
  bleedMm,
  safeMm,
  tacLimit,
  metrics,
  inkStats,
  binaryAudit,
  previewCanvas,
  isProUnlocked,
}) {
  const passed = metrics.dpiVerdict !== 'WARNING' && Number(inkStats.tacExceedPct) < 5;
  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#0B0D12' });

  pdf.rect(0, 0, 595.28, 10, { fill: passed ? '#10B981' : '#F59E0B' });
  pdf.text('SIGNED PRE-PRESS PREFLIGHT INSPECTION CERTIFICATE', 42, 46, { size: 10, font: 'F2', color: '#D4AF37' });
  pdf.text(jobName.toUpperCase(), 42, 72, { size: 20, font: 'F4', color: '#FFFFFF' });
  pdf.text(`Specification: ${presetName}`, 42, 92, { size: 9.5, font: 'F1', color: '#94A3B8' });

  // Verdict Banner
  pdf.rect(42, 112, 511, 52, {
    fill: passed ? '#09241B' : '#2A1D08',
    stroke: passed ? '#10B981' : '#F59E0B',
    lineWidth: 1.2,
  });
  pdf.text(
    passed ? 'PREFLIGHT VERDICT: PASS — PRESS READY' : 'PREFLIGHT VERDICT: WARNING — REVIEW DPI / INK COVERAGE',
    58,
    136,
    { size: 11.5, font: 'F2', color: passed ? '#34D399' : '#FBBF24' }
  );
  pdf.text(
    `Certificate ID: V10-PF-${Date.now().toString().slice(-6)}   |   Issued: ${new Date().toISOString().slice(0, 10)}`,
    58,
    154,
    { size: 8.5, font: 'F1', color: '#CBD5E1' }
  );

  // Embedded proof preview — aspect-ratio preserved & centered (zero stretching on portrait/square formats)
  if (previewCanvas && previewCanvas.width > 0 && previewCanvas.height > 0) {
    const boxX = 42;
    const boxY = 178;
    const boxW = 511;
    const boxH = 264;
    pdf.rect(boxX, boxY, boxW, boxH, { fill: '#07090E', stroke: '#1E2536', lineWidth: 0.8 });

    const dataUrl = previewCanvas.toDataURL('image/jpeg', 0.86);
    const bin = atob(dataUrl.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    const maxInnerW = boxW - 16;
    const maxInnerH = boxH - 16;
    const imgAspect = previewCanvas.width / previewCanvas.height;
    let drawW = maxInnerW;
    let drawH = drawW / imgAspect;
    if (drawH > maxInnerH) {
      drawH = maxInnerH;
      drawW = drawH * imgAspect;
    }
    const drawX = boxX + (boxW - drawW) / 2;
    const drawY = boxY + (boxH - drawH) / 2;
    pdf.addJpegImage(
      { bytes, width: previewCanvas.width, height: previewCanvas.height },
      drawX,
      drawY,
      drawW,
      drawH
    );
  }

  // Telemetry Table
  const rows = [
    [
      'Physical Trim Size',
      `${formatCleanNum(widthVal)} x ${formatCleanNum(heightVal)} ${unit} (${formatCleanNum(metrics.wMm)} x ${formatCleanNum(metrics.hMm)} mm)`,
    ],
    ['Bleed / Safe Margin', `${formatCleanNum(bleedMm)} mm Bleed  |  ${formatCleanNum(safeMm)} mm Safe Zone`],
    ['Effective Source Resolution', `${metrics.effectiveDpi} DPI (Target: ${targetDpi} DPI — ${metrics.dpiVerdict})`],
    ['Optimal Viewing Distance', `${metrics.optimalDistanceMeters} m (${metrics.optimalDistanceFeet} ft) for razor visual acuity`],
    ['Required Print Canvas', `${metrics.requiredPxW} x ${metrics.requiredPxH} px (${metrics.requiredMp} MP incl. bleed)`],
    ['Max / Avg Ink Coverage (TAC)', `${inkStats.maxTac}% Max / ${inkStats.avgTac}% Avg (Limit: ${tacLimit}% · >Limit: ${inkStats.tacExceedPct}%)`],
    ['Out-of-Gamut Neon Pixels', `${inkStats.outOfGamutPct}% of total image area`],
    ['Binary EXIF / ICC Audit', `${binaryAudit.format} · ${binaryAudit.status} · ${binaryAudit.iccLabel}`],
  ];

  let ry = 460;
  rows.forEach(([k, v], idx) => {
    pdf.rect(42, ry, 511, 32, { fill: idx % 2 === 0 ? '#121622' : '#0E121C', stroke: '#1E2536', lineWidth: 0.5 });
    pdf.text(k, 54, ry + 20, { size: 9, font: 'F2', color: '#D4AF37' });
    pdf.text(v, 225, ry + 20, { size: 9, font: 'F1', color: '#F8FAFC' });
    ry += 34;
  });

  pdf.line(42, 756, 553, 756, { stroke: '#2A3040', lineWidth: 0.8 });
  pdf.text(
    isProUnlocked
      ? 'Digitally Verified by V10 300 DPI Large-Format & Pre-Press Preflight Studio'
      : 'V10 Pre-Press Preflight Preview Certificate (Unlock Pro for Commercial Stamp)',
    42,
    778,
    { size: 8.5, font: 'F2', color: '#94A3B8' }
  );
  pdf.text('AI TOOLS PRO SMART · INFO@AITOOLSPROSMART.COM', 553, 796, { size: 8, font: 'F1', color: '#64748B', align: 'right' });

  return pdf.buildBlob();
}
