/**
 * Director's Storyboard, 60FPS Animatic Interpolation & Multi-Model Motion-Prompt Engine
 * (Runway Gen-4, Google Veo, Kling 4.0, Luma) for V10 Storyboard & Animatic Studio.
 */

export const CAMERA_MOTIONS = [
  'Slow Dolly-In',
  'Pull-Back Reveal',
  'Orbital 360',
  'Crane Rise',
  'Macro Rack-Focus',
  'Static Tripod',
];

export const LENS_PRESETS = [
  '24mm Anamorphic',
  '35mm Master Prime',
  '50mm Cooke S7/i',
  '85mm Portrait Prime',
  '100mm Macro Probe',
];

export const ASPECT_RATIOS = [
  { id: '2.39:1', label: '2.39:1 CinemaScope', ratio: 2.39 },
  { id: '16:9', label: '16:9 Broadcast / CTV', ratio: 16 / 9 },
  { id: '9:16', label: '9:16 Reels / TikTok', ratio: 9 / 16 },
];

export const TARGET_RUNTIMES = [15, 30, 60];

export const AI_VIDEO_MODELS = [
  { id: 'runway', name: 'Runway Gen-4' },
  { id: 'veo', name: 'Google Veo' },
  { id: 'kling', name: 'Kling 4.0' },
  { id: 'luma', name: 'Luma' },
];

export function buildDefaultShots(sampleSrcs = []) {
  const s = (idx) => sampleSrcs[idx % Math.max(1, sampleSrcs.length)] || '';
  return [
    {
      id: 'shot-1',
      title: 'Opening Atmospheric Monolith',
      action: 'Warm golden key light sweeps across brushed obsidian architecture and liquid amber reflections in deep twilight haze.',
      camera: 'Slow Dolly-In',
      lens: '24mm Anamorphic',
      duration: 5.0,
      vo: 'Precision is never rushed. It is sculpted in silence.',
      sfx: 'Sub-bass swell · distant Geneva church bell',
      imageSrc: s(0),
    },
    {
      id: 'shot-2',
      title: 'Macro Mechanical Caliber Detail',
      action: 'Extreme close-up of interlocking titanium gearwork and sapphire bevels catching micro specular light arcs.',
      camera: 'Macro Rack-Focus',
      lens: '100mm Macro Probe',
      duration: 4.5,
      vo: 'Three hundred micro-components aligned to a single heartbeat.',
      sfx: 'Crisp horological escapement ticks · soft shimmer',
      imageSrc: s(1),
    },
    {
      id: 'shot-3',
      title: 'Sculptural Hero Orbit',
      action: 'Smooth 360-degree pedestal orbit around the flagship centerpiece floating above dark volcanic basalt stone.',
      camera: 'Orbital 360',
      lens: '50mm Cooke S7/i',
      duration: 5.5,
      vo: 'Engineered for those who measure legacy in decades.',
      sfx: 'Orchestral cello riser · velvet air whoosh',
      imageSrc: s(2),
    },
    {
      id: 'shot-4',
      title: 'Architectural Sanctuary Reveal',
      action: 'Wide crane elevation gliding past travertine columns overlooking an illuminated coastal skyline at dusk.',
      camera: 'Crane Rise',
      lens: '35mm Master Prime',
      duration: 5.0,
      vo: 'From private ateliers in Geneva to every horizon on earth.',
      sfx: 'Warm analog synth pad · soft ocean breeze',
      imageSrc: s(3),
    },
    {
      id: 'shot-5',
      title: 'Tactile Craftsmanship Silhouette',
      action: 'Slow pull-back revealing dramatic rim-lit metallic textures and hand-finished chamfered edges against obsidian.',
      camera: 'Pull-Back Reveal',
      lens: '85mm Portrait Prime',
      duration: 5.0,
      vo: 'Unmistakable presence. Zero compromise.',
      sfx: 'Deep percussive heartbeat · resonant chime',
      imageSrc: s(4),
    },
    {
      id: 'shot-6',
      title: 'Closing Hero Tableau',
      action: 'Locked tripod hero tableau holding crystal-clear focal geometry as champagne rim light softly settles.',
      camera: 'Static Tripod',
      lens: '50mm Cooke S7/i',
      duration: 5.0,
      vo: 'Maison Aurelia — Timeless Architecture.',
      sfx: 'Clean harmonic resolve · fade to silence',
      imageSrc: s(5),
    },
  ];
}

