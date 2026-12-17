import { strToU8, zipSync } from 'fflate';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getThemeTokens(theme, cardStyle = 'frosted') {
  const isSolid = cardStyle === 'solid';
  const isMinimal = cardStyle === 'minimal';
  if (theme === 'sunlit') {
    return {
      bg: '#F7F4EE',
      cardBg: isMinimal ? 'rgba(247, 244, 238, 0.32)' : isSolid ? '#F7F4EE' : 'rgba(247, 244, 238, 0.88)',
      cardBorder: isMinimal ? 'transparent' : 'rgba(154, 113, 51, 0.34)',
      text: '#1C1915',
      muted: '#5E5549',
      accent: '#A87B32',
      accentText: '#FFFFFF',
      badgeBg: 'rgba(168, 123, 50, 0.14)',
      vignette: 'linear-gradient(180deg, rgba(247,244,238,0.35) 0%, rgba(247,244,238,0) 25%, rgba(247,244,238,0) 75%, rgba(247,244,238,0.55) 100%)',
    };
  }
  return {
    bg: '#07080B',
    cardBg: isMinimal ? 'rgba(11, 13, 19, 0.25)' : isSolid ? '#0D1017' : 'rgba(11, 13, 19, 0.82)',
    cardBorder: isMinimal ? 'transparent' : 'rgba(228, 189, 122, 0.34)',
    text: '#F8F6F1',
    muted: '#B5BAC6',
    accent: '#E4BD7A',
    accentText: '#090B10',
    badgeBg: 'rgba(228, 189, 122, 0.15)',
    vignette: 'linear-gradient(180deg, rgba(7,8,11,0.5) 0%, rgba(7,8,11,0) 25%, rgba(7,8,11,0) 75%, rgba(7,8,11,0.75) 100%)',
  };
}

/**
 * Generates a self-contained 60FPS Lerp-scrubbed white-label HTML page.
 * If inlineDataUrls is true, frames are embedded directly as base64 WebP strings.
 * Otherwise, frames are loaded cleanly from ./frames/frame_0001.webp ...
 */
