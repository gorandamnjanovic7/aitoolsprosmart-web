// ============================================================================
// FAJL: src/dodatno/V10LiveWebsiteHeroSimulator.jsx
// NAMENA: Interaktivni "Live Website Hero Tester" unutar Lightbox-a
//         (Radi automatski za Stock Vault I, Stock Vault II, Mockups & Pitch)
// ============================================================================
import React, { useState } from 'react';
import {
  Monitor, Sparkles, ArrowUpRight, ShieldCheck, Play,
  AlignLeft, AlignCenter, Sliders, Type
} from 'lucide-react';

const HERO_THEMES = [
  {
    id: 'saas_ai',
    tabLabel: 'AI / SaaS',
    brand: 'AETHERCORE AI',
    navLinks: ['Platform', 'Neural Engine', 'Security', 'Enterprise'],
    navCta: 'Book Demo',
    badge: 'SOC2 TYPE II • NEXT-GEN INFRASTRUCTURE',
    headline: 'Autonomous Intelligence Built for Sovereign Scale.',
    subtext: 'Deploy zero-latency enterprise AI clusters with hardware-level encryption and deterministic governance.',
    primaryBtn: 'Start Enterprise Trial',
    secondaryBtn: 'Architecture Docs',
    accentBg: 'bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400 text-slate-950',
    badgeStyle: 'bg-cyan-500/15 border-cyan-300/45 text-cyan-200',
    metrics: [
      { k: '99.999%', v: 'Uptime SLA' },
      { k: '<1.4ms', v: 'Edge Latency' },
      { k: '$4.2B+', v: 'Protected Ops' }
    ]
  },
  {
    id: 'real_estate',
    tabLabel: 'Real Estate',
    brand: 'SOLIS ESTATES',
    navLinks: ['Sky Penthouses', 'Cliffside Villas', 'Architecture', 'Private Viewing'],
    navCta: 'Inquire',
    badge: 'OFF-MARKET TROPHY PORTFOLIO • MONACO & DUBAI',
    headline: 'Architectural Sanctuaries Above the Horizon.',
    subtext: 'Private oceanfront residences and cantilevered sky penthouses curated for ultra-high-net-worth principals.',
    primaryBtn: 'Schedule Private Tour',
    secondaryBtn: 'Download Dossier',
    accentBg: 'bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14]',
    badgeStyle: 'bg-[#C5A059]/20 border-[#F3E5AB]/50 text-[#F3E5AB]',
    metrics: [
      { k: '€18M–€95M', v: 'Mandates' },
      { k: '14,500 sq.ft', v: 'Sky Villa' },
      { k: '100%', v: 'Private Registry' }
    ]
  },
  {
    id: 'wealth_horology',
    tabLabel: 'Wealth & Watch',
    brand: 'MAISON AURUM',
    navLinks: ['Calibres', 'Bespoke Atelier', 'Heritage', 'Geneva Salon'],
    navCta: 'Private Salon',
    badge: 'GENEVA SEAL • LIMITED TO 25 PIECES WORLDWIDE',
    headline: 'Mastery Forged in Titanium & 24K Gold.',
    subtext: 'Hand-assembled skeleton tourbillon movements and private wealth preservation assets engineered across generations.',
    primaryBtn: 'Request Allocation',
    secondaryBtn: 'Inspect Calibre',
    accentBg: 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950',
    badgeStyle: 'bg-amber-500/15 border-amber-300/50 text-amber-200',
    metrics: [
      { k: '72 Hours', v: 'Power Reserve' },
      { k: 'Grade 5', v: ' Brushed Titanium' },
      { k: '25 Units', v: 'Annual Edition' }
    ]
  },
  {
    id: 'exotic_charter',
    tabLabel: 'Auto & Aviation',
    brand: 'VANGUARD BESPOKE',
    navLinks: ['Hypercars', 'Global Jets', 'Superyachts', 'Membership'],
    navCta: 'Charter Desk',
    badge: 'GLOBAL 4-HOUR DISPATCH • ZERO BROKER FEES',
    headline: 'Command Air, Ocean & Asphalt Without Compromise.',
    subtext: 'Forged-carbon performance engineering paired with bespoke intercontinental jet and superyacht access.',
    primaryBtn: 'Configure Specification',
    secondaryBtn: 'View Fleet',
    accentBg: 'bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 text-slate-950',
    badgeStyle: 'bg-emerald-500/15 border-emerald-300/45 text-emerald-200',
    metrics: [
      { k: '7,700 nm', v: 'Nonstop Range' },
      { k: '2.4 sec', v: '0–100 km/h' },
      { k: '24/7', v: 'VIP Concierge' }
    ]
  }
];

