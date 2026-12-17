import { strToU8, zipSync } from 'fflate';
import { VectorPdfBuilder, imageUrlToPdfJpeg } from '../shared/vectorPdf';
import { drawAgencyPdfHeader } from '../shared/WhiteLabelAgencyBar';

// ============================================================================
// 6-CHANNEL LIVE UI SAFE-ZONE DEFINITIONS & DEAD ZONES
// ============================================================================
export const PREFLIGHT_CHANNELS = [
  {
    id: 'reels',
    shortName: 'Reels / TikTok 9:16',
    name: 'Instagram / TikTok 9:16 Reels',
    platform: 'Instagram · TikTok',
    aspectLabel: '9:16',
    w: 1080,
    h: 1920,
    filename: '01_Reels_TikTok_9x16_1080x1920.png',
    deadZones: [
      { id: 'top-bar', label: 'Top Tabs & Audio Bar', x: 0, y: 0, w: 1, h: 0.12 },
      { id: 'right-rail', label: 'Right-Rail Like / Share Icons', x: 0.82, y: 0.44, w: 0.18, h: 0.40 },
      { id: 'bottom-cta', label: 'Creator Handle, Caption & Sponsored CTA', x: 0, y: 0.74, w: 1, h: 0.26 },
    ],
  },
  {
    id: 'linkedin',
    shortName: 'LinkedIn 4:5 Feed',
    name: 'LinkedIn B2B Sponsored Feed 4:5',
    platform: 'LinkedIn B2B',
    aspectLabel: '4:5',
    w: 1080,
    h: 1350,
    filename: '02_LinkedIn_Sponsored_4x5_1080x1350.png',
    deadZones: [
      { id: 'li-header', label: 'Company Header & Promoted Tag', x: 0, y: 0, w: 1, h: 0.11 },
      { id: 'li-cta', label: 'Bottom Sponsored CTA & Reactions Strip', x: 0, y: 0.85, w: 1, h: 0.15 },
    ],
  },
  {
    id: 'youtube',
    shortName: 'YouTube 16:9 In-Stream',
    name: 'YouTube 16:9 In-Stream Ad',
    platform: 'YouTube CTV / Web',
    aspectLabel: '16:9',
    w: 1920,
    h: 1080,
    filename: '03_YouTube_InStream_16x9_1920x1080.png',
    deadZones: [
      { id: 'yt-badge', label: 'Channel & Sponsored Badge', x: 0, y: 0, w: 0.34, h: 0.15 },
      { id: 'yt-skip', label: 'Skip Ad Button Zone', x: 0.75, y: 0.68, w: 0.25, h: 0.20 },
      { id: 'yt-scrubber', label: 'Progress Scrubber & Player Controls', x: 0, y: 0.88, w: 1, h: 0.12 },
    ],
  },
  {
    id: 'saas_hero',
    shortName: 'MacBook Pro 16:10 Hero',
    name: 'MacBook Pro SaaS Hero 16:10',
    platform: 'Desktop Web Hero',
    aspectLabel: '16:10',
    w: 1920,
    h: 1200,
    filename: '04_MacBook_SaaS_Hero_16x10_1920x1200.png',
    deadZones: [
      { id: 'browser-nav', label: 'Browser Chrome & Site Nav Header', x: 0, y: 0, w: 1, h: 0.14 },
      { id: 'fold-line', label: 'Below-the-Fold Cutoff Zone', x: 0, y: 0.85, w: 1, h: 0.15 },
    ],
  },
  {
    id: 'dooh_billboard',
    shortName: 'City DOOH Billboard',
    name: 'City Digital OOH Billboard',
    platform: 'Street DOOH LED',
    aspectLabel: '21:9',
    w: 2560,
    h: 1080,
    filename: '05_City_DOOH_Billboard_2560x1080.png',
    deadZones: [
      { id: 'bezel-top', label: 'Top Architectural Bezel Frame', x: 0, y: 0, w: 1, h: 0.08 },
      { id: 'bezel-bottom', label: 'Bottom Street Bezel & Structure', x: 0, y: 0.92, w: 1, h: 0.08 },
      { id: 'bezel-left', label: 'Left Bezel Edge', x: 0, y: 0, w: 0.05, h: 1 },
      { id: 'bezel-right', label: 'Right Bezel Edge', x: 0.95, y: 0, w: 0.05, h: 1 },
    ],
  },
  {
    id: 'meta_feed',
    shortName: 'Meta / IG 1:1 Feed',
    name: 'Meta / Instagram 1:1 Feed Ad',
    platform: 'Meta Feed',
    aspectLabel: '1:1',
    w: 1080,
    h: 1080,
    filename: '06_Meta_IG_Feed_1x1_1080x1080.png',
    deadZones: [
      { id: 'meta-top', label: 'Sponsored Profile Header', x: 0, y: 0, w: 1, h: 0.10 },
      { id: 'meta-bottom', label: 'Shop Now CTA Strip & Reactions', x: 0, y: 0.85, w: 1, h: 0.15 },
    ],
  },
];

// ============================================================================
// DEFAULT ROI BOXES (Normalized 0..1)
// ============================================================================
export const DEFAULT_ROIS = [
  { id: 'headline', label: 'Headline', color: '#F59E0B', enabled: true, x: 0.06, y: 0.19, w: 0.44, h: 0.24, targetPct: 10 },
  { id: 'hero', label: 'Hero / Subject', color: '#22D3EE', enabled: true, x: 0.52, y: 0.14, w: 0.42, h: 0.72, targetPct: 22 },
  { id: 'cta', label: 'CTA', color: '#10B981', enabled: true, x: 0.06, y: 0.67, w: 0.30, h: 0.14, targetPct: 6 },
  { id: 'logo', label: 'Brand Logo', color: '#A78BFA', enabled: true, x: 0.06, y: 0.06, w: 0.24, h: 0.09, targetPct: 4 },
];

export const BUILTIN_SAMPLE_CREATIVES = [
  { id: 'procedural-horology', label: 'Luxury Launch Ad (Instant)', type: 'procedural', accent: '#D4AF37' },
  { id: 'watches', label: 'Haute Horology', type: 'url', src: '/web/watches/preview.webp', accent: '#D4AF37' },
  { id: 'exotic-auto', label: 'Supercar Key-Art', type: 'url', src: '/v8_LL/ll_1.webp', accent: '#EF4444' },
  { id: 'superyachts', label: 'Superyacht Charter', type: 'url', src: '/yachts/1.webp', accent: '#38BDF8' },
  { id: 'culinary', label: 'Michelin Tasting', type: 'url', src: '/v8_hrana/h_4.webp', accent: '#F59E0B' },
  { id: 'architecture', label: 'Sky Penthouse', type: 'url', src: '/vile/1.webp', accent: '#10B981' },
];

// ============================================================================
// THERMAL EYE-TRACKING LUT (256-ENTRY RGBA)
// ============================================================================
const THERMAL_STOPS = [
  { t: 0.00, r: 8,   g: 12,  b: 38,  a: 0   },
  { t: 0.14, r: 16,  g: 46,  b: 148, a: 72  },
  { t: 0.30, r: 6,   g: 182, b: 212, a: 148 },
  { t: 0.48, r: 16,  g: 218, b: 122, a: 185 },
  { t: 0.66, r: 250, g: 204, b: 21,  a: 216 },
  { t: 0.84, r: 249, g: 115, b: 22,  a: 238 },
  { t: 0.95, r: 239, g: 42,  b: 42,  a: 248 },
  { t: 1.00, r: 255, g: 244, b: 224, a: 255 },
];

const THERMAL_LUT = (() => {
  const lut = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i += 1) {
    const t = i / 255;
    let s0 = THERMAL_STOPS[0];
    let s1 = THERMAL_STOPS[THERMAL_STOPS.length - 1];
    for (let k = 0; k < THERMAL_STOPS.length - 1; k += 1) {
      if (t >= THERMAL_STOPS[k].t && t <= THERMAL_STOPS[k + 1].t) {
        s0 = THERMAL_STOPS[k];
        s1 = THERMAL_STOPS[k + 1];
        break;
      }
    }
    const span = Math.max(0.0001, s1.t - s0.t);
    const f = Math.max(0, Math.min(1, (t - s0.t) / span));
    lut[i * 4] = Math.round(s0.r + (s1.r - s0.r) * f);
    lut[i * 4 + 1] = Math.round(s0.g + (s1.g - s0.g) * f);
    lut[i * 4 + 2] = Math.round(s0.b + (s1.b - s0.b) * f);
    lut[i * 4 + 3] = Math.round(s0.a + (s1.a - s0.a) * f);
  }
  return lut;
})();

