import { VectorPdfBuilder } from '../shared/vectorPdf';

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
      { id: 'p2', x: 64, y: 58, title: 'Shadow Cleanroom Depth', note: 'Deepen obsidian floor reflection and remove compression haze.', status: 'Resolved' },
      { id: 'p3', x: 28, y: 72, title: 'Warm 18K Rim Separation', note: 'Verify warm gold edge separation on final print proof.', status: 'Open' },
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
      { id: 'p2', x: 34, y: 68, title: 'Pool Caustic Reflection', note: 'Ensure crisp infinity-edge specular reflection along terrace.', status: 'Open' },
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
      { id: 'p2', x: 75, y: 34, title: 'Sky Gradient Continuity', note: 'Remove banding in upper right dusk gradient.', status: 'Resolved' },
    ],
  },
];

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
    // Thermal obsidian -> violet -> amber -> bright white heatmap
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
  pins,
  signOff,
  isProUnlocked,
}) {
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
  ctx.fillRect(0, 0, W, 170);
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, 166, W, 4);

  ctx.font = '900 48px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(projectTitle.toUpperCase(), 90, 96);

  ctx.font = '600 26px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(`4K REVISION PROOF SHEET · ${pins.length} CALLOUT PINS · sRGB MASTER`, 90, 140);

  if (signOff.approved) {
    ctx.fillStyle = 'rgba(16,185,129,0.16)';
    ctx.fillRect(W - 760, 34, 670, 102);
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 4;
    ctx.strokeRect(W - 760, 34, 670, 102);
    ctx.fillStyle = '#34D399';
    ctx.font = '900 32px Inter, sans-serif';
    ctx.fillText('CLIENT APPROVED · SIGN-OFF', W - 725, 82);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText(`${signOff.clientName} · ${signOff.approverRole} · ${signOff.timestamp}`, W - 725, 118);
  }

  // Two large 1790x1540 panels
  const panelW = 1790;
  const panelH = 1540;
  const padX = 90;
  const topY = 230;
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
    ctx.fillStyle = 'rgba(9,11,16,0.86)';
    ctx.fillRect(x, y, 460, 62);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, 460, 62);
    ctx.fillStyle = color;
    ctx.font = '900 26px Inter, sans-serif';
    ctx.fillText(txt, x + 24, y + 40);
  };
  drawBadge(padX + 28, topY + 28, `BEFORE · ${beforeLabel}`, '#94A3B8');
  drawBadge(padX + panelW + 108, topY + 28, `AFTER · ${afterLabel}`, '#D4AF37');

  // Pins on After panel
  pins.forEach((pin, i) => {
    const px = padX + panelW + 80 + (pin.x / 100) * panelW;
    const py = topY + (pin.y / 100) * panelH;
    const color = pin.status === 'Approved' ? '#10B981' : pin.status === 'Resolved' ? '#38BDF8' : '#F59E0B';
    ctx.beginPath();
    ctx.arc(px, py, 30, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#090B10';
    ctx.stroke();
    ctx.fillStyle = '#090B10';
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
  ctx.fillRect(padX, footY, W - padX * 2, 290);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.strokeRect(padX, footY, W - padX * 2, 290);

  ctx.fillStyle = '#D4AF37';
  ctx.font = '900 24px Inter, sans-serif';
  ctx.fillText('REVISION CALLOUT LOG', padX + 36, footY + 52);

  pins.slice(0, 4).forEach((pin, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const rx = padX + 36 + col * 1790;
    const ry = footY + 104 + row * 82;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.fillText(`#${idx + 1} [${pin.status.toUpperCase()}] ${pin.title}`, rx, ry);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 21px Inter, sans-serif';
    ctx.fillText(pin.note.slice(0, 92), rx, ry + 32);
  });

  if (!isProUnlocked) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.font = '900 28px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('V10 BEFORE/AFTER PROOFING PREVIEW', W - 90, H - 30);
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
  pins,
  signOff,
  isProUnlocked,
}) {
  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#0B0D12' });
  pdf.rect(0, 0, 595.28, 8, { fill: '#D4AF37' });
  pdf.text('EXECUTIVE RETOUCH & REVISION PROOF SHEET', 40, 42, { size: 9.5, font: 'F2', color: '#D4AF37' });
  pdf.text(projectTitle.toUpperCase(), 40, 68, { size: 20, font: 'F4', color: '#FFFFFF' });
  pdf.text(`Comparison: ${beforeLabel} vs. ${afterLabel}`, 40, 88, { size: 9.5, font: 'F1', color: '#94A3B8' });

  const bCanvas = renderFilteredToCanvas(beforeImg, beforeFilter, 720, 480);
  const aCanvas = renderFilteredToCanvas(afterImg, afterFilter, 720, 480);
  const toJpegBytes = (cv) => {
    const dataUrl = cv.toDataURL('image/jpeg', 0.86);
    const bin = atob(dataUrl.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { bytes, width: cv.width, height: cv.height };
  };

  pdf.addJpegImage(toJpegBytes(bCanvas), 40, 114, 250, 166);
  pdf.addJpegImage(toJpegBytes(aCanvas), 305, 114, 250, 166);
  pdf.text(`BEFORE: ${beforeLabel}`, 40, 294, { size: 8.5, font: 'F2', color: '#CBD5E1' });
  pdf.text(`AFTER: ${afterLabel}`, 305, 294, { size: 8.5, font: 'F2', color: '#D4AF37' });

  pdf.line(40, 314, 555, 314, { stroke: '#252B3B', lineWidth: 0.8 });
  pdf.text(`REVISION CALLOUT LOG (${pins.length} PINS)`, 40, 338, { size: 10, font: 'F2', color: '#FFFFFF' });

  let y = 358;
  pins.slice(0, 8).forEach((pin, idx) => {
    const badgeColor = pin.status === 'Approved' ? '#10B981' : pin.status === 'Resolved' ? '#38BDF8' : '#F59E0B';
    pdf.rect(40, y, 515, 42, { fill: '#121622', stroke: '#252B3B', lineWidth: 0.6 });
    pdf.text(`#${idx + 1}  ${pin.title}`, 52, y + 16, { size: 9.5, font: 'F2', color: '#FFFFFF' });
    pdf.text(`[${pin.status.toUpperCase()}]`, 542, y + 16, { size: 8, font: 'F2', color: badgeColor, align: 'right' });
    pdf.text(pin.note.slice(0, 92), 52, y + 32, { size: 8.5, font: 'F1', color: '#CBD5E1' });
    y += 48;
  });

  const signY = Math.max(y + 14, 710);
  pdf.rect(40, signY, 515, 76, {
    fill: signOff.approved ? '#09241B' : '#141926',
    stroke: signOff.approved ? '#10B981' : '#334155',
    lineWidth: 1,
  });
  pdf.text(
    signOff.approved ? 'CLIENT SIGN-OFF: APPROVED FOR FINAL RELEASE' : 'CLIENT SIGN-OFF: PENDING FINAL APPROVAL',
    56,
    signY + 24,
    { size: 10, font: 'F2', color: signOff.approved ? '#34D399' : '#F59E0B' }
  );
  pdf.text(
    `Client: ${signOff.clientName}   |   Approver: ${signOff.approverRole}   |   Date: ${signOff.timestamp}`,
    56,
    signY + 46,
    { size: 9, font: 'F1', color: '#E2E8F0' }
  );
  pdf.text(
    isProUnlocked ? 'V10 Executive Proofing Certificate · Zero-Server Local Build' : 'V10 Proofing Studio Preview Export',
    56,
    signY + 64,
    { size: 8, font: 'F1', color: '#94A3B8' }
  );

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
}) {
  const bCanvas = renderFilteredToCanvas(beforeImg, beforeFilter, 1440, 900);
  const aCanvas = renderFilteredToCanvas(afterImg, afterFilter, 1440, 900);
  const beforeUri = bCanvas.toDataURL('image/webp', 0.88);
  const afterUri = aCanvas.toDataURL('image/webp', 0.88);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${projectTitle} — Interactive Before / After Embed</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#07090e;color:#f8fafc;font-family:Inter,system-ui,sans-serif;min-height:100vh;display:grid;place-items:center;padding:24px}
  .wrap{width:100%;max-width:1120px}
  .head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:12px;flex-wrap:wrap}
  .title{font-size:16px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
  .sub{font-size:12px;color:#94a3b8}
  .stage{position:relative;width:100%;aspect-ratio:16/10;border-radius:18px;overflow:hidden;border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 90px rgba(0,0,0,.75);user-select:none;touch-action:none;cursor:ew-resize}
  .stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .after-clip{position:absolute;inset:0;clip-path:inset(0 0 0 50%)}
  .divider{position:absolute;top:0;bottom:0;left:50%;width:2px;background:#d4af37;box-shadow:0 0 18px rgba(212,175,55,.85);transform:translateX(-1px)}
  .knob{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:999px;background:#090b10;border:2px solid #d4af37;color:#d4af37;display:grid;place-items:center;font-weight:900;font-size:14px;box-shadow:0 8px 25px rgba(0,0,0,.7)}
  .pill{position:absolute;top:14px;padding:6px 12px;border-radius:999px;background:rgba(9,11,16,.82);border:1px solid rgba(255,255,255,.15);font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
  .pill.left{left:14px;color:#cbd5e1}
  .pill.right{right:14px;color:#d4af37;border-color:rgba(212,175,55,.45)}
</style>
</head>
<body>
<div class="wrap">
  <div class="head">
    <div class="title">${projectTitle}</div>
    <div class="sub">Drag curtain or use Left / Right arrow keys</div>
  </div>
  <div class="stage" id="stage" tabindex="0">
    <img src="${beforeUri}" alt="${beforeLabel}" />
    <div class="after-clip" id="afterClip">
      <img src="${afterUri}" alt="${afterLabel}" />
    </div>
    <div class="divider" id="divider"><div class="knob">⇄</div></div>
    <div class="pill left">${beforeLabel}</div>
    <div class="pill right">${afterLabel}</div>
  </div>
</div>
<script>
  const stage = document.getElementById('stage');
  const clip = document.getElementById('afterClip');
  const divider = document.getElementById('divider');
  let pct = 50, dragging = false;
  function setPos(p){ pct = Math.max(0, Math.min(100, p)); clip.style.clipPath = 'inset(0 0 0 ' + pct + '%)'; divider.style.left = pct + '%'; }
  function updateFromClientX(cx){ const r = stage.getBoundingClientRect(); setPos(((cx - r.left) / r.width) * 100); }
  stage.addEventListener('pointerdown', (e) => { dragging = true; stage.setPointerCapture(e.pointerId); updateFromClientX(e.clientX); });
  stage.addEventListener('pointermove', (e) => { if (dragging) updateFromClientX(e.clientX); });
  stage.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') setPos(pct - 4); if (e.key === 'ArrowRight') setPos(pct + 4); });
</script>
</body>
</html>`;
}
