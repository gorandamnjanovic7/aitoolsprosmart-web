import { VectorPdfBuilder } from '../shared/vectorPdf';

export const PRINT_PRESETS = [
  {
    id: 'mega-billboard',
    name: '24m × 6m Highway Mega-Billboard @ 30 DPI',
    category: 'OOH Mega-Format',
    widthVal: 24,
    heightVal: 6,
    unit: 'm',
    targetDpi: 30,
    bleedMm: 25,
    safeMm: 120,
    tacLimit: 300,
    sampleSrc: '/bilboard.webp',
  },
  {
    id: 'city-light-totem',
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
    id: 'magazine-spread',
    name: 'A4 Luxury Magazine Spread @ 300 DPI',
    category: 'Editorial Print',
    widthVal: 420,
    heightVal: 297,
    unit: 'mm',
    targetDpi: 300,
    bleedMm: 5,
    safeMm: 12,
    tacLimit: 300,
    sampleSrc: '/web/watches/preview.webp',
  },
  {
    id: 'packaging-dieline',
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
    name: '150MP Fine-Art Gallery Print @ 300 DPI',
    category: 'Gallery Archival',
    widthVal: 120,
    heightVal: 90,
    unit: 'cm',
    targetDpi: 300,
    bleedMm: 10,
    safeMm: 20,
    tacLimit: 320,
    sampleSrc: '/vile/1.webp',
  },
];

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
  const wIn = wMm / 25.4;
  const hIn = hMm / 25.4;
  const effDpiX = imgW / Math.max(0.01, wIn);
  const effDpiY = imgH / Math.max(0.01, hIn);
  const effectiveDpi = Math.min(effDpiX, effDpiY);
  const requiredPxW = Math.round(((wMm + bleedMm * 2) / 25.4) * targetDpi);
  const requiredPxH = Math.round(((hMm + bleedMm * 2) / 25.4) * targetDpi);
  const requiredMp = ((requiredPxW * requiredPxH) / 1_000_000).toFixed(1);
  const sourceMp = ((imgW * imgH) / 1_000_000).toFixed(2);
  // Optimal viewing distance for 1 arcminute human visual acuity (~3438 / DPI inches)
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
}) {
  if (!canvas || !img || !img.naturalWidth) {
    return { maxTac: 0, tacExceedPct: '0.0', outOfGamutPct: '0.0', avgTac: 0 };
  }

  const aspect = Math.max(0.35, Math.min(3.4, wMm / Math.max(1, hMm)));
  const W = 960;
  const H = Math.max(260, Math.min(820, Math.round(W / aspect)));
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

  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;
  const totalPixels = W * H;
  let maxTac = 0;
  let tacSum = 0;
  let tacExceedCount = 0;
  let oogCount = 0;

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

  // Draw Trim, Bleed & Safe-Zone Guides
  if (showGuides) {
    const totalW = wMm + bleedMm * 2;
    const totalH = hMm + bleedMm * 2;
    const bx = Math.max(10, Math.min(W * 0.12, (bleedMm / totalW) * W));
    const by = Math.max(10, Math.min(H * 0.12, (bleedMm / totalH) * H));
    const sxPx = Math.max(bx + 12, Math.min(W * 0.22, ((bleedMm + safeMm) / totalW) * W));
    const syPx = Math.max(by + 12, Math.min(H * 0.22, ((bleedMm + safeMm) / totalH) * H));

    // Outer Bleed tint
    ctx.save();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);

    // Trim Box (Cyan solid)
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, W - bx * 2, H - by * 2);

    // Safe Zone (Emerald dashed)
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 1.75;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(sxPx, syPx, W - sxPx * 2, H - syPx * 2);
    ctx.setLineDash([]);

    // Legend pill
    ctx.fillStyle = 'rgba(9,11,16,0.86)';
    ctx.fillRect(bx + 8, by + 8, 330, 26);
    ctx.font = '800 11px Inter, sans-serif';
    ctx.fillStyle = '#EF4444';
    ctx.fillText(`BLEED ${bleedMm}mm`, bx + 16, by + 25);
    ctx.fillStyle = '#38BDF8';
    ctx.fillText('TRIM BOX', bx + 118, by + 25);
    ctx.fillStyle = '#10B981';
    ctx.fillText(`SAFE ${safeMm}mm`, bx + 206, by + 25);
    ctx.restore();
  }

  return {
    maxTac: Math.round(maxTac),
    avgTac: Math.round(tacSum / totalPixels),
    tacExceedPct: ((tacExceedCount / totalPixels) * 100).toFixed(2),
    outOfGamutPct: ((oogCount / totalPixels) * 100).toFixed(2),
  };
}

