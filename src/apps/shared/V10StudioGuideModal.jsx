import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, BookOpen, CheckCircle2, Clock, Crown, DollarSign,
  ShieldCheck, Sparkles, TrendingUp, X
} from 'lucide-react';
import { APPS_REGISTRY } from '../appsRegistry';
import { getStudioPlaybook } from './studioPlaybooks';

export function V10StudioGuideModal({
  isOpen,
  onClose,
  studio,
  isInsideStudio = false,
  onUnlockClick,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !studio) return null;

  const totalStudios = APPS_REGISTRY.length;
  const studioIndex = Math.max(0, APPS_REGISTRY.findIndex((a) => a.id === studio.id));
  const studioNum = String(studioIndex + 1).padStart(2, '0');
  const playbook = getStudioPlaybook(studio.id);
  const Icon = studio.icon;

  const overview = playbook?.overview || studio.problemSolved || studio.summary;
  const steps = playbook?.howToUse || (studio.steps3 || []).map((s) => `${s.title}: ${s.detail}`);
  const advantages = playbook?.advantages || [
    '100% browser-local execution with strict client NDA privacy and zero cloud uploads.',
    'Zero recurring per-seat SaaS fees or external API token charges.',
    'White-Label Agency branding across all client-facing Vector PDFs, 4K PNGs & .ZIPs.',
    'Production-grade print, broadcast, and commercial B2B accuracy.',
  ];
  const timeSavings = playbook?.timeSavings || {
    legacyWorkflow: '4–12 hours of manual desktop design & multi-tool handoffs',
    v10Workflow: '5–15 minutes browser-native automated production',
    hoursSavedPerProject: '4–10+ hours saved per project',
    agencyDollarValue: '$1,500–$5,000 billable deliverable',
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[100050] flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="v10-studio-guide-title"
        data-v10-studio-guide-modal={studio.id}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] rounded-3xl border border-[#D4AF37]/45 bg-[#090b10] text-zinc-100 shadow-[0_32px_110px_rgba(0,0,0,0.96)] overflow-hidden flex flex-col"
      >
        {/* Top Champagne-Gold Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-[#8C6A1F] via-[#F3E5AB] to-[#D4AF37] shrink-0" />

        {/* Header */}
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 bg-gradient-to-r from-[#0e121c] via-[#12100d] to-[#0d111a] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/55 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.18em]">
                <BookOpen className="w-3 h-3 text-[#D4AF37]" />
                <span>STUDIO #{studioNum} OF {totalStudios}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15 text-zinc-300 text-[10px] font-bold uppercase tracking-wider">
                {studio.category}
              </span>
              {studio.price && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-black">
                  {studio.price}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {Icon && (
                <span className="p-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
              )}
              <h2 id="v10-studio-guide-title" className="text-lg sm:text-2xl font-black text-white leading-tight">
                {studio.title}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-zinc-300 mt-2.5 leading-relaxed">
              {overview}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Studio Guide and ROI modal"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 flex-1">
          {/* 1. Numbered Step-by-Step Workflow */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="text-xs font-black uppercase tracking-[0.18em] text-[#F3E5AB]">
                Step-by-Step Operational Workflow ({steps.length} Steps)
              </h3>
            </div>
            <div className="space-y-2">
              {steps.map((stepText, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#D4AF37] to-[#B58B27] text-black font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-xs sm:text-[13px] text-zinc-200 leading-relaxed">{stepText}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Strategic & Technical B2B Advantages */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
                Strategic &amp; Technical B2B Advantages
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {advantages.map((adv, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#0e131e] border border-white/10 p-3.5 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-200 leading-relaxed">{adv}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Side-by-Side Agency Time-Savings & ROI Breakdown */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="text-xs font-black uppercase tracking-[0.18em] text-[#F3E5AB]">
                Agency Time-Savings &amp; Commercial ROI Breakdown
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-rose-500/25 bg-rose-950/15 p-4">
                <div className="text-[10px] font-black uppercase tracking-widest text-rose-300 mb-1.5">
                  Legacy Manual Workflow
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{timeSavings.legacyWorkflow}</p>
              </div>
              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/20 p-4">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300 mb-1.5">
                  V10 Browser-Native Workflow
                </div>
                <p className="text-xs text-white font-semibold leading-relaxed">{timeSavings.v10Workflow}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-[#111520] px-4 py-3 flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[9.5px] font-black uppercase tracking-widest text-zinc-400">
                    Hours Saved Per Project
                  </div>
                  <div className="text-sm font-black text-white mt-0.5">{timeSavings.hoursSavedPerProject}</div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#16130c] px-4 py-3 flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#D4AF37] flex items-center justify-center shrink-0">
                  <DollarSign className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[9.5px] font-black uppercase tracking-widest text-[#F3E5AB]">
                    Agency Billable Value / Protection
                  </div>
                  <div className="text-sm font-black text-white mt-0.5">{timeSavings.agencyDollarValue}</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-7 py-4 bg-[#07090e] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onUnlockClick?.();
            }}
            className="px-4 py-2.5 rounded-xl bg-[#D4AF37]/15 hover:bg-[#D4AF37] text-[#F3E5AB] hover:text-black border border-[#D4AF37]/50 font-black text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Unlock White-Label Pro / All-{totalStudios} Suite</span>
          </button>

          <div className="flex items-center gap-2 ml-auto">
            {isInsideStudio ? (
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-emerald-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <span>Return to Live Studio</span>
              </button>
            ) : (
              <Link
                to={studio.path}
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-[#D4AF37] hover:brightness-110 text-black font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-lg"
              >
                <span>Launch Studio Live</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}

export default V10StudioGuideModal;