export default function V10LiveWebsiteHeroSimulator({ imageUrl = '' }) {
  const [themeId, setThemeId] = useState('saas_ai');
  const [aspectMode, setAspectMode] = useState('16:9'); // '16:9' | '21:9'
  const [layoutAlign, setLayoutAlign] = useState('left'); // 'left' | 'center'
  const [scrimStrength, setScrimStrength] = useState(55); // 20 - 85%
  const [customBrand, setCustomBrand] = useState('');
  const [customHeadline, setCustomHeadline] = useState('');

  const theme = HERO_THEMES.find((t) => t.id === themeId) || HERO_THEMES[0];
  const displayBrand = customBrand.trim() || theme.brand;
  const displayHeadline = customHeadline.trim() || theme.headline;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-6xl flex-1 flex flex-col justify-between bg-gradient-to-b from-[#0A111F] via-[#070C17] to-[#050810] border-2 border-[#C5A059]/60 rounded-3xl p-3.5 sm:p-5 shadow-[0_25px_80px_rgba(0,0,0,0.92)] overflow-hidden min-h-0"
    >
      {/* GORNJA KONTROLNA TRAKA: IZBOR TEME + UNOS SOPSTVENOG BRENDA I NASLOVA */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3.5 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] mr-1 flex items-center gap-1">
            <Monitor size={13} className="text-[#C5A059]" /> Industry Preset:
          </span>
          {HERO_THEMES.map((t) => {
            const active = t.id === theme.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeId(t.id)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#C5A059] via-[#E2C383] to-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-md'
                    : 'bg-[#0E1626] text-slate-200 border-white/15 hover:border-[#C5A059]/60'
                }`}
              >
                {t.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Kontrole formata (16:9 vs 21:9), poravnanja i tamne vinjete */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#0B0F1A] border border-white/15 p-0.5">
            {['16:9', '21:9'].map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAspectMode(ratio)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase cursor-pointer transition ${
                  aspectMode === ratio ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-[#0B0F1A] border border-white/15 p-0.5">
            <button
              type="button"
              onClick={() => setLayoutAlign('left')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer ${
                layoutAlign === 'left' ? 'bg-[#C5A059] text-[#0B0E14]' : 'text-slate-300'
              }`}
              title="Left Third Copy (Ideal for Obsidian & SaaS Heroes)"
            >
              <AlignLeft size={11} /> Left Third
            </button>
            <button
              type="button"
              onClick={() => setLayoutAlign('center')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer ${
                layoutAlign === 'center' ? 'bg-[#C5A059] text-[#0B0E14]' : 'text-slate-300'
              }`}
              title="Centered Executive Hero"
            >
              <AlignCenter size={11} /> Center
            </button>
          </div>

          <div className="flex items-center gap-1.5 bg-[#0B0F1A] border border-white/15 rounded-xl px-2.5 py-1">
            <Sliders size={11} className="text-[#C5A059]" />
            <span className="text-[9px] font-black uppercase text-slate-300">Scrim</span>
            <input
              type="range"
              min={15}
              max={85}
              value={scrimStrength}
              onChange={(e) => setScrimStrength(Number(e.target.value))}
              className="w-16 accent-[#C5A059] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* BRZI INPUTI ZA SOPSTVENO IME FIRME I GLAVNI H1 NASLOV */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-2.5">
        <div className="relative">
          <Type size={12} className="text-[#C5A059] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={customBrand}
            onChange={(e) => setCustomBrand(e.target.value)}
            placeholder={`Brand Name (e.g. ${theme.brand})`}
            className="w-full bg-[#090E19] border border-white/15 focus:border-[#C5A059] rounded-xl pl-8 pr-3 py-2 text-xs font-bold text-white outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <input
            type="text"
            value={customHeadline}
            onChange={(e) => setCustomHeadline(e.target.value)}
            placeholder="Type your client's live website H1 headline here to test readability..."
            className="w-full bg-[#090E19] border border-white/15 focus:border-[#C5A059] rounded-xl px-3.5 py-2 text-xs font-semibold text-white outline-none"
          />
        </div>
      </div>

      {/* SIMULIRANI DESKTOP BROWSER PROZOR SA PRAVIM HERO SAJTOM PREKO SLIKE */}
      <div className="flex-1 flex items-center justify-center min-h-0 overflow-hidden py-1">
        <div
          className={`relative w-full ${
            aspectMode === '21:9' ? 'aspect-[21/9] max-h-[54vh]' : 'aspect-[16/9] max-h-[58vh]'
          } rounded-2xl overflow-hidden border border-white/25 shadow-[0_25px_70px_rgba(0,0,0,0.95)] bg-black flex flex-col justify-between`}
        >
          {/* Chrome traka pregledača na vrhu */}
          <div className="relative z-30 h-7 bg-[#0B0F17]/95 border-b border-white/10 px-3 flex items-center justify-between text-[10px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              <span className="ml-2 font-mono text-[9px] text-slate-300 truncate">
                https://{displayBrand.toLowerCase().replace(/[^a-z0-9]/g, '') || 'clientbrand'}.com
              </span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1">
              <ShieldCheck size={11} /> V10 {aspectMode} WebP Ready
            </span>
          </div>

          {/* POZADINSKA SLIKA IZ PAKETA + PODESIVA TAMNA VINJETA ZA ČITLJIVOST */}
          <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
            <img
              src={imageUrl}
              alt="Live Website Hero Background"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
            />

            {/* Pametni gradijent: štiti levu trećinu (ili centar) za besprekoran kontrast teksta */}
            <div
              style={{
                background:
                  layoutAlign === 'left'
                    ? `linear-gradient(90deg, rgba(6,9,15,${(scrimStrength + 15) / 100}) 0%, rgba(6,9,15,${
                        scrimStrength / 100
                      }) 44%, rgba(6,9,15,0.12) 100%)`
                    : `radial-gradient(circle at center, rgba(6,9,15,${scrimStrength / 100}) 0%, rgba(6,9,15,${
                        (scrimStrength + 18) / 100
                      }) 100%)`
              }}
              className="pointer-events-none absolute inset-0 z-10 transition-all duration-200"
            />

            {/* GORNJI SAJT NAVBAR UNUTAR HERO SEKCIJE */}
            <div className="relative z-20 px-5 sm:px-8 pt-3.5 pb-2 flex items-center justify-between border-b border-white/10 bg-black/15 backdrop-blur-[2px]">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-[#F3E5AB]" />
                <span className="text-xs sm:text-sm font-black uppercase tracking-[0.2em] text-white">
                  {displayBrand}
                </span>
              </div>

              <div className="hidden md:flex items-center gap-5 text-[10px] font-bold uppercase tracking-widest text-slate-200">
                {theme.navLinks.map((lnk) => (
                  <span key={lnk} className="opacity-85 hover:opacity-100">{lnk}</span>
                ))}
              </div>

              <span className={`px-3 py-1 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow ${theme.accentBg}`}>
                {theme.navCta}
              </span>
            </div>

            {/* GLAVNI SADRŽAJ SAJTA (H1 + OPIS + 2 CTA DUGMETA) */}
            <div
              className={`relative z-20 px-5 sm:px-10 my-auto flex flex-col ${
                layoutAlign === 'center' ? 'items-center text-center mx-auto max-w-2xl' : 'items-start text-left max-w-xl'
              }`}
            >
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[8px] sm:text-[9px] font-black uppercase tracking-[0.18em] mb-2.5 backdrop-blur-md ${theme.badgeStyle}`}>
                <Sparkles size={10} /> {theme.badge}
              </span>

              <h2 className="text-lg sm:text-3xl lg:text-[34px] font-black tracking-tight text-white leading-[1.08] drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
                {displayHeadline}
              </h2>

              <p className="hidden sm:block text-[11px] sm:text-xs text-slate-200/95 mt-2.5 leading-relaxed max-w-md drop-shadow">
                {theme.subtext}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <span className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-xl ${theme.accentBg}`}>
                  <span>{theme.primaryBtn}</span>
                  <ArrowUpRight size={13} strokeWidth={2.8} />
                </span>
                <span className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/25 text-white text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                  <Play size={11} /> {theme.secondaryBtn}
                </span>
              </div>
            </div>

            {/* DONJA METRIČKA TRAKA UNUTAR SAJTA */}
            <div className="relative z-20 px-5 sm:px-8 py-2.5 bg-black/35 backdrop-blur-sm border-t border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-5 sm:gap-8">
                {theme.metrics.map((m) => (
                  <div key={m.v} className="text-left">
                    <div className="text-[10px] sm:text-xs font-black text-white leading-none">{m.k}</div>
                    <div className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-slate-300 mt-0.5">{m.v}</div>
                  </div>
                ))}
              </div>
              <span className="hidden sm:inline-block text-[9px] font-mono font-bold text-[#F3E5AB]">
                Calm Negative Space • Instant H1 Contrast
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// KRAJ FAJLA: src/dodatno/V10LiveWebsiteHeroSimulator.jsx