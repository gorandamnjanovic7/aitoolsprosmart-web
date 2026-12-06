// ============================================================================
// FAJL: src/dodatno/V10SmartCrossSellBox.jsx
// NAMENA: Korak 3 — Pametni B2B "One-Click Order Bump (+$99 UI/UX + PSD Kit)"
//         sa automatskim prepoznavanjem niše i jasnim vodičem za kupca!
// ============================================================================
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles, Code2, Layers, Info, X, Check, CheckCircle2,
  ExternalLink, Zap, Clock, ShieldCheck, ArrowRight
} from 'lucide-react';
import { trackV8Action } from '../utils/analytics';

export const CROSS_SELL_PRICE_NUM = 99;

export const UIUX_CROSS_SELL_KITS = [
  {
    id: 'uiux_real_estate_arch',
    matchKeywords: ['VILLA', 'ESTATE', 'INTERIOR', 'ARCHITECT', 'PENTHOUSE', 'HOTEL'],
    title: 'Luxury Real Estate & Architectural React + PSD UI Kit',
    shortTag: 'Real Estate & Villa UI Kit',
    deliverables: 'Production React/Tailwind Landing Page + Layered Master .PSD + Interactive Property Showcase'
  },
  {
    id: 'uiux_horology_wealth',
    matchKeywords: ['WATCH', 'HOROLOGY', 'TIMEPIECE', 'GOLD', 'DIAMOND', 'JEWEL'],
    title: 'Haute Horology & Sovereign Wealth React + PSD UI Kit',
    shortTag: 'Horology & Luxury Brand UI Kit',
    deliverables: 'Production React/Tailwind Showcase (Monarch / Lumen Style) + Master .PSD + Macro Spec Grid'
  },
  {
    id: 'uiux_aviation_yacht',
    matchKeywords: ['JET', 'AVIATION', 'YACHT', 'MARINE', 'AUTO', 'SUPERCAR', 'CHARTER'],
    title: 'Private Aviation, Superyacht & Bespoke Charter React + PSD Kit',
    shortTag: 'Aviation, Yacht & Exotic Charter UI Kit',
    deliverables: 'Production React/Tailwind Fleet & Charter Booking UI + Layered Master .PSD'
  },
  {
    id: 'uiux_michelin_hospitality',
    matchKeywords: ['FOOD', 'CULINARY', 'MICHELIN', 'RESTAURANT', 'BEVERAGE', 'CHEF', 'WINE'],
    title: 'Michelin Fine-Dining & Culinary Hospitality React + PSD Kit',
    shortTag: 'Michelin Dining & Hospitality UI Kit',
    deliverables: 'Production React/Tailwind Tasting Menu & Reservation UI + Master .PSD Templates'
  },
  {
    id: 'uiux_obsidian_saas_ai',
    matchKeywords: ['OBSIDIAN', 'SAAS', 'TECH', 'CYBER', 'AI', 'MOCKUP', 'DARK'],
    title: 'Enterprise AI, Dark-Mode SaaS & Web3 Protocol React + PSD Kit',
    shortTag: 'Obsidian SaaS & AI Platform UI Kit',
    deliverables: 'Production React/Tailwind High-Converting SaaS Hero, Pricing & Bento Grid + Master .PSD'
  }
];

export function detectRecommendedUiUxKit(scenes = []) {
  if (!Array.isArray(scenes) || scenes.length === 0) {
    return UIUX_CROSS_SELL_KITS[4]; // Default: Obsidian SaaS & Luxury Dark UI
  }
  const combined = scenes
    .map((s) => `${s.paketTitle || ''} ${s.storeSection || ''} ${s.volTitle || ''}`.toUpperCase())
    .join(' ');

  for (const kit of UIUX_CROSS_SELL_KITS) {
    if (kit.matchKeywords.some((kw) => combined.includes(kw))) {
      return kit;
    }
  }
  return UIUX_CROSS_SELL_KITS[0];
}

