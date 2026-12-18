import { strToU8, zipSync } from 'fflate';

export const V10_HERO_SAMPLES = [
  {
    id: 'horlogerie',
    label: 'Horlogerie',
    title: 'CALIBRE ZERO-G TOURBILLON',
    subheadline: 'Swiss Haute Horlogerie · Limited 18-Piece Titanium Edition',
    cta: 'Reserve Private Viewing',
    badge: 'GENEVA ATELIER',
    accent: '#D4AF37',
    src: '/web/watches/preview.webp',
  },
  {
    id: 'exotic-auto',
    label: 'Exotic Auto',
    title: 'VELOCE MONOLITH V12',
    subheadline: 'Bespoke Carbon Monocoque · Hand-Finished in Maranello',
    cta: 'Configure Commission',
    badge: 'PRIVATE ALLOCATION',
    accent: '#EF4444',
    src: '/v8_LL/ll_1.webp',
  },
  {
    id: 'superyachts',
    label: 'Superyachts',
    title: 'AURA TWILIGHT 58M',
    subheadline: 'Mediterranean & Caribbean Private Charter Fleet 2026',
    cta: 'Request Charter Dossier',
    badge: 'MONACO YACHT CLUB',
    accent: '#38BDF8',
    src: '/yachts/1.webp',
  },
  {
    id: 'culinary',
    label: 'Michelin Culinary',
    title: 'IGNIS & GOLD TASTING',
    subheadline: 'Twelve-Course Wagyu & Truffle Sommelier Experience',
    cta: 'Book Chef Table',
    badge: '3 MICHELIN STARS',
    accent: '#F59E0B',
    src: '/v8_hrana/h_4.webp',
  },
  {
    id: 'architecture',
    label: 'Architecture',
    title: 'SOLIS SKY PENTHOUSES',
    subheadline: 'Cantilevered Limestone & Glass · Private Helipad Estates',
    cta: 'Schedule Private Tour',
    badge: 'ULTRA-PRIME MANDATE',
    accent: '#10B981',
    src: '/vile/1.webp',
  },
];

export const AD_FORMATS = [
  { id: 'meta-1-1', group: 'Meta & Social', name: 'Meta 1:1 Feed', w: 1080, h: 1080, safe: { top: 0.08, bottom: 0.12, left: 0.08, right: 0.08 } },
  { id: 'meta-4-5', group: 'Meta & Social', name: 'Meta/IG 4:5 Portrait', w: 1080, h: 1350, safe: { top: 0.1, bottom: 0.14, left: 0.08, right: 0.08 } },
  { id: 'story-9-16', group: 'Meta & Social', name: 'Story/Reels/TikTok 9:16', w: 1080, h: 1920, safe: { top: 0.14, bottom: 0.22, left: 0.08, right: 0.14 } },
  { id: 'linkedin-feed', group: 'LinkedIn & X', name: 'LinkedIn Feed', w: 1200, h: 628, safe: { top: 0.1, bottom: 0.1, left: 0.07, right: 0.07 } },
  { id: 'linkedin-square', group: 'LinkedIn & X', name: 'LinkedIn Square', w: 1200, h: 1200, safe: { top: 0.08, bottom: 0.1, left: 0.08, right: 0.08 } },
  { id: 'gdn-300x250', group: 'Google Display', name: 'Google Display 300×250', w: 300, h: 250, safe: { top: 0.07, bottom: 0.08, left: 0.06, right: 0.06 } },
  { id: 'gdn-336x280', group: 'Google Display', name: 'Google Display 336×280', w: 336, h: 280, safe: { top: 0.07, bottom: 0.08, left: 0.06, right: 0.06 } },
  { id: 'gdn-728x90', group: 'Google Display', name: 'Google Display 728×90', w: 728, h: 90, safe: { top: 0.12, bottom: 0.12, left: 0.03, right: 0.03 } },
  { id: 'gdn-300x600', group: 'Google Display', name: 'Google Display 300×600', w: 300, h: 600, safe: { top: 0.08, bottom: 0.1, left: 0.08, right: 0.08 } },
  { id: 'gdn-160x600', group: 'Google Display', name: 'Google Display 160×600', w: 160, h: 600, safe: { top: 0.08, bottom: 0.1, left: 0.08, right: 0.08 } },
  { id: 'gdn-970x250', group: 'Google Display', name: 'Google Display 970×250', w: 970, h: 250, safe: { top: 0.1, bottom: 0.1, left: 0.04, right: 0.04 } },
  { id: 'youtube-4k', group: 'Video & CTV', name: 'YouTube/CTV 4K', w: 3840, h: 2160, safe: { top: 0.08, bottom: 0.12, left: 0.08, right: 0.08 } },
  { id: 'youtube-thumb', group: 'Video & CTV', name: 'YouTube Thumb', w: 1280, h: 720, safe: { top: 0.08, bottom: 0.14, left: 0.07, right: 0.14 } },
  { id: 'pinterest-2-3', group: 'Meta & Social', name: 'Pinterest 2:3', w: 1000, h: 1500, safe: { top: 0.1, bottom: 0.16, left: 0.08, right: 0.08 } },
  { id: 'x-landscape', group: 'LinkedIn & X', name: 'X Landscape', w: 1600, h: 900, safe: { top: 0.09, bottom: 0.12, left: 0.07, right: 0.07 } },
  { id: 'x-card', group: 'LinkedIn & X', name: 'X Card Square', w: 800, h: 800, safe: { top: 0.08, bottom: 0.1, left: 0.08, right: 0.08 } },
  { id: 'dooh-totem', group: 'OOH & Billboard', name: 'DOOH Portrait Totem', subtitle: '9:16 • City Light Portrait Totem', aspectLabel: '9:16', w: 1080, h: 1920, safe: { top: 0.07, bottom: 0.09, left: 0.07, right: 0.07 } },
  { id: 'dooh-billboard', group: 'OOH & Billboard', name: 'OOH Widescreen Billboard', subtitle: '64:27 • Digital Widescreen Billboard', aspectLabel: '64:27', w: 2560, h: 1080, safe: { top: 0.1, bottom: 0.1, left: 0.06, right: 0.06 } },
  { id: 'ooh-ultrawide-21-9', group: 'OOH & Billboard', name: 'OOH Ultra-Wide 21:9 Billboard', subtitle: '21:9 • Cinema / Highway LED Billboard', aspectLabel: '21:9', w: 3840, h: 1646, safe: { top: 0.09, bottom: 0.1, left: 0.05, right: 0.05 } },
  { id: 'ooh-square-16-16', group: 'OOH & Billboard', name: 'OOH Square 16:16 Mega Billboard', subtitle: '16:16 • Monumental Square LED Billboard', aspectLabel: '16:16', w: 2560, h: 2560, safe: { top: 0.08, bottom: 0.1, left: 0.08, right: 0.08 } },
];

export const TYPOGRAPHY_STYLES = [
  { id: 'editorial', label: 'Haute Editorial Serif', headFont: 'Georgia, "Times New Roman", serif', bodyFont: 'Inter, system-ui, sans-serif', weight: '700', tracking: 0.04 },
  { id: 'swiss', label: 'Swiss Geometric Sans', headFont: 'Inter, "Helvetica Neue", Arial, sans-serif', bodyFont: 'Inter, system-ui, sans-serif', weight: '900', tracking: 0.06 },
  { id: 'architect', label: 'Architectural Wide', headFont: '"Trebuchet MS", Inter, sans-serif', bodyFont: 'Inter, system-ui, sans-serif', weight: '800', tracking: 0.12 },
];

export const ACCENT_PALETTES = [
  { id: 'gold', label: '18K Gold', accent: '#D4AF37', ctaText: '#090B10', badgeBg: 'rgba(212,175,55,0.22)' },
  { id: 'emerald', label: 'Monaco Emerald', accent: '#10B981', ctaText: '#04120D', badgeBg: 'rgba(16,185,129,0.22)' },
  { id: 'titanium', label: 'Brushed Platinum', accent: '#E2E8F0', ctaText: '#090B10', badgeBg: 'rgba(226,232,240,0.2)' },
  { id: 'crimson', label: 'Maranello Crimson', accent: '#EF4444', ctaText: '#FFFFFF', badgeBg: 'rgba(239,68,68,0.24)' },
  { id: 'sapphire', label: 'Azure Sapphire', accent: '#38BDF8', ctaText: '#06131F', badgeBg: 'rgba(56,189,248,0.22)' },
];

function wrapCanvasLines(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${cur} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      cur = test;
    } else {
      lines.push(cur);
      cur = words[i];
      if (lines.length >= maxLines - 1) break;
    }
  }
  lines.push(cur);
  return lines.slice(0, maxLines);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function renderAdFormatToCanvas(canvas, format, heroImg, logoImg, cfg, options = {}) {
  const { scale = 1, showSafeZone = false, watermark = false } = options;
  const W = Math.max(80, Math.round(format.w * scale));
  const H = Math.max(60, Math.round(format.h * scale));
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.fillStyle = '#090B10';
  ctx.fillRect(0, 0, W, H);

  // 1. Focal-point smart cover crop
  if (heroImg && heroImg.naturalWidth > 0) {
    const imgRatio = heroImg.naturalWidth / heroImg.naturalHeight;
    const dstRatio = W / H;
    let sw = heroImg.naturalWidth;
    let sh = heroImg.naturalHeight;
    let sx = 0;
    let sy = 0;
    const fx = Math.max(0, Math.min(1, (cfg.focalX ?? 50) / 100));
    const fy = Math.max(0, Math.min(1, (cfg.focalY ?? 50) / 100));

    if (imgRatio > dstRatio) {
      sw = heroImg.naturalHeight * dstRatio;
      sx = (heroImg.naturalWidth - sw) * fx;
    } else {
      sh = heroImg.naturalWidth / dstRatio;
      sy = (heroImg.naturalHeight - sh) * fy;
    }
    ctx.drawImage(heroImg, sx, sy, sw, sh, 0, 0, W, H);
  }

  // 2. Directional luxury gradient scrim
  const scrimAlpha = Math.max(0.15, Math.min(0.95, (cfg.scrimStrength ?? 72) / 100));
  const dir = cfg.scrimDirection || 'bottom';
  let grad;
  if (dir === 'left') {
    grad = ctx.createLinearGradient(0, 0, W * 0.85, 0);
    grad.addColorStop(0, `rgba(7,9,14,${scrimAlpha})`);
    grad.addColorStop(0.55, `rgba(7,9,14,${scrimAlpha * 0.55})`);
    grad.addColorStop(1, 'rgba(7,9,14,0.08)');
  } else if (dir === 'top') {
    grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, `rgba(7,9,14,${scrimAlpha})`);
    grad.addColorStop(0.55, `rgba(7,9,14,${scrimAlpha * 0.4})`);
    grad.addColorStop(1, `rgba(7,9,14,${scrimAlpha * 0.65})`);
  } else if (dir === 'vignette') {
    grad = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.15, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    grad.addColorStop(0, 'rgba(7,9,14,0.12)');
    grad.addColorStop(1, `rgba(7,9,14,${scrimAlpha})`);
  } else {
    grad = ctx.createLinearGradient(0, H * 0.15, 0, H);
    grad.addColorStop(0, 'rgba(7,9,14,0.12)');
    grad.addColorStop(0.45, `rgba(7,9,14,${scrimAlpha * 0.5})`);
    grad.addColorStop(1, `rgba(7,9,14,${Math.min(0.96, scrimAlpha * 1.12)})`);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle metallic frame hairline
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.003);
  ctx.strokeRect(ctx.lineWidth, ctx.lineWidth, W - ctx.lineWidth * 2, H - ctx.lineWidth * 2);

  // 3. Adaptive Layout Geometry (Leaderboard vs Skyscraper vs Portrait vs Standard)
  const ratio = W / H;
  const isLeaderboard = ratio >= 3.2; // 728x90, 970x250
  const isSkyscraper = ratio <= 0.42; // 160x600
  const isTall = ratio < 0.75 && !isSkyscraper; // 9:16, 300x600, 2:3
  const typo = TYPOGRAPHY_STYLES.find((t) => t.id === cfg.typographyId) || TYPOGRAPHY_STYLES[0];
  const palette = ACCENT_PALETTES.find((p) => p.id === cfg.paletteId) || ACCENT_PALETTES[0];
  const accent = cfg.customAccent || palette.accent;
  const ctaTextColor = palette.ctaText;

  const padX = Math.max(10, Math.round(W * (isLeaderboard ? 0.032 : 0.075)));
  const padY = Math.max(8, Math.round(H * (isLeaderboard ? 0.14 : isTall ? 0.09 : 0.08)));

  // Logo or Brand Wordmark
  const drawLogo = (lx, ly, maxLogoW, maxLogoH) => {
    if (logoImg && logoImg.naturalWidth > 0) {
      const r = Math.min(maxLogoW / logoImg.naturalWidth, maxLogoH / logoImg.naturalHeight);
      const dw = logoImg.naturalWidth * r;
      const dh = logoImg.naturalHeight * r;
      ctx.drawImage(logoImg, lx, ly, dw, dh);
      return dh;
    }
    const badgeFont = Math.max(8, Math.round(Math.min(W, H) * (isLeaderboard ? 0.11 : 0.032)));
    ctx.font = `800 ${badgeFont}px ${typo.bodyFont}`;
    const label = (cfg.brandBadge || 'V10 ATELIER').toUpperCase();
    const tw = ctx.measureText(label).width;
    const bh = badgeFont + 10;
    const bw = Math.min(maxLogoW, tw + 18);
    drawRoundedRect(ctx, lx, ly, bw, bh, 4);
    ctx.fillStyle = 'rgba(9,11,16,0.72)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1, badgeFont * 0.08);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + 9, ly + bh / 2 + 0.5, bw - 14);
    return bh;
  };

  if (isLeaderboard) {
    // Horizontal strip layout: Left logo/badge, Center headline+sub, Right CTA pill
    const logoMaxW = W * 0.18;
    const logoMaxH = H * 0.55;
    drawLogo(padX, (H - Math.min(logoMaxH, 28)) / 2, logoMaxW, logoMaxH);

    const textX = padX + logoMaxW + Math.max(12, W * 0.02);
    const ctaW = Math.min(W * 0.24, Math.max(90, H * 1.9));
    const textMaxW = W - textX - ctaW - padX * 1.5;

    const headSize = Math.max(12, Math.round(H * (H < 120 ? 0.24 : 0.17)));
    ctx.font = `${typo.weight} ${headSize}px ${typo.headFont}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.headline || 'BESPOKE LUXURY', textX, H * (H < 120 ? 0.38 : 0.36), Math.max(40, textMaxW));

    const subSize = Math.max(9, Math.round(headSize * 0.56));
    ctx.font = `500 ${subSize}px ${typo.bodyFont}`;
    ctx.fillStyle = 'rgba(226,232,240,0.86)';
    ctx.fillText(cfg.subheadline || '', textX, H * (H < 120 ? 0.7 : 0.64), Math.max(40, textMaxW));

    // CTA Pill
    const ctaH = Math.min(H * 0.54, Math.max(24, H * 0.42));
    const ctaX = W - padX - ctaW;
    const ctaY = (H - ctaH) / 2;
    drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, ctaH / 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.font = `900 ${Math.max(9, Math.round(ctaH * 0.36))}px ${typo.bodyFont}`;
    ctx.fillStyle = ctaTextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((cfg.ctaText || 'EXPLORE').toUpperCase(), ctaX + ctaW / 2, ctaY + ctaH / 2 + 0.5, ctaW - 14);
    ctx.textAlign = 'left';
  } else {
    // Vertical / Square / Landscape Hero Card
    const topLogoY = isTall ? Math.round(H * Math.max(0.08, format.safe.top * 0.85)) : padY;
    drawLogo(padX, topLogoY, W * 0.42, H * 0.11);

    const contentMaxW = W - padX * 2;
    const baseMin = Math.min(W, H);
    const headSize = Math.max(
      14,
      Math.round(baseMin * (isSkyscraper ? 0.125 : isTall ? 0.068 : 0.072))
    );
    const subSize = Math.max(9, Math.round(headSize * 0.42));
    const ctaFontSize = Math.max(9, Math.round(headSize * 0.36));

    ctx.font = `${typo.weight} ${headSize}px ${typo.headFont}`;
    const headLines = wrapCanvasLines(ctx, cfg.headline || 'BESPOKE LUXURY', contentMaxW, isSkyscraper ? 4 : 3);

    ctx.font = `500 ${subSize}px ${typo.bodyFont}`;
    const subLines = cfg.subheadline
      ? wrapCanvasLines(ctx, cfg.subheadline, contentMaxW, isSkyscraper ? 3 : 2)
      : [];

    const headBlockH = headLines.length * (headSize * 1.12);
    const subBlockH = subLines.length * (subSize * 1.38);
    const ctaH = Math.max(24, Math.round(ctaFontSize * 2.35));
    const gap1 = Math.max(6, Math.round(headSize * 0.32));
    const gap2 = Math.max(10, Math.round(headSize * 0.5));
    const totalBlockH = headBlockH + (subLines.length ? gap1 + subBlockH : 0) + gap2 + ctaH;

    const safeBottomPx = Math.round(H * (format.safe.bottom || 0.1));
    let cursorY = H - Math.max(padY, safeBottomPx) - totalBlockH;
    cursorY = Math.max(topLogoY + H * 0.12, cursorY);

    // Accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(padX, cursorY - Math.max(8, headSize * 0.3), Math.max(24, W * 0.1), Math.max(2, headSize * 0.07));

    // Headline
    ctx.font = `${typo.weight} ${headSize}px ${typo.headFont}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'top';
    for (const line of headLines) {
      ctx.fillText(line, padX, cursorY, contentMaxW);
      cursorY += headSize * 1.12;
    }

    // Subheadline
    if (subLines.length) {
      cursorY += gap1;
      ctx.font = `500 ${subSize}px ${typo.bodyFont}`;
      ctx.fillStyle = 'rgba(226,232,240,0.88)';
      for (const line of subLines) {
        ctx.fillText(line, padX, cursorY, contentMaxW);
        cursorY += subSize * 1.38;
      }
    }

    // CTA Pill Button
    cursorY += gap2;
    const ctaLabel = (cfg.ctaText || 'LEARN MORE').toUpperCase();
    ctx.font = `900 ${ctaFontSize}px ${typo.bodyFont}`;
    const ctaTextW = ctx.measureText(ctaLabel).width;
    const ctaW = Math.min(contentMaxW, Math.max(ctaTextW + ctaH * 1.1, isSkyscraper ? contentMaxW : 110 * scale));
    drawRoundedRect(ctx, padX, cursorY, ctaW, ctaH, ctaH / 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = ctaTextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ctaLabel, padX + ctaW / 2, cursorY + ctaH / 2 + 0.5, ctaW - 14);
    ctx.textAlign = 'left';
  }

  // 4. Optional Platform Safe-Zone Overlay Guide
  if (showSafeZone && format.safe) {
    const sx = Math.round(W * format.safe.left);
    const sy = Math.round(H * format.safe.top);
    const sw = Math.round(W * (1 - format.safe.left - format.safe.right));
    const sh = Math.round(H * (1 - format.safe.top - format.safe.bottom));
    ctx.save();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
    ctx.lineWidth = Math.max(1.5, Math.min(W, H) * 0.004);
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(sx, sy, sw, sh);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
    ctx.fillRect(0, 0, W, sy);
    ctx.fillRect(0, sy + sh, W, H - (sy + sh));
    ctx.restore();
  }

  // 5. Optional Demo Watermark (only if not Pro unlocked on export)
  if (watermark) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.font = `800 ${Math.max(11, Math.round(Math.min(W, H) * 0.032))}px Inter, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('V10 AD ENGINE PREVIEW', W - 12, 10);
    ctx.restore();
  }

  ctx.restore();
}

export async function canvasToCleanBytes(canvas, mime = 'image/png', quality = 0.92) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

export async function exportAllFormatsZip(heroImg, logoImg, cfg, { formatType = 'png', isProUnlocked = true, onProgress } = {}) {
  const mime = formatType === 'webp' ? 'image/webp' : 'image/png';
  const ext = formatType === 'webp' ? 'webp' : 'png';
  const files = {};
  const manifestFormats = [];
  const offscreen = document.createElement('canvas');

  for (let i = 0; i < AD_FORMATS.length; i++) {
    const fmt = AD_FORMATS[i];
    renderAdFormatToCanvas(offscreen, fmt, heroImg, logoImg, cfg, {
      scale: 1,
      showSafeZone: false,
      watermark: !isProUnlocked,
    });
    const bytes = await canvasToCleanBytes(offscreen, mime, 0.93);
    const safeSlug = `${String(i + 1).padStart(2, '0')}_${fmt.id}_${fmt.w}x${fmt.h}.${ext}`;
    files[`masters/${safeSlug}`] = bytes;
    manifestFormats.push({
      index: i + 1,
      id: fmt.id,
      group: fmt.group,
      name: fmt.name,
      ...(fmt.aspectLabel ? { aspectRatio: fmt.aspectLabel } : {}),
      ...(fmt.subtitle ? { placementSpec: fmt.subtitle } : {}),
      width: fmt.w,
      height: fmt.h,
      file: `masters/${safeSlug}`,
      colorSpace: 'sRGB (0 EXIF)',
      byteSize: bytes.length,
    });
    if (onProgress) onProgress(i + 1, AD_FORMATS.length, fmt.name);
  }

  const manifest = {
    engine: `V10 · ${AD_FORMATS.length}-Format Ad Campaign Engine`,
    generatedAt: new Date().toISOString(),
    campaign: {
      headline: cfg.headline,
      subheadline: cfg.subheadline,
      ctaText: cfg.ctaText,
      brandBadge: cfg.brandBadge,
      focalPoint: { x: cfg.focalX, y: cfg.focalY },
      typography: cfg.typographyId,
      accent: cfg.customAccent,
      scrimDirection: cfg.scrimDirection,
      scrimStrength: cfg.scrimStrength,
    },
    totalFormats: manifestFormats.length,
    outputFormat: ext.toUpperCase(),
    metadataStripped: true,
    formats: manifestFormats,
  };

  files['campaign-spec-manifest.json'] = strToU8(JSON.stringify(manifest, null, 2));
  const zipped = zipSync(files, { level: 1 });
  return new Blob([zipped], { type: 'application/zip' });
}

export const exportAll18FormatsZip = exportAllFormatsZip;