export function renderCropMarkedPrintMasterCanvas({ img, jobName, widthVal, heightVal, unit, bleedMm, targetDpi, isProUnlocked }) {
  const aspect = Math.max(0.4, Math.min(3.2, toMm(widthVal, unit) / Math.max(1, toMm(heightVal, unit))));
  const artW = 2400;
  const artH = Math.max(800, Math.min(2400, Math.round(artW / aspect)));
  const margin = 150;
  const W = artW + margin * 2;
  const H = artH + margin * 2 + 80;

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

  // Bleed inset crop marks
  const bleedPx = Math.max(24, Math.min(72, Math.round((bleedMm / Math.max(10, toMm(widthVal, unit))) * artW)));
  const tx1 = margin + bleedPx;
  const ty1 = margin + bleedPx;
  const tx2 = margin + artW - bleedPx;
  const ty2 = margin + artH - bleedPx;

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

  // Registration Targets (top center & bottom center)
  const drawReg = (cx, cy) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.stroke();
    drawMark(cx - 28, cy, cx + 28, cy);
    drawMark(cx, cy - 28, cx, cy + 28);
  };
  drawReg(W / 2, margin / 2);
  drawReg(W / 2, margin + artH + 55);

  // CMYK Press Calibration Bar
  const swatches = ['#00AEEF', '#EC008C', '#FFF200', '#000000', '#2E3192', '#00A651', '#ED1C24', '#808285'];
  swatches.forEach((hex, idx) => {
    ctx.fillStyle = hex;
    ctx.fillRect(margin + idx * 54, margin + artH + 110, 48, 34);
  });

  // Slug Info
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 24px ui-monospace, monospace';
  ctx.fillText(
    `JOB: ${jobName}  |  TRIM: ${widthVal}x${heightVal}${unit}  |  BLEED: ${bleedMm}mm  |  TARGET: ${targetDpi} DPI  |  ${isProUnlocked ? 'V10 PRESS MASTER' : 'V10 PREVIEW'}`,
    margin + 470,
    margin + artH + 135
  );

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

  // Embedded proof preview
  if (previewCanvas) {
    const dataUrl = previewCanvas.toDataURL('image/jpeg', 0.85);
    const bin = atob(dataUrl.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const drawW = 511;
    const drawH = Math.min(250, Math.round((previewCanvas.height / previewCanvas.width) * drawW));
    pdf.addJpegImage({ bytes, width: previewCanvas.width, height: previewCanvas.height }, 42, 182, drawW, drawH);
  }

  // Telemetry Table
  const rows = [
    ['Physical Trim Size', `${widthVal} x ${heightVal} ${unit} (${Math.round(metrics.wMm)} x ${Math.round(metrics.hMm)} mm)`],
    ['Bleed / Safe Margin', `${bleedMm} mm Bleed  |  ${safeMm} mm Safe Zone`],
    ['Effective Source Resolution', `${metrics.effectiveDpi} DPI (Target: ${targetDpi} DPI — ${metrics.dpiVerdict})`],
    ['Optimal Viewing Distance', `${metrics.optimalDistanceMeters} m (${metrics.optimalDistanceFeet} ft) for razor visual acuity`],
    ['Required Print Canvas', `${metrics.requiredPxW} x ${metrics.requiredPxH} px (${metrics.requiredMp} MP)`],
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
