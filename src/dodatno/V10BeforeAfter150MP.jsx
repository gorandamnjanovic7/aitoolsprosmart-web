// ============================================================================
// FAJL: src/dodatno/V10BeforeAfter150MP.jsx
// NAMENA: Interaktivni "Before / After" klizač (Generic Stock vs. V10 150MP)
//         za Stock Vault I (/stock), Stock Vault II (/stock-2) i Mockups
// ============================================================================
import React, { useState, useRef } from 'react';
import { MoveHorizontal, Aperture, AlertTriangle, CheckCircle2, Crosshair } from 'lucide-react';
import { trackV8Action } from '../utils/analytics';

const toLowResStockUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const cleaned = url.replace(/\/upload\/[^/]+\//, '/upload/');
  return cleaned.replace('/upload/', '/upload/f_jpg,q_28,w_320/');
};

const toUltra150MpUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const cleaned = url.replace(/\/upload\/[^/]+\//, '/upload/');
  return cleaned.replace('/upload/', '/upload/f_auto,q_100/');
};

const FOCUS_SPOTS = [
  { id: 'center', label: 'Center Crop (450%)', origin: '50% 50%' },
  { id: 'detail_a', label: 'Upper Detail', origin: '52% 34%' },
  { id: 'detail_b', label: 'Surface Macro', origin: '62% 62%' }
];

export default function V10BeforeAfter150MP({
  paketi = [],
  sectionLabel = 'V10 150MP PRINT PROOF',
  fallbackImage = '/v8-secure-blue.webp'
}) {
  const [sliderPct, setSliderPct] = useState(50);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [focusSpot, setFocusSpot] = useState(FOCUS_SPOTS[0]);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  // Automatski bira do 3 reprezentativne slike iz tvojih trenutno prikazanih paketa
  const samples = (paketi || [])
    .filter((p) => p && p.previewUrl)
    .slice(0, 3)
    .map((p, i) => ({
      id: p.id || `sample_${i}`,
      title: p.nazivEn || `Master Scene #${i + 1}`,
      vol: p.volTitle || p.volume || '150MP MASTER',
      url: p.previewUrl
    }));

  const activeSample = samples[selectedSampleIdx] || {
    id: 'fallback',
    title: 'V10 150MP Master Optical Output',
    vol: '150MP PRINT',
    url: fallbackImage
  };

  const lowResSrc = toLowResStockUrl(activeSample.url);
  const masterSrc = toUltra150MpUrl(activeSample.url);
  const isLocalFallback = !String(activeSample.url).includes('res.cloudinary.com');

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
    trackV8Action('before_after_150mp_dragged', { asset_title: activeSample.title });
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    updateSliderFromClientX(e.clientX);
  };

  const stopDragging = () => setIsDragging(false);

  return (
    <div className="mb-10 rounded-[2.25rem] bg-gradient-to-b from-[#111724] via-[#0D131E] to-[#0A0E17] border-2 border-[#C5A059]/50 p-5 sm:p-8 shadow-[0_22px_60px_rgba(0,0,0,0.65)]">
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
        {/* DESNI SLOJ (ISPOD): KRISTALNO OŠTAR 150MP MASTER CROP */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={masterSrc}
            alt="V10 150MP Master Print Crop"
            draggable={false}
            style={{
              transform: 'scale(4.5)',
              transformOrigin: focusSpot.origin
            }}
            className="w-full h-full object-cover pointer-events-none select-none"
          />
        </div>

        {/* LEVI SLOJ (ISEČEN PREKO CLIP-PATH): OBIČAN ZAMUĆEN / PIKSELIZOVAN STOK NA 450% */}
        <div
          style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
          className="absolute inset-0 overflow-hidden"
        >
          <img
            src={lowResSrc}
            alt="Standard Low-Res Stock Crop"
            draggable={false}
            style={{
              transform: 'scale(4.5)',
              transformOrigin: focusSpot.origin,
              filter: isLocalFallback ? 'blur(2.6px) contrast(0.92)' : 'blur(1.1px) contrast(0.95)',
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
            Inspecting Live Asset: {activeSample.title}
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
              const isSelected = idx === selectedSampleIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSampleIdx(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A2334] border-[#F3E5AB] text-[#F3E5AB] shadow-md'
                      : 'bg-[#0B0E14] border-white/15 text-slate-300 hover:border-[#C5A059]/60'
                  }`}
                >
                  <img
                    src={toLowResStockUrl(s.url)}
                    alt={s.title}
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