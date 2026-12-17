// ============================================================================
// FAJL: src/dodatno/V10BeforeAfter150MP.jsx
// NAMENA: Interaktivni "Before / After" klizač (Generic Web Stock vs. V10 150MP)
//         za Stock Vault I (/stock), Stock Vault II (/stock-2) i Mockups
// ============================================================================
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MoveHorizontal, Aperture, AlertTriangle, CheckCircle2, Crosshair } from 'lucide-react';
import { trackV8Action } from '../utils/analytics';

const UNIVERSAL_SAFE_FALLBACK = '/watches/4.png';

// Verified single-frame high-res local macro masters in /public (zero multi-panel strips)
const DIVISION_FALLBACK_SCENES = {
  horology: {
    id: 'local_horology_tourbillon',
    title: 'Haute Horlogerie Skeleton Tourbillon Macro',
    vol: '150MP HOROLOGY',
    url: '/watches/4.png',
    spots: { center: '46% 48%', detail_a: '44% 33%', detail_b: '62% 56%' }
  },
  horology_crown: {
    id: 'local_horology_crown',
    title: 'Brushed Titanium Lug & Fluted Crown Macro',
    vol: '150MP HOROLOGY',
    url: '/watches/6.png',
    spots: { center: '54% 50%', detail_a: '48% 36%', detail_b: '72% 48%' }
  },
  automotive: {
    id: 'local_automotive_caliper',
    title: 'Exotic Automotive Rim, Caliper & Carbon Lacquer',
    vol: '150MP AUTOMOTIVE',
    url: '/v8_LL/ll_1.webp',
    spots: { center: '60% 76%', detail_a: '72% 72%', detail_b: '58% 58%' }
  },
  obsidian: {
    id: 'local_obsidian_liquid',
    title: 'Obsidian Titanium & Liquid Metal Micro-Grain',
    vol: '150MP OBSIDIAN',
    url: '/watches/6.png',
    spots: { center: '54% 50%', detail_a: '48% 36%', detail_b: '72% 48%' }
  },
  yachts: {
    id: 'local_superyacht_hull',
    title: 'Sovereign Superyacht Illuminated Hull & Ripples',
    vol: '150MP SUPERYACHTS',
    url: '/yachts/1.webp',
    spots: { center: '50% 54%', detail_a: '46% 44%', detail_b: '54% 72%' }
  },
  culinary: {
    id: 'local_culinary_michelin',
    title: 'Michelin Gastronomy Scallop & Caviar Macro',
    vol: '150MP CULINARY',
    url: '/v8_hrana/h_1.webp',
    spots: { center: '50% 50%', detail_a: '50% 42%', detail_b: '58% 56%' }
  },
  architecture: {
    id: 'local_architecture_villa',
    title: 'Alpine Architectural Villa & Glass Pool',
    vol: '150MP ARCHITECTURE',
    url: '/vile/1.webp',
    spots: { center: '50% 48%', detail_a: '50% 34%', detail_b: '50% 68%' }
  },
  jewelry: {
    id: 'local_jewelry_filigree',
    title: 'Haute Joaillerie Gold Filigree & Peridot Macro',
    vol: '150MP HIGH JEWELRY',
    url: '/dijamnti/1.webp',
    spots: { center: '50% 56%', detail_a: '68% 52%', detail_b: '38% 62%' }
  },
  tech: {
    id: 'local_tech_carbon',
    title: 'Carbon-Weave & Spatial Optical Hardware Macro',
    vol: '150MP HOME TECH',
    url: '/v8_tg/tg_1.webp',
    spots: { center: '52% 48%', detail_a: '56% 36%', detail_b: '52% 72%' }
  },
  cinema: {
    id: 'local_cinema_relic',
    title: 'Imperial Forged Armor & Engraved Shield Macro',
    vol: '150MP CINEMA',
    url: '/v8_roman/roman_1.webp',
    spots: { center: '52% 46%', detail_a: '50% 24%', detail_b: '62% 58%' }
  }
};

const FOCUS_SPOTS = [
  { id: 'center', label: 'Center Crop (450%)', origin: '50% 50%' },
  { id: 'detail_a', label: 'Upper Detail', origin: '52% 36%' },
  { id: 'detail_b', label: 'Surface Macro', origin: '60% 60%' }
];

const NON_IMAGE_OR_STRIP_RE = /\.(mp4|webm|mov|m4v|avi|mkv)(\?.*)?$|collage|contact[_-]?sheet|multi[_-]?panel|strip[_-]?grid/i;

const isValidImageUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || NON_IMAGE_OR_STRIP_RE.test(trimmed)) return false;
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/') || trimmed.startsWith('data:image/');
};

// Strips ONLY actual Cloudinary transformation blocks after /upload/ — NEVER strips /v123.../ or /uploads/!
const stripCloudinaryTransforms = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/upload/')) return trimmed;
  return trimmed.replace(
    /\/upload\/(?:(?:[a-z]{1,3}_[^/,]+(?:,[a-z]{1,3}_[^/,]+)*)\/)+/i,
    '/upload/'
  );
};

const toLowResStockUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const cleaned = stripCloudinaryTransforms(url);
  return cleaned.replace('/upload/', '/upload/f_jpg,q_18,w_190/');
};

const toUltra150MpUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const cleaned = stripCloudinaryTransforms(url);
  return cleaned.replace('/upload/', '/upload/f_auto,q_100/');
};

const toThumbPillUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const cleaned = stripCloudinaryTransforms(url);
  return cleaned.replace('/upload/', '/upload/f_webp,q_auto:good,w_160/');
};

const detectDivisionKey = (text = '') => {
  const hay = String(text || '').toLowerCase();
  if (/watch|horolog|tourbillon|chrono|timepiece/.test(hay)) return 'horology';
  if (/auto|car|drift|carbon|caliper|ferrari|bmw|porsche|sport/.test(hay)) return 'automotive';
  if (/obsidian|liquid|copper|ruby|aurum|cryo|emerald|gold\b|prism/.test(hay)) return 'obsidian';
  if (/yacht|jet|aviation|maritime|ocean|sea/.test(hay)) return 'yachts';
  if (/culinary|food|gastronom|michelin|restaurant|dining|fruit|coffee/.test(hay)) return 'culinary';
  if (/villa|estate|real estate|interior|architect|penthouse|resort|sanctuar|hospitality/.test(hay)) return 'architecture';
  if (/jewel|joailler|diamond|gemstone|emerald|sapphire/.test(hay)) return 'jewelry';
  if (/tech|ai\b|saas|neural|vr|spatial|cyber|hardware|mockup/.test(hay)) return 'tech';
  if (/cinema|relic|roman|surreal|mystic|world|palace|editorial/.test(hay)) return 'cinema';
  return 'horology';
};

const getCuratedFallbacksForSection = (sectionLabel = '') => {
  const primaryKey = detectDivisionKey(sectionLabel);
  const orderedKeys = [
    primaryKey,
    'horology',
    'obsidian',
    'automotive',
    'jewelry',
    'culinary',
    'architecture',
    'yachts'
  ];
  const uniqueKeys = Array.from(new Set(orderedKeys)).slice(0, 3);
  return uniqueKeys.map((k) => DIVISION_FALLBACK_SCENES[k] || DIVISION_FALLBACK_SCENES.horology);
};

