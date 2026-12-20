import { VectorPdfBuilder, imageUrlToPdfJpeg } from '../shared/vectorPdf';

export const PIN_STATUSES = ['Approved', 'Needs Revision', 'Pending'];

export const RAW_SIMULATION_FILTER = 'saturate(0.36) contrast(0.78) brightness(0.90) sepia(0.10)';
export const MASTER_GRADE_FILTER = 'brightness(1.06) contrast(1.13) saturate(1.15)';

export function normalizePinStatus(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'approved' || s === 'resolved') return 'Approved';
  if (s === 'needs revision' || s === 'revision' || s === 'rejected') return 'Needs Revision';
  return 'Pending';
}

export function getPinStatusColor(status) {
  const norm = normalizePinStatus(status);
  if (norm === 'Approved') return '#10B981';
  if (norm === 'Needs Revision') return '#F43F5E';
  return '#F59E0B';
}

export const COMPARISON_PRESETS = [
  {
    id: 'raw-vs-master',
    label: 'Raw Draft vs. V10 Master Grade',
    category: 'Editorial Retouch',
    beforeLabel: 'RAW LOG DRAFT',
    afterLabel: 'V10 MASTER GRADE',
    beforeSrc: '/web/watches/preview.webp',
    afterSrc: '/web/watches/preview.webp',
    beforeFilter: 'saturate(0.32) contrast(0.76) brightness(0.92) sepia(0.14)',
    afterFilter: 'saturate(1.18) contrast(1.12) brightness(1.04)',
    defaultPins: [
      { id: 'p1', x: 46, y: 42, title: 'Bezel Specular Polish', note: 'Lift titanium micro-highlights +18% without clipping dial markers.', status: 'Approved' },
      { id: 'p2', x: 64, y: 58, title: 'Shadow Cleanroom Depth', note: 'Deepen obsidian floor reflection and remove compression haze.', status: 'Needs Revision' },
      { id: 'p3', x: 28, y: 72, title: 'Warm 18K Rim Separation', note: 'Verify warm gold edge separation on final print proof.', status: 'Pending' },
    ],
  },
  {
    id: 'day-vs-night',
    label: 'Day vs. Night Architectural Lighting',
    category: 'Architecture',
    beforeLabel: 'DAYLIGHT EXPOSURE',
    afterLabel: 'TWILIGHT ARCHITECTURAL',
    beforeSrc: '/vile/1.webp',
    afterSrc: '/vile/2.webp',
    beforeFilter: 'none',
    afterFilter: 'contrast(1.08) saturate(1.12)',
    defaultPins: [
      { id: 'p1', x: 52, y: 38, title: 'Glass Facade Interior Glow', note: 'Match 2900K warm architectural tungsten balance inside penthouse.', status: 'Approved' },
      { id: 'p2', x: 34, y: 68, title: 'Pool Caustic Reflection', note: 'Ensure crisp infinity-edge specular reflection along terrace.', status: 'Pending' },
    ],
  },
  {
    id: 'grade-a-vs-b',
    label: 'Color Grade A vs. Grade B (Cinema)',
    category: 'Hypercar & Automotive',
    beforeLabel: 'GRADE A · COOL TITANIUM',
    afterLabel: 'GRADE B · GOLDEN CINEMA',
    beforeSrc: '/v8_LL/ll_1.webp',
    afterSrc: '/v8_LL/ll_1.webp',
    beforeFilter: 'saturate(0.78) hue-rotate(-14deg) contrast(1.04) brightness(0.95)',
    afterFilter: 'saturate(1.25) sepia(0.16) contrast(1.14) brightness(1.03)',
    defaultPins: [
      { id: 'p1', x: 48, y: 54, title: 'Clearcoat Metallic Roll-Off', note: 'Client prefers Grade B warm golden highlight roll-off on fender.', status: 'Approved' },
      { id: 'p2', x: 75, y: 34, title: 'Sky Gradient Continuity', note: 'Remove banding in upper right dusk gradient.', status: 'Needs Revision' },
    ],
  },
];