// ============================================================================
// CORE PERCEPTUAL SALIENCY ALGORITHM (Shared between Blob Worker & Fallback)
// ============================================================================
function computePerceptualSaliencyCore(rgba, width, height) {
  const n = width * height;
  const L = new Float32Array(n);
  const RG = new Float32Array(n);
  const BY = new Float32Array(n);
  const SAT = new Float32Array(n);

  let meanL = 0;
  let meanRG = 0;
  let meanBY = 0;

  // Color quantization bins (12 x 12 x 12) for top-6 dominant palette extraction
  const BIN_STEPS = 12;
  const binCounts = new Uint32Array(BIN_STEPS * BIN_STEPS * BIN_STEPS);
  const binSumR = new Float64Array(BIN_STEPS * BIN_STEPS * BIN_STEPS);
  const binSumG = new Float64Array(BIN_STEPS * BIN_STEPS * BIN_STEPS);
  const binSumB = new Float64Array(BIN_STEPS * BIN_STEPS * BIN_STEPS);

  for (let i = 0; i < n; i += 1) {
    const idx = i * 4;
    const r = rgba[idx] / 255;
    const g = rgba[idx + 1] / 255;
    const b = rgba[idx + 2] / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const rg = r - g;
    const by = b - (r + g) * 0.5;
    const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
    const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);

    L[i] = lum;
    RG[i] = rg;
    BY[i] = by;
    SAT[i] = maxC - minC;

    meanL += lum;
    meanRG += rg;
    meanBY += by;

    const br = Math.min(BIN_STEPS - 1, Math.floor(r * BIN_STEPS));
    const bg = Math.min(BIN_STEPS - 1, Math.floor(g * BIN_STEPS));
    const bb = Math.min(BIN_STEPS - 1, Math.floor(b * BIN_STEPS));
    const bIdx = (br * BIN_STEPS + bg) * BIN_STEPS + bb;
    binCounts[bIdx] += 1;
    binSumR[bIdx] += rgba[idx];
    binSumG[bIdx] += rgba[idx + 1];
    binSumB[bIdx] += rgba[idx + 2];
  }

  meanL /= n;
  meanRG /= n;
  meanBY /= n;

  // Fast separable 1D box blur helper
  const boxBlur = (src, w, h, radius) => {
    const r = Math.max(1, Math.round(radius));
    const tmp = new Float32Array(w * h);
    const dst = new Float32Array(w * h);
    const win = r * 2 + 1;

    // Horizontal pass
    for (let y = 0; y < h; y += 1) {
      const row = y * w;
      let acc = 0;
      for (let dx = -r; dx <= r; dx += 1) {
        const cx = dx < 0 ? 0 : dx >= w ? w - 1 : dx;
        acc += src[row + cx];
      }
      tmp[row] = acc / win;
      for (let x = 1; x < w; x += 1) {
        const addX = x + r >= w ? w - 1 : x + r;
        const subX = x - r - 1 < 0 ? 0 : x - r - 1;
        acc += src[row + addX] - src[row + subX];
        tmp[row + x] = acc / win;
      }
    }

    // Vertical pass
    for (let x = 0; x < w; x += 1) {
      let acc = 0;
      for (let dy = -r; dy <= r; dy += 1) {
        const cy = dy < 0 ? 0 : dy >= h ? h - 1 : dy;
        acc += tmp[cy * w + x];
      }
      dst[x] = acc / win;
      for (let y = 1; y < h; y += 1) {
        const addY = y + r >= h ? h - 1 : y + r;
        const subY = y - r - 1 < 0 ? 0 : y - r - 1;
        acc += tmp[addY * w + x] - tmp[subY * w + x];
        dst[y * w + x] = acc / win;
      }
    }
    return dst;
  };

  const minDim = Math.min(width, height);
  const rFine = Math.max(1, Math.round(minDim * 0.015));
  const rMed = Math.max(3, Math.round(minDim * 0.055));
  const rCoarse = Math.max(7, Math.round(minDim * 0.145));

  // Multi-scale center-surround luminance & color opponency
  const lFine = boxBlur(L, width, height, rFine);
  const lMed = boxBlur(L, width, height, rMed);
  const lCoarse = boxBlur(L, width, height, rCoarse);

  const rgFine = boxBlur(RG, width, height, rFine);
  const rgCoarse = boxBlur(RG, width, height, rCoarse);
  const byFine = boxBlur(BY, width, height, rFine);
  const byCoarse = boxBlur(BY, width, height, rCoarse);

  // Sobel edge / typography energy on lightly smoothed luminance
  const edges = new Float32Array(n);
  for (let y = 1; y < height - 1; y += 1) {
    const row = y * width;
    for (let x = 1; x < width - 1; x += 1) {
      const i = row + x;
      const tl = lFine[i - width - 1];
      const tc = lFine[i - width];
      const tr = lFine[i - width + 1];
      const ml = lFine[i - 1];
      const mr = lFine[i + 1];
      const bl = lFine[i + width - 1];
      const bc = lFine[i + width];
      const br = lFine[i + width + 1];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      edges[i] = Math.min(1.8, Math.sqrt(gx * gx + gy * gy));
    }
  }
  const edgeSmooth = boxBlur(edges, width, height, Math.max(2, Math.round(minDim * 0.032)));

  // Normalize individual feature maps before fusion
  const normalizeArr = (arr) => {
    let mx = 0.0001;
    for (let i = 0; i < arr.length; i += 1) {
      if (arr[i] > mx) mx = arr[i];
    }
    const out = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i += 1) out[i] = arr[i] / mx;
    return out;
  };

  const lumMapRaw = new Float32Array(n);
  const colMapRaw = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const dogL = Math.abs(lFine[i] - lMed[i]) * 0.55 + Math.abs(lFine[i] - lCoarse[i]) * 0.85 + Math.abs(lFine[i] - meanL) * 0.45;
    const dogC =
      Math.abs(rgFine[i] - rgCoarse[i]) * 0.95 +
      Math.abs(byFine[i] - byCoarse[i]) * 0.95 +
      Math.abs(rgFine[i] - meanRG) * 0.45 +
      Math.abs(byFine[i] - meanBY) * 0.45 +
      SAT[i] * 0.35;
    lumMapRaw[i] = dogL;
    colMapRaw[i] = dogC;
  }

  const lumNorm = normalizeArr(lumMapRaw);
  const colNorm = normalizeArr(colMapRaw);
  const edgeNorm = normalizeArr(edgeSmooth);

  // Fuse perceptual channels + First-3s human central/upper-third gaze prior
  const rawSaliency = new Float32Array(n);
  for (let y = 0; y < height; y += 1) {
    const ny = (y + 0.5) / height;
    const dy = (ny - 0.43) / 0.39;
    const row = y * width;
    for (let x = 0; x < width; x += 1) {
      const nx = (x + 0.5) / width;
      const dx = (nx - 0.50) / 0.42;
      const gazePrior = Math.exp(-0.5 * (dx * dx + dy * dy));
      const priorWeight = 0.66 + 0.34 * gazePrior;
      const i = row + x;
      const combined = lumNorm[i] * 0.36 + colNorm[i] * 0.34 + edgeNorm[i] * 0.30;
      rawSaliency[i] = combined * priorWeight;
    }
  }

  // Two-pass Gaussian-like perceptual smoothing for realistic fixation blobs
  const smooth1 = boxBlur(rawSaliency, width, height, Math.max(2, Math.round(minDim * 0.042)));
  const smooth2 = boxBlur(smooth1, width, height, Math.max(2, Math.round(minDim * 0.032)));

  // Robust percentile normalization (5th to 99.6th)
  const hist = new Uint32Array(256);
  let maxVal = 0.0001;
  for (let i = 0; i < n; i += 1) {
    if (smooth2[i] > maxVal) maxVal = smooth2[i];
  }
  for (let i = 0; i < n; i += 1) {
    const b = Math.min(255, Math.floor((smooth2[i] / maxVal) * 255));
    hist[b] += 1;
  }
  let cum = 0;
  let pLow = 0;
  let pHigh = maxVal;
  for (let b = 0; b < 256; b += 1) {
    cum += hist[b];
    if (cum >= n * 0.08 && pLow === 0) pLow = (b / 255) * maxVal;
    if (cum >= n * 0.996) {
      pHigh = (b / 255) * maxVal;
      break;
    }
  }
  const range = Math.max(0.0001, pHigh - pLow);
  const saliency = new Float32Array(n);
  let totalSal = 0;
  let hotPixels = 0;
  let midPixels = 0;
  let weightedX = 0;
  let weightedY = 0;

  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    for (let x = 0; x < width; x += 1) {
      const i = row + x;
      const v = Math.max(0, Math.min(1, (smooth2[i] - pLow) / range));
      const curved = Math.pow(v, 1.22);
      saliency[i] = curved;
      totalSal += curved;
      if (curved >= 0.58) hotPixels += 1;
      if (curved >= 0.30) midPixels += 1;
      weightedX += curved * ((x + 0.5) / width);
      weightedY += curved * ((y + 0.5) / height);
    }
  }

  const centroidX = totalSal > 0 ? weightedX / totalSal : 0.5;
  const centroidY = totalSal > 0 ? weightedY / totalSal : 0.5;

  // Extract Top 4 Saccade Fixation Peaks using Inhibition-of-Return (IOR)
  const working = new Float32Array(saliency);
  const peaks = [];
  const iorRadius = Math.max(10, Math.round(minDim * 0.19));
  const iorSq = iorRadius * iorRadius;

  for (let rank = 1; rank <= 4; rank += 1) {
    let bestIdx = -1;
    let bestVal = -1;
    for (let i = 0; i < n; i += 1) {
      if (working[i] > bestVal) {
        bestVal = working[i];
        bestIdx = i;
      }
    }
    if (bestIdx < 0 || bestVal <= 0.03) break;
    const px = bestIdx % width;
    const py = Math.floor(bestIdx / width);

    // Measure local attention mass inside fixation radius
    let localMass = 0;
    const y0 = Math.max(0, py - iorRadius);
    const y1 = Math.min(height - 1, py + iorRadius);
    const x0 = Math.max(0, px - iorRadius);
    const x1 = Math.min(width - 1, px + iorRadius);

    for (let yy = y0; yy <= y1; yy += 1) {
      const dy = yy - py;
      const row = yy * width;
      for (let xx = x0; xx <= x1; xx += 1) {
        const dx = xx - px;
        const d2 = dx * dx + dy * dy;
        if (d2 <= iorSq) {
          localMass += saliency[row + xx];
          // Smooth Gaussian inhibition of return
          const suppress = 1 - Math.exp(-d2 / (2 * (iorRadius * 0.55) * (iorRadius * 0.55)));
          working[row + xx] *= suppress * 0.18;
        }
      }
    }

    peaks.push({
      rank,
      x: (px + 0.5) / width,
      y: (py + 0.5) / height,
      intensity: Math.round(bestVal * 100),
      sharePct: totalSal > 0 ? Math.min(99, Math.round((localMass / totalSal) * 100)) : 25,
    });
  }

  // Visual Focus Score (0-100) & Clutter Index
  // High focus = concentrated attention mass in hot peaks, low mid-level sprawl
  const hotFrac = hotPixels / n;
  const midFrac = midPixels / n;
  const meanSal = totalSal / n;
  const concentration = 1 - Math.min(1, meanSal / 0.42);
  const sprawlPenalty = Math.max(0, midFrac - 0.36) * 55;
  const hotTightness = hotFrac >= 0.04 && hotFrac <= 0.24 ? 14 : hotFrac < 0.04 ? 6 : Math.max(0, 14 - (hotFrac - 0.24) * 40);
  const peakHierarchy = peaks.length >= 2 ? Math.min(12, Math.max(0, (peaks[0].intensity - peaks[peaks.length - 1].intensity) * 0.35)) : 8;

  const focusScore = Math.max(18, Math.min(98, Math.round(48 + concentration * 34 + hotTightness + peakHierarchy - sprawlPenalty)));
  const clutterIndex = focusScore >= 68 ? 'Focused' : focusScore >= 46 ? 'Balanced' : 'Cluttered';

  // Extract Top 6 Dominant Brand Swatches with perceptual color-distance deduplication
  const candidates = [];
  for (let b = 0; b < binCounts.length; b += 1) {
    const cnt = binCounts[b];
    if (cnt === 0) continue;
    candidates.push({
      cnt,
      r: Math.round(binSumR[b] / cnt),
      g: Math.round(binSumG[b] / cnt),
      b: Math.round(binSumB[b] / cnt),
    });
  }
  candidates.sort((a, b) => b.cnt - a.cnt);

  const selected = [];
  for (const c of candidates) {
    if (selected.length >= 6) break;
    const tooClose = selected.some((s) => {
      const dr = s.r - c.r;
      const dg = s.g - c.g;
      const db = s.b - c.b;
      return Math.sqrt(dr * dr + dg * dg + db * db) < 42;
    });
    if (!tooClose) selected.push({ ...c });
  }
  // If fewer than 6 distinct clusters, fill with next remaining bins
  if (selected.length < 6) {
    for (const c of candidates) {
      if (selected.length >= 6) break;
      const dup = selected.some((s) => Math.abs(s.r - c.r) + Math.abs(s.g - c.g) + Math.abs(s.b - c.b) < 16);
      if (!dup) selected.push({ ...c });
    }
  }

  const selTotal = selected.reduce((acc, s) => acc + s.cnt, 0) || 1;
  const palette = selected.map((s) => {
    const hex = `#${[s.r, s.g, s.b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    const cmyk = rgbToCmyk(s.r, s.g, s.b);
    return {
      hex,
      rgb: { r: s.r, g: s.g, b: s.b },
      rgbText: `rgb(${s.r}, ${s.g}, ${s.b})`,
      cmyk,
      cmykText: `${cmyk.c}/${cmyk.m}/${cmyk.y}/${cmyk.k}`,
      tac: cmyk.tac,
      tacWarning: cmyk.tac > 300,
      sharePct: Math.max(1, Math.round((s.cnt / selTotal) * 100)),
    };
  });

  return {
    gridW: width,
    gridH: height,
    saliency,
    peaks,
    focusScore,
    clutterIndex,
    centroid: { x: centroidX, y: centroidY },
    palette,
  };
}

export function rgbToCmyk(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const kRaw = 1 - Math.max(rn, gn, bn);
  if (kRaw >= 0.999) {
    return { c: 0, m: 0, y: 0, k: 100, tac: 100 };
  }
  // Rich-black print separation model (SWOP/FOGRA39 UCR approximation) so saturated dark shadows reflect realistic TAC
  const cPure = (1 - rn - kRaw) / (1 - kRaw);
  const mPure = (1 - gn - kRaw) / (1 - kRaw);
  const yPure = (1 - bn - kRaw) / (1 - kRaw);

  // Under-color addition in deep dark tones (mimics standard RGB->CMYK ICC profile ink buildup)
  const darkBoost = kRaw > 0.72 ? (kRaw - 0.72) * 0.92 : 0;
  const c = Math.min(100, Math.round((cPure + darkBoost * (0.78 + (1 - rn) * 0.2)) * 100));
  const m = Math.min(100, Math.round((mPure + darkBoost * (0.68 + (1 - gn) * 0.2)) * 100));
  const y = Math.min(100, Math.round((yPure + darkBoost * (0.66 + (1 - bn) * 0.2)) * 100));
  const k = Math.min(100, Math.round(kRaw * 100));
  const tac = c + m + y + k;
  return { c, m, y, k, tac };
}

// ============================================================================
// VITE-SAFE BLOB WEB WORKER WITH AUTOMATIC MAIN-THREAD FALLBACK
// ============================================================================
const WORKER_SCRIPT = `
self.onmessage = function(evt) {
  try {
    const { id, buffer, width, height } = evt.data;
    const rgba = new Uint8ClampedArray(buffer);
    const rgbToCmyk = ${rgbToCmyk.toString()};
    const compute = ${computePerceptualSaliencyCore.toString()};
    const result = compute(rgba, width, height);
    self.postMessage(
      {
        id,
        ok: true,
        gridW: result.gridW,
        gridH: result.gridH,
        saliencyBuffer: result.saliency.buffer,
        peaks: result.peaks,
        focusScore: result.focusScore,
        clutterIndex: result.clutterIndex,
        centroid: result.centroid,
        palette: result.palette,
      },
      [result.saliency.buffer]
    );
  } catch (err) {
    self.postMessage({ id: evt.data?.id, ok: false, error: err?.message || 'Worker error' });
  }
};
`;

let sharedWorker = null;
let sharedWorkerUrl = '';
let workerDisabled = false;
let jobSeq = 0;

function getSaliencyWorker() {
  if (workerDisabled || typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return null;
  }
  if (sharedWorker) return sharedWorker;
  try {
    const blob = new Blob([WORKER_SCRIPT], { type: 'application/javascript' });
    sharedWorkerUrl = URL.createObjectURL(blob);
    sharedWorker = new Worker(sharedWorkerUrl);
    return sharedWorker;
  } catch {
    workerDisabled = true;
    return null;
  }
}

export function disposeSaliencyWorker() {
  if (sharedWorker) {
    try {
      sharedWorker.terminate();
    } catch {
      // ignore
    }
    sharedWorker = null;
  }
  if (sharedWorkerUrl) {
    try {
      URL.revokeObjectURL(sharedWorkerUrl);
    } catch {
      // ignore
    }
    sharedWorkerUrl = '';
  }
}

export function analyzeCreativeImage(imgEl, maxGridDim = 220) {
  const srcW = imgEl?.naturalWidth || imgEl?.width || 1200;
  const srcH = imgEl?.naturalHeight || imgEl?.height || 800;
  const scale = Math.min(1, maxGridDim / Math.max(srcW, srcH));
  const gridW = Math.max(48, Math.round(srcW * scale));
  const gridH = Math.max(48, Math.round(srcH * scale));

  const off = document.createElement('canvas');
  off.width = gridW;
  off.height = gridH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(imgEl, 0, 0, gridW, gridH);
  const imageData = ctx.getImageData(0, 0, gridW, gridH);
  const t0 = performance.now();

  const runFallback = () => {
    const core = computePerceptualSaliencyCore(imageData.data, gridW, gridH);
    return {
      ...core,
      srcW,
      srcH,
      engineMode: 'Main-Thread Fallback',
      elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
    };
  };

  const worker = getSaliencyWorker();
  if (!worker) {
    return Promise.resolve(runFallback());
  }

  return new Promise((resolve) => {
    const id = ++jobSeq;
    let settled = false;
    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.removeEventListener('message', onMsg);
      worker.removeEventListener('error', onErr);
      resolve(runFallback());
    }, 5000);

    const onMsg = (evt) => {
      if (!evt.data || evt.data.id !== id) return;
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      worker.removeEventListener('message', onMsg);
      worker.removeEventListener('error', onErr);

      if (!evt.data.ok) {
        resolve(runFallback());
        return;
      }

      resolve({
        gridW: evt.data.gridW,
        gridH: evt.data.gridH,
        saliency: new Float32Array(evt.data.saliencyBuffer),
        peaks: evt.data.peaks,
        focusScore: evt.data.focusScore,
        clutterIndex: evt.data.clutterIndex,
        centroid: evt.data.centroid,
        palette: evt.data.palette,
        srcW,
        srcH,
        engineMode: 'Web Worker Thread',
        elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
      });
    };

    const onErr = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      workerDisabled = true;
      disposeSaliencyWorker();
      resolve(runFallback());
    };

    worker.addEventListener('message', onMsg);
    worker.addEventListener('error', onErr);

    try {
      const copyBuf = imageData.data.buffer.slice(0);
      worker.postMessage({ id, buffer: copyBuf, width: gridW, height: gridH }, [copyBuf]);
    } catch {
      settled = true;
      clearTimeout(timeout);
      worker.removeEventListener('message', onMsg);
      worker.removeEventListener('error', onErr);
      resolve(runFallback());
    }
  });
}

// ============================================================================
// ROI ATTENTION SHARE & AUTO-SNAP TO HOTSPOTS
// ============================================================================
export function computeRoiAttention(analysis, rois) {
  if (!analysis?.saliency || !analysis.gridW || !analysis.gridH) {
    return rois.map((r) => ({ ...r, sharePct: 0, peakScore: 0, status: 'LOW VISIBILITY', tip: 'Waiting for scan…' }));
  }

  const { saliency, gridW, gridH } = analysis;
  let totalSal = 0;
  for (let i = 0; i < saliency.length; i += 1) totalSal += saliency[i];
  if (totalSal <= 0.0001) totalSal = 1;

  return rois.map((roi) => {
    const x0 = Math.max(0, Math.min(gridW - 1, Math.floor(roi.x * gridW)));
    const y0 = Math.max(0, Math.min(gridH - 1, Math.floor(roi.y * gridH)));
    const x1 = Math.max(x0 + 1, Math.min(gridW, Math.ceil((roi.x + roi.w) * gridW)));
    const y1 = Math.max(y0 + 1, Math.min(gridH, Math.ceil((roi.y + roi.h) * gridH)));

    let sum = 0;
    let peak = 0;
    let count = 0;
    for (let y = y0; y < y1; y += 1) {
      const row = y * gridW;
      for (let x = x0; x < x1; x += 1) {
        const v = saliency[row + x];
        sum += v;
        if (v > peak) peak = v;
        count += 1;
      }
    }

    const sharePct = Math.min(100, Math.round((sum / totalSal) * 1000) / 10);
    const avgIntensity = count > 0 ? Math.round((sum / count) * 100) : 0;
    const peakScore = Math.round(peak * 100);
    const passes = sharePct >= (roi.targetPct || 8) || peakScore >= 64;

    let tip = 'Strong 3s gaze capture.';
    if (!passes) {
      if (roi.id === 'cta') tip = 'Boost CTA button contrast or surround negative space.';
      else if (roi.id === 'headline') tip = 'Increase headline weight/luminance contrast.';
      else if (roi.id === 'logo') tip = 'Increase logo scale or edge contrast in corner.';
      else tip = 'Lift subject lighting contrast against backdrop.';
    }

    return {
      ...roi,
      sharePct,
      avgIntensity,
      peakScore,
      status: passes ? 'PASS' : 'LOW VISIBILITY',
      tip,
    };
  });
}

export function autoSnapRoisToHotspots(analysis, currentRois) {
  const peaks = analysis?.peaks || [];
  if (!peaks.length) return currentRois;

  const clampBox = (cx, cy, w, h) => {
    const x = Math.max(0.02, Math.min(0.98 - w, cx - w / 2));
    const y = Math.max(0.02, Math.min(0.98 - h, cy - h / 2));
    return { x: Number(x.toFixed(3)), y: Number(y.toFixed(3)), w, h };
  };

  // Assign Peak #1 to Hero, upper peak to Headline, lower peak to CTA, remaining peak to Brand Logo
  const heroPeak = peaks[0];
  const rest = peaks.slice(1);
  const headPeak = [...rest].sort((a, b) => a.y - b.y)[0] || { x: 0.28, y: 0.26 };
  const ctaPeak = [...rest].sort((a, b) => b.y - a.y)[0] || { x: 0.24, y: 0.74 };
  const logoPeak = rest.find((p) => p !== headPeak && p !== ctaPeak) || { x: 0.16, y: 0.10 };

  return currentRois.map((roi) => {
    if (roi.id === 'hero') return { ...roi, ...clampBox(heroPeak.x, heroPeak.y, 0.38, 0.56) };
    if (roi.id === 'headline') return { ...roi, ...clampBox(headPeak.x, headPeak.y, 0.36, 0.20) };
    if (roi.id === 'cta') return { ...roi, ...clampBox(ctaPeak.x, ctaPeak.y, 0.28, 0.14) };
    if (roi.id === 'logo') return { ...roi, ...clampBox(logoPeak.x, logoPeak.y, 0.22, 0.11) };
    return roi;
  });
}

// ============================================================================
// SALIENCY-CENTERED CROP & 6-CHANNEL SAFE-ZONE COLLISION AUDIT
// ============================================================================
export function computeSaliencyCrop(srcW, srcH, dstW, dstH, focusNorm = { x: 0.5, y: 0.45 }) {
  const srcRatio = srcW / Math.max(1, srcH);
  const dstRatio = dstW / Math.max(1, dstH);

  let sw = srcW;
  let sh = srcH;
  let sx = 0;
  let sy = 0;

  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = Math.max(0, Math.min(srcW - sw, focusNorm.x * srcW - sw * 0.5));
  } else {
    sh = srcW / dstRatio;
    sy = Math.max(0, Math.min(srcH - sh, focusNorm.y * srcH - sh * 0.5));
  }

  return { sx, sy, sw, sh, srcW, srcH };
}

function rectsOverlap(a, b, minOverlapRatio = 0.12) {
  const x0 = Math.max(a.x, b.x);
  const y0 = Math.max(a.y, b.y);
  const x1 = Math.min(a.x + a.w, b.x + b.w);
  const y1 = Math.min(a.y + a.h, b.y + b.h);
  if (x1 <= x0 || y1 <= y0) return false;
  const interArea = (x1 - x0) * (y1 - y0);
  const aArea = Math.max(0.0001, a.w * a.h);
  return interArea / aArea >= minOverlapRatio;
}

export function evaluateChannelCollisions(analysis, rois, channel) {
  const srcW = analysis?.srcW || 1600;
  const srcH = analysis?.srcH || 1000;
  const focus = analysis?.peaks?.[0]
    ? { x: analysis.peaks[0].x * 0.65 + (analysis.centroid?.x ?? 0.5) * 0.35, y: analysis.peaks[0].y * 0.65 + (analysis.centroid?.y ?? 0.45) * 0.35 }
    : { x: 0.5, y: 0.45 };

  const crop = computeSaliencyCrop(srcW, srcH, channel.w, channel.h, focus);

  const mapPoint = (nx, ny) => ({
    x: (nx * srcW - crop.sx) / crop.sw,
    y: (ny * srcH - crop.sy) / crop.sh,
  });

  const warnings = [];
  const collidingPeaks = [];
  const collidingRois = [];

  // Check #1-#4 fixation peaks against platform UI dead zones
  for (const peak of analysis?.peaks || []) {
    const pt = mapPoint(peak.x, peak.y);
    if (pt.x < 0 || pt.x > 1 || pt.y < 0 || pt.y > 1) {
      if (peak.rank <= 2) {
        warnings.push(`Hotspot #${peak.rank} cropped outside ${channel.aspectLabel} frame.`);
      }
      continue;
    }
    for (const dz of channel.deadZones) {
      if (pt.x >= dz.x && pt.x <= dz.x + dz.w && pt.y >= dz.y && pt.y <= dz.y + dz.h) {
        collidingPeaks.push({ rank: peak.rank, zone: dz.label, x: pt.x, y: pt.y });
        warnings.push(`Hotspot #${peak.rank} overlaps "${dz.label}".`);
        break;
      }
    }
  }

  // Check enabled ROI boxes against platform UI dead zones
  for (const roi of rois.filter((r) => r.enabled)) {
    const p0 = mapPoint(roi.x, roi.y);
    const p1 = mapPoint(roi.x + roi.w, roi.y + roi.h);
    const cx0 = Math.max(0, Math.min(1, p0.x));
    const cy0 = Math.max(0, Math.min(1, p0.y));
    const cx1 = Math.max(0, Math.min(1, p1.x));
    const cy1 = Math.max(0, Math.min(1, p1.y));
    const mappedBox = { x: cx0, y: cy0, w: cx1 - cx0, h: cy1 - cy0 };
    if (mappedBox.w <= 0.01 || mappedBox.h <= 0.01) continue;

    for (const dz of channel.deadZones) {
      if (rectsOverlap(mappedBox, dz, 0.16)) {
        collidingRois.push({ id: roi.id, label: roi.label, zone: dz.label });
        warnings.push(`ROI "${roi.label}" sits under "${dz.label}".`);
        break;
      }
    }
  }

  return {
    channelId: channel.id,
    channelName: channel.name,
    shortName: channel.shortName,
    status: warnings.length > 0 ? 'COLLISION' : 'CLEAR',
    crop,
    warnings: [...new Set(warnings)],
    collidingPeaks,
    collidingRois,
  };
}

