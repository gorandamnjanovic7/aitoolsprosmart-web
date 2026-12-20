/**
 * Director's Storyboard, 60FPS Animatic Interpolation, Broadcast Auto-Fit &
 * Multi-Model Motion-Prompt Engine (Runway Gen-4, Google Veo, Kling 4.0, Luma)
 * for V10 Director's Storyboard, Animatic & Motion-Prompt Studio.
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
  {
    id: '2.39:1',
    label: '2.39:1 CinemaScope',
    shortLabel: 'CinemaScope',
    promptDesc: '2.39:1 anamorphic CinemaScope widescreen framing',
    ratio: 2.39,
    canvasW: 960,
    canvasH: 470,
    exportW: 1920,
    exportH: 804,
  },
  {
    id: '16:9',
    label: '16:9 Broadcast / CTV',
    shortLabel: 'Broadcast 16:9',
    promptDesc: '16:9 broadcast cinema widescreen framing',
    ratio: 16 / 9,
    canvasW: 960,
    canvasH: 560,
    exportW: 1920,
    exportH: 1080,
  },
  {
    id: '9:16',
    label: '9:16 Reels / TikTok',
    shortLabel: 'Vertical 9:16',
    promptDesc: '9:16 vertical mobile Reels/TikTok portrait framing',
    ratio: 9 / 16,
    canvasW: 960,
    canvasH: 640,
    exportW: 1080,
    exportH: 1920,
  },
];

export function getAspectConfig(aspectId) {
  return ASPECT_RATIOS.find((a) => a.id === aspectId) || ASPECT_RATIOS[0];
}

export const TARGET_RUNTIMES = [15, 30, 60];

export const AI_VIDEO_MODELS = [
  { id: 'runway', name: 'Runway Gen-4' },
  { id: 'veo', name: 'Google Veo' },
  { id: 'kling', name: 'Kling 4.0' },
  { id: 'luma', name: 'Luma' },
];

export const DIRECTOR_PRESETS = [
  {
    id: 'horology',
    label: 'Swiss Horology Launch',
    shortLabel: 'Swiss Horology',
    tagline: '6-Shot CinemaScope Watch Commercial',
    projectTitle: 'MAISON AURELIA — GENEVA CHRONOGRAPH LAUNCH',
    aspectId: '2.39:1',
    targetRuntime: 30,
  },
  {
    id: 'aviation',
    label: 'Private Aviation & Superyacht Spot',
    shortLabel: 'Aviation & Yacht',
    tagline: '6-Shot 16:9 Executive Mobility Film',
    projectTitle: 'CLOUDLINE RESERVE — PRIVATE JET & YACHT CHARTER SPOT',
    aspectId: '16:9',
    targetRuntime: 30,
  },
  {
    id: 'architecture',
    label: 'Architectural Sanctuary Film',
    shortLabel: 'Architecture Film',
    tagline: '6-Shot 2.39:1 Coastal Villa & Design Reel',
    projectTitle: 'VILLA SOLSTICE — MEDITERRANEAN ARCHITECTURAL SANCTUARY',
    aspectId: '2.39:1',
    targetRuntime: 30,
  },
  {
    id: 'blank',
    label: 'Blank Storyboard — Upload Client Works',
    shortLabel: 'Blank Client Board',
    tagline: 'Zero Stock · Upload Your Own Frames',
    projectTitle: 'CLIENT COMMERCIAL TREATMENT — CUSTOM STORYBOARD',
    aspectId: '16:9',
    targetRuntime: 30,
    isBlank: true,
  },
];

export function buildDefaultShots(sampleSrcs = []) {
  const s = (idx) => sampleSrcs[idx % Math.max(1, sampleSrcs.length)] || '';
  return [
    {
      id: 'shot-1',
      title: 'Opening Atmospheric Monolith',
      action:
        'Warm golden key light sweeps across brushed obsidian architecture and liquid amber reflections in deep twilight haze.',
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
      action:
        'Extreme close-up of interlocking titanium gearwork and sapphire bevels catching micro specular light arcs.',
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
      action:
        'Smooth 360-degree pedestal orbit around the flagship centerpiece floating above dark volcanic basalt stone.',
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
      action:
        'Wide crane elevation gliding past travertine columns overlooking an illuminated coastal skyline at dusk.',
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
      action:
        'Slow pull-back revealing dramatic rim-lit metallic textures and hand-finished chamfered edges against obsidian.',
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
      action:
        'Locked tripod hero tableau holding crystal-clear focal geometry as champagne rim light softly settles.',
      camera: 'Static Tripod',
      lens: '50mm Cooke S7/i',
      duration: 5.0,
      vo: 'Maison Aurelia — Timeless Architecture.',
      sfx: 'Clean harmonic resolve · fade to silence',
      imageSrc: s(5),
    },
  ];
}

export function buildPresetStoryboard(presetId, pools = {}) {
  const pick = (arr, fallback, idx) => {
    const srcArr = Array.isArray(arr) && arr.length > 0 ? arr : Array.isArray(fallback) ? fallback : [];
    return srcArr[idx % Math.max(1, srcArr.length)] || '';
  };
  const fallback = pools.fallback || [];

  if (presetId === 'aviation') {
    const av = pools.aviation || fallback;
    return {
      presetId: 'aviation',
      projectTitle: 'CLOUDLINE RESERVE — PRIVATE JET & YACHT CHARTER SPOT',
      aspectId: '16:9',
      targetRuntime: 30,
      shots: [
        {
          id: 'shot-1',
          title: 'Private Hangar Twilight Reveal',
          action:
            'Low anamorphic dolly across wet tarmac as warm hangar doors open onto a gleaming long-range business jet silhouette.',
          camera: 'Slow Dolly-In',
          lens: '24mm Anamorphic',
          duration: 5.0,
          vo: 'Time is the only currency that cannot be minted twice.',
          sfx: 'Deep turbine hum · subtle sub-bass pulse',
          imageSrc: pick(av, fallback, 0),
        },
        {
          id: 'shot-2',
          title: 'Hand-Stitched Cabin Sanctuary',
          action:
            'Gentle rack-focus across supple cream leather, brushed titanium trim, and sunlit clouds gliding past oval cabin windows.',
          camera: 'Macro Rack-Focus',
          lens: '85mm Portrait Prime',
          duration: 5.0,
          vo: 'At forty-five thousand feet, silence becomes your boardroom.',
          sfx: 'Soft crystalline chime · pressurized whisper',
          imageSrc: pick(av, fallback, 1),
        },
        {
          id: 'shot-3',
          title: 'Mediterranean Superyacht Approach',
          action:
            'Sweeping aerial crane descent toward a matte-obsidian superyacht anchored off a sunlit limestone cove.',
          camera: 'Crane Rise',
          lens: '35mm Master Prime',
          duration: 5.5,
          vo: 'Seamless transfer from private runway to open horizon.',
          sfx: 'Gentle Mediterranean swell · warm strings',
          imageSrc: pick(av, fallback, 2),
        },
        {
          id: 'shot-4',
          title: 'Teak Deck Sunset Orbit',
          action:
            'Fluid 360-degree orbit across polished teak decking and champagne crystal catching amber dusk reflections.',
          camera: 'Orbital 360',
          lens: '50mm Cooke S7/i',
          duration: 5.0,
          vo: 'Every coordinate curated hours before you arrive.',
          sfx: 'Velvet atmospheric pad · soft sea air',
          imageSrc: pick(av, fallback, 3),
        },
        {
          id: 'shot-5',
          title: 'Night Skyline Pull-Back',
          action:
            'Controlled pull-back framing the illuminated vessel and coastal cliffs glowing beneath a deep indigo twilight sky.',
          camera: 'Pull-Back Reveal',
          lens: '35mm Master Prime',
          duration: 4.5,
          vo: 'No terminals. No queues. Only pure sovereign mobility.',
          sfx: 'Low orchestral brass swell · heartbeat fade',
          imageSrc: pick(av, fallback, 4),
        },
        {
          id: 'shot-6',
          title: 'Closing Fleet Signature Frame',
          action:
            'Locked tripod twilight tableau balancing horizon line, warm cabin glow, and tranquil mirror-flat sea.',
          camera: 'Static Tripod',
          lens: '50mm Cooke S7/i',
          duration: 5.0,
          vo: 'Cloudline Reserve — Beyond First Class.',
          sfx: 'Resonant piano chord · clean silence',
          imageSrc: pick(av, fallback, 5),
        },
      ],
    };
  }

  if (presetId === 'architecture') {
    const arch = pools.architecture || fallback;
    return {
      presetId: 'architecture',
      projectTitle: 'VILLA SOLSTICE — MEDITERRANEAN ARCHITECTURAL SANCTUARY',
      aspectId: '2.39:1',
      targetRuntime: 30,
      shots: [
        {
          id: 'shot-1',
          title: 'Cantilevered Cliffside Opening',
          action:
            'Slow CinemaScope dolly forward toward monolithic travertine walls floating above a misty sapphire coastline at dawn.',
          camera: 'Slow Dolly-In',
          lens: '24mm Anamorphic',
          duration: 5.5,
          vo: 'Architecture is frozen light carved into stone and horizon.',
          sfx: 'Distant coastal wind · warm cello drone',
          imageSrc: pick(arch, fallback, 0),
        },
        {
          id: 'shot-2',
          title: 'Infinity Pool Mirror Reflection',
          action:
            'Smooth upward crane rise over glass-still infinity water reflecting sculptural arches and morning gold.',
          camera: 'Crane Rise',
          lens: '35mm Master Prime',
          duration: 5.0,
          vo: 'Where interior calm dissolves seamlessly into open sea.',
          sfx: 'Delicate water ripple · airy harmonic swell',
          imageSrc: pick(arch, fallback, 1),
        },
        {
          id: 'shot-3',
          title: 'Sculptural Stone & Bronze Detail',
          action:
            'Intimate macro rack-focus gliding across honed limestone grain, smoked oak slats, and aged bronze hardware.',
          camera: 'Macro Rack-Focus',
          lens: '100mm Macro Probe',
          duration: 4.5,
          vo: 'Every surface chosen to age with quiet permanence.',
          sfx: 'Tactile acoustic room tone · subtle chime',
          imageSrc: pick(arch, fallback, 2),
        },
        {
          id: 'shot-4',
          title: 'Double-Height Pavilion Orbit',
          action:
            'Graceful orbital glide inside a sunlit gallery atrium framed by floor-to-ceiling frameless glass.',
          camera: 'Orbital 360',
          lens: '35mm Master Prime',
          duration: 5.0,
          vo: 'Designed around the movement of the Mediterranean sun.',
          sfx: 'Minimalist acoustic arpeggio · soft reverb',
          imageSrc: pick(arch, fallback, 3),
        },
        {
          id: 'shot-5',
          title: 'Golden Hour Terrace Pull-Back',
          action:
            'Slow pull-back revealing glowing sunken lounge seating and sculptural olive trees bathed in amber twilight.',
          camera: 'Pull-Back Reveal',
          lens: '50mm Cooke S7/i',
          duration: 5.0,
          vo: 'A private sanctuary engineered for generations.',
          sfx: 'Warm analog strings · evening breeze',
          imageSrc: pick(arch, fallback, 4),
        },
        {
          id: 'shot-6',
          title: 'Dusk Architectural Monolith Lock',
          action:
            'Symmetrical locked-off twilight hero shot showcasing warm interior lanterns glowing against deep cobalt dusk.',
          camera: 'Static Tripod',
          lens: '24mm Anamorphic',
          duration: 5.0,
          vo: 'Villa Solstice — Private Collection.',
          sfx: 'Deep harmonic resolve · fade out',
          imageSrc: pick(arch, fallback, 5),
        },
      ],
    };
  }

  if (presetId === 'blank') {
    return {
      presetId: 'blank',
      projectTitle: 'CLIENT COMMERCIAL TREATMENT — CUSTOM STORYBOARD',
      aspectId: '16:9',
      targetRuntime: 30,
      shots: [
        {
          id: 'shot-1',
          title: 'Shot 01 — Opening Hook',
          action: 'Upload or drag & drop your opening frame, then describe the key visual movement and lighting.',
          camera: 'Slow Dolly-In',
          lens: '24mm Anamorphic',
          duration: 7.5,
          vo: 'Opening brand hook line.',
          sfx: 'Atmospheric riser',
          imageSrc: '',
        },
        {
          id: 'shot-2',
          title: 'Shot 02 — Hero Product / Detail',
          action: 'Upload or drag & drop your macro detail shot to showcase texture, craft, and focal hierarchy.',
          camera: 'Macro Rack-Focus',
          lens: '100mm Macro Probe',
          duration: 7.5,
          vo: 'Core craft and feature statement.',
          sfx: 'Crisp tactile sound cue',
          imageSrc: '',
        },
        {
          id: 'shot-3',
          title: 'Shot 03 — Lifestyle / Context Reveal',
          action: 'Upload or drag & drop your environment or lifestyle scene for wide cinematic pacing.',
          camera: 'Crane Rise',
          lens: '35mm Master Prime',
          duration: 7.5,
          vo: 'Aspirational story beat.',
          sfx: 'Orchestral lift',
          imageSrc: '',
        },
        {
          id: 'shot-4',
          title: 'Shot 04 — Closing Signature Frame',
          action: 'Upload or drag & drop your closing brand hero frame for final sign-off and CTA lock.',
          camera: 'Static Tripod',
          lens: '50mm Cooke S7/i',
          duration: 7.5,
          vo: 'Closing brand signature.',
          sfx: 'Clean harmonic resolve',
          imageSrc: '',
        },
      ],
    };
  }

  const horologyPool = pools.watches || fallback;
  return {
    presetId: 'horology',
    projectTitle: 'MAISON AURELIA — GENEVA CHRONOGRAPH LAUNCH',
    aspectId: '2.39:1',
    targetRuntime: 30,
    shots: buildDefaultShots(horologyPool),
  };
}

/**
 * Proportionally scales all shot durations to 1 decimal place (0.1s precision)
 * so the total duration equals `targetRuntime` (15.0s, 30.0s, or 60.0s) exactly.
 */