export function buildScrollWebsiteHtml(config, frames, { inlineDataUrls = true, demoFooter = false } = {}) {
  const t = getThemeTokens(config.theme, config.cardStyle);
  const frameExt = config.frameFormat === 'jpeg' ? 'jpg' : 'webp';
  const frameSources = inlineDataUrls
    ? frames.map((f) => f.dataUrl)
    : frames.map((_, i) => `./frames/frame_${String(i + 1).padStart(4, '0')}.${frameExt}`);

  const showOverlayCards = config.showOverlayCards !== false;
  const showBrandingNav =
    config.showBrandingNav !== false &&
    Boolean(String(config.brandName || '').trim() || String(config.ctaLabel || '').trim());
  const effectiveCheckpoints = showOverlayCards ? config.checkpoints || [] : [];
  const checkpointsJson = JSON.stringify(effectiveCheckpoints);
  const frameSourcesJson = JSON.stringify(frameSources);
  const scrollHeightVh = Math.max(320, Math.min(900, Math.round(frames.length * 5.2)));
  const pageTitle = showBrandingNav
    ? `${escapeHtml(config.brandName)} — ${escapeHtml(config.heroSubtitle)}`
    : '60FPS Scroll Visual Showcase';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${pageTitle}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: ${t.bg}; color: ${t.text}; font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; overflow-x: hidden; }
  .nav { position: fixed; top: 0; left: 0; right: 0; z-index: 40; display: flex; align-items: center; justify-content: space-between; padding: 18px 28px; backdrop-filter: blur(16px); background: ${t.cardBg}; border-bottom: 1px solid ${t.cardBorder}; }
  .brand { font-weight: 900; letter-spacing: 0.18em; text-transform: uppercase; font-size: 13px; color: ${t.text}; }
  .cta { text-decoration: none; background: ${t.accent}; color: ${t.accentText}; font-weight: 800; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; padding: 10px 18px; border-radius: 999px; transition: transform 0.2s; }
  .cta:hover { transform: translateY(-1px); }
  .scroll-track { position: relative; height: ${scrollHeightVh}vh; }
  .sticky-stage { position: sticky; top: 0; height: 100vh; width: 100%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: ${t.bg}; }
  canvas#stage { width: 100%; height: 100%; object-fit: cover; display: block; }
  .vignette { position: absolute; inset: 0; pointer-events: none; background: ${t.vignette}; }
  .callout-layer { position: absolute; inset: 0; pointer-events: none; z-index: 20; }
  .callout { position: absolute; max-width: 440px; padding: 24px 26px; border-radius: 20px; background: ${t.cardBg}; border: 1px solid ${t.cardBorder}; backdrop-filter: blur(20px); box-shadow: 0 24px 70px rgba(0,0,0,0.28); opacity: 0; transform: translateY(22px) scale(0.98); transition: opacity 0.35s ease, transform 0.45s cubic-bezier(.22,1,.36,1); }
  .callout.active { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
  .pos-left { left: 6vw; top: 50%; margin-top: -110px; }
  .pos-right { right: 6vw; top: 50%; margin-top: -110px; }
  .pos-center { left: 50%; top: 50%; transform: translate(-50%, -44%); text-align: center; }
  .pos-center.active { transform: translate(-50%, -50%); }
  .pos-bottom-left { left: 6vw; bottom: 10vh; }
  .pos-bottom-right { right: 6vw; bottom: 10vh; }
  .badge { display: inline-block; font-size: 10px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase; padding: 5px 10px; border-radius: 999px; background: ${t.badgeBg}; color: ${t.accent}; border: 1px solid ${t.cardBorder}; margin-bottom: 12px; }
  .callout h2 { font-size: clamp(22px, 3vw, 34px); font-weight: 900; line-height: 1.08; margin-bottom: 10px; color: ${t.text}; }
  .callout p { font-size: 14px; line-height: 1.6; color: ${t.muted}; }
  .spec { margin-top: 16px; padding-top: 14px; border-top: 1px solid ${t.cardBorder}; display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
  .spec-val { font-size: 20px; font-weight: 900; color: ${t.accent}; }
  .spec-lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.16em; color: ${t.muted}; }
  .hud { position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 35; display: flex; align-items: center; gap: 12px; padding: 8px 16px; border-radius: 999px; background: ${t.cardBg}; border: 1px solid ${t.cardBorder}; backdrop-filter: blur(16px); font-size: 11px; font-weight: 800; letter-spacing: 0.14em; }
  .bar { width: 120px; height: 4px; border-radius: 999px; background: ${t.badgeBg}; overflow: hidden; }
  .bar-fill { height: 100%; width: 0%; background: ${t.accent}; }
  .footer { padding: 84px 28px; text-align: center; border-top: 1px solid ${t.cardBorder}; background: ${t.bg}; }
  .footer h3 { font-size: clamp(24px, 3.6vw, 42px); font-weight: 900; margin-bottom: 12px; }
  .footer p { color: ${t.muted}; max-width: 560px; margin: 0 auto 26px; font-size: 15px; line-height: 1.6; }
  @media (max-width: 768px) {
    .callout { left: 16px !important; right: 16px !important; max-width: none; bottom: 72px !important; top: auto !important; margin-top: 0 !important; transform: translateY(16px); }
    .callout.active { transform: translateY(0); }
  }
</style>
</head>
<body>
  ${
    showBrandingNav
      ? `<header class="nav">
    <div class="brand">${escapeHtml(config.brandName)}</div>
    <a class="cta" href="${escapeHtml(config.ctaHref)}">${escapeHtml(config.ctaLabel)}</a>
  </header>`
      : ''
  }

  <section class="scroll-track" id="track">
    <div class="sticky-stage">
      <canvas id="stage"></canvas>
      ${showOverlayCards ? '<div class="vignette"></div>\n      <div class="callout-layer" id="callouts"></div>' : ''}
    </div>
  </section>

  <div class="hud">
    <span id="pct">0%</span>
    <div class="bar"><div class="bar-fill" id="barFill"></div></div>
    <span>60FPS</span>
  </div>

  ${
    showBrandingNav || demoFooter
      ? `<footer class="footer">
    ${
      showBrandingNav
        ? `<h3>${escapeHtml(config.brandName)}</h3>
    <p>${escapeHtml(config.heroSubtitle)}</p>
    <a class="cta" href="${escapeHtml(config.ctaHref)}">${escapeHtml(config.ctaLabel)}</a>`
        : ''
    }
    ${demoFooter ? `<p style="margin-top:28px;font-size:11px;opacity:0.65;">Built with V10 60FPS Scroll-Website Builder (Demo Export)</p>` : ''}
  </footer>`
      : ''
  }

<script>
(function(){
  const SOURCES = ${frameSourcesJson};
  const CHECKPOINTS = ${checkpointsJson};
  const LERP = ${Number(config.lerp || 0.12).toFixed(3)};
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const track = document.getElementById('track');
  const calloutRoot = document.getElementById('callouts');
  const pctEl = document.getElementById('pct');
  const barFill = document.getElementById('barFill');

  const imgs = new Array(SOURCES.length);
  let loadedCount = 0;

  if (calloutRoot) {
    CHECKPOINTS.forEach((cp, idx) => {
      const el = document.createElement('div');
      el.className = 'callout pos-' + (cp.position || 'left');
      el.dataset.idx = idx;
      el.innerHTML =
        '<div class="badge">' + (cp.badge || '') + '</div>' +
        '<h2>' + (cp.title || '') + '</h2>' +
        '<p>' + (cp.description || '') + '</p>' +
        (cp.specValue ? '<div class="spec"><span class="spec-val">' + cp.specValue + '</span><span class="spec-lbl">' + (cp.specLabel || '') + '</span></div>' : '');
      calloutRoot.appendChild(el);
    });
  }
  const calloutEls = calloutRoot ? Array.from(calloutRoot.children) : [];

  function drawFrame(index) {
    const img = imgs[index];
    if (!img || !img.complete || !img.naturalWidth) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  SOURCES.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      loadedCount++;
      if (i === 0) drawFrame(0);
    };
    img.src = src;
    imgs[i] = img;
  });

  let target = 0;
  let current = 0;
  let lastDrawn = -1;

  function onScroll() {
    const rect = track.getBoundingClientRect();
    const max = Math.max(1, track.offsetHeight - window.innerHeight);
    target = Math.max(0, Math.min(1, -rect.top / max));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => drawFrame(Math.max(0, lastDrawn)));

  function tick() {
    current += (target - current) * LERP;
    const pct = Math.round(current * 100);
    pctEl.textContent = pct + '%';
    barFill.style.width = (current * 100).toFixed(1) + '%';

    const idx = Math.min(SOURCES.length - 1, Math.max(0, Math.round(current * (SOURCES.length - 1))));
    if (idx !== lastDrawn && imgs[idx]?.complete) {
      drawFrame(idx);
      lastDrawn = idx;
    }

    const p100 = current * 100;
    CHECKPOINTS.forEach((cp, i) => {
      const active = p100 >= cp.startPct && p100 <= cp.endPct;
      if (calloutEls[i]) calloutEls[i].classList.toggle('active', active);
    });

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
</script>
</body>
</html>`;
}

function dataUrlToUint8(dataUrl) {
  const base64 = dataUrl.split(',')[1] || '';
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function buildScrollWebsiteZipBlob(config, frames, { demoFooter = false } = {}) {
  const files = {};
  const html = buildScrollWebsiteHtml(config, frames, { inlineDataUrls: false, demoFooter });
  files['index.html'] = strToU8(html);

  const frameExt = config.frameFormat === 'jpeg' ? 'jpg' : 'webp';
  frames.forEach((frame, idx) => {
    const name = `frames/frame_${String(idx + 1).padStart(4, '0')}.${frameExt}`;
    files[name] = dataUrlToUint8(frame.dataUrl);
  });

  files['manifest.json'] = strToU8(
    JSON.stringify(
      {
        generator: 'V10 60FPS Scroll-Website Builder',
        exportedAt: new Date().toISOString(),
        frameCount: frames.length,
        theme: config.theme,
        brandName: config.brandName,
        showOverlayCards: config.showOverlayCards !== false,
        showBrandingNav: config.showBrandingNav !== false,
        checkpoints: config.showOverlayCards === false ? [] : config.checkpoints,
      },
      null,
      2
    )
  );

  files['README.txt'] = strToU8(
    `V10 60FPS SCROLL-WEBSITE WHITE-LABEL BUNDLE\n` +
      `===========================================\n` +
      `Brand: ${config.brandName}\n` +
      `Frames: ${frames.length} WebP frames (./frames/frame_0001.webp .. frame_${String(frames.length).padStart(4, '0')}.webp)\n` +
      `Theme: ${config.theme}\n\n` +
      `DEPLOY IN 10 SECONDS ($0/mo hosting):\n` +
      `1. Unzip this folder.\n` +
      `2. Drag and drop the unzipped folder into Netlify Drop, Cloudflare Pages, or Vercel.\n` +
      `3. All frames and 60FPS Lerp scroll physics run 100% client-side with zero backend.\n`
  );

  const zipped = zipSync(files, { level: 1 });
  return new Blob([zipped], { type: 'application/zip' });
}