const GUARDRAIL_SUFFIX =
  'Strict commercial IP-safe output: zero embedded text, zero watermarks, zero third-party logos, zero UI overlays, pure photorealistic cinema footage.';

export function compileMotionPrompts(shot, aspectId = '2.39:1') {
  const cam = shot.camera || 'Slow Dolly-In';
  const lens = shot.lens || '50mm Cooke S7/i';
  const dur = Number(shot.duration || 5).toFixed(1);
  const action = (shot.action || shot.title || '').trim();

  return {
    runway: `[Runway Gen-4 | ${aspectId} | ${dur}s] Camera: ${cam} on ${lens}, stabilized 24fps cinema motion. Scene: ${action} Lighting: high-contrast editorial key light with natural film halation. ${GUARDRAIL_SUFFIX}`,
    veo: `Cinematic live-action commercial shot (${dur}s, ${aspectId}, ${lens}). Camera executes a silky ${cam.toLowerCase()} with physically accurate depth-of-field and micro-reflections. Visual choreography: ${action} Audio atmosphere hint: ${shot.sfx || 'minimalist luxury ambience'}. ${GUARDRAIL_SUFFIX}`,
    kling: `Masterpiece 4K commercial film frame, ${lens}, aspect ${aspectId}, duration ${dur}s. Controlled ${cam} camera trajectory, smooth physical light parallax, rich obsidian & champagne color grade. Action: ${action} Negative constraints: no text, no letters, no logos, no watermarks, no morphing artifacts. ${GUARDRAIL_SUFFIX}`,
    luma: `Seamless high-craft commercial shot in ${aspectId} (${dur}s): ${cam}, shot on ${lens}. ${action} Ultra-clean optical bokeh, steady exposure, zero flicker. ${GUARDRAIL_SUFFIX}`,
  };
}