const CATEGORY_PIN_TEMPLATES = {
  watches: [
    { x: 48, y: 42, title: 'Case & Bezel Specular Control', note: 'Balance brushed metallic highlights while preserving crisp dial index legibility.', status: 'Approved' },
    { x: 64, y: 60, title: 'Crystal Anti-Reflective Pass', note: 'Clean micro-dust and lift deep obsidian contrast across sub-dials.', status: 'Pending' },
  ],
  automotive: [
    { x: 46, y: 52, title: 'Bodywork Clearcoat & Specular Flow', note: 'Refine metallic paint gradient along sculpted fender lines and suppress stray glare.', status: 'Approved' },
    { x: 72, y: 38, title: 'Glass & Horizon Reflection Cleanup', note: 'Smooth ambient sky reflections across windshield and carbon aero trim.', status: 'Pending' },
  ],
  architecture: [
    { x: 52, y: 38, title: 'Interior-Exterior Exposure Balance', note: 'Harmonize warm 3000K interior glow against crisp twilight ambient sky.', status: 'Approved' },
    { x: 34, y: 68, title: 'Stone & Water Surface Clarity', note: 'Enhance architectural material grain and straighten vertical perspective edges.', status: 'Pending' },
  ],
  culinary: [
    { x: 50, y: 48, title: 'Plating Texture & Glaze Luminance', note: 'Enhance appetizing specular highlights on sauce glaze and micro-garnish details.', status: 'Approved' },
    { x: 32, y: 70, title: 'Tabletop White-Balance Neutrality', note: 'Keep linen and ceramic tones crisp without shifting warm ambient food color.', status: 'Pending' },
  ],
  yachtsAndJets: [
    { x: 54, y: 44, title: 'Fuselage / Hull Reflection Polish', note: 'Smooth horizon specular line along white composite curves and chrome hardware.', status: 'Approved' },
    { x: 28, y: 66, title: 'Sea / Tarmac Contrast & Horizon', note: 'Deepen cyan/slate midtones for clean luxury editorial separation.', status: 'Pending' },
  ],
  cinemaAndRelics: [
    { x: 48, y: 44, title: 'Hero Texture & Edge Separation', note: 'Sculpt rim lighting and micro-engraving detail across the central subject.', status: 'Approved' },
    { x: 68, y: 64, title: 'Atmospheric Depth & Film Grain', note: 'Balance volumetric haze and shadow roll-off for theatrical color harmony.', status: 'Pending' },
  ],
  nature: [
    { x: 50, y: 46, title: 'Micro-Detail & Natural Color Fidelity', note: 'Preserve organic botanical/mineral texture with clean dynamic-range recovery.', status: 'Approved' },
    { x: 34, y: 66, title: 'Shadow & Highlight Dynamic Roll-Off', note: 'Lift natural foliage depth without oversaturating bright highlight edges.', status: 'Pending' },
  ],
  creativeAndSurreal: [
    { x: 50, y: 44, title: 'Key Subject Contrast & Rim Light', note: 'Sharpen focal subject separation and balance highlight luminance.', status: 'Approved' },
    { x: 66, y: 62, title: 'Tonal Cohesion & Shadow Cleanroom', note: 'Verify smooth gradient transitions and eliminate color banding in dark regions.', status: 'Pending' },
  ],
};

export function getCategoryDefaultPins(item) {
  const cat = item?.category || '';
  const tpl = CATEGORY_PIN_TEMPLATES[cat] || [
    { x: 48, y: 44, title: 'Primary Subject Grade & Clarity', note: 'Review focal sharpness, highlight roll-off, and midtone exposure balance.', status: 'Approved' },
    { x: 66, y: 62, title: 'Shadow Depth & Color Consistency', note: 'Verify neutral blacks, clean edge separation, and print-safe saturation.', status: 'Pending' },
  ];
  const stamp = Date.now();
  return tpl.map((p, idx) => ({
    id: `pin-${stamp}-${idx + 1}`,
    ...p,
  }));
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderFilteredToCanvas(img, filterStr, targetW, targetH) {
  const c = document.createElement('canvas');
  c.width = targetW;
  c.height = targetH;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, targetW, targetH);
  if (!img || !img.naturalWidth) return c;

  ctx.save();
  if (filterStr && filterStr !== 'none') ctx.filter = filterStr;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const dstRatio = targetW / targetH;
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
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
  ctx.restore();
  return c;
}

export function imageElementToDataUrl(img, maxW = 320, maxH = 120) {
  if (!img || !img.naturalWidth) return '';
  try {
    const scale = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/png');
  } catch {
    return '';
  }
}

