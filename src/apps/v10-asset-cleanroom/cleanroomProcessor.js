import { strToU8, zipSync } from 'fflate';

export const ASPECT_PRESETS = {
  '16:9': { label: '4K UHD 3840×2160', short: '16:9', ratio: 16 / 9, hd: [1920, 1080], uhd: [3840, 2160], tag: '16x9' },
  '21:9': { label: 'Ultrawide 2560×1080', short: '21:9', ratio: 2560 / 1080, hd: [2560, 1080], uhd: [3440, 1440], tag: '21x9' },
  '9:16': { label: 'Reels/TikTok 1080×1920', short: '9:16', ratio: 9 / 16, hd: [1080, 1920], uhd: [2160, 3840], tag: '9x16' },
  '4:5': { label: 'Instagram 4:5 1080×1350', short: '4:5', ratio: 4 / 5, hd: [1080, 1350], uhd: [2160, 2700], tag: '4x5' },
  '1:1': { label: 'Square Master 2048×2048', short: '1:1', ratio: 1, hd: [1440, 1440], uhd: [2048, 2048], tag: '1x1' },
};

export const MATTE_COLORS = [
  { id: 'obsidian', label: 'Obsidian', bg: '#0B0C10', border: 'rgba(228,189,122,0.35)' },
  { id: 'ivory', label: 'Gallery Ivory', bg: '#F5F2EB', border: 'rgba(28,25,21,0.18)' },
  { id: 'sand', label: 'Warm Sand', bg: '#E6DDD0', border: 'rgba(120,96,64,0.25)' },
  { id: 'white', label: 'Pure White', bg: '#FFFFFF', border: 'rgba(15,15,15,0.14)' },
];

export function resolveOutputDims(aspectKey, qualityTier = 'hd') {
  const preset = ASPECT_PRESETS[aspectKey] || ASPECT_PRESETS['16:9'];
  return qualityTier === 'uhd' ? preset.uhd : preset.hd;
}

/**
 * Draws any image or video frame onto a clean sRGB target canvas using one of
 * the 3 V10 Cleanroom framing modes:
 *  - 'crop': Smart Center Crop with focal anchor X/Y
 *  - 'blur': Frosted Ambient Blur Fill
 *  - 'matte': Studio Matte Frame with optional hairline border
 */
export function drawCleanroomFrame(ctx, source, sw, sh, outW, outH, opts) {
  const {
    mode = 'crop',
    focalX = 0, // -0.5 to 0.5
    focalY = 0, // -0.5 to 0.5
    blurStrength = 34,
    blurDarken = 0.28,
    matteColor = '#0B0C10',
    matteBorderColor = 'rgba(228,189,122,0.35)',
    mattePaddingPct = 8,
    agencyBadgeEnabled = false,
    agencyBadgeText = '',
    showDemoStamp = false,
  } = opts;

  ctx.save();
  ctx.clearRect(0, 0, outW, outH);

  if (mode === 'crop') {
    const scale = Math.max(outW / sw, outH / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const extraX = dw - outW;
    const extraY = dh - outH;
    const dx = -(extraX / 2) - focalX * extraX;
    const dy = -(extraY / 2) - focalY * extraY;
    ctx.drawImage(source, dx, dy, dw, dh);
  } else if (mode === 'blur') {
    // 1. Ambient blurred cover background
    const bgScale = Math.max(outW / sw, outH / sh) * 1.12;
    const bgW = sw * bgScale;
    const bgH = sh * bgScale;
    ctx.save();
    ctx.filter = `blur(${Math.round((blurStrength / 1080) * Math.max(outW, outH))}px) saturate(118%)`;
    ctx.drawImage(source, (outW - bgW) / 2, (outH - bgH) / 2, bgW, bgH);
    ctx.restore();

    if (blurDarken > 0) {
      ctx.fillStyle = `rgba(6,8,12,${blurDarken.toFixed(2)})`;
      ctx.fillRect(0, 0, outW, outH);
    }

    // 2. Crisp uncropped foreground centered with subtle studio elevation shadow
    const fgScale = Math.min(outW / sw, outH / sh) * 0.94;
    const fgW = sw * fgScale;
    const fgH = sh * fgScale;
    const fx = (outW - fgW) / 2;
    const fy = (outH - fgH) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = Math.round(Math.min(outW, outH) * 0.045);
    ctx.shadowOffsetY = Math.round(Math.min(outW, outH) * 0.015);
    ctx.drawImage(source, fx, fy, fgW, fgH);
    ctx.restore();
  } else {
    // Studio Matte Frame
    ctx.fillStyle = matteColor;
    ctx.fillRect(0, 0, outW, outH);

    const pad = Math.round(Math.min(outW, outH) * ((mattePaddingPct || 8) / 100));
    const innerW = Math.max(64, outW - pad * 2);
    const innerH = Math.max(64, outH - pad * 2);
    const scale = Math.min(innerW / sw, innerH / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = (outW - dw) / 2;
    const dy = (outH - dh) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = Math.round(Math.min(outW, outH) * 0.025);
    ctx.drawImage(source, dx, dy, dw, dh);
    ctx.restore();

    // Fine hairline museum frame border
    ctx.strokeStyle = matteBorderColor;
    ctx.lineWidth = Math.max(1.5, Math.round(Math.min(outW, outH) * 0.0018));
    ctx.strokeRect(dx, dy, dw, dh);
  }

  if (agencyBadgeEnabled && agencyBadgeText) {
    const pad = Math.round(outW * 0.022);
    ctx.font = `700 ${Math.max(13, Math.round(outW * 0.0135))}px Inter, system-ui, sans-serif`;
    const txt = String(agencyBadgeText).trim().slice(0, 48);
    const tw = ctx.measureText(txt).width;
    ctx.fillStyle = 'rgba(9,11,16,0.74)';
    ctx.fillRect(pad, outH - pad * 2.3, tw + pad * 1.2, pad * 1.45);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(txt, pad * 1.6, outH - pad * 1.32);
  }

  if (showDemoStamp) {
    const pad = Math.round(outW * 0.02);
    ctx.font = `700 ${Math.max(13, Math.round(outW * 0.013))}px Inter, system-ui, sans-serif`;
    const txt = 'V10 CLEANROOM · DEMO';
    const tw = ctx.measureText(txt).width;
    ctx.fillStyle = 'rgba(9,11,16,0.72)';
    ctx.fillRect(outW - tw - pad * 2, outH - pad * 2.2, tw + pad * 1.2, pad * 1.4);
    ctx.fillStyle = '#34d399';
    ctx.fillText(txt, outW - tw - pad * 1.4, outH - pad * 1.25);
  }

  ctx.restore();
}

export function buildCleanFilename(prefix, index, padDigits, aspectKey, includeAspect, ext) {
  const safePrefix = String(prefix || 'V10_CLEAN_').replace(/[^a-zA-Z0-9_-]/g, '_');
  const num = String(index).padStart(Math.max(1, padDigits), '0');
  const aspectTag = includeAspect ? `_${(ASPECT_PRESETS[aspectKey]?.tag || '16x9')}` : '';
  return `${safePrefix}${num}${aspectTag}.${ext}`;
}

export async function processImageCleanroom(objectUrl, opts) {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Image decode failed'));
    el.src = objectUrl;
  });

  const [outW, outH] = resolveOutputDims(opts.aspect, opts.qualityTier);
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', { colorSpace: 'srgb' });

  drawCleanroomFrame(ctx, img, img.naturalWidth || outW, img.naturalHeight || outH, outW, outH, opts);

  const fmt = opts.imageFormat || 'webp';
  const mime = fmt === 'png' ? 'image/png' : fmt === 'jpeg' ? 'image/jpeg' : 'image/webp';
  const ext = fmt === 'jpeg' ? 'jpg' : fmt;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, opts.imageQuality || 0.94));
  if (!blob) throw new Error('Failed to encode clean image.');
  return { blob, ext, width: outW, height: outH };
}

