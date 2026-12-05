// ============================================================================
// FAJL: src/dodatno/V10PrintScaleSimulator.jsx
// NAMENA: Interaktivni "Print, Billboard & VIP Jet Hangar Scale Simulator"
//         sa siluetom čoveka (1.80m) i privatnim džetom (/jets/22.webp)
// ============================================================================
import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Maximize2, Plane, User, Sparkles } from 'lucide-react';

const PRINT_PRESETS = [
  {
    id: 'gallery',
    shortLabel: '2.4m Gallery',
    title: 'Fine-Art Gallery / Boutique Frame',
    widthM: 2.4,
    heightM: 1.35,
    dpiInfo: '158 DPI Native @ 150MP • Museum Viewing (0.8m)',
    genericFail: 'Generic 4K drops to 40 DPI (visible pixel blocks up close).',
    v10Pass: 'Razor-sharp fine-art micro-contrast at arm’s length.',
    showJet: false,
    onPedestal: false
  },
  {
    id: 'lobby',
    shortLabel: '5.5m Lobby Wall',
    title: 'Luxury Hotel / Real Estate Lobby Mural',
    widthM: 5.5,
    heightM: 3.1,
    dpiInfo: '70 DPI Native @ 150MP • Interior Viewing (1.5m–3m)',
    genericFail: 'Standard web stock blurs heavily above 1.4 meters.',
    v10Pass: 'Seamless floor-to-ceiling architectural clarity.',
    showJet: false,
    onPedestal: false
  },
  {
    id: 'billboard',
    shortLabel: '14m Billboard',
    title: 'City Highway OOH Mega-Billboard',
    widthM: 14.0,
    heightM: 7.9,
    dpiInfo: '30+ DPI Native OOH Spec (Industry Standard: 15–20 DPI)',
    genericFail: '4K JPEG artifacts & sky banding break apart on OOH vinyl.',
    v10Pass: '2x sharper than OOH print requirements + anti-banding sky protection.',
    showJet: false,
    onPedestal: true
  },
  {
    id: 'hangar_jet',
    shortLabel: '24m VIP Jet Hangar',
    title: 'VIP Aviation Hangar / Monaco Expo Wall (24m)',
    widthM: 24.0,
    heightM: 13.5,
    dpiInfo: '150MP Ultra-Format • Hangar & Superyacht Expo Backdrop',
    genericFail: 'Impossible with standard stock — severe upscaling mush.',
    v10Pass: 'Commands a 24-meter private hangar wall behind a 19.5m business jet.',
    showJet: true,
    onPedestal: false
  }
];

const HumanSilhouette180 = ({ heightPercent = 25 }) => (
  <div
    style={{ height: `${Math.max(9, Math.min(82, heightPercent))}%` }}
    className="flex flex-col items-center justify-end shrink-0 select-none pointer-events-none z-20"
  >
    <span className="mb-1 px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-300/50 text-[8px] sm:text-[9px] font-mono font-black text-cyan-200 whitespace-nowrap shadow">
      1.80m Human
    </span>
    <svg
      viewBox="0 0 64 200"
      className="h-full w-auto drop-shadow-[0_0_12px_rgba(56,189,248,0.65)]"
      fill="none"
    >
      <circle cx="32" cy="18" r="13" fill="#E2E8F0" />
      <path
        d="M16 40C16 35.5 20 33 32 33C44 33 48 35.5 48 40L53 104C53 108 48 110 45 106L42 62H40L44 192C44 196 36 196 35 192L32 118L29 192C28 196 20 196 20 192L24 62H22L19 106C16 110 11 108 11 104L16 40Z"
        fill="#E2E8F0"
      />
    </svg>
  </div>
);