export function computeDiffHeatmapCanvas(beforeCanvas, afterCanvas) {
  const w = beforeCanvas.width;
  const h = beforeCanvas.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const bCtx = beforeCanvas.getContext('2d');
  const aCtx = afterCanvas.getContext('2d');
  const oCtx = out.getContext('2d');
  const bData = bCtx.getImageData(0, 0, w, h).data;
  const aData = aCtx.getImageData(0, 0, w, h).data;
  const oImg = oCtx.createImageData(w, h);
  const od = oImg.data;

  let diffSum = 0;
  let changedPixels = 0;
  const totalPixels = w * h;

  for (let i = 0; i < bData.length; i += 4) {
    const dr = Math.abs(bData[i] - aData[i]);
    const dg = Math.abs(bData[i + 1] - aData[i + 1]);
    const db = Math.abs(bData[i + 2] - aData[i + 2]);
    const mag = (dr + dg + db) / 3;
    diffSum += mag;
    if (mag > 12) changedPixels++;

    const norm = Math.min(1, mag / 75);
    // Thermal obsidian -> violet -> amber -> bright yellow/white heatmap
    if (norm < 0.25) {
      const t = norm / 0.25;
      od[i] = Math.round(12 + t * 65);
      od[i + 1] = Math.round(14 + t * 18);
      od[i + 2] = Math.round(28 + t * 130);
    } else if (norm < 0.6) {
      const t = (norm - 0.25) / 0.35;
      od[i] = Math.round(77 + t * 168);
      od[i + 1] = Math.round(32 + t * 120);
      od[i + 2] = Math.round(158 - t * 130);
    } else {
      const t = (norm - 0.6) / 0.4;
      od[i] = 255;
      od[i + 1] = Math.round(152 + t * 100);
      od[i + 2] = Math.round(28 + t * 190);
    }
    od[i + 3] = 255;
  }
  oCtx.putImageData(oImg, 0, 0);

  return {
    canvas: out,
    meanDeltaPct: ((diffSum / (totalPixels * 255)) * 100).toFixed(2),
    changedAreaPct: ((changedPixels / totalPixels) * 100).toFixed(1),
  };
}