// ============================================================================
// PRODUCTION PRINT DPI SPECS
// ============================================================================
function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function computePrintSpecs(width, height) {
  const w = Math.max(1, Math.round(width || 1600));
  const h = Math.max(1, Math.round(height || 1000));
  const mp = (w * h) / 1_000_000;
  const g = gcd(w, h);
  let rx = Math.round(w / g);
  let ry = Math.round(h / g);
  if (rx > 32 || ry > 32) {
    const dec = w / h;
    if (Math.abs(dec - 16 / 9) < 0.04) { rx = 16; ry = 9; }
    else if (Math.abs(dec - 16 / 10) < 0.04) { rx = 16; ry = 10; }
    else if (Math.abs(dec - 4 / 5) < 0.04) { rx = 4; ry = 5; }
    else if (Math.abs(dec - 9 / 16) < 0.04) { rx = 9; ry = 16; }
    else if (Math.abs(dec - 21 / 9) < 0.06) { rx = 21; ry = 9; }
    else if (Math.abs(dec - 3 / 2) < 0.04) { rx = 3; ry = 2; }
    else { rx = Number(dec.toFixed(2)); ry = 1; }
  }

  const in300W = w / 300;
  const in300H = h / 300;
  const cm300W = in300W * 2.54;
  const cm300H = in300H * 2.54;

  const in150W = w / 150;
  const in150H = h / 150;
  const cm150W = in150W * 2.54;
  const cm150H = in150H * 2.54;

  const needsUltraMaster = cm300W < 42 || mp < 12;
  const tierLabel = mp >= 100
    ? '150MP Ultra-Print Master'
    : mp >= 8
    ? '4K+ Commercial Print Ready'
    : 'Digital / Web Campaign Master';

  return {
    width: w,
    height: h,
    mp: Number(mp.toFixed(2)),
    aspectRatio: `${rx}:${ry} (${(w / h).toFixed(2)})`,
    dpi300: {
      cm: `${cm300W.toFixed(1)} × ${cm300H.toFixed(1)} cm`,
      inches: `${in300W.toFixed(1)}" × ${in300H.toFixed(1)}"`,
      cmW: cm300W,
      cmH: cm300H,
    },
    dpi150: {
      cm: `${cm150W.toFixed(1)} × ${cm150H.toFixed(1)} cm`,
      inches: `${in150W.toFixed(1)}" × ${in150H.toFixed(1)}"`,
      cmW: cm150W,
      cmH: cm150H,
    },
    needsUltraMaster,
    tierLabel,
  };
}

// ============================================================================
// PROCEDURAL DEFAULT SAMPLE AD CREATIVE (Zero CORS, Instant First-Load Scan)
// ============================================================================
export function createDefaultSampleCreativeCanvas(w = 1600, h = 1000) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep obsidian studio backdrop
  const bg = ctx.createRadialGradient(w * 0.72, h * 0.48, 40, w * 0.65, h * 0.5, w * 0.75);
  bg.addColorStop(0, '#1B2538');
  bg.addColorStop(0.45, '#0C111C');
  bg.addColorStop(1, '#05070B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Cyan rim atmospheric halo behind hero object
  const glow = ctx.createRadialGradient(w * 0.73, h * 0.50, 20, w * 0.73, h * 0.50, w * 0.28);
  glow.addColorStop(0, 'rgba(34, 211, 238, 0.36)');
  glow.addColorStop(0.45, 'rgba(212, 175, 55, 0.16)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Sculpted Luxury Chronometer / Monolith Hero Subject (Right Half)
  const cx = w * 0.73;
  const cy = h * 0.50;
  const outerR = Math.min(w, h) * 0.30;

  // Watch strap top/bottom silhouette
  const strapGrad = ctx.createLinearGradient(cx - outerR * 0.4, 0, cx + outerR * 0.4, 0);
  strapGrad.addColorStop(0, '#0B0E14');
  strapGrad.addColorStop(0.5, '#1F2937');
  strapGrad.addColorStop(1, '#090C11');
  ctx.fillStyle = strapGrad;
  ctx.fillRect(cx - outerR * 0.36, cy - outerR * 1.42, outerR * 0.72, outerR * 2.84);

  // Outer brushed gold bezel
  const bezelGrad = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
  bezelGrad.addColorStop(0, '#FFF1C1');
  bezelGrad.addColorStop(0.32, '#D4AF37');
  bezelGrad.addColorStop(0.68, '#7A5A14');
  bezelGrad.addColorStop(1, '#F5D576');
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = bezelGrad;
  ctx.fill();

  // Inner smoked sapphire dial
  const dialR = outerR * 0.85;
  const dialGrad = ctx.createRadialGradient(cx - dialR * 0.25, cy - dialR * 0.25, 10, cx, cy, dialR);
  dialGrad.addColorStop(0, '#1E2A3D');
  dialGrad.addColorStop(0.6, '#0A0F1A');
  dialGrad.addColorStop(1, '#04060A');
  ctx.beginPath();
  ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
  ctx.fillStyle = dialGrad;
  ctx.fill();

  // Tourbillon cyan/gold mechanical core rings
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, dialR * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#F3D479';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, dialR * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  // Hour markers
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2;
    const r1 = dialR * (i % 3 === 0 ? 0.74 : 0.81);
    const r2 = dialR * 0.92;
    ctx.strokeStyle = i % 3 === 0 ? '#FFF3C4' : 'rgba(212, 175, 55, 0.75)';
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
    ctx.stroke();
  }

  // Luminous hands (10:10 luxury watch standard)
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - dialR * 0.46, cy - dialR * 0.30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + dialR * 0.62, cy - dialR * 0.38);
  ctx.stroke();

  // Crimson second hand accent
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + dialR * 0.32, cy + dialR * 0.68);
  ctx.stroke();

  // Specular sapphire reflection arc
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.ellipse(cx - dialR * 0.22, cy - dialR * 0.36, dialR * 0.56, dialR * 0.22, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Top-Left Brand Logo Lockup
  ctx.fillStyle = 'rgba(212, 175, 55, 0.16)';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2.5;
  ctx.fillRect(108, 76, 310, 56);
  ctx.strokeRect(108, 76, 310, 56);
  ctx.fillStyle = '#F5D576';
  ctx.font = '900 22px Inter, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('AURELIA  GENEVE', 136, 104);

  // Main Editorial Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 88px Georgia, "Times New Roman", serif';
  ctx.textBaseline = 'top';
  ctx.fillText('ZERO-G', 108, 224);
  ctx.fillStyle = '#F3D479';
  ctx.fillText('CALIBRE X', 108, 326);

  // Subheadline copy
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 28px Inter, system-ui, sans-serif';
  ctx.fillText('Swiss Grade-5 Titanium Tourbillon · 18 Pieces Worldwide', 108, 456);
  ctx.fillStyle = '#38BDF8';
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  ctx.fillText('LIMITED PRIVATE ALLOCATION  ·  GENEVA SALON', 108, 510);

  // High-Contrast CTA Pill Button
  const ctaX = 108;
  const ctaY = 676;
  const ctaW = 410;
  const ctaH = 92;
  ctx.beginPath();
  ctx.roundRect(ctaX, ctaY, ctaW, ctaH, 46);
  const ctaGrad = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY + ctaH);
  ctaGrad.addColorStop(0, '#F5D576');
  ctaGrad.addColorStop(1, '#D4AF37');
  ctx.fillStyle = ctaGrad;
  ctx.fill();
  ctx.fillStyle = '#07090E';
  ctx.font = '900 25px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RESERVE PRIVATE VIEWING →', ctaX + ctaW / 2, ctaY + ctaH / 2 + 1);
  ctx.textAlign = 'left';

  // Bottom fine spec footer
  ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillText('REF. AX-018  ·  SAPPHIRE MONOBLOC  ·  72H POWER RESERVE', 108, 868);

  return canvas;
}

// ============================================================================
// HEATMAP / SPOTLIGHT / FIXATION PATH CANVAS RENDERING
// ============================================================================
function buildHeatmapOffscreen(analysis) {
  const { gridW, gridH, saliency } = analysis;
  const hmCanvas = document.createElement('canvas');
  hmCanvas.width = gridW;
  hmCanvas.height = gridH;
  const hctx = hmCanvas.getContext('2d');
  const imgData = hctx.createImageData(gridW, gridH);
  const out = imgData.data;

  for (let i = 0; i < saliency.length; i += 1) {
    const idx = Math.max(0, Math.min(255, Math.round(saliency[i] * 255))) * 4;
    const o = i * 4;
    out[o] = THERMAL_LUT[idx];
    out[o + 1] = THERMAL_LUT[idx + 1];
    out[o + 2] = THERMAL_LUT[idx + 2];
    out[o + 3] = THERMAL_LUT[idx + 3];
  }
  hctx.putImageData(imgData, 0, 0);
  return hmCanvas;
}

function buildSpotlightMaskOffscreen(analysis, darkness = 0.78) {
  const { gridW, gridH, saliency } = analysis;
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = gridW;
  maskCanvas.height = gridH;
  const mctx = maskCanvas.getContext('2d');
  const imgData = mctx.createImageData(gridW, gridH);
  const out = imgData.data;

  for (let i = 0; i < saliency.length; i += 1) {
    // High saliency punches clear window through obsidian 75% fog-of-war
    const reveal = Math.max(0, Math.min(1, (saliency[i] - 0.16) / 0.56));
    const smoothReveal = reveal * reveal * (3 - 2 * reveal);
    const alpha = Math.round(255 * darkness * (1 - smoothReveal));
    const o = i * 4;
    out[o] = 5;
    out[o + 1] = 8;
    out[o + 2] = 14;
    out[o + 3] = alpha;
  }
  mctx.putImageData(imgData, 0, 0);
  return maskCanvas;
}