export default function V10BeforeAfter150MP({
  paketi = [],
  sectionLabel = 'V10 150MP PRINT PROOF',
  fallbackImage = '/watches/4.png'
}) {
  const [sliderPct, setSliderPct] = useState(50);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [focusSpot, setFocusSpot] = useState(FOCUS_SPOTS[0]);
  const [isDragging, setIsDragging] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState(() => new Set());
  const [pixelatedLocalCache, setPixelatedLocalCache] = useState({});
  const containerRef = useRef(null);

  const safePropFallback =
    isValidImageUrl(fallbackImage) && !fallbackImage.includes('v8-secure-blue')
      ? fallbackImage
      : UNIVERSAL_SAFE_FALLBACK;

  // Build up to 3 guaranteed single-frame high-res macro scenes with multi-level fallback chains
  const samples = useMemo(() => {
    const validPaketi = (paketi || []).filter(
      (p) => p && (isValidImageUrl(p.previewUrl) || (Array.isArray(p.primeri) && p.primeri.some(isValidImageUrl)) || (Array.isArray(p.images) && p.images.some(isValidImageUrl)))
    );

    const liveSamples = validPaketi.slice(0, 3).map((p, i) => {
      const divKey = detectDivisionKey(`${p.nazivEn || ''} ${p.format || ''} ${p.kategorijaEn || ''} ${sectionLabel}`);
      const divMaster = DIVISION_FALLBACK_SCENES[divKey] || DIVISION_FALLBACK_SCENES.horology;

      const singleFrames = [
        ...(Array.isArray(p.primeri) ? p.primeri : []),
        ...(Array.isArray(p.images) ? p.images : [])
      ].filter(isValidImageUrl);

      // Prefer crisp single-frame previewUrl if valid; use single-frame primeri[0] and division local master as backups
      const candidates = Array.from(
        new Set(
          [
            isValidImageUrl(p.previewUrl) ? p.previewUrl : null,
            singleFrames[0] || null,
            singleFrames[1] || null,
            divMaster.url,
            safePropFallback,
            UNIVERSAL_SAFE_FALLBACK
          ].filter(Boolean)
        )
      );

      return {
        id: p.id || `sample_${i}`,
        title: p.nazivEn || divMaster.title,
        vol: p.volTitle || p.volume || divMaster.vol,
        divisionKey: divKey,
        candidates,
        spots: divMaster.spots
      };
    });

    if (liveSamples.length > 0) return liveSamples;

    return getCuratedFallbacksForSection(sectionLabel).map((scene) => ({
      id: scene.id,
      title: scene.title,
      vol: scene.vol,
      divisionKey: detectDivisionKey(scene.title),
      candidates: Array.from(new Set([scene.url, safePropFallback, UNIVERSAL_SAFE_FALLBACK])),
      spots: scene.spots
    }));
  }, [paketi, sectionLabel, safePropFallback]);

  // Clamp selectedSampleIdx cleanly whenever the active division tab or sample list changes
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setSelectedSampleIdx((prev) => (prev >= samples.length ? 0 : prev));
    });
    return () => { active = false; };
  }, [samples.length, sectionLabel]);

  const safeIdx = selectedSampleIdx < samples.length ? selectedSampleIdx : 0;
  const activeSample = samples[safeIdx] || samples[0];

  const resolveWorkingUrl = (sample) => {
    if (!sample) return UNIVERSAL_SAFE_FALLBACK;
    for (const candidate of sample.candidates) {
      if (!failedSrcs.has(candidate)) return candidate;
    }
    return UNIVERSAL_SAFE_FALLBACK;
  };

  const markUrlFailed = (rawUrl) => {
    if (!rawUrl || rawUrl === UNIVERSAL_SAFE_FALLBACK) return;
    setFailedSrcs((prev) => {
      if (prev.has(rawUrl)) return prev;
      const next = new Set(prev);
      next.add(rawUrl);
      return next;
    });
  };

  const activeBaseUrl = resolveWorkingUrl(activeSample);
  const isCloudinary = activeBaseUrl.includes('res.cloudinary.com') && activeBaseUrl.includes('/upload/');
  const masterSrc = isCloudinary ? toUltra150MpUrl(activeBaseUrl) : activeBaseUrl;

  // For local high-res masters, generate an exact-aligned blocky JPEG downsampled version on an offscreen canvas
  // so Generic Web Stock (Left) always shows authentic blocky pixelation vs razor-sharp micro-detail (Right).
  useEffect(() => {
    if (isCloudinary || !activeBaseUrl || pixelatedLocalCache[activeBaseUrl]) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || !img.naturalWidth || !img.naturalHeight) return;
      try {
        const targetW = 156;
        const targetH = Math.max(64, Math.round((img.naturalHeight / img.naturalWidth) * targetW));
        const c = document.createElement('canvas');
        c.width = targetW;
        c.height = targetH;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'low';
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const lowResDataUrl = c.toDataURL('image/jpeg', 0.24);
        if (!cancelled && lowResDataUrl.startsWith('data:image/')) {
          setPixelatedLocalCache((prev) => ({ ...prev, [activeBaseUrl]: lowResDataUrl }));
        }
      } catch {
        // Fallback CSS pixelation filter still applies cleanly
      }
    };
    img.src = activeBaseUrl;
    return () => {
      cancelled = true;
    };
  }, [activeBaseUrl, isCloudinary, pixelatedLocalCache]);

  const lowResSrc = isCloudinary
    ? toLowResStockUrl(activeBaseUrl)
    : pixelatedLocalCache[activeBaseUrl] || activeBaseUrl;

  const activeOrigin = !isCloudinary && activeSample?.spots && activeSample.spots[focusSpot.id]
    ? activeSample.spots[focusSpot.id]
    : focusSpot.origin;

  const updateSliderFromClientX = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPct(Math.max(4, Math.min(96, rawPct)));
  };

  const handlePointerDown = (e) => {
    setIsDragging(true);
    updateSliderFromClientX(e.clientX);
    if (e.currentTarget.setPointerCapture) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
    trackV8Action('before_after_150mp_dragged', { asset_title: activeSample?.title || 'V10 Master' });
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    updateSliderFromClientX(e.clientX);
  };

  const stopDragging = () => setIsDragging(false);

  return (
    <div
      data-testid="v10-before-after-150mp"
      className="mb-10 rounded-[2.25rem] bg-gradient-to-b from-[#111724] via-[#0D131E] to-[#0A0E17] border-2 border-[#C5A059]/50 p-5 sm:p-8 shadow-[0_22px_60px_rgba(0,0,0,0.65)]"
    >
      {/* ZAGLAVLJE I KONTROLE */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5 pb-5 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/45 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.2em] mb-2">
            <Aperture size={13} className="text-[#C5A059]" /> {sectionLabel} • 6-METER BILLBOARD CROP TEST
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-tight text-white leading-tight">
            Drag Slider: Standard Web Stock vs. <span className="text-[#F3E5AB]">True V10 150MP Master</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
            On a laptop screen every photo looks sharp — until your agency scales it to a <strong className="text-white">city billboard, trade-show wall, or luxury print</strong>. Drag left &amp; right at <strong className="text-[#F3E5AB]">450% extreme crop</strong> to see why V10 vaults command enterprise value.
          </p>
        </div>

        {/* Fokus tačke na kadru */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mr-1 flex items-center gap-1">
            <Crosshair size={12} className="text-[#C5A059]" /> Crop Zone:
          </span>
          {FOCUS_SPOTS.map((spot) => {
            const active = focusSpot.id === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                data-testid={`v10-crop-${spot.id}`}
                onClick={() => setFocusSpot(spot)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
                  active
                    ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-md'
                    : 'bg-[#0B0E14] text-slate-300 border-white/15 hover:border-[#C5A059]/60'
                }`}
              >
                {spot.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* GLAVNI INTERAKTIVNI PROZOR ZA PREVLAČENJE LEVO-DESNO */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        className="relative w-full h-[290px] sm:h-[380px] md:h-[430px] rounded-2xl overflow-hidden border-2 border-[#C5A059]/55 bg-[#07090E] select-none touch-none cursor-ew-resize shadow-2xl"
      >
        {/* DESNI SLOJ (ISPOD): KRISTALNO OŠTAR 150MP MASTER CROP — ZERO BLUR */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            key={`master_${masterSrc}`}
            src={masterSrc}
            alt="V10 150MP Master Print Crop"
            draggable={false}
            onError={() => markUrlFailed(activeBaseUrl)}
            style={{
              transform: 'scale(4.5)',
              transformOrigin: activeOrigin,
              filter: 'contrast(1.06) saturate(1.04)'
            }}
            className="w-full h-full object-cover pointer-events-none select-none"
          />
        </div>

        {/* LEVI SLOJ (ISEČEN PREKO CLIP-PATH): OBIČAN PIKSELIZOVAN WEB STOK NA 450% */}
        <div
          style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
          className="absolute inset-0 overflow-hidden"
        >
          <img
            key={`lowres_${lowResSrc}`}
            src={lowResSrc}
            alt="Standard Low-Res Stock Crop"
            draggable={false}
            onError={() => markUrlFailed(activeBaseUrl)}
            style={{
              transform: 'scale(4.5)',
              transformOrigin: activeOrigin,
              filter: !isCloudinary && !pixelatedLocalCache[activeBaseUrl]
                ? 'blur(2.2px) contrast(0.92) saturate(0.85)'
                : 'contrast(0.93) saturate(0.86)',
              imageRendering: 'pixelated'
            }}
            className="w-full h-full object-cover pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-red-950/10 pointer-events-none" />
        </div>

        {/* GORNJA LEVA OZNAKA (BEFORE) */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 z-20 px-3 py-1.5 rounded-xl bg-[#0B0E14]/90 backdrop-blur-md border border-red-400/50 text-red-200 text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
          <AlertTriangle size={13} className="text-red-400 shrink-0" />
          <span>Generic Web Stock (450% Billboard Blow-Up • Pixelated)</span>
        </div>

        {/* GORNJA DESNA OZNAKA (AFTER) */}
        <div className="pointer-events-none absolute top-3.5 right-3.5 z-20 px-3 py-1.5 rounded-xl bg-[#0B0E14]/90 backdrop-blur-md border border-emerald-400/60 text-emerald-200 text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
          <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
          <span>V10 150MP Master Engine (Razor-Sharp Micro-Detail)</span>
        </div>

        {/* VERTIKALNA ZLATNA LINIJA I RUČICA ZA PREVLAČENJE */}
        <div
          style={{ left: `${sliderPct}%` }}
          className="pointer-events-none absolute inset-y-0 -translate-x-1/2 z-30 flex items-center justify-center"
        >
          <div className="h-full w-[3px] bg-gradient-to-b from-[#F3E5AB] via-[#C5A059] to-[#F3E5AB] shadow-[0_0_20px_rgba(243,229,171,0.9)]" />
          <div className="absolute w-12 h-12 rounded-full bg-gradient-to-br from-[#F3E5AB] via-[#C5A059] to-[#9E7B36] text-[#0B0E14] border-2 border-white shadow-[0_10px_30px_rgba(0,0,0,0.9)] flex items-center justify-center">
            <MoveHorizontal size={22} strokeWidth={2.8} />
          </div>
        </div>

        {/* DONJA INFO TRAKA UNUTAR SLIKE */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-lg bg-black/80 border border-white/15 text-[10px] font-extrabold uppercase tracking-widest text-[#F3E5AB] truncate max-w-[65%]">
            Inspecting Live Asset: {activeSample?.title || 'V10 150MP Master'}
          </span>
          <span className="px-3 py-1 rounded-lg bg-black/80 border border-[#C5A059]/45 text-[10px] font-black uppercase tracking-widest text-white">
            LANCZOS + sRGB ICC
          </span>
        </div>
      </div>

      {/* IZBOR IZMEĐU 3 ŽIVE SCENE SA TRENUTNOG TABA */}
      {samples.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            Switch Live Scene from Active Division to Test Texture Clarity:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {samples.map((s, idx) => {
              const isSelected = idx === safeIdx;
              const pillBaseUrl = resolveWorkingUrl(s);
              const pillThumbSrc =
                pillBaseUrl.includes('res.cloudinary.com') && pillBaseUrl.includes('/upload/')
                  ? toThumbPillUrl(pillBaseUrl)
                  : pillBaseUrl;
              return (
                <button
                  key={s.id}
                  type="button"
                  data-testid={`v10-scene-pill-${idx}`}
                  onClick={() => setSelectedSampleIdx(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A2334] border-[#F3E5AB] text-[#F3E5AB] shadow-md'
                      : 'bg-[#0B0E14] border-white/15 text-slate-300 hover:border-[#C5A059]/60'
                  }`}
                >
                  <img
                    src={pillThumbSrc}
                    alt={s.title}
                    onError={() => markUrlFailed(pillBaseUrl)}
                    className="w-7 h-7 rounded-md object-cover border border-white/20 shrink-0"
                  />
                  <span className="text-[10px] font-black uppercase tracking-wider max-w-[150px] truncate">
                    {s.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