export function render4KSideBySideProofCanvas({
  beforeImg,
  afterImg,
  beforeFilter,
  afterFilter,
  beforeLabel,
  afterLabel,
  projectTitle,
  agencyName,
  agencyLogoImg,
  pins,
  signOff,
  isProUnlocked,
}) {
  const safeTitle = (projectTitle || 'Before / After Revision Proof').trim();
  const safeAgency = (agencyName || 'Visionary Factory V10 Studio').trim();
  const safeBeforeLabel = (beforeLabel || 'BEFORE').trim();
  const safeAfterLabel = (afterLabel || 'AFTER').trim();

  const W = 3840;
  const H = 2160;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090B10';
  ctx.fillRect(0, 0, W, H);

  // Header bar
  ctx.fillStyle = '#0E121B';
  ctx.fillRect(0, 0, W, 178);
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, 174, W, 4);

  let titleStartX = 90;
  if (agencyLogoImg && agencyLogoImg.naturalWidth) {
    const maxLogoH = 96;
    const maxLogoW = 240;
    const scale = Math.min(maxLogoW / agencyLogoImg.naturalWidth, maxLogoH / agencyLogoImg.naturalHeight);
    const lw = Math.round(agencyLogoImg.naturalWidth * scale);
    const lh = Math.round(agencyLogoImg.naturalHeight * scale);
    ctx.drawImage(agencyLogoImg, 90, Math.round((174 - lh) / 2), lw, lh);
    titleStartX = 90 + lw + 36;
  }

  ctx.font = '900 46px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(safeTitle.toUpperCase().slice(0, 56), titleStartX, 92);

  ctx.font = '600 25px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(`${safeAgency} · 4K REVISION PROOF · ${pins.length} CALLOUT PINS · sRGB MASTER`, titleStartX, 138);

  if (signOff?.approved) {
    ctx.fillStyle = 'rgba(16,185,129,0.16)';
    ctx.fillRect(W - 780, 36, 690, 104);
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 4;
    ctx.strokeRect(W - 780, 36, 690, 104);
    ctx.fillStyle = '#34D399';
    ctx.font = '900 32px Inter, sans-serif';
    ctx.fillText('CLIENT APPROVED · SIGN-OFF', W - 745, 84);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText(`${signOff.clientName || 'Client'} · ${signOff.approverRole || 'Reviewer'} · ${signOff.timestamp || ''}`.slice(0, 58), W - 745, 120);
  }

  // Two large 1790x1520 panels
  const panelW = 1790;
  const panelH = 1520;
  const padX = 90;
  const topY = 232;
  const bCanvas = renderFilteredToCanvas(beforeImg, beforeFilter, panelW, panelH);
  const aCanvas = renderFilteredToCanvas(afterImg, afterFilter, panelW, panelH);

  ctx.drawImage(bCanvas, padX, topY);
  ctx.drawImage(aCanvas, padX + panelW + 80, topY);

  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  ctx.strokeRect(padX, topY, panelW, panelH);
  ctx.strokeRect(padX + panelW + 80, topY, panelW, panelH);

  // Badges
  const drawBadge = (x, y, txt, color) => {
    ctx.font = '900 26px Inter, sans-serif';
    const textW = Math.min(820, Math.max(420, ctx.measureText(txt).width + 52));
    ctx.fillStyle = 'rgba(9,11,16,0.88)';
    ctx.fillRect(x, y, textW, 62);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, textW, 62);
    ctx.fillStyle = color;
    ctx.fillText(txt.slice(0, 44), x + 24, y + 40);
  };
  drawBadge(padX + 28, topY + 28, `BEFORE · ${safeBeforeLabel}`, '#34D399');
  drawBadge(padX + panelW + 108, topY + 28, `AFTER · ${safeAfterLabel}`, '#D4AF37');

  // Pins on After panel
  pins.forEach((pin, i) => {
    const px = padX + panelW + 80 + (Math.max(3, Math.min(97, Number(pin.x) || 50)) / 100) * panelW;
    const py = topY + (Math.max(3, Math.min(97, Number(pin.y) || 50)) / 100) * panelH;
    const color = getPinStatusColor(pin.status);
    ctx.beginPath();
    ctx.arc(px, py, 30, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#090B10';
    ctx.stroke();
    ctx.fillStyle = normalizePinStatus(pin.status) === 'Needs Revision' ? '#FFFFFF' : '#090B10';
    ctx.font = '900 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), px, py + 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  });

  // Footer Revision Summary Strip
  const footY = topY + panelH + 46;
  ctx.fillStyle = '#111622';
  ctx.fillRect(padX, footY, W - padX * 2, 300);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.strokeRect(padX, footY, W - padX * 2, 300);

  ctx.fillStyle = '#D4AF37';
  ctx.font = '900 24px Inter, sans-serif';
  ctx.fillText(`REVISION CALLOUT LOG (${pins.length} PINS)`, padX + 36, footY + 52);

  if (pins.length === 0) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 24px Inter, sans-serif';
    ctx.fillText('Clean visual comparison proof — zero revision callout pins attached.', padX + 36, footY + 120);
  } else {
    pins.slice(0, 4).forEach((pin, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const rx = padX + 36 + col * 1790;
      const ry = footY + 104 + row * 86;
      const st = normalizePinStatus(pin.status).toUpperCase();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 24px Inter, sans-serif';
      ctx.fillText(`#${idx + 1} [${st}] ${(pin.title || 'Revision Note').slice(0, 56)}`, rx, ry);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 21px Inter, sans-serif';
      ctx.fillText((pin.note || '').slice(0, 92), rx, ry + 34);
    });
  }

  if (!isProUnlocked) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.font = '900 28px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('V10 BEFORE/AFTER PROOFING PREVIEW', W - 90, H - 28);
    ctx.textAlign = 'left';
  }

  return canvas;
}