export function drawFixationOverlay(ctx, peaks, x, y, w, h, scaleFactor = 1) {
  if (!peaks || !peaks.length) return;
  ctx.save();

  // Saccade trajectory connectors (#1 -> #2 -> #3 -> #4)
  if (peaks.length > 1) {
    ctx.beginPath();
    peaks.forEach((p, idx) => {
      const px = x + p.x * w;
      const py = y + p.y * h;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = Math.max(2, 2.8 * scaleFactor);
    ctx.setLineDash([8 * scaleFactor, 6 * scaleFactor]);
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 8 * scaleFactor;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Direction arrowheads mid-segment
    for (let i = 0; i < peaks.length - 1; i += 1) {
      const x1 = x + peaks[i].x * w;
      const y1 = y + peaks[i].y * h;
      const x2 = x + peaks[i + 1].x * w;
      const y2 = y + peaks[i + 1].y * h;
      const mx = (x1 + x2) * 0.5;
      const my = (y1 + y2) * 0.5;
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const sz = 9 * scaleFactor;
      ctx.fillStyle = '#F5D576';
      ctx.beginPath();
      ctx.moveTo(mx + Math.cos(ang) * sz, my + Math.sin(ang) * sz);
      ctx.lineTo(mx + Math.cos(ang + 2.45) * sz, my + Math.sin(ang + 2.45) * sz);
      ctx.lineTo(mx + Math.cos(ang - 2.45) * sz, my + Math.sin(ang - 2.45) * sz);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Numbered fixation target circles
  const ringColors = ['#EF4444', '#F59E0B', '#22D3EE', '#A78BFA'];
  peaks.forEach((p, idx) => {
    const px = x + p.x * w;
    const py = y + p.y * h;
    const outerR = Math.max(16, (26 - idx * 2) * scaleFactor);
    const col = ringColors[idx] || '#22D3EE';

    // Outer halo ring
    ctx.beginPath();
    ctx.arc(px, py, outerR + 6 * scaleFactor, 0, Math.PI * 2);
    ctx.strokeStyle = `${col}88`;
    ctx.lineWidth = Math.max(1.5, 2 * scaleFactor);
    ctx.stroke();

    // Solid core badge
    ctx.beginPath();
    ctx.arc(px, py, outerR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(7, 10, 17, 0.88)';
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, 3 * scaleFactor);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(14 * scaleFactor)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`#${p.rank}`, px, py + 0.5);
  });

  ctx.restore();
}

export function renderVisualScanCanvas(canvas, imgSource, analysis, options = {}) {
  const {
    mode = 'thermal', // 'thermal' | 'spotlight' | 'fixation'
    opacity = 0.78,
    showFixationMarkers = true,
    crop = null,
    targetW = null,
    targetH = null,
  } = options;

  if (!canvas || !imgSource) return;
  const srcW = imgSource.naturalWidth || imgSource.width || 1600;
  const srcH = imgSource.naturalHeight || imgSource.height || 1000;
  const W = targetW || srcW;
  const H = targetH || srcH;

  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#07090F';
  ctx.fillRect(0, 0, W, H);

  if (crop) {
    ctx.drawImage(imgSource, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, W, H);
  } else {
    ctx.drawImage(imgSource, 0, 0, W, H);
  }

  if (!analysis?.saliency) return;

  const drawOverlayMapped = (overlayCanvas, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (crop) {
      const gx = (crop.sx / srcW) * analysis.gridW;
      const gy = (crop.sy / srcH) * analysis.gridH;
      const gw = (crop.sw / srcW) * analysis.gridW;
      const gh = (crop.sh / srcH) * analysis.gridH;
      ctx.drawImage(overlayCanvas, gx, gy, gw, gh, 0, 0, W, H);
    } else {
      ctx.drawImage(overlayCanvas, 0, 0, W, H);
    }
    ctx.restore();
  };

  const clampedOpacity = Math.max(0.05, Math.min(1, opacity));

  if (mode === 'thermal') {
    const hm = buildHeatmapOffscreen(analysis);
    drawOverlayMapped(hm, clampedOpacity);
  } else if (mode === 'spotlight') {
    const mask = buildSpotlightMaskOffscreen(analysis, Math.min(0.92, 0.75 * (0.4 + clampedOpacity * 0.6)));
    drawOverlayMapped(mask, 1);
    // Subtle cyan contour glow around peaks
    const hm = buildHeatmapOffscreen(analysis);
    drawOverlayMapped(hm, clampedOpacity * 0.22);
  } else if (mode === 'fixation') {
    const hm = buildHeatmapOffscreen(analysis);
    drawOverlayMapped(hm, clampedOpacity * 0.42);
  }

  if (showFixationMarkers || mode === 'fixation') {
    const scaleFactor = Math.max(0.65, Math.min(2.2, Math.min(W, H) / 720));
    if (crop) {
      const mappedPeaks = analysis.peaks
        .map((p) => ({
          ...p,
          x: (p.x * srcW - crop.sx) / crop.sw,
          y: (p.y * srcH - crop.sy) / crop.sh,
        }))
        .filter((p) => p.x >= 0.01 && p.x <= 0.99 && p.y >= 0.01 && p.y <= 0.99);
      drawFixationOverlay(ctx, mappedPeaks, 0, 0, W, H, scaleFactor);
    } else {
      drawFixationOverlay(ctx, analysis.peaks, 0, 0, W, H, scaleFactor);
    }
  }
}

// ============================================================================
// EXPORTER 1: 4K PRE-FLIGHT DIAGNOSTIC BOARD (3840 × 2160 PNG)
// ============================================================================
function drawSpecimenWatermark(ctx, W, H) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-0.34);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
  ctx.font = `900 ${Math.round(Math.min(W, H) * 0.058)}px Inter, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('V10 PRE-FLIGHT LAB · SPECIMEN PREVIEW', 0, -Math.round(H * 0.14));
  ctx.fillText('UNLOCK PRO FOR WHITE-LABEL EXPORT', 0, Math.round(H * 0.14));
  ctx.restore();
}

export async function render4KDiagnosticBoardCanvas({
  imageSource,
  analysis,
  roiMetrics,
  channelAudits,
  printSpecs,
  agencyBrand,
  creativeName = 'Campaign Creative',
  isProUnlocked = false,
}) {
  const W = 3840;
  const H = 2160;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const accent = agencyBrand?.enabled && agencyBrand?.accentColor ? agencyBrand.accentColor : '#D4AF37';
  const agencyTitle = agencyBrand?.enabled && agencyBrand?.agencyName
    ? agencyBrand.agencyName.toUpperCase()
    : 'V10 · AD PRE-FLIGHT & EYE-TRACKING LAB';
  const agencySub = agencyBrand?.enabled && agencyBrand?.tagline
    ? agencyBrand.tagline
    : 'Predictive 3-Second Attention Scan · Multi-Channel Safe-Zone & Print DPI Diagnostic';

  // Background
  ctx.fillStyle = '#07090F';
  ctx.fillRect(0, 0, W, H);

  // Header band
  ctx.fillStyle = '#0C111B';
  ctx.fillRect(0, 0, W, 176);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 172, W, 5);

  let headerTextX = 88;
  if (agencyBrand?.enabled && agencyBrand?.logoDataUrl) {
    try {
      const logoImg = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = agencyBrand.logoDataUrl;
      });
      ctx.drawImage(logoImg, 88, 36, 102, 102);
      headerTextX = 214;
    } catch {
      // ignore invalid logo
    }
  }

  ctx.fillStyle = accent;
  ctx.font = '900 28px Inter, system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(agencyTitle, headerTextX, 38);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 44px Inter, system-ui, sans-serif';
  ctx.fillText('4K AD PRE-FLIGHT & EYE-TRACKING DIAGNOSTIC BOARD', headerTextX, 78);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText(`${agencySub}  ·  Creative: ${creativeName}`, headerTextX, 134);

  // Header Right Metadata
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 26px Inter, system-ui, sans-serif';
  ctx.fillText(`FOCUS SCORE: ${analysis.focusScore}/100 (${analysis.clutterIndex.toUpperCase()})`, W - 88, 44);
  ctx.fillStyle = '#22D3EE';
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  ctx.fillText(`${printSpecs.width} × ${printSpecs.height} px · ${printSpecs.mp} MP · ${printSpecs.aspectRatio}`, W - 88, 86);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText(`ISSUED ${new Date().toISOString().slice(0, 10)} · ${isProUnlocked ? 'WHITE-LABEL PRO' : 'SPECIMEN EDITION'}`, W - 88, 126);
  ctx.textAlign = 'left';

  // Helper to draw fitted panel image
  const drawContainedCanvas = (srcCanvas, bx, by, bw, bh, title, badgeText, badgeColor) => {
    ctx.fillStyle = '#0D1320';
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 24px Inter, system-ui, sans-serif';
    ctx.fillText(title, bx + 28, by + 24);

    if (badgeText) {
      ctx.textAlign = 'right';
      ctx.fillStyle = badgeColor || '#22D3EE';
      ctx.font = '800 20px Inter, system-ui, sans-serif';
      ctx.fillText(badgeText, bx + bw - 28, by + 26);
      ctx.textAlign = 'left';
    }

    const pad = 24;
    const imgBoxX = bx + pad;
    const imgBoxY = by + 68;
    const imgBoxW = bw - pad * 2;
    const imgBoxH = bh - 92;

    ctx.fillStyle = '#05070C';
    ctx.fillRect(imgBoxX, imgBoxY, imgBoxW, imgBoxH);

    const ratio = Math.min(imgBoxW / srcCanvas.width, imgBoxH / srcCanvas.height);
    const dw = Math.round(srcCanvas.width * ratio);
    const dh = Math.round(srcCanvas.height * ratio);
    const dx = imgBoxX + Math.round((imgBoxW - dw) / 2);
    const dy = imgBoxY + Math.round((imgBoxH - dh) / 2);
    ctx.drawImage(srcCanvas, dx, dy, dw, dh);
    return { dx, dy, dw, dh };
  };

  // Render Thermal Heatmap + Fixation Path Canvas
  const thermalCanvas = document.createElement('canvas');
  renderVisualScanCanvas(thermalCanvas, imageSource, analysis, {
    mode: 'thermal',
    opacity: 0.78,
    showFixationMarkers: true,
    targetW: 1600,
    targetH: Math.max(600, Math.round(1600 * (analysis.srcH / Math.max(1, analysis.srcW)))),
  });

  // Render 3s Gaze Spotlight Canvas
  const spotlightCanvas = document.createElement('canvas');
  renderVisualScanCanvas(spotlightCanvas, imageSource, analysis, {
    mode: 'spotlight',
    opacity: 0.85,
    showFixationMarkers: false,
    targetW: 1200,
    targetH: Math.max(450, Math.round(1200 * (analysis.srcH / Math.max(1, analysis.srcW)))),
  });

  // Main Left Panel: Thermal Heatmap + #1-#4 Fixation Path + ROI Boxes
  const mainRect = drawContainedCanvas(
    thermalCanvas,
    88,
    218,
    1820,
    1220,
    '01 · THERMAL ATTENTION HEATMAP & #1→#4 SACCADE PATH',
    `Focus ${analysis.focusScore}/100 · ${analysis.clutterIndex}`,
    '#F59E0B'
  );

  // Draw active ROI boxes on top of main thermal visual
  for (const roi of roiMetrics.filter((r) => r.enabled)) {
    const rx = mainRect.dx + roi.x * mainRect.dw;
    const ry = mainRect.dy + roi.y * mainRect.dh;
    const rw = roi.w * mainRect.dw;
    const rh = roi.h * mainRect.dh;
    ctx.strokeStyle = roi.color;
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(7,10,17,0.88)';
    ctx.fillRect(rx, Math.max(mainRect.dy, ry - 36), Math.min(rw, 290), 34);
    ctx.fillStyle = roi.color;
    ctx.font = '800 18px Inter, system-ui, sans-serif';
    ctx.fillText(`${roi.label.toUpperCase()} · ${roi.sharePct}%`, rx + 10, Math.max(mainRect.dy, ry - 36) + 8);
  }

  // Upper-Right Panel: 3s Gaze Spotlight (75% Fog-of-War)
  drawContainedCanvas(
    spotlightCanvas,
    1948,
    218,
    1804,
    760,
    '02 · 3-SECOND GAZE SPOTLIGHT (75% FOG-OF-WAR)',
    'First-Glance Retention Proof',
    '#22D3EE'
  );

  // Mid-Right Panel: ROI Attention Breakdown & Print DPI
  const rxPanel = 1948;
  const ryPanel = 1012;
  const rwPanel = 1804;
  const rhPanel = 426;
  ctx.fillStyle = '#0D1320';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rxPanel, ryPanel, rwPanel, rhPanel, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 24px Inter, system-ui, sans-serif';
  ctx.fillText('03 · ROI ATTENTION CAPTURE & PRINT DPI TELEMETRY', rxPanel + 28, ryPanel + 24);

  // Left half of mid-right: 4 ROI cards
  roiMetrics.forEach((roi, idx) => {
    const rowY = ryPanel + 78 + idx * 80;
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.beginPath();
    ctx.roundRect(rxPanel + 28, rowY, 1020, 68, 12);
    ctx.fill();

    ctx.fillStyle = roi.color;
    ctx.fillRect(rxPanel + 28, rowY, 10, 68);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 22px Inter, system-ui, sans-serif';
    ctx.fillText(roi.label.toUpperCase(), rxPanel + 56, rowY + 12);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 17px Inter, system-ui, sans-serif';
    ctx.fillText(roi.tip, rxPanel + 56, rowY + 40);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 26px Inter, system-ui, sans-serif';
    ctx.fillText(`${roi.sharePct}%`, rxPanel + 835, rowY + 20);

    const pass = roi.status === 'PASS';
    ctx.fillStyle = pass ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.22)';
    ctx.beginPath();
    ctx.roundRect(rxPanel + 855, rowY + 14, 178, 40, 10);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = pass ? '#34D399' : '#FB7185';
    ctx.font = '900 17px Inter, system-ui, sans-serif';
    ctx.fillText(roi.status, rxPanel + 944, rowY + 26);
    ctx.textAlign = 'left';
  });

  // Right half of mid-right: Print DPI Box
  const dpiX = rxPanel + 1076;
  const dpiY = ryPanel + 78;
  ctx.fillStyle = 'rgba(212,175,55,0.08)';
  ctx.strokeStyle = 'rgba(212,175,55,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(dpiX, dpiY, 700, 314, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F5D576';
  ctx.font = '900 22px Inter, system-ui, sans-serif';
  ctx.fillText('PRODUCTION PRINT DPI SPECIFICATIONS', dpiX + 24, dpiY + 22);

  const dpiLines = [
    ['Resolution', `${printSpecs.width} × ${printSpecs.height} px (${printSpecs.mp} MP)`],
    ['Aspect Ratio', printSpecs.aspectRatio],
    ['Max Print @ 300 DPI', `${printSpecs.dpi300.cm}  (${printSpecs.dpi300.inches})`],
    ['Max Print @ 150 DPI', `${printSpecs.dpi150.cm}  (${printSpecs.dpi150.inches})`],
    ['Master Grade', printSpecs.tierLabel],
  ];
  dpiLines.forEach(([k, v], idx) => {
    const ly = dpiY + 72 + idx * 46;
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 19px Inter, system-ui, sans-serif';
    ctx.fillText(k, dpiX + 24, ly);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 20px Inter, system-ui, sans-serif';
    ctx.fillText(v, dpiX + 676, ly);
    ctx.textAlign = 'left';
  });

  // Bottom Row: Left = 6-Channel Safe-Zone Verdicts, Right = Top 6 HEX/CMYK Brand Swatches
  const botY = 1474;
  const botH = 610;

  // 6-Channel Verdicts Card
  ctx.fillStyle = '#0D1320';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(88, botY, 1820, botH, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 24px Inter, system-ui, sans-serif';
  ctx.fillText('04 · 6-CHANNEL LIVE UI SAFE-ZONE & DEAD-ZONE COLLISION AUDIT', 116, botY + 24);

  channelAudits.forEach((audit, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = 116 + col * 888;
    const cy = botY + 80 + row * 166;
    const clear = audit.status === 'CLEAR';

    ctx.fillStyle = clear ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.10)';
    ctx.strokeStyle = clear ? 'rgba(16,185,129,0.35)' : 'rgba(244,63,94,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, 864, 148, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 22px Inter, system-ui, sans-serif';
    ctx.fillText(audit.channelName, cx + 22, cy + 20);

    ctx.textAlign = 'right';
    ctx.fillStyle = clear ? '#34D399' : '#FB7185';
    ctx.font = '900 20px Inter, system-ui, sans-serif';
    ctx.fillText(clear ? 'SAFE ZONE CLEAR' : `UI COLLISION (${audit.warnings.length})`, cx + 840, cy + 22);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    const note = clear
      ? 'Primary #1–#4 hotspots and active ROI blocks clear platform UI chrome.'
      : audit.warnings.slice(0, 2).join('  ·  ');
    ctx.fillText(note.slice(0, 92), cx + 22, cy + 68);
    if (note.length > 92) {
      ctx.fillText(note.slice(92, 184), cx + 22, cy + 98);
    }
  });

  // Top 6 Brand Swatches HEX / RGB / CMYK Card
  ctx.fillStyle = '#0D1320';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(1948, botY, 1804, botH, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 24px Inter, system-ui, sans-serif';
  ctx.fillText('05 · EXTRACTED BRAND PALETTE (HEX / RGB / CMYK / TAC INK CHECK)', 1976, botY + 24);

  (analysis.palette || []).slice(0, 6).forEach((sw, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const sx = 1976 + col * 586;
    const sy = botY + 84 + row * 252;

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = sw.tacWarning ? 'rgba(244,63,94,0.6)' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx, sy, 562, 232, 18);
    ctx.fill();
    ctx.stroke();

    // Swatch color bar
    ctx.fillStyle = sw.hex;
    ctx.beginPath();
    ctx.roundRect(sx + 16, sy + 16, 530, 82, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.strokeRect(sx + 16, sy + 16, 530, 82);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 26px Inter, system-ui, sans-serif';
    ctx.fillText(sw.hex, sx + 22, sy + 114);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#F5D576';
    ctx.font = '800 22px Inter, system-ui, sans-serif';
    ctx.fillText(`${sw.sharePct}% SHARE`, sx + 540, sy + 118);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText(`RGB: ${sw.rgb.r}, ${sw.rgb.g}, ${sw.rgb.b}`, sx + 22, sy + 154);
    ctx.fillText(`CMYK: ${sw.cmykText}%  (TAC ${sw.tac}%)`, sx + 22, sy + 184);

    if (sw.tacWarning) {
      ctx.fillStyle = '#FB7185';
      ctx.font = '900 16px Inter, system-ui, sans-serif';
      ctx.fillText('⚠ >300% CMYK TAC INK WARNING', sx + 22, sy + 208);
    }
  });

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '700 20px Inter, system-ui, sans-serif';
  const footerLine = isProUnlocked && agencyBrand?.enabled
    ? `${agencyTitle}  ·  ${agencyBrand.email || 'info@aitoolsprosmart.com'}  ·  CONFIDENTIAL CLIENT PRE-FLIGHT DELIVERABLE`
    : 'V10 · Ad Pre-Flight & Eye-Tracking Heatmap Lab  ·  aitoolsprosmart.com  ·  Specimen Preview';
  ctx.fillText(footerLine, 88, H - 48);

  if (!isProUnlocked) {
    drawSpecimenWatermark(ctx, W, H);
  }

  return canvas;
}

// ============================================================================
// EXPORTER 2: EXECUTIVE PRE-FLIGHT AUDIT PDF (VectorPdfBuilder)
// ============================================================================
export async function exportExecutiveAuditPdf({
  imageSource,
  analysis,
  roiMetrics,
  channelAudits,
  printSpecs,
  agencyBrand,
  creativeName = 'Campaign Creative',
  isProUnlocked = false,
}) {
  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
  const logoJpeg = agencyBrand?.enabled && agencyBrand?.logoDataUrl
    ? await imageUrlToPdfJpeg(agencyBrand.logoDataUrl, 160, 160, 0.9)
    : null;
  const docRef = `PREFLIGHT-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`;

  // Prepare heatmap + spotlight JPEGs
  const thermalCanvas = document.createElement('canvas');
  renderVisualScanCanvas(thermalCanvas, imageSource, analysis, {
    mode: 'thermal',
    opacity: 0.78,
    showFixationMarkers: true,
    targetW: 960,
    targetH: Math.max(360, Math.round(960 * (analysis.srcH / Math.max(1, analysis.srcW)))),
  });
  const spotlightCanvas = document.createElement('canvas');
  renderVisualScanCanvas(spotlightCanvas, imageSource, analysis, {
    mode: 'spotlight',
    opacity: 0.85,
    showFixationMarkers: false,
    targetW: 960,
    targetH: Math.max(360, Math.round(960 * (analysis.srcH / Math.max(1, analysis.srcW)))),
  });

  const [thermalJpeg, spotlightJpeg] = await Promise.all([
    imageUrlToPdfJpeg(thermalCanvas.toDataURL('image/jpeg', 0.88), 720, 520, 0.86),
    imageUrlToPdfJpeg(spotlightCanvas.toDataURL('image/jpeg', 0.88), 720, 520, 0.86),
  ]);

  // PAGE 1: Executive Visual Attention Audit
  drawAgencyPdfHeader(pdf, agencyBrand, {
    title: 'Executive Ad Pre-Flight & Eye-Tracking Audit',
    subtitle: `Creative: ${creativeName}`,
    docRef,
    logoJpeg,
    isProUnlocked,
  });

  if (!isProUnlocked) {
    pdf.rect(40, 100, 515.28, 20, { fill: '#fef3c7', stroke: '#f59e0b', lineWidth: 0.6 });
    pdf.text('SPECIMEN AUDIT PREVIEW - UNLOCK STUDIO PRO / WHITE-LABEL FOR UNBRANDED CLIENT DELIVERY', 297.6, 113, {
      size: 7.5,
      font: 'F2',
      color: '#92400e',
      align: 'center',
    });
  }

  const kpiTop = isProUnlocked ? 108 : 130;
  const kpiCards = [
    { label: 'VISUAL FOCUS SCORE', value: `${analysis.focusScore} / 100`, sub: '3-Second Gaze Concentration' },
    { label: 'CLUTTER INDEX', value: analysis.clutterIndex.toUpperCase(), sub: `${analysis.peaks.length} Primary Fixation Peaks` },
    { label: 'SAFE-ZONE STATUS', value: `${channelAudits.filter((c) => c.status === 'CLEAR').length} / 6 CLEAR`, sub: 'Multi-Channel UI Check' },
    { label: 'PRINT RESOLUTION', value: `${printSpecs.mp} MP`, sub: `${printSpecs.width}x${printSpecs.height} px` },
  ];
  kpiCards.forEach((card, idx) => {
    const cx = 40 + idx * 131;
    pdf.rect(cx, kpiTop, 122, 54, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
    pdf.text(card.label, cx + 8, kpiTop + 14, { size: 7, font: 'F2', color: '#64748b' });
    pdf.text(card.value, cx + 8, kpiTop + 33, { size: 13, font: 'F2', color: '#0f172a' });
    pdf.text(card.sub, cx + 8, kpiTop + 46, { size: 6.8, font: 'F1', color: '#475569' });
  });

  // Side-by-side Heatmap & 3s Spotlight
  const imgSectionY = kpiTop + 70;
  pdf.text('1. PREDICTIVE 3-SECOND THERMAL HEATMAP & SACCADE PATH (#1-#4)', 40, imgSectionY, { size: 9, font: 'F2', color: '#0f172a' });
  pdf.text('2. 3-SECOND GAZE SPOTLIGHT (75% FOG-OF-WAR)', 306, imgSectionY, { size: 9, font: 'F2', color: '#0f172a' });

  const boxW = 249;
  const boxH = 172;
  const imgY = imgSectionY + 10;
  pdf.rect(40, imgY, boxW, boxH, { fill: '#0b0f19', stroke: '#cbd5e1', lineWidth: 0.7 });
  pdf.rect(306, imgY, boxW, boxH, { fill: '#0b0f19', stroke: '#cbd5e1', lineWidth: 0.7 });

  const fitAndEmbed = (jpeg, bx, by, bw, bh) => {
    if (!jpeg) return;
    const r = Math.min((bw - 8) / jpeg.width, (bh - 8) / jpeg.height);
    const dw = jpeg.width * r;
    const dh = jpeg.height * r;
    pdf.addJpegImage(jpeg, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh);
  };
  fitAndEmbed(thermalJpeg, 40, imgY, boxW, boxH);
  fitAndEmbed(spotlightJpeg, 306, imgY, boxW, boxH);

  // Saccade Peaks Strip
  const peaksY = imgY + boxH + 22;
  pdf.text('3. SACCADE FIXATION SEQUENCE (FIRST 3 SECONDS)', 40, peaksY, { size: 9.5, font: 'F2', color: '#0f172a' });
  analysis.peaks.forEach((p, idx) => {
    const px = 40 + idx * 131;
    pdf.rect(px, peaksY + 10, 122, 40, { fill: '#f1f5f9', stroke: '#cbd5e1', lineWidth: 0.6 });
    pdf.text(`FIXATION #${p.rank}`, px + 8, peaksY + 24, { size: 8, font: 'F2', color: '#0f172a' });
    pdf.text(`X:${Math.round(p.x * 100)}% Y:${Math.round(p.y * 100)}% | ${p.intensity}/100`, px + 8, peaksY + 40, { size: 7.5, font: 'F1', color: '#334155' });
  });

  // ROI Attention Table
  const roiY = peaksY + 68;
  pdf.text('4. ROI VISUAL ATTENTION CAPTURE BREAKDOWN', 40, roiY, { size: 9.5, font: 'F2', color: '#0f172a' });
  pdf.rect(40, roiY + 10, 515.28, 20, { fill: '#0f172a' });
  pdf.text('ROI ELEMENT', 50, roiY + 23, { size: 7.5, font: 'F2', color: '#ffffff' });
  pdf.text('ATTENTION SHARE', 180, roiY + 23, { size: 7.5, font: 'F2', color: '#ffffff' });
  pdf.text('PEAK SCORE', 278, roiY + 23, { size: 7.5, font: 'F2', color: '#ffffff' });
  pdf.text('VERDICT', 350, roiY + 23, { size: 7.5, font: 'F2', color: '#ffffff' });
  pdf.text('RECOMMENDATION', 425, roiY + 23, { size: 7.5, font: 'F2', color: '#ffffff' });

  roiMetrics.forEach((roi, idx) => {
    const ry = roiY + 30 + idx * 32;
    pdf.rect(40, ry, 515.28, 32, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.5 });
    pdf.rect(40, ry, 4, 32, { fill: roi.color });
    pdf.text(roi.label, 52, ry + 19, { size: 8.5, font: 'F2', color: '#0f172a' });
    pdf.text(`${roi.sharePct}%`, 180, ry + 19, { size: 9, font: 'F2', color: '#0f172a' });
    pdf.text(`${roi.peakScore}/100`, 278, ry + 19, { size: 8.5, font: 'F1', color: '#334155' });
    const isPass = roi.status === 'PASS';
    pdf.text(roi.status, 350, ry + 19, { size: 8, font: 'F2', color: isPass ? '#059669' : '#dc2626' });
    pdf.text(roi.tip.slice(0, 32), 425, ry + 19, { size: 7, font: 'F1', color: '#475569' });
  });

  // PAGE 2: 6-Channel Safe-Zone Matrix, Print DPI & HEX/CMYK Swatches
  pdf.addPage('#ffffff');
  drawAgencyPdfHeader(pdf, agencyBrand, {
    title: '6-Channel UI Safe-Zone, Print DPI & Color Spec Sheet',
    subtitle: `Creative: ${creativeName}`,
    docRef,
    logoJpeg,
    isProUnlocked,
  });

  let curY = 116;
  pdf.text('5. 6-CHANNEL LIVE UI DEAD-ZONE COLLISION AUDIT', 40, curY, { size: 9.5, font: 'F2', color: '#0f172a' });
  curY += 12;

  channelAudits.forEach((audit, idx) => {
    const rowH = 38;
    const isClear = audit.status === 'CLEAR';
    pdf.rect(40, curY, 515.28, rowH, { fill: idx % 2 === 0 ? '#ffffff' : '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.6 });
    pdf.rect(40, curY, 4, rowH, { fill: isClear ? '#10b981' : '#ef4444' });
    pdf.text(audit.channelName, 52, curY + 15, { size: 8.5, font: 'F2', color: '#0f172a' });
    pdf.text(isClear ? 'SAFE ZONE CLEAR' : 'UI COLLISION DETECTED', 545, curY + 15, {
      size: 8,
      font: 'F2',
      color: isClear ? '#059669' : '#dc2626',
      align: 'right',
    });
    const detail = isClear
      ? 'No fixation hotspots or active ROI boxes intersect native platform UI controls.'
      : audit.warnings.join(' | ').slice(0, 102);
    pdf.text(detail, 52, curY + 30, { size: 7.5, font: 'F1', color: '#475569' });
    curY += rowH + 4;
  });

  // Print DPI Specs
  curY += 16;
  pdf.text('6. PRODUCTION PRINT DPI & RESOLUTION TELEMETRY', 40, curY, { size: 9.5, font: 'F2', color: '#0f172a' });
  curY += 12;
  pdf.rect(40, curY, 515.28, 76, { fill: '#f8fafc', stroke: '#cbd5e1', lineWidth: 0.7 });
  pdf.text(`Pixel Dimensions: ${printSpecs.width} x ${printSpecs.height} px  |  ${printSpecs.mp} MP  |  Aspect: ${printSpecs.aspectRatio}`, 52, curY + 20, { size: 8.5, font: 'F2', color: '#0f172a' });
  pdf.text(`Max Physical Print @ 300 DPI (Fine Print / Magazine): ${printSpecs.dpi300.cm}  (${printSpecs.dpi300.inches})`, 52, curY + 38, { size: 8.2, font: 'F1', color: '#334155' });
  pdf.text(`Max Physical Print @ 150 DPI (Posters / Trade Show): ${printSpecs.dpi150.cm}  (${printSpecs.dpi150.inches})`, 52, curY + 54, { size: 8.2, font: 'F1', color: '#334155' });
  pdf.text(`Master Classification: ${printSpecs.tierLabel}`, 52, curY + 69, { size: 7.8, font: 'F2', color: '#b45309' });

  // Dominant Brand Swatches
  curY += 98;
  pdf.text('7. EXTRACTED BRAND PALETTE (TOP 6 DOMINANT SWATCHES — HEX / RGB / CMYK / TAC)', 40, curY, { size: 9.5, font: 'F2', color: '#0f172a' });
  curY += 12;

  (analysis.palette || []).slice(0, 6).forEach((sw, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = 40 + col * 262;
    const sy = curY + row * 56;
    pdf.rect(sx, sy, 252, 48, { fill: '#ffffff', stroke: sw.tacWarning ? '#ef4444' : '#cbd5e1', lineWidth: 0.7 });
    pdf.rect(sx + 8, sy + 8, 32, 32, { fill: sw.hex, stroke: '#94a3b8', lineWidth: 0.5 });
    pdf.text(`${sw.hex}  (${sw.sharePct}%)`, sx + 48, sy + 18, { size: 8.5, font: 'F2', color: '#0f172a' });
    pdf.text(`RGB ${sw.rgb.r},${sw.rgb.g},${sw.rgb.b}  |  CMYK ${sw.cmykText}`, sx + 48, sy + 31, { size: 7.3, font: 'F1', color: '#475569' });
    pdf.text(sw.tacWarning ? `TAC ${sw.tac}% (>300% INK WARNING)` : `TAC ${sw.tac}% (Press Safe)`, sx + 48, sy + 42, {
      size: 7,
      font: 'F2',
      color: sw.tacWarning ? '#dc2626' : '#059669',
    });
  });

  return pdf.buildBlob();
}

// ============================================================================
// EXPORTER 3: MULTI-CHANNEL CAMPAIGN ZIP (fflate zipSync)
// ============================================================================
async function canvasToPngBytes(canvas) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.94));
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

export async function exportMultiChannelCampaignZip({
  imageSource,
  analysis,
  roiMetrics,
  channelAudits,
  printSpecs,
  agencyBrand,
  creativeName = 'Campaign Creative',
  isProUnlocked = false,
  onProgress,
}) {
  const files = {};
  const totalSteps = PREFLIGHT_CHANNELS.length + 2;

  // 1. 4K Eye-Tracking Diagnostic Board PNG
  onProgress?.(1, totalSteps, 'Rendering 4K Diagnostic Board PNG…');
  const boardCanvas = await render4KDiagnosticBoardCanvas({
    imageSource,
    analysis,
    roiMetrics,
    channelAudits,
    printSpecs,
    agencyBrand,
    creativeName,
    isProUnlocked,
  });
  files['00_EyeTracking_Heatmap_4K.png'] = await canvasToPngBytes(boardCanvas);

  // 2. Saliency-centered crops for all 6 channels
  const cropCanvas = document.createElement('canvas');
  const focus = analysis?.peaks?.[0]
    ? { x: analysis.peaks[0].x * 0.65 + (analysis.centroid?.x ?? 0.5) * 0.35, y: analysis.peaks[0].y * 0.65 + (analysis.centroid?.y ?? 0.45) * 0.35 }
    : { x: 0.5, y: 0.45 };

  const srcW = imageSource.naturalWidth || imageSource.width || 1600;
  const srcH = imageSource.naturalHeight || imageSource.height || 1000;

  for (let i = 0; i < PREFLIGHT_CHANNELS.length; i += 1) {
    const ch = PREFLIGHT_CHANNELS[i];
    onProgress?.(i + 2, totalSteps, `Cropping ${ch.shortName} (${ch.w}×${ch.h})…`);
    const crop = computeSaliencyCrop(srcW, srcH, ch.w, ch.h, focus);
    cropCanvas.width = ch.w;
    cropCanvas.height = ch.h;
    const cctx = cropCanvas.getContext('2d');
    cctx.fillStyle = '#07090F';
    cctx.fillRect(0, 0, ch.w, ch.h);
    cctx.drawImage(imageSource, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, ch.w, ch.h);
    if (!isProUnlocked) {
      drawSpecimenWatermark(cctx, ch.w, ch.h);
    }
    files[`channels/${ch.filename}`] = await canvasToPngBytes(cropCanvas);
  }

  // 3. Technical Pre-Flight TXT Report
  onProgress?.(totalSteps, totalSteps, 'Packaging PreFlight_Technical_Report.txt…');
  const reportLines = [
    '========================================================================',
    'V10 · AD PRE-FLIGHT & EYE-TRACKING HEATMAP LAB — TECHNICAL REPORT',
    '========================================================================',
    `Agency / Brand : ${agencyBrand?.enabled && agencyBrand?.agencyName ? agencyBrand.agencyName : 'V10 Enterprise Suite'}`,
    `Creative Asset : ${creativeName}`,
    `Generated At   : ${new Date().toISOString()}`,
    `License Mode   : ${isProUnlocked ? 'White-Label Pro (Clean)' : 'Specimen Preview'}`,
    '',
    '--- 1. PREDICTIVE 3-SECOND VISUAL ATTENTION METRICS ---',
    `Visual Focus Score : ${analysis.focusScore} / 100`,
    `Clutter Index      : ${analysis.clutterIndex}`,
    `Scan Engine        : ${analysis.engineMode} (${analysis.elapsedMs} ms)`,
    ...analysis.peaks.map(
      (p) => `  Fixation #${p.rank} : X=${Math.round(p.x * 100)}%, Y=${Math.round(p.y * 100)}% | Peak Intensity=${p.intensity}/100 | Local Share=${p.sharePct}%`
    ),
    '',
    '--- 2. ROI ATTENTION SHARE & VISIBILITY VERDICTS ---',
    ...roiMetrics.map(
      (r) => `  [${r.status.padEnd(14)}] ${r.label.padEnd(16)} : ${String(r.sharePct).padStart(5)}% Share | Peak ${r.peakScore}/100 | ${r.tip}`
    ),
    '',
    '--- 3. 6-CHANNEL LIVE UI SAFE-ZONE COLLISION AUDIT ---',
    ...channelAudits.map((a) => {
      const detail = a.status === 'CLEAR' ? 'All hotspots & ROIs clear native UI chrome.' : a.warnings.join('; ');
      return `  [${a.status.padEnd(9)}] ${a.channelName.padEnd(34)} : ${detail}`;
    }),
    '',
    '--- 4. PRODUCTION PRINT DPI SPECIFICATIONS ---',
    `Dimensions        : ${printSpecs.width} x ${printSpecs.height} px (${printSpecs.mp} MP)`,
    `Aspect Ratio      : ${printSpecs.aspectRatio}`,
    `Max Print 300 DPI : ${printSpecs.dpi300.cm} (${printSpecs.dpi300.inches})`,
    `Max Print 150 DPI : ${printSpecs.dpi150.cm} (${printSpecs.dpi150.inches})`,
    `Grade             : ${printSpecs.tierLabel}`,
    '',
    '--- 5. TOP 6 EXTRACTED BRAND SWATCHES (HEX / RGB / CMYK / TAC) ---',
    ...(analysis.palette || []).map(
      (s, i) => `  #${i + 1} ${s.hex} (${String(s.sharePct).padStart(2)}%) | RGB(${s.rgb.r}, ${s.rgb.g}, ${s.rgb.b}) | CMYK(${s.cmykText}) | TAC ${s.tac}%${s.tacWarning ? ' [WARNING >300% INK]' : ''}`
    ),
    '',
    '========================================================================',
  ];

  files['PreFlight_Technical_Report.txt'] = strToU8(reportLines.join('\n'));
  const zipped = zipSync(files, { level: 1 });
  return new Blob([zipped], { type: 'application/zip' });
}

export function loadImageCorsSafe(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}