export function formatSmpteTimecode(seconds, fps = 24) {
  const safe = Math.max(0, Number(seconds) || 0);
  const totalFrames = Math.floor(safe * fps);
  const frames = totalFrames % fps;
  const totalSec = Math.floor(safe);
  const secs = totalSec % 60;
  const mins = Math.floor(totalSec / 60) % 60;
  const hrs = Math.floor(totalSec / 3600);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

/**
 * Draws a single interpolated 60FPS animatic frame onto an HTML5 Canvas
 * based on shot camera motion and normalized progress t in [0..1].
 */
export function drawAnimaticFrame(ctx, width, height, { shot, shotIndex, totalShots, img, t = 0, aspectId = '2.39:1', currentTime = 0, totalDuration = 30, showSubtitles = true }) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#05070B';
  ctx.fillRect(0, 0, width, height);

  const aspectObj = ASPECT_RATIOS.find((a) => a.id === aspectId) || ASPECT_RATIOS[0];
  const targetRatio = aspectObj.ratio;

  // Compute safe cinema frame viewport inside canvas
  let frameW = width;
  let frameH = width / targetRatio;
  if (frameH > height) {
    frameH = height;
    frameW = height * targetRatio;
  }
  const fx = (width - frameW) / 2;
  const fy = (height - frameH) / 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, frameW, frameH);
  ctx.clip();

  // Compute interpolated camera transform from preset
  const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  let scale = 1.08;
  let panX = 0;
  let panY = 0;
  let blurPx = 0;

  switch (shot.camera) {
    case 'Slow Dolly-In':
      scale = 1.04 + ease * 0.16;
      break;
    case 'Pull-Back Reveal':
      scale = 1.24 - ease * 0.18;
      break;
    case 'Orbital 360':
      scale = 1.15;
      panX = Math.sin((ease - 0.5) * Math.PI) * frameW * 0.065;
      panY = Math.cos(ease * Math.PI) * frameH * 0.018;
      break;
    case 'Crane Rise':
      scale = 1.16;
      panY = (0.5 - ease) * frameH * 0.1;
      break;
    case 'Macro Rack-Focus':
      scale = 1.12 + ease * 0.06;
      blurPx = Math.max(0, (1 - Math.min(1, t * 2.2)) * 5.5);
      break;
    default: // Static Tripod
      scale = 1.04;
      break;
  }

  if (img && img.complete && img.naturalWidth > 0) {
    const coverScale = Math.max(frameW / img.naturalWidth, frameH / img.naturalHeight) * scale;
    const dw = img.naturalWidth * coverScale;
    const dh = img.naturalHeight * coverScale;
    const dx = fx + (frameW - dw) / 2 + panX;
    const dy = fy + (frameH - dh) / 2 + panY;
    if (blurPx > 0.2) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = 'none';
  } else {
    const grad = ctx.createLinearGradient(fx, fy, fx + frameW, fy + frameH);
    grad.addColorStop(0, '#141926');
    grad.addColorStop(1, '#080b12');
    ctx.fillStyle = grad;
    ctx.fillRect(fx, fy, frameW, frameH);
  }

  // Cinematic letterbox vignette
  const vig = ctx.createLinearGradient(0, fy, 0, fy + frameH);
  vig.addColorStop(0, 'rgba(0,0,0,0.45)');
  vig.addColorStop(0.25, 'rgba(0,0,0,0)');
  vig.addColorStop(0.7, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.78)');
  ctx.fillStyle = vig;
  ctx.fillRect(fx, fy, frameW, frameH);

  // Subtle rule-of-thirds camera guides
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(fx + frameW / 3, fy); ctx.lineTo(fx + frameW / 3, fy + frameH);
  ctx.moveTo(fx + (frameW * 2) / 3, fy); ctx.lineTo(fx + (frameW * 2) / 3, fy + frameH);
  ctx.moveTo(fx, fy + frameH / 3); ctx.lineTo(fx + frameW, fy + frameH / 3);
  ctx.moveTo(fx, fy + (frameH * 2) / 3); ctx.lineTo(fx + frameW, fy + (frameH * 2) / 3);
  ctx.stroke();

  // VO Subtitles overlay
  if (showSubtitles && shot.vo) {
    const subY = fy + frameH - Math.max(24, frameH * 0.085);
    ctx.font = `600 ${Math.max(13, Math.round(frameW * 0.02))}px Inter, system-ui, sans-serif`;
    const metrics = ctx.measureText(shot.vo);
    const padX = 18;
    const boxW = Math.min(frameW - 40, metrics.width + padX * 2);
    ctx.fillStyle = 'rgba(5,7,12,0.78)';
    ctx.fillRect(fx + (frameW - boxW) / 2, subY - 20, boxW, 30);
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shot.vo, fx + frameW / 2, subY - 5, frameW - 60);
  }

  ctx.restore();

  // Frame border
  ctx.strokeStyle = 'rgba(212,175,55,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(fx + 0.5, fy + 0.5, frameW - 1, frameH - 1);

  // Top HUD: Shot info + SMPTE Timecode
  ctx.fillStyle = 'rgba(7,9,15,0.85)';
  ctx.fillRect(14, 12, 290, 28);
  ctx.fillStyle = '#D4AF37';
  ctx.font = '800 11px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `SHOT ${String(shotIndex + 1).padStart(2, '0')}/${String(totalShots).padStart(2, '0')} · ${shot.camera.toUpperCase()}`,
    24,
    26
  );

  ctx.fillStyle = 'rgba(7,9,15,0.85)';
  ctx.fillRect(width - 246, 12, 232, 28);
  ctx.fillStyle = '#34D399';
  ctx.textAlign = 'right';
  ctx.fillText(
    `TC ${formatSmpteTimecode(currentTime)} / ${formatSmpteTimecode(totalDuration)}`,
    width - 24,
    26
  );
  ctx.textAlign = 'left';
}