/**
 * Re-encodes video frame-by-frame onto a clean sRGB Canvas via captureStream + MediaRecorder,
 * stripping all source container metadata / AI generator tags and conforming to exact target aspect.
 */
export async function processVideoCleanroom(objectUrl, opts, onProgress) {
  const video = document.createElement('video');
  video.crossOrigin = 'anonymous';
  video.muted = true;
  video.playsInline = true;
  video.src = objectUrl;

  await new Promise((resolve, reject) => {
    video.onloadedmetadata = resolve;
    video.onerror = () => reject(new Error('Video decode failed'));
  });

  const [targetW, targetH] = resolveOutputDims(opts.aspect, 'hd');
  // Cap live re-encode canvas at 1280px max dimension for reliable 30fps browser MediaRecorder encoding
  const scaleDown = Math.min(1, 1280 / Math.max(targetW, targetH));
  const outW = Math.round((targetW * scaleDown) / 2) * 2;
  const outH = Math.round((targetH * scaleDown) / 2) * 2;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', { colorSpace: 'srgb' });

  const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mimeType = mimeCandidates.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) || 'video/webm';

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: opts.videoBitrate || 6_000_000 });
  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const maxDur = Math.min(video.duration || 8, 20); // Cap at 20s per browser clip for safety
  let rafId = 0;

  return new Promise((resolve, reject) => {
    recorder.onstop = () => {
      cancelAnimationFrame(rafId);
      const blob = new Blob(chunks, { type: 'video/webm' });
      resolve({ blob, ext: 'webm', width: outW, height: outH });
    };
    recorder.onerror = (err) => {
      cancelAnimationFrame(rafId);
      reject(err);
    };

    const renderLoop = () => {
      if (video.paused || video.ended || video.currentTime >= maxDur) {
        if (recorder.state === 'recording') recorder.stop();
        return;
      }
      drawCleanroomFrame(ctx, video, video.videoWidth || outW, video.videoHeight || outH, outW, outH, opts);
      onProgress?.(Math.min(99, Math.round((video.currentTime / Math.max(0.2, maxDur)) * 100)));
      rafId = requestAnimationFrame(renderLoop);
    };

    video.currentTime = 0;
    recorder.start(100);
    video
      .play()
      .then(() => {
        rafId = requestAnimationFrame(renderLoop);
      })
      .catch(reject);

    video.onended = () => {
      onProgress?.(100);
      if (recorder.state === 'recording') recorder.stop();
    };
  });
}

export async function packageCleanroomZip(processedItems, settingsSummary) {
  const files = {};
  for (const item of processedItems) {
    if (!item.outputBlob) continue;
    const buf = new Uint8Array(await item.outputBlob.arrayBuffer());
    files[item.outputName] = buf;
  }

  files['cleanroom-audit-manifest.json'] = strToU8(
    JSON.stringify(
      {
        engine: 'V10 Studio Cleanroom & Batch Aspect Converter',
        processedAt: new Date().toISOString(),
        colorSpace: 'sRGB (ICC/EXIF/XMP/IPTC/C2PA Stripped)',
        settings: settingsSummary,
        files: processedItems.map((it) => ({
          originalName: it.name,
          cleanName: it.outputName,
          type: it.kind,
          outputDimensions: `${it.outW}x${it.outH}`,
          bytes: it.outputBlob?.size || 0,
        })),
      },
      null,
      2
    )
  );

  const zipped = zipSync(files, { level: 1 });
  return new Blob([zipped], { type: 'application/zip' });
}