export default function V10SmartCrossSellBox({
  scenes = [],
  enabled = false,
  onToggleEnabled,
  selectedKitId = '',
  onSelectKitId
}) {
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const autoKit = detectRecommendedUiUxKit(scenes);
  const activeKit =
    UIUX_CROSS_SELL_KITS.find((k) => k.id === selectedKitId) || autoKit;

  // Ako roditelj još nije postavio kitId, sinhronizujemo sa automatski prepoznatim
  useEffect(() => {
    if (!selectedKitId && onSelectKitId && autoKit?.id) {
      onSelectKitId(autoKit.id);
    }
  }, [autoKit?.id, selectedKitId, onSelectKitId]);

  const handleToggle = () => {
    const next = !enabled;
    trackV8Action('cross_sell_uiux_toggled', {
      enabled: next,
      kit_id: activeKit.id,
      add_on_value: CROSS_SELL_PRICE_NUM
    });
    if (onToggleEnabled) onToggleEnabled(next);
  };

  return (
    <>
      {/* GLAVNI VIP ORDER-BUMP BOKS U KORPI / PITCHU */}
      <div
        className={`rounded-2xl border-2 p-4 sm:p-5 transition-all relative overflow-hidden ${
          enabled
            ? 'bg-gradient-to-r from-[#0D231E] via-[#102A26] to-[#0D1E2B] border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.22)]'
            : 'bg-gradient-to-r from-[#131B2E] via-[#172036] to-[#131B2E] border-amber-400/50 hover:border-[#F3E5AB]'
        }`}
      >
        {/* Gornja traka sa bedžom uštede i dugmetom "Why Add This? (How It Works)" */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
              <Zap size={10} strokeWidth={3} /> VIP Bundle Add-On • Save 50%
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              Auto-Matched To Your Selected Scenes
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/ui-ux/vault"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[10px] font-black uppercase tracking-wider text-sky-300 hover:text-white flex items-center gap-1 underline"
            >
              <span>Inspect UI Vault</span>
              <ExternalLink size={11} />
            </a>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                trackV8Action('cross_sell_guide_modal_opened');
                setIsGuideOpen(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#091220] hover:bg-amber-400 text-[#F3E5AB] hover:text-slate-950 border border-[#C5A059]/50 text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition cursor-pointer"
            >
              <Info size={11} />
              <span>Why Add This?</span>
            </button>
          </div>
        </div>

        {/* Srednji red: Veliki jasni Checkbox + Objašnjenje + Cena (+$99 umesto $199) */}
        <div
          onClick={handleToggle}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
        >
          <div className="flex items-start gap-3.5 text-left">
            <div
              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                enabled
                  ? 'bg-emerald-400 border-white text-slate-950 scale-110 shadow-[0_0_15px_rgba(52,211,153,0.6)]'
                  : 'bg-[#090D16] border-[#C5A059] text-transparent hover:border-white'
              }`}
            >
              <Check size={15} strokeWidth={3.5} />
            </div>

            <div>
              <h4 className="text-xs sm:text-sm font-black uppercase tracking-wide text-white leading-snug">
                Yes — Add Matching Production Website UI/UX Kit (React Code + Layered .PSD)
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-1 leading-relaxed">
                Don&apos;t start from a blank Figma/code screen! Drop your 150MP scenes straight into a ready-to-deploy <strong className="text-[#F3E5AB]">{activeKit.shortTag}</strong> and save <strong className="text-white">40+ agency dev/design hours</strong>.
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 pl-9 sm:pl-0 border-t sm:border-t-0 border-white/10 pt-2.5 sm:pt-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs line-through text-slate-400 font-bold">$199</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-300">+${CROSS_SELL_PRICE_NUM}</span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-[#F3E5AB]">
              {enabled ? '✓ Added To Order & Quote' : '1-Click Bundle Upgrade'}
            </span>
          </div>
        </div>

        {/* Izbor konkretnog UI/UX Kita (kupac može i ručno da promeni temu kita) */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-3.5 pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        >
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Code2 size={13} className="text-emerald-400 shrink-0" />
            <span>Selected UI/UX Architecture:</span>
          </span>

          <select
            value={activeKit.id}
            onChange={(e) => {
              if (onSelectKitId) onSelectKitId(e.target.value);
              if (!enabled && onToggleEnabled) onToggleEnabled(true);
            }}
            className="bg-[#080C14] border border-white/20 focus:border-[#F3E5AB] rounded-xl px-3 py-1.5 text-[11px] font-bold text-[#F3E5AB] outline-none cursor-pointer sm:max-w-md w-full"
          >
            {UIUX_CROSS_SELL_KITS.map((kit) => (
              <option key={kit.id} value={kit.id} className="bg-[#0B0E14] text-white">
                {kit.title} (+$99)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* EDUKATIVNI MODAL ZA KUPCA: ŠTA TAČNO DOBIJA ZA +$99 I ZAŠTO MU SE ISPLATI */}
      {isGuideOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999999] bg-[#040812]/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans"
            onClick={() => setIsGuideOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-b from-[#0E1F2F] via-[#0A1524] to-[#060C16] border-2 border-emerald-400/60 shadow-[0_30px_95px_rgba(0,0,0,0.95)] overflow-hidden text-white"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-[#F3E5AB] to-sky-400" />

              <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-white/10 flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Sparkles size={11} /> Turn Raw 150MP Visuals Into A Live Client Website
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white mt-2">
                    Why Agencies Add The +${CROSS_SELL_PRICE_NUM} UI/UX Production Kit
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                    Instead of handing your developers raw images and waiting 2 weeks for layout design, get the complete luxury frontend &amp; PSD system engineered specifically for V10 visuals.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsGuideOpen(false)}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-emerald-400 text-slate-200 hover:text-slate-950 transition cursor-pointer shrink-0"
                >
                  <X size={18} strokeWidth={2.6} />
                </button>
              </div>

              <div className="px-6 sm:px-8 py-6 space-y-4 max-h-[68vh] overflow-y-auto text-left">
                <div className="rounded-2xl bg-[#07101C] border border-emerald-400/30 p-4 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center shrink-0">
                    <Code2 size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-300">
                      1. Clean React + Tailwind Code &amp; Layered Master .PSD
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Includes full responsive React components (`.jsx` + Tailwind CSS) AND high-resolution layered Adobe Photoshop / Photopea `.PSD` files with pre-calibrated typography, gold/obsidian glass cards, and hero negative-space grids.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#07101C] border border-amber-400/30 p-4 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/50 text-[#F3E5AB] flex items-center justify-center shrink-0">
                    <Clock size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#F3E5AB]">
                      2. Saves 40+ Hours of Design &amp; Frontend Engineering
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Hiring a senior UI/UX designer and React developer to build a luxury landing page costs <strong className="text-white">$2,500–$6,000</strong>. With this bundle add-on, you deploy a client-ready showcase the same afternoon for <strong className="text-emerald-300">+${CROSS_SELL_PRICE_NUM}</strong> (50% off standalone Vault pricing).
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#07101C] border border-sky-400/30 p-4 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-300 flex items-center justify-center shrink-0">
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-sky-300">
                      3. Covered Under Your Same B2B Invoice &amp; License
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Automatically inherits your selected license tier (<em>Standard Commercial</em>, <em>Global Enterprise</em>, or <em>Exclusive Buyout</em>) and appears as an itemized line on your <strong className="text-white">Pro-Forma Quote &amp; Tax Invoice PDF</strong>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-4 bg-[#050A12] border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsGuideOpen(false)}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/15 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer"
                >
                  Close Guide
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (onToggleEnabled) onToggleEnabled(true);
                    setIsGuideOpen(false);
                  }}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(52,211,153,0.45)] cursor-pointer"
                >
                  <CheckCircle2 size={15} strokeWidth={2.8} />
                  <span>{enabled ? 'Already Included In Your Bundle' : `Add ${activeKit.shortTag} (+$${CROSS_SELL_PRICE_NUM})`}</span>
                  <ArrowRight size={15} strokeWidth={2.8} />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
// KRAJ FAJLA: src/dodatno/V10SmartCrossSellBox.jsx