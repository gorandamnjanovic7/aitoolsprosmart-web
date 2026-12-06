// ============================================================================
// FAJL: src/dodatno/V10ExclusiveBuyoutGuideModal.jsx
// NAMENA: Korak 2 — Edukativni B2B modal za kupce koji objašnjava šta tačno
//         znači "Exclusive Market Buyout ($1,290 — Retire From Public Store)"
// ============================================================================
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Lock, Crown, ShieldCheck, Info, X, CheckCircle2,
  Sparkles, Ban, Globe, ArrowRight
} from 'lucide-react';
import { trackV8Action } from '../utils/analytics';

export default function V10ExclusiveBuyoutGuideModal({
  buyoutPrice = '1290.00',
  enterprisePrice = '590.00',
  standardPrice = '349.00',
  sceneCount = 20,
  onSelectBuyoutTier
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleActivateBuyout = () => {
    trackV8Action('exclusive_buyout_tier_selected_from_guide', {
      price: Number(buyoutPrice),
      scenes: sceneCount
    });
    if (onSelectBuyoutTier) onSelectBuyoutTier();
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          trackV8Action('exclusive_buyout_guide_opened');
          setIsOpen(true);
        }}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-fuchsia-500/15 hover:bg-fuchsia-400 text-fuchsia-200 hover:text-slate-950 border border-fuchsia-400/45 text-[9px] font-black uppercase tracking-wider transition cursor-pointer"
        title="Read full explanation of Exclusive Market Buyout & Store Retirement"
      >
        <Info size={11} />
        <span>How Buyout Works</span>
      </button>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999999] bg-[#05070E]/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans"
            onClick={() => setIsOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-b from-[#17112B] via-[#0E1020] to-[#080A14] border-2 border-[#F3E5AB]/70 shadow-[0_30px_95px_rgba(0,0,0,0.95),0_0_50px_rgba(192,132,252,0.22)] overflow-hidden text-white"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-fuchsia-400 via-[#F3E5AB] to-[#C5A059]" />

              {/* ZAGLAVLJE */}
              <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-white/10 flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-500/20 border border-fuchsia-300/45 text-fuchsia-200 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Lock size={11} /> VIP Market Exclusivity • Permanent Vault Retirement
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white mt-2">
                    What Is Exclusive Market Buyout (${buyoutPrice})?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                    Designed for luxury real estate developers, horology maisons, private aviation brands, and flagship SaaS launches that refuse to share hero visuals with competitors.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-[#F3E5AB] text-slate-200 hover:text-slate-950 transition cursor-pointer shrink-0"
                >
                  <X size={18} strokeWidth={2.6} />
                </button>
              </div>

              {/* GLAVNO OBJAŠNJENJE ZA KUPCA U 3 TAČKE + UPOREDNA TABELA */}
              <div className="px-6 sm:px-8 py-6 space-y-5 max-h-[70vh] overflow-y-auto text-left">
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#0B0E1A] border border-fuchsia-400/30 p-4 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200 flex items-center justify-center shrink-0">
                      <Ban size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-fuchsia-200">
                        1. Permanent Removal From Public Store Within 24h
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Upon checkout settlement, every scene in your selection (up to {sceneCount} Master 150MP scenes) is <strong className="text-white">permanently delisted and retired</strong> from public sale on Visionary Factory within 24 hours. Zero future competitors can license them.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#0B0E1A] border border-[#C5A059]/40 p-4 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-[#F3E5AB]/50 text-[#F3E5AB] flex items-center justify-center shrink-0">
                      <Globe size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#F3E5AB]">
                        2. Full Global Enterprise Rights Included
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Includes unlimited worldwide OOH highway billboards, architectural wraps, luxury print catalogs, broadcast TV, paid digital ads, and unlimited agency/corporate seats — with <strong className="text-white">zero attribution required</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#0B0E1A] border border-emerald-400/30 p-4 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center shrink-0">
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-300">
                        3. Signed Vault Retirement Certificate (PDF)
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Your legal department receives an official <strong className="text-white">Exclusive Market Buyout &amp; Store Retirement Agreement</strong> listing the exact retired asset hashes (<em>forward-exclusive from settlement timestamp; any standard non-exclusive licenses issued prior to buyout date remain valid</em>).
                      </p>
                    </div>
                  </div>
                </div>

                {/* BRZO POREĐENJE SVE 3 OPCIJE DA KUPAC ODMAH VIDI RAZLIKU */}
                <div className="rounded-2xl bg-[#070912] border border-white/15 overflow-hidden">
                  <div className="px-4 py-2.5 bg-white/5 border-b border-white/10 text-[10px] font-black uppercase tracking-widest text-[#F3E5AB]">
                    Quick 3-Tier License Comparison
                  </div>
                  <div className="divide-y divide-white/10 text-xs">
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <strong className="text-white">Standard Commercial (${standardPrice})</strong>
                        <div className="text-[11px] text-slate-400">1 Client / 1 Project • Web &amp; Print up to 5k • Remains in store</div>
                      </div>
                      <span className="text-xs font-black text-sky-300 shrink-0">${standardPrice}</span>
                    </div>
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <strong className="text-[#F3E5AB]">Global Enterprise (${enterprisePrice})</strong>
                        <div className="text-[11px] text-slate-400">Unlimited Clients, OOH Billboards &amp; TV • Remains in store</div>
                      </div>
                      <span className="text-xs font-black text-[#F3E5AB] shrink-0">${enterprisePrice}</span>
                    </div>
                    <div className="p-3.5 bg-fuchsia-500/10 flex items-center justify-between gap-2">
                      <div>
                        <strong className="text-fuchsia-200 flex items-center gap-1">
                          <Crown size={13} className="text-[#F3E5AB]" /> Exclusive Market Buyout (${buyoutPrice})
                        </strong>
                        <div className="text-[11px] text-fuchsia-100/85">All Global Enterprise Rights + <strong>Permanently Retired From Store</strong></div>
                      </div>
                      <span className="text-xs font-black text-fuchsia-200 shrink-0">${buyoutPrice}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* PODNOŽJE MODALA */}
              <div className="px-6 sm:px-8 py-4 bg-[#060811] border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/15 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer"
                >
                  Close Guide
                </button>

                {onSelectBuyoutTier && (
                  <button
                    type="button"
                    onClick={handleActivateBuyout}
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-fuchsia-400 via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(217,70,239,0.4)] cursor-pointer"
                  >
                    <CheckCircle2 size={15} strokeWidth={2.8} />
                    <span>Select Exclusive Buyout (${buyoutPrice})</span>
                    <ArrowRight size={15} strokeWidth={2.8} />
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
// KRAJ FAJLA: src/dodatno/V10ExclusiveBuyoutGuideModal.jsx