export async function generateProofVectorPdf({
  beforeImg,
  afterImg,
  beforeFilter,
  afterFilter,
  beforeLabel,
  afterLabel,
  projectTitle,
  agencyName,
  agencyLogoSrc,
  pins,
  signOff,
  isProUnlocked,
}) {
  const safeTitle = (projectTitle || 'Before / After Revision Proof').trim();
  const safeAgency = (agencyName || 'Visionary Factory V10 Studio').trim();
  const safeBeforeLabel = (beforeLabel || 'BEFORE').trim();
  const safeAfterLabel = (afterLabel || 'AFTER').trim();

  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#0B0D12' });
  pdf.rect(0, 0, 595.28, 8, { fill: '#D4AF37' });
  pdf.text(`${safeAgency.toUpperCase().slice(0, 44)} · RETOUCH & REVISION PROOF`, 40, 38, { size: 9, font: 'F2', color: '#D4AF37' });
  pdf.text(safeTitle.toUpperCase().slice(0, 38), 40, 64, { size: 18.5, font: 'F4', color: '#FFFFFF' });
  pdf.text(`Comparison: ${safeBeforeLabel.slice(0, 28)}  vs.  ${safeAfterLabel.slice(0, 28)}`, 40, 84, { size: 9, font: 'F1', color: '#94A3B8' });

  if (agencyLogoSrc) {
    const logoJpeg = await imageUrlToPdfJpeg(agencyLogoSrc, 240, 100, 0.9, '#0B0D12');
    if (logoJpeg) {
      const ratio = logoJpeg.width / Math.max(1, logoJpeg.height);
      const drawH = 38;
      const drawW = Math.min(110, Math.round(drawH * ratio));
      pdf.addJpegImage(logoJpeg, 555 - drawW, 24, drawW, drawH);
    }
  }

  const bCanvas = renderFilteredToCanvas(beforeImg, beforeFilter, 960, 600);
  const aCanvas = renderFilteredToCanvas(afterImg, afterFilter, 960, 600);
  const toJpegBytes = (cv) => {
    const dataUrl = cv.toDataURL('image/jpeg', 0.88);
    const bin = atob(dataUrl.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { bytes, width: cv.width, height: cv.height };
  };

  const panelY = 108;
  const panelW = 250;
  const panelH = 158;
  pdf.addJpegImage(toJpegBytes(bCanvas), 40, panelY, panelW, panelH);
  pdf.addJpegImage(toJpegBytes(aCanvas), 305, panelY, panelW, panelH);

  // Draw numbered callout pins directly on the AFTER PDF panel
  pins.slice(0, 12).forEach((pin, idx) => {
    const px = 305 + (Math.max(4, Math.min(96, Number(pin.x) || 50)) / 100) * panelW;
    const py = panelY + (Math.max(4, Math.min(96, Number(pin.y) || 50)) / 100) * panelH;
    const norm = normalizePinStatus(pin.status);
    const pinCol = getPinStatusColor(norm);
    const txtCol = norm === 'Needs Revision' ? '#FFFFFF' : '#090B10';
    pdf.rect(px - 8, py - 8, 16, 16, { fill: pinCol, stroke: '#FFFFFF', lineWidth: 1 });
    pdf.text(String(idx + 1), px, py + 3, { size: 8, font: 'F2', color: txtCol, align: 'center' });
  });

  pdf.text(`BEFORE: ${safeBeforeLabel.slice(0, 34)}`, 40, panelY + panelH + 16, { size: 8.5, font: 'F2', color: '#34D399' });
  pdf.text(`AFTER: ${safeAfterLabel.slice(0, 34)}`, 305, panelY + panelH + 16, { size: 8.5, font: 'F2', color: '#D4AF37' });

  pdf.line(40, 298, 555, 298, { stroke: '#252B3B', lineWidth: 0.8 });
  pdf.text(`REVISION CALLOUT LOG (${pins.length} PINS)`, 40, 320, { size: 10, font: 'F2', color: '#FFFFFF' });

  let y = 336;
  const page1Pins = pins.slice(0, 7);
  if (page1Pins.length === 0) {
    pdf.rect(40, y, 515, 44, { fill: '#121622', stroke: '#252B3B', lineWidth: 0.6 });
    pdf.text('No numbered revision pins placed. Clean Before / After comparison proof ready for sign-off.', 52, y + 26, { size: 8.5, font: 'F1', color: '#94A3B8' });
    y += 52;
  } else {
    page1Pins.forEach((pin, idx) => {
      const norm = normalizePinStatus(pin.status);
      const badgeColor = getPinStatusColor(norm);
      pdf.rect(40, y, 515, 44, { fill: '#121622', stroke: '#252B3B', lineWidth: 0.6 });
      pdf.text(`#${idx + 1}  ${(pin.title || 'Revision Note').slice(0, 56)}`, 52, y + 16, { size: 9.5, font: 'F2', color: '#FFFFFF' });
      pdf.text(`[${norm.toUpperCase()}]`, 542, y + 16, { size: 8, font: 'F2', color: badgeColor, align: 'right' });
      pdf.text((pin.note || '').slice(0, 96), 52, y + 33, { size: 8.2, font: 'F1', color: '#CBD5E1' });
      y += 50;
    });
  }

  const signY = Math.max(y + 12, 712);
  pdf.rect(40, signY, 515, 82, {
    fill: signOff?.approved ? '#09241B' : '#141926',
    stroke: signOff?.approved ? '#10B981' : '#334155',
    lineWidth: 1,
  });
  pdf.text(
    signOff?.approved ? 'CLIENT SIGN-OFF: APPROVED FOR FINAL RELEASE' : 'CLIENT SIGN-OFF: PENDING FINAL APPROVAL',
    56,
    signY + 24,
    { size: 10, font: 'F2', color: signOff?.approved ? '#34D399' : '#F59E0B' }
  );
  pdf.text(
    `Client: ${(signOff?.clientName || 'Client').slice(0, 32)}  |  Reviewer: ${(signOff?.approverRole || 'Creative Director').slice(0, 28)}  |  Date: ${signOff?.timestamp || ''}`,
    56,
    signY + 46,
    { size: 8.5, font: 'F1', color: '#E2E8F0' }
  );
  pdf.text(
    isProUnlocked
      ? `${safeAgency.slice(0, 42)} · White-Label Proofing Certificate · Zero-Server Local Build`
      : 'V10 Proofing Studio Preview Export',
    56,
    signY + 66,
    { size: 8, font: 'F1', color: '#94A3B8' }
  );

  // Page 2 overflow if > 7 pins
  if (pins.length > 7) {
    pdf.addPage('#0B0D12');
    pdf.rect(0, 0, 595.28, 8, { fill: '#D4AF37' });
    pdf.text(`${safeTitle.toUpperCase().slice(0, 44)} · EXTENDED REVISION CALLOUT LOG`, 40, 40, { size: 10, font: 'F2', color: '#D4AF37' });
    let y2 = 66;
    pins.slice(7, 20).forEach((pin, offsetIdx) => {
      const idx = 7 + offsetIdx;
      const norm = normalizePinStatus(pin.status);
      const badgeColor = getPinStatusColor(norm);
      pdf.rect(40, y2, 515, 46, { fill: '#121622', stroke: '#252B3B', lineWidth: 0.6 });
      pdf.text(`#${idx + 1}  ${(pin.title || 'Revision Note').slice(0, 56)}`, 52, y2 + 17, { size: 9.5, font: 'F2', color: '#FFFFFF' });
      pdf.text(`[${norm.toUpperCase()}]`, 542, y2 + 17, { size: 8, font: 'F2', color: badgeColor, align: 'right' });
      pdf.text((pin.note || '').slice(0, 96), 52, y2 + 34, { size: 8.2, font: 'F1', color: '#CBD5E1' });
      y2 += 54;
    });
  }

  return pdf.buildBlob();
}

export function buildStandaloneEmbedHtml({
  beforeImg,
  afterImg,
  beforeFilter,
  afterFilter,
  beforeLabel,
  afterLabel,
  projectTitle,
  agencyName,
  agencyLogoImg,
  pins = [],
  signOff = null,
}) {
  const safeTitle = escapeHtml((projectTitle || 'Before / After Interactive Proof').trim());
  const safeAgency = escapeHtml((agencyName || 'Visionary Factory V10 Studio').trim());
  const safeBeforeLabel = escapeHtml((beforeLabel || 'BEFORE').trim());
  const safeAfterLabel = escapeHtml((afterLabel || 'AFTER').trim());

  const bCanvas = renderFilteredToCanvas(beforeImg, beforeFilter, 1440, 900);
  const aCanvas = renderFilteredToCanvas(afterImg, afterFilter, 1440, 900);

  // Use JPEG data URI fallback if WebP unsupported in canvas
  const toSafeDataUri = (cv) => {
    const webp = cv.toDataURL('image/webp', 0.88);
    if (webp && webp.startsWith('data:image/webp')) return webp;
    return cv.toDataURL('image/jpeg', 0.9);
  };

  const beforeUri = toSafeDataUri(bCanvas);
  const afterUri = toSafeDataUri(aCanvas);
  const logoUri = agencyLogoImg ? imageElementToDataUrl(agencyLogoImg, 280, 90) : '';

  const pinsMarkup = (Array.isArray(pins) ? pins : [])
    .map((pin, idx) => {
      const norm = normalizePinStatus(pin.status);
      const col = getPinStatusColor(norm);
      const txtCol = norm === 'Needs Revision' ? '#ffffff' : '#090b10';
      const px = Math.max(3, Math.min(97, Number(pin.x) || 50));
      const py = Math.max(3, Math.min(97, Number(pin.y) || 50));
      return `<div class="pin" style="left:${px}%;top:${py}%;background:${col};color:${txtCol}" title="#${idx + 1} ${escapeHtml(pin.title)} (${escapeHtml(norm)})">${idx + 1}<span class="tip"><strong>#${idx + 1} ${escapeHtml(pin.title)}</strong><br/><em>${escapeHtml(norm)}</em> — ${escapeHtml(pin.note)}</span></div>`;
    })
    .join('');

  const pinListMarkup = (Array.isArray(pins) ? pins : [])
    .map((pin, idx) => {
      const norm = normalizePinStatus(pin.status);
      const col = getPinStatusColor(norm);
      return `<div class="note-card"><div class="note-head"><span class="badge" style="background:${col};color:${norm === 'Needs Revision' ? '#fff' : '#090b10'}">#${idx + 1}</span><span class="note-title">${escapeHtml(pin.title)}</span><span class="note-status" style="color:${col}">${escapeHtml(norm.toUpperCase())}</span></div><p class="note-body">${escapeHtml(pin.note)}</p></div>`;
    })
    .join('');

  const signOffHtml = signOff
    ? `<div class="signoff ${signOff.approved ? 'approved' : ''}">
        <div><strong>${signOff.approved ? 'CLIENT APPROVED · FINAL RELEASE' : 'CLIENT REVIEW IN PROGRESS'}</strong> — ${escapeHtml(signOff.clientName || 'Client')} (${escapeHtml(signOff.approverRole || 'Reviewer')})</div>
        <div class="signoff-date">${escapeHtml(signOff.timestamp || '')}</div>
      </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${safeTitle} — Interactive Before / After Proof</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#07090e;color:#f8fafc;font-family:Inter,system-ui,-apple-system,sans-serif;min-height:100vh;display:flex;justify-content:center;padding:28px 18px}
  .wrap{width:100%;max-width:1160px;display:flex;flex-direction:column;gap:16px}
  .head{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.1)}
  .brand{display:flex;align-items:center;gap:12px}
  .brand img{height:38px;width:auto;max-width:140px;object-fit:contain;border-radius:6px}
  .agency{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#d4af37}
  .title{font-size:18px;font-weight:900;letter-spacing:.03em;text-transform:uppercase;color:#fff}
  .controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .sub{font-size:12px;color:#94a3b8}
  .btn{background:rgba(255,255,255,.08);color:#e2e8f0;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:6px 12px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;cursor:pointer}
  .btn:hover{background:rgba(212,175,55,.22);border-color:#d4af37;color:#fff}
  .stage{position:relative;width:100%;aspect-ratio:16/10;border-radius:18px;overflow:hidden;border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 90px rgba(0,0,0,.75);user-select:none;touch-action:none;cursor:ew-resize;background:#05070b}
  .stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .after-clip{position:absolute;inset:0;clip-path:inset(0 0 0 50%)}
  .divider{position:absolute;top:0;bottom:0;left:50%;width:2px;background:#d4af37;box-shadow:0 0 18px rgba(212,175,55,.85);transform:translateX(-1px);pointer-events:none}
  .knob{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:999px;background:#090b10;border:2px solid #d4af37;color:#d4af37;display:grid;place-items:center;font-weight:900;font-size:14px;box-shadow:0 8px 25px rgba(0,0,0,.7)}
  .pill{position:absolute;top:14px;padding:6px 12px;border-radius:999px;background:rgba(9,11,16,.84);border:1px solid rgba(255,255,255,.15);font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;pointer-events:none}
  .pill.left{left:14px;color:#34d399;border-color:rgba(52,211,153,.4)}
  .pill.right{right:14px;color:#d4af37;border-color:rgba(212,175,55,.45)}
  .pins-layer{position:absolute;inset:0;pointer-events:none}
  .pins-layer.hidden{display:none}
  .pin{position:absolute;transform:translate(-50%,-50%);width:28px;height:28px;border-radius:999px;border:2px solid #090b10;font-size:12px;font-weight:900;display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.65);pointer-events:auto;cursor:default}
  .pin .tip{display:none;position:absolute;bottom:34px;left:50%;transform:translateX(-50%);width:220px;background:#0c1019;color:#e2e8f0;border:1px solid rgba(212,175,55,.5);border-radius:10px;padding:8px 10px;font-size:11px;font-weight:500;line-height:1.4;text-align:left;box-shadow:0 12px 32px rgba(0,0,0,.85);z-index:20}
  .pin:hover .tip{display:block}
  .notes-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
  .note-card{background:#0e121b;border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:12px}
  .note-head{display:flex;align-items:center;gap:8px;margin-bottom:6px}
  .badge{width:22px;height:22px;border-radius:999px;font-size:10px;font-weight:900;display:grid;place-items:center;flex-shrink:0}
  .note-title{font-size:12px;font-weight:800;color:#fff;flex:1}
  .note-status{font-size:10px;font-weight:900;letter-spacing:.08em}
  .note-body{font-size:12px;color:#94a3b8;line-height:1.45}
  .signoff{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 16px;border-radius:12px;background:#111622;border:1px solid rgba(255,255,255,.12);font-size:12px;color:#cbd5e1}
  .signoff.approved{background:rgba(16,185,129,.12);border-color:#10b981;color:#d1fae5}
  .signoff-date{font-family:monospace;color:#94a3b8}
</style>
</head>
<body>
<div class="wrap">
  <div class="head">
    <div class="brand">
      ${logoUri ? `<img src="${logoUri}" alt="${safeAgency}" />` : ''}
      <div>
        <div class="agency">${safeAgency}</div>
        <div class="title">${safeTitle}</div>
      </div>
    </div>
    <div class="controls">
      <div class="sub">Drag gold curtain or press ← / → keys</div>
      ${pins.length ? '<button type="button" class="btn" id="togglePins">Hide Pins (' + pins.length + ')</button>' : ''}
    </div>
  </div>
  <div class="stage" id="stage" tabindex="0">
    <img src="${beforeUri}" alt="${safeBeforeLabel}" />
    <div class="after-clip" id="afterClip">
      <img src="${afterUri}" alt="${safeAfterLabel}" />
    </div>
    <div class="divider" id="divider"><div class="knob">⇄</div></div>
    <div class="pill left">BEFORE · ${safeBeforeLabel}</div>
    <div class="pill right">AFTER · ${safeAfterLabel}</div>
    <div class="pins-layer" id="pinsLayer">${pinsMarkup}</div>
  </div>
  ${pinListMarkup ? `<div class="notes-grid">${pinListMarkup}</div>` : ''}
  ${signOffHtml}
</div>
<script>
  const stage = document.getElementById('stage');
  const clip = document.getElementById('afterClip');
  const divider = document.getElementById('divider');
  const pinsLayer = document.getElementById('pinsLayer');
  const togglePins = document.getElementById('togglePins');
  let pct = 50, dragging = false;
  function setPos(p){ pct = Math.max(0, Math.min(100, p)); clip.style.clipPath = 'inset(0 0 0 ' + pct + '%)'; divider.style.left = pct + '%'; }
  function updateFromClientX(cx){ const r = stage.getBoundingClientRect(); setPos(((cx - r.left) / r.width) * 100); }
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('.pin')) return; dragging = true; stage.setPointerCapture(e.pointerId); updateFromClientX(e.clientX); });
  stage.addEventListener('pointermove', (e) => { if (dragging) updateFromClientX(e.clientX); });
  stage.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') setPos(pct - 4); if (e.key === 'ArrowRight') setPos(pct + 4); });
  if (togglePins && pinsLayer) {
    togglePins.addEventListener('click', () => {
      const hidden = pinsLayer.classList.toggle('hidden');
      togglePins.textContent = (hidden ? 'Show Pins (' : 'Hide Pins (') + ${pins.length} + ')';
    });
  }
</script>
</body>
</html>`;
}