export default function V10PrintScaleSimulator({
  imageUrl = '',
  jetReferenceUrl = '/jets/22.webp'
}) {
  const [presetId, setPresetId] = useState('hangar_jet');
  const [testJetOnWall, setTestJetOnWall] = useState(false);

  const active = PRINT_PRESETS.find((p) => p.id === presetId) || PRINT_PRESETS[3];
  const wallDisplayImage = testJetOnWall ? jetReferenceUrl : imageUrl;

  const totalSceneHeightM = active.onPedestal ? active.heightM + 2.8 : active.heightM + 0.8;
  const humanPctOfStage = (1.8 / totalSceneHeightM) * 76;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-6xl flex-1 flex flex-col justify-between bg-gradient-to-b from-[#0A1222] via-[#070D19] to-[#050811] border-2 border-sky-400/50 rounded-3xl p-4 sm:p-6 shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden min-h-0"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-sky-400/20">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-300">
            <Maximize2 size={12} /> Real-World Architectural Scale Simulator (150MP Master)
          </div>
          <h3 className="text-sm sm:text-lg font-black uppercase tracking-wide text-white mt-0.5">
            {active.title} — <span className="text-[#F3E5AB]">{active.widthM}m × {active.heightM}m</span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRINT_PRESETS.map((p) => {
            const isSel = p.id === active.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPresetId(p.id)}
                className={`px-3.5 py-2 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-wider border transition cursor-pointer flex items-center gap-1.5 ${
                  isSel
                    ? 'bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 text-slate-950 border-white shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                    : 'bg-[#0E1A30] text-sky-100 border-sky-400/35 hover:border-sky-300'
                }`}
              >
                {p.showJet ? <Plane size={13} /> : <User size={13} />}
                <span>{p.shortLabel}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setTestJetOnWall((prev) => !prev)}
            title="Preview /jets/22.webp directly on the giant print wall"
            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition cursor-pointer flex items-center gap-1 ${
              testJetOnWall
                ? 'bg-[#C5A059] text-[#0B0E14] border-[#F3E5AB]'
                : 'bg-[#121928] text-[#F3E5AB] border-[#C5A059]/50 hover:border-[#F3E5AB]'
            }`}
          >
            <Sparkles size={12} />
            <span>{testJetOnWall ? 'Showing Jet 22 on Wall' : 'Test Jet 22 on Wall'}</span>
          </button>
        </div>
      </div>

      <div
        className="relative flex-1 my-3 rounded-2xl border border-sky-400/25 bg-[#050913] overflow-hidden flex flex-col justify-end items-center px-4 pt-8 pb-5 min-h-[270px] sm:min-h-[340px]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.07) 1px, transparent 1px)',
          backgroundSize: '36px 36px'
        }}
      >
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-12 bg-gradient-to-t from-sky-500/15 to-transparent" />
        <div className="pointer-events-none absolute bottom-5 inset-x-6 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

        <div className="relative w-full h-full flex items-end justify-center gap-4 sm:gap-7 z-10">
          <div className="flex flex-col items-center justify-end h-full max-h-[82%] w-full max-w-[68%] sm:max-w-[64%]">
            <div className="w-full flex items-center justify-between text-[9px] sm:text-[10px] font-mono font-black text-[#F3E5AB] mb-1 px-1">
              <span>├────</span>
              <span className="px-2 py-0.5 rounded bg-[#0B0E14]/90 border border-[#C5A059]/60">
                WIDTH: {active.widthM.toFixed(1)} METERS ({Math.round(active.widthM * 3.28)} FT)
              </span>
              <span>────┤</span>
            </div>

            <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border-[3px] border-[#F3E5AB] shadow-[0_20px_60px_rgba(0,0,0,0.95),0_0_35px_rgba(197,160,89,0.28)] bg-black">
              <img src={wallDisplayImage} alt={active.title} className="w-full h-full object-cover" />

              <div className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-[#0B0E14]/90 border border-emerald-400/60 text-emerald-300 text-[9px] font-black uppercase tracking-widest flex items-center gap-1 shadow">
                <CheckCircle2 size={11} className="text-emerald-400" /> 150MP Print Passed
              </div>

              <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 border border-white/20 text-[9px] font-mono font-bold text-white">
                HEIGHT: {active.heightM.toFixed(2)}m
              </div>

              {active.showJet && (
                <div className="absolute bottom-2 left-2 right-2 sm:left-auto sm:right-2.5 sm:w-[58%] rounded-xl overflow-hidden border-2 border-cyan-300/80 bg-[#060C18]/90 backdrop-blur-md shadow-[0_12px_35px_rgba(0,0,0,0.95)] p-1.5 flex items-center gap-2.5">
                  <img
                    src={jetReferenceUrl}
                    alt="VIP Private Jet Reference (19.5m Wingspan)"
                    className="w-24 sm:w-32 aspect-[16/9] object-cover rounded-lg border border-cyan-400/40 shrink-0"
                  />
                  <div className="min-w-0 pr-1 text-left">
                    <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-cyan-300 flex items-center gap-1">
                      <Plane size={10} /> Scale Reference • Executive Jet
                    </span>
                    <p className="text-[9px] sm:text-[10px] font-bold text-white leading-snug mt-0.5">
                      Jet Wingspan (~19.5m) fits entirely inside this <strong className="text-[#F3E5AB]">24.0m V10 Master Wall</strong>.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {active.onPedestal && (
              <div className="w-4 sm:w-6 h-10 sm:h-14 bg-gradient-to-r from-slate-700 via-slate-500 to-slate-700 border-x border-white/20 shadow-inner" />
            )}
          </div>

          <HumanSilhouette180 heightPercent={humanPctOfStage} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1 text-xs">
        <div className="rounded-xl bg-[#0B1528] border border-sky-400/30 p-3 flex items-center gap-2.5">
          <Maximize2 className="w-4 h-4 text-cyan-300 shrink-0" />
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-cyan-300 block">Optical Density</span>
            <span className="text-[11px] font-bold text-white">{active.dpiInfo}</span>
          </div>
        </div>

        <div className="rounded-xl bg-red-950/30 border border-red-400/35 p-3 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-red-300 block">Generic Stock Warning</span>
            <span className="text-[11px] text-red-100">{active.genericFail}</span>
          </div>
        </div>

        <div className="rounded-xl bg-emerald-950/35 border border-emerald-400/45 p-3 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-300 block">V10 150MP Master Verdict</span>
            <span className="text-[11px] font-semibold text-emerald-100">{active.v10Pass}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
// KRAJ FAJLA: src/dodatno/V10PrintScaleSimulator.jsx