export function autoFitShotDurations(shots, targetRuntime = 30) {
  if (!Array.isArray(shots) || shots.length === 0) return shots || [];
  const targetTenths = Math.max(shots.length, Math.round(Number(targetRuntime || 30) * 10));
  const rawDurs = shots.map((sh) => Math.max(0.5, Number(sh.duration) || 3));
  const sumRaw = rawDurs.reduce((acc, v) => acc + v, 0) || shots.length;
  const minTenths = targetTenths >= shots.length * 5 ? 5 : 1;

  const tenths = rawDurs.map((d) => Math.max(minTenths, Math.round((d / sumRaw) * targetTenths)));
  let diff = targetTenths - tenths.reduce((acc, v) => acc + v, 0);

  let guard = 0;
  while (diff !== 0 && guard < 1000) {
    guard += 1;
    if (diff > 0) {
      // Add 0.1s to shots in order of largest fractional weight (preferring longer shots)
      const order = tenths
        .map((val, idx) => ({ idx, weight: rawDurs[idx] / sumRaw - val / targetTenths }))
        .sort((a, b) => b.weight - a.weight);
      for (const item of order) {
        if (diff <= 0) break;
        tenths[item.idx] += 1;
        diff -= 1;
      }
    } else {
      // Subtract 0.1s from shots that remain above minTenths
      const order = tenths
        .map((val, idx) => ({ idx, val, excess: val / targetTenths - rawDurs[idx] / sumRaw }))
        .filter((x) => x.val > minTenths)
        .sort((a, b) => b.excess - a.excess || b.val - a.val);
      if (order.length === 0) break;
      for (const item of order) {
        if (diff >= 0) break;
        if (tenths[item.idx] > minTenths) {
          tenths[item.idx] -= 1;
          diff += 1;
        }
      }
    }
  }

  return shots.map((sh, idx) => ({
    ...sh,
    duration: Number((tenths[idx] / 10).toFixed(1)),
  }));
}

const GUARDRAIL_SUFFIX =
  'Strict commercial IP-safe output: zero embedded text, zero watermarks, zero third-party logos, zero UI overlays, pure photorealistic cinema footage.';

export function compileMotionPrompts(shot, aspectId = '2.39:1') {
  const aspectCfg = getAspectConfig(aspectId);
  const cam = shot.camera || 'Slow Dolly-In';
  const lens = shot.lens || '50mm Cooke S7/i';
  const dur = Number(shot.duration || 5).toFixed(1);
  const action = (shot.action || shot.title || '').trim();
  const arFlag = `--ar ${aspectCfg.id}`;

  return {
    runway: `[Runway Gen-4 | ${aspectCfg.id} | ${dur}s] Camera: ${cam} on ${lens}, stabilized 24fps cinema motion, ${aspectCfg.promptDesc}. Scene: ${action} Lighting: high-contrast editorial key light with natural film halation. ${GUARDRAIL_SUFFIX} ${arFlag}`,
    veo: `Cinematic live-action commercial shot (${dur}s, ${aspectCfg.promptDesc}, ${lens}). Camera executes a silky ${cam.toLowerCase()} with physically accurate depth-of-field and micro-reflections. Visual choreography: ${action} Audio atmosphere hint: ${shot.sfx || 'minimalist luxury ambience'}. ${GUARDRAIL_SUFFIX} ${arFlag}`,
    kling: `Masterpiece 4K commercial film frame, ${lens}, ${aspectCfg.promptDesc} (${aspectCfg.id}), duration ${dur}s. Controlled ${cam} camera trajectory, smooth physical light parallax, rich obsidian & champagne color grade. Action: ${action} Negative constraints: no text, no letters, no logos, no watermarks, no morphing artifacts. ${GUARDRAIL_SUFFIX} ${arFlag}`,
    luma: `Seamless high-craft commercial shot in ${aspectCfg.promptDesc} (${dur}s): ${cam}, shot on ${lens}. ${action} Ultra-clean optical bokeh, steady exposure, zero flicker. ${GUARDRAIL_SUFFIX} ${arFlag}`,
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
 * Word-wraps text cleanly onto lines that fit strictly within `maxWidth` pixels
 * inside narrow 9:16 vertical frames as well as 16:9 and 2.39:1 widescreen frames.
 */
function wrapCanvasLines(ctx, text, maxWidth, maxLines = 3) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        // Hard-split oversized single token
        let slice = word;
        while (slice.length > 1 && ctx.measureText(`${slice}…`).width > maxWidth) {
          slice = slice.slice(0, -1);
        }
        lines.push(`${slice}…`);
        current = '';
      }
      if (lines.length >= maxLines - 1 && current) {
        // Remaining words go on final line (ellipsis if needed)
        const idx = words.indexOf(word);
        const tail = [current, ...words.slice(idx + 1)].join(' ').trim();
        let finalLine = tail;
        if (ctx.measureText(finalLine).width > maxWidth) {
          while (finalLine.length > 1 && ctx.measureText(`${finalLine}…`).width > maxWidth) {
            finalLine = finalLine.slice(0, -1);
          }
          finalLine = `${finalLine.trimEnd()}…`;
        }
        lines.push(finalLine);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * Draws a single interpolated 60FPS animatic frame onto an HTML5 Canvas
 * based on shot camera motion and normalized progress t in [0..1].
 * Mathematically clamps pan/zoom overscan so zero black gaps appear in 2.39:1, 16:9, or 9:16.
 */
export function drawAnimaticFrame(
  ctx,
  width,
  height,
  {
    shot,
    shotIndex,
    totalShots,
    img,
    t = 0,
    aspectId = '2.39:1',
    currentTime = 0,
    totalDuration = 30,
    showSubtitles = true,
    showHud = true,
    showGuides = true,
  }
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#05070B';
  ctx.fillRect(0, 0, width, height);

  const aspectObj = getAspectConfig(aspectId);
  const targetRatio = aspectObj.ratio;

  // Reserve a clean HUD bar at the top when showHud=true so HUD never covers 9:16 or 16:9 visuals
  const hudTop = showHud ? 44 : 0;
  const padX = showHud ? 16 : 0;
  const padBottom = showHud ? 14 : 0;
  const availW = Math.max(64, width - padX * 2);
  const availH = Math.max(64, height - hudTop - padBottom);

  let frameW = availW;
  let frameH = availW / targetRatio;
  if (frameH > availH) {
    frameH = availH;
    frameW = availH * targetRatio;
  }
  const fx = Math.round((width - frameW) / 2);
  const fy = Math.round(hudTop + (availH - frameH) / 2);
  frameW = Math.round(frameW);
  frameH = Math.round(frameH);

  // Subtle ambient pillarbox backdrop when 9:16 or 2.39:1 sits inside studio monitor
  if (showHud) {
    ctx.fillStyle = '#080B13';
    ctx.fillRect(0, 0, width, hudTop - 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, hudTop - 4);
    ctx.lineTo(width, hudTop - 4);
    ctx.stroke();

    if (aspectId === '9:16') {
      // Subtle vertical studio safe-area flank labels
      ctx.fillStyle = 'rgba(212,175,55,0.22)';
      ctx.font = '800 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('9:16 VERTICAL', fx / 2, fy + frameH / 2 - 10);
      ctx.fillStyle = 'rgba(148,163,184,0.35)';
      ctx.font = '700 10px monospace';
      ctx.fillText('REELS / TIKTOK', fx / 2, fy + frameH / 2 + 10);

      const rightMid = fx + frameW + (width - (fx + frameW)) / 2;
      ctx.fillStyle = 'rgba(52,211,153,0.25)';
      ctx.font = '800 11px monospace';
      ctx.fillText('1080 × 1920', rightMid, fy + frameH / 2 - 10);
      ctx.fillStyle = 'rgba(148,163,184,0.35)';
      ctx.font = '700 10px monospace';
      ctx.fillText('SAFE FRAME', rightMid, fy + frameH / 2 + 10);
      ctx.textAlign = 'left';
    }
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, frameW, frameH);
  ctx.clip();

  // Compute interpolated camera transform from preset
  const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  let scale = 1.08;
  let desiredPanX = 0;
  let desiredPanY = 0;
  let blurPx = 0;

  switch (shot.camera) {
    case 'Slow Dolly-In':
      scale = 1.04 + ease * 0.16;
      break;
    case 'Pull-Back Reveal':
      scale = 1.24 - ease * 0.18;
      break;
    case 'Orbital 360':
      scale = 1.2;
      desiredPanX = Math.sin((ease - 0.5) * Math.PI) * frameW * 0.075;
      desiredPanY = Math.cos(ease * Math.PI) * frameH * 0.024;
      break;
    case 'Crane Rise':
      scale = 1.2;
      desiredPanY = (0.5 - ease) * frameH * 0.085;
      break;
    case 'Macro Rack-Focus':
      scale = 1.12 + ease * 0.06;
      blurPx = Math.max(0, (1 - Math.min(1, t * 2.2)) * 5.0);
      break;
    default: // Static Tripod
      scale = 1.04;
      break;
  }

  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    // Guarantee overscan margin covers both blur kernel and pan travel (zero black cracks!)
    const blurPad = blurPx > 0.2 ? Math.ceil(blurPx * 2.6) : 0;
    const minCover = Math.max(
      (frameW + blurPad * 2) / img.naturalWidth,
      (frameH + blurPad * 2) / img.naturalHeight
    );
    const coverScale = minCover * scale;
    const dw = img.naturalWidth * coverScale;
    const dh = img.naturalHeight * coverScale;

    const maxPanX = Math.max(0, (dw - frameW) / 2 - blurPad);
    const maxPanY = Math.max(0, (dh - frameH) / 2 - blurPad);
    const panX = Math.max(-maxPanX, Math.min(maxPanX, desiredPanX));
    const panY = Math.max(-maxPanY, Math.min(maxPanY, desiredPanY));

    const dx = fx + (frameW - dw) / 2 + panX;
    const dy = fy + (frameH - dh) / 2 + panY;

    if (blurPx > 0.2) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = 'none';
  } else {
    // Clean Studio Slate for Blank / Unassigned Client Shots
    const grad = ctx.createLinearGradient(fx, fy, fx + frameW, fy + frameH);
    grad.addColorStop(0, '#121826');
    grad.addColorStop(0.5, '#0b101b');
    grad.addColorStop(1, '#070a11');
    ctx.fillStyle = grad;
    ctx.fillRect(fx, fy, frameW, frameH);

    ctx.strokeStyle = 'rgba(212,175,55,0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(fx + 18, fy + 18, Math.max(10, frameW - 36), Math.max(10, frameH - 36));
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#D4AF37';
    ctx.font = `800 ${Math.max(11, Math.min(16, Math.round(frameW * 0.04)))}px monospace`;
    ctx.fillText(
      `SHOT ${String(shotIndex + 1).padStart(2, '0')} · ${aspectObj.id}`,
      fx + frameW / 2,
      fy + frameH / 2 - 14
    );
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `700 ${Math.max(10, Math.min(13, Math.round(frameW * 0.032)))}px Inter, system-ui, sans-serif`;
    ctx.fillText(
      'DROP OR UPLOAD CLIENT WORK HERE',
      fx + frameW / 2,
      fy + frameH / 2 + 12,
      Math.max(80, frameW - 44)
    );
    ctx.textAlign = 'left';
  }

  // Cinematic top/bottom subtle vignette
  const vig = ctx.createLinearGradient(0, fy, 0, fy + frameH);
  vig.addColorStop(0, 'rgba(0,0,0,0.34)');
  vig.addColorStop(0.22, 'rgba(0,0,0,0)');
  vig.addColorStop(0.68, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.74)');
  ctx.fillStyle = vig;
  ctx.fillRect(fx, fy, frameW, frameH);

  // Subtle rule-of-thirds camera guides
  if (showGuides) {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(fx + frameW / 3, fy);
    ctx.lineTo(fx + frameW / 3, fy + frameH);
    ctx.moveTo(fx + (frameW * 2) / 3, fy);
    ctx.lineTo(fx + (frameW * 2) / 3, fy + frameH);
    ctx.moveTo(fx, fy + frameH / 3);
    ctx.lineTo(fx + frameW, fy + frameH / 3);
    ctx.moveTo(fx, fy + (frameH * 2) / 3);
    ctx.lineTo(fx + frameW, fy + (frameH * 2) / 3);
    ctx.stroke();
  }

  // Wrapped VO Subtitles overlay — strictly contained inside narrow 9:16 & widescreen frames
  if (showSubtitles && shot.vo && shot.vo.trim()) {
    const isVertical = aspectId === '9:16';
    const fontSize = Math.max(12, Math.min(18, Math.round(frameW * (isVertical ? 0.044 : 0.02))));
    const lineHeight = Math.round(fontSize * 1.38);
    ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;

    const padBoxX = isVertical ? 12 : 18;
    const padBoxY = 8;
    const maxTextW = Math.max(100, frameW - padBoxX * 2 - 20);
    const lines = wrapCanvasLines(ctx, shot.vo, maxTextW, 3);

    if (lines.length > 0) {
      const widest = lines.reduce((m, ln) => Math.max(m, ctx.measureText(ln).width), 0);
      const boxW = Math.min(frameW - 16, widest + padBoxX * 2);
      const boxH = lines.length * lineHeight + padBoxY * 2;
      const bottomMargin = Math.max(14, Math.round(frameH * (isVertical ? 0.08 : 0.055)));
      const boxX = fx + (frameW - boxW) / 2;
      const boxY = fy + frameH - bottomMargin - boxH;

      ctx.fillStyle = 'rgba(5,7,12,0.82)';
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW - 1, boxH - 1);

      ctx.fillStyle = '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach((ln, idx) => {
        const lineY = boxY + padBoxY + lineHeight * (idx + 0.5);
        ctx.fillText(ln, fx + frameW / 2, lineY, boxW - padBoxX);
      });
    }
  }

  ctx.restore();

  // Golden cinema frame border
  if (showHud) {
    ctx.strokeStyle = 'rgba(212,175,55,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(fx + 0.5, fy + 0.5, frameW - 1, frameH - 1);

    // Top HUD bar: Shot info + Aspect + SMPTE Timecode
    ctx.fillStyle = 'rgba(13,17,26,0.95)';
    ctx.fillRect(12, 7, 360, 26);
    ctx.strokeStyle = 'rgba(212,175,55,0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(12.5, 7.5, 359, 25);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '800 11px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `SHOT ${String(shotIndex + 1).padStart(2, '0')}/${String(totalShots).padStart(2, '0')} · ${shot.camera.toUpperCase()} · ${aspectObj.id}`,
      22,
      20,
      340
    );

    ctx.fillStyle = 'rgba(13,17,26,0.95)';
    ctx.fillRect(width - 252, 7, 240, 26);
    ctx.strokeStyle = 'rgba(52,211,153,0.3)';
    ctx.strokeRect(width - 251.5, 7.5, 239, 25);

    ctx.fillStyle = '#34D399';
    ctx.textAlign = 'right';
    ctx.fillText(
      `TC ${formatSmpteTimecode(currentTime)} / ${formatSmpteTimecode(totalDuration)}`,
      width - 22,
      20
    );
    ctx.textAlign = 'left';
  }
}
