import React, { useState } from 'react';
import {
  ArrowLeft, Calendar, Check, CheckCircle2, Copy, Crown, Download,
  FileCheck2, Lock, ShieldCheck, Sparkles, TrendingUp, Building2
} from 'lucide-react';
import {
  CURRENCY_LIST,
  LICENSE_SCHEDULES,
  formatCurrencyAmount,
} from './pitchPresets';
import { computeProposalFinancials } from './proposalDealEngine';
import SignaturePadCanvas from './SignaturePadCanvas';
import AttachedPdfViewerSection from './AttachedPdfViewerSection';

/**
 * Dedicated dark-obsidian & gold Executive B2B Client Deal Room.
 * Active when `?proposal=<id>` is in the URL or when the agency toggles `Preview Client View`.
 * Hides internal agency editing controls and lets the client choose Tier, toggle Add-Ons,
 * inspect ROI & Milestones, sign via HTML5 Canvas e-Signature Pad, lock the contract in Firestore,
 * and download the Executed B2B Contract & Pro-Forma Invoice PDF.
 */
export default function ClientDealRoomView({
  brief,
  agencyBrand,
  proposalId,
  liveUrl,
  isPreviewMode = false,
  isProUnlocked = false,
  executedContract = null,
  onSelectTier,
  onToggleAddon,
  onChangeCurrency,
  onSignAndLock,
  onDownloadExecutedPdf,
  onExitPreview,
  onCopyLiveUrl,
  onOpenLicenseModal,
  signing = false,
  exportingContractPdf = false,
}) {
  const [signerName, setSignerName] = useState(
    () => executedContract?.signerName || String(brief.clientContact || '').split(',')[0].trim()
  );
  const [signerTitle, setSignerTitle] = useState(
    () => executedContract?.signerTitle || String(brief.clientContact || '').split(',').slice(1).join(',').trim() || 'Authorized Executive'
  );
  const [signerEmail, setSignerEmail] = useState(
    () => executedContract?.signerEmail || brief.clientEmail || ''
  );
  const [acceptedTerms, setAcceptedTerms] = useState(Boolean(executedContract));
  const [signatureDataUrl, setSignatureDataUrl] = useState(executedContract?.signatureDataUrl || '');
  const [hasStroke, setHasStroke] = useState(Boolean(executedContract?.signatureDataUrl));
  const [formError, setFormError] = useState('');

  const isLocked = Boolean(executedContract);
  const fin = computeProposalFinancials(brief, { forceTiers: true });
  const fmt = (n) => formatCurrencyAmount(n, fin.currency);
  const licenseFallback = LICENSE_SCHEDULES[brief.licenseTier] || LICENSE_SCHEDULES.whitelabel;
  const licenseObj = {
    title: brief.licenseTitle || licenseFallback.title,
    clauses:
      Array.isArray(brief.licenseClauses) && brief.licenseClauses.length > 0
        ? brief.licenseClauses
        : licenseFallback.clauses,
  };

  const brandEnabled = agencyBrand?.enabled !== false;
  const accent = (brandEnabled && agencyBrand?.accentColor) || brief.accentColor || '#D4AF37';
  const rawAgencyName = ((brandEnabled && agencyBrand?.agencyName) || brief.agencyName || '').trim();
  const agencyTitle = rawAgencyName || '[YOUR AGENCY / STUDIO NAME]';
  const agencyTagline = ((brandEnabled && agencyBrand?.tagline) || brief.agencyTagline || '').trim();
  const agencyEmail = ((brandEnabled && agencyBrand?.email) || brief.agencyEmail || '').trim();
  const agencyWebsite = ((brandEnabled && agencyBrand?.website) || brief.agencyWebsite || '').trim();
  const agencyLogo = (brandEnabled && agencyBrand?.logoDataUrl) || brief.agencyLogo || '';

  const handleSubmitSignature = async (e) => {
    e.preventDefault();
    if (isLocked || signing) return;
    if (!signerName.trim()) {
      setFormError('Please enter your Full Name before signing.');
      return;
    }
    if (!signerEmail.trim() || !signerEmail.includes('@')) {
      setFormError('Please enter a valid Company Email address.');
      return;
    }
    if (!hasStroke || !signatureDataUrl) {
      setFormError('Please draw your handwritten signature in the signature pad above.');
      return;
    }
    if (!acceptedTerms) {
      setFormError('Please confirm binding acceptance of the scope, milestones, and commercial terms.');
      return;
    }
    setFormError('');
    await onSignAndLock({
      signer: {
        name: signerName.trim(),
        title: signerTitle.trim() || 'Authorized Representative',
        email: signerEmail.trim(),
      },
      signatureDataUrl,
    });
  };

  return (
    <div
      data-testid="v10-client-deal-room"
      className="flex-1 bg-[radial-gradient(ellipse_at_top,#151927_0%,#07090f_60%,#040509_100%)] text-zinc-100 overflow-y-auto"
    >
      {/* Preview Mode Sticky Banner (Agency-only preview bar) */}
      {isPreviewMode && (
        <div className="sticky top-0 z-30 border-b border-amber-400/35 bg-[#0e121c]/95 backdrop-blur-md px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-black uppercase tracking-widest shrink-0">
              Client Deal View Preview
            </span>
            <span className="text-xs text-zinc-300 truncate">
              Interactive preview of the exact link your client receives ({proposalId || brief.proposalRef})
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {liveUrl && (
              <button
                type="button"
                onClick={onCopyLiveUrl}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-amber-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Live Link</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitPreview}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Builder</span>
            </button>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* 1. White-Label Executive Agency Header Card */}
        <header
          className="rounded-3xl border border-white/10 bg-[#0b0f18]/95 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
          style={{ borderTop: `4px solid ${accent}` }}
        >
          <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/10">
            <div className="flex items-center gap-4 min-w-0">
              {agencyLogo ? (
                <img
                  src={agencyLogo}
                  alt={agencyTitle}
                  className="h-14 w-14 rounded-2xl object-contain bg-black/50 border border-white/15 p-1.5 shrink-0"
                />
              ) : (
                <div
                  className="h-14 w-14 rounded-2xl flex items-center justify-center font-black text-xl text-black shrink-0 shadow-lg"
                  style={{ backgroundColor: accent }}
                >
                  {agencyTitle.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-[0.24em]" style={{ color: accent }}>
                  Executive B2B Proposal &amp; Agreement Room
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight truncate mt-0.5">
                  {agencyTitle}
                </h1>
                <p className="text-xs text-zinc-400 truncate mt-0.5">
                  {agencyTagline}
                  {agencyEmail ? ` · ${agencyEmail}` : ''}
                  {agencyWebsite ? ` · ${agencyWebsite}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isLocked ? (
                <div
                  data-testid="v10-contract-executed-badge"
                  className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 flex items-center gap-2"
                >
                  <FileCheck2 className="w-4 h-4 shrink-0" />
                  <div className="text-left">
                    <div className="text-[10px] font-black uppercase tracking-widest leading-none">
                      Signed &amp; Executed
                    </div>
                    <div className="text-[11px] font-mono text-emerald-200 mt-0.5">
                      {executedContract.contractId}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-right">
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                    Proposal Reference
                  </div>
                  <div className="text-xs font-mono font-bold text-white mt-0.5">
                    {proposalId || brief.proposalRef} · Valid until {brief.validUntil}
                  </div>
                </div>
              )}

              {/* Live Currency Switcher (disabled once contract is locked) */}
              <div className="flex items-center rounded-xl bg-black/50 border border-white/10 p-1 gap-0.5">
                {CURRENCY_LIST.map((c) => {
                  const active = fin.currency === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      disabled={isLocked}
                      onClick={() => onChangeCurrency?.(c.code)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition-colors ${
                        active
                          ? 'bg-amber-400 text-black'
                          : 'text-zinc-400 hover:text-white disabled:opacity-40'
                      } ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      {c.code}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Client Organization & Headline Investment Bar */}
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center bg-gradient-to-r from-white/[0.02] via-transparent to-amber-500/[0.04]">
            <div className="lg:col-span-2 space-y-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                <Building2 className="w-3.5 h-3.5" style={{ color: accent }} />
                <span>Prepared Exclusively For {brief.clientCompany}</span>
                {brief.clientContact && <span className="text-zinc-500">· {brief.clientContact}</span>}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                {brief.projectTitle}
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed max-w-3xl">
                {brief.executiveSummary}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/50 p-5 lg:text-right space-y-1">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                {isLocked ? 'Locked Agreement Value' : 'Live Selected Investment'}
              </div>
              <div className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: accent }}>
                {fmt(fin.grandTotal)}
              </div>
              <div className="text-xs text-zinc-300 font-semibold">
                {fin.activeTier?.name} Tier
                {fin.activeAddons.length > 0 ? ` + ${fin.activeAddons.length} Add-On${fin.activeAddons.length > 1 ? 's' : ''}` : ''}
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center lg:justify-end gap-1.5 pt-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Est. Delivery: {fin.totalDays} Business Days</span>
              </div>
            </div>
          </div>
        </header>

        {/* 2. Executive ROI Value Summary */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-[0.22em] text-zinc-400 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>01 · Projected Executive ROI &amp; Value Impact</span>
            </h3>
            {!isProUnlocked && (
              <button
                type="button"
                onClick={onOpenLicenseModal}
                className="text-[10px] font-black uppercase tracking-wider text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Specimen Demo Mode</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                label: 'Annual Incremental Rev',
                val: fmt(fin.roiMetrics.annualIncrementalRev),
                sub: `+${fin.roiMetrics.extraMonthlyLeads} qualified leads / mo`,
              },
              {
                label: 'First-Year Net ROI',
                val: `${fin.roiMetrics.firstYearRoiPct}%`,
                sub: 'Recalculates live per tier',
              },
              {
                label: 'Capital Payback',
                val: `${fin.roiMetrics.paybackDays} Days`,
                sub: 'Projected break-even horizon',
              },
              {
                label: 'Savings vs Traditional',
                val: fmt(fin.roiMetrics.costSavings),
                sub: `${fin.roiMetrics.speedMultiplier}× faster launch`,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-white/10 bg-[#0c101a] p-4 sm:p-5"
                style={{ borderTop: `3px solid ${accent}` }}
              >
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  {kpi.label}
                </div>
                <div className="text-2xl font-black text-white mt-1.5">{kpi.val}</div>
                <div className="text-[11px] text-zinc-400 mt-1">{kpi.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Interactive 3-Tier Package Selector */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-black uppercase tracking-[0.22em] text-zinc-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>02 · Select Your Engagement Package</span>
            </h3>
            {isLocked && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                <Lock className="w-3 h-3" /> Selection Locked Upon Execution
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {brief.packages.map((pkg) => {
              const selected = fin.activeTier?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  disabled={isLocked}
                  data-testid={`v10-client-tier-${pkg.id}`}
                  onClick={() => onSelectTier?.(pkg.id)}
                  className={`text-left rounded-2xl p-6 border transition-all flex flex-col justify-between relative ${
                    selected
                      ? 'bg-gradient-to-b from-amber-500/15 via-[#121622] to-[#0b0e17] border-amber-400 shadow-[0_18px_50px_rgba(212,175,55,0.18)]'
                      : 'bg-[#0b0f18] border-white/10 hover:border-white/25'
                  } ${isLocked ? 'cursor-default opacity-90' : 'cursor-pointer'}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          pkg.recommended
                            ? 'bg-amber-400 text-black'
                            : 'bg-white/10 text-zinc-300'
                        }`}
                      >
                        {pkg.badge || (pkg.recommended ? 'Recommended' : 'Package')}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selected ? 'border-amber-400 bg-amber-400 text-black' : 'border-white/25'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                    </div>

                    <div className="text-xl font-black text-white">{pkg.name}</div>
                    <p className="text-xs text-zinc-400 mt-1 min-h-[2.2rem]">{pkg.subtitle}</p>

                    <div className="mt-4 pb-4 border-b border-white/10 flex items-baseline justify-between gap-2">
                      <span className="text-3xl font-black text-white">{fmt(pkg.basePrice)}</span>
                      <span className="text-[11px] font-mono text-amber-300">
                        {pkg.timelineLabel || `${pkg.timelineDays} Business Days`}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2.5">
                      {(pkg.deliverables || []).map((line, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-zinc-200 leading-snug">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-6 w-full py-2.5 rounded-xl text-center text-xs font-black uppercase tracking-wider ${
                      selected
                        ? 'bg-amber-400 text-black'
                        : 'bg-white/5 border border-white/10 text-zinc-300'
                    }`}
                  >
                    {selected ? `Selected · ${pkg.name}` : `Select ${pkg.name}`}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Interactive Optional Add-Ons + Live Financial Summary */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-xs font-black uppercase tracking-[0.22em] text-zinc-400">
              03 · Optional Accelerators &amp; Add-Ons
            </h3>
            <div className="space-y-2.5">
              {brief.addons.map((addon) => (
                <label
                  key={addon.id}
                  data-testid={`v10-client-addon-${addon.id}`}
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all ${
                    addon.enabled
                      ? 'bg-amber-500/10 border-amber-400/60'
                      : 'bg-[#0b0f18] border-white/10 hover:border-white/25'
                  } ${isLocked ? 'cursor-not-allowed opacity-85' : 'cursor-pointer'}`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(addon.enabled)}
                    disabled={isLocked}
                    onChange={() => onToggleAddon?.(addon.id)}
                    className="mt-1 w-4 h-4 accent-amber-400 shrink-0 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-bold text-white">{addon.title}</span>
                      <span className="text-sm font-black font-mono text-amber-300 shrink-0">
                        +{fmt(addon.price)}
                      </span>
                    </div>
                    {addon.description && (
                      <p className="text-xs text-zinc-400 mt-1">{addon.description}</p>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Live Totals + Milestone Payment Schedule */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.22em] text-zinc-400">
              04 · Investment Summary &amp; Milestones
            </h3>
            <div className="rounded-2xl border border-white/10 bg-[#0b0f18] p-5 space-y-4">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-zinc-300">
                  <span>{fin.activeTier?.name} Package Base</span>
                  <span className="font-mono font-bold text-white">{fmt(fin.baseSubtotal)}</span>
                </div>
                {fin.activeAddons.map((a) => (
                  <div key={a.id} className="flex justify-between text-zinc-400">
                    <span className="truncate pr-2">+ {a.title}</span>
                    <span className="font-mono text-amber-200 shrink-0">{fmt(a.price)}</span>
                  </div>
                ))}
                <div className="border-t border-white/10 pt-2 flex justify-between text-zinc-300">
                  <span>Subtotal</span>
                  <span className="font-mono font-bold">{fmt(fin.subtotal)}</span>
                </div>
                {fin.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Executive Discount ({fin.discountPct}%)</span>
                    <span className="font-mono font-bold">-{fmt(fin.discount)}</span>
                  </div>
                )}
                {fin.tax > 0 && (
                  <div className="flex justify-between text-zinc-400">
                    <span>Tax / VAT ({fin.taxPct}%)</span>
                    <span className="font-mono">+{fmt(fin.tax)}</span>
                  </div>
                )}
                <div className="border-t border-white/15 pt-3 flex items-baseline justify-between">
                  <span className="text-xs font-black uppercase tracking-widest text-amber-300">
                    Grand Total ({fin.currency})
                  </span>
                  <span className="text-2xl font-black text-white">{fmt(fin.grandTotal)}</span>
                </div>
              </div>

              {/* Delivery Milestones */}
              <div className="border-t border-white/10 pt-4 space-y-2.5">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  Milestone Payment Schedule
                </div>
                {fin.milestones.map((m, idx) => (
                  <div
                    key={m.id}
                    className="rounded-xl bg-black/45 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {idx + 1}. {m.title} ({m.pct}%)
                      </div>
                      {m.trigger && <div className="text-[10.5px] text-zinc-400 truncate">{m.trigger}</div>}
                    </div>
                    <div className="text-xs font-black font-mono text-amber-300 shrink-0">
                      {fmt(m.amount)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Visual Moodboard (if visible & populated) */}
        {brief.showMoodboard !== false && brief.moodboard?.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-[0.22em] text-zinc-400">
              05 · Approved Visual Direction &amp; Moodboard
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              {brief.moodboard.slice(0, 8).map((tile) => (
                <div
                  key={tile.id}
                  className="rounded-2xl overflow-hidden border border-white/10 bg-[#0b0f18]"
                >
                  <img src={tile.url} alt={tile.caption} className="w-full h-36 object-cover" />
                  <div className="px-3 py-2 text-[11px] font-bold text-zinc-200 truncate">
                    {tile.caption}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5b. Attached Official PDF Document (if uploaded by agency) */}
        {brief.attachedPdf && brief.attachedPdf.showOnProposal !== false && (
          <AttachedPdfViewerSection
            attachedPdf={brief.attachedPdf}
            accentColor={accent}
            theme="dark"
            canManage={false}
            sectionNumber="05B"
          />
        )}

        {/* 6. Commercial / IP Terms + Canvas E-Signature Pad + Contract Lock */}
        <section className="rounded-3xl border border-white/15 bg-[#0b0f18] overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
          <div className="p-6 sm:p-8 border-b border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-emerald-400 mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span>06 · Commercial License &amp; Electronic Execution — {licenseObj.title}</span>
            </div>
            <ol className="list-decimal pl-5 space-y-1.5 text-xs text-zinc-300 leading-relaxed">
              {licenseObj.clauses.map((clause, i) => (
                <li key={i}>{clause}</li>
              ))}
            </ol>
          </div>

          <div className="p-6 sm:p-8">
            {isLocked ? (
              <div className="space-y-6">
                <div className="rounded-2xl border border-emerald-400/45 bg-emerald-500/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-300 font-black text-sm uppercase tracking-wider">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Contract Signed, Locked &amp; Recorded</span>
                    </div>
                    <div className="text-xs text-zinc-200 font-mono">
                      Contract Serial: <strong className="text-white">{executedContract.contractId}</strong> ·
                      Proposal: <strong className="text-white">{executedContract.proposalId}</strong>
                    </div>
                    <div className="text-[11px] text-zinc-400 font-mono">
                      Executed UTC: {executedContract.executedAtUtc} · Signer: {executedContract.signerName} ({executedContract.signerTitle}) · {executedContract.signerEmail}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={exportingContractPdf}
                    onClick={onDownloadExecutedPdf}
                    data-testid="v10-download-executed-pdf-btn"
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {exportingContractPdf
                        ? 'Generating Executed PDF…'
                        : 'Download Executed Contract & Pro-Forma Invoice PDF'}
                    </span>
                  </button>
                </div>

                {executedContract.signatureDataUrl && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div className="rounded-2xl bg-white p-4 border border-emerald-400/40">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                        Verified Handwritten Signature On File
                      </div>
                      <img
                        src={executedContract.signatureDataUrl}
                        alt="Executed client signature"
                        className="w-full h-32 object-contain"
                      />
                    </div>
                    <div className="rounded-2xl bg-black/40 border border-white/10 p-5 space-y-2 text-xs text-zinc-300">
                      <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                        Immutable Deal Snapshot
                      </div>
                      <div>Selected Tier: <strong className="text-white">{executedContract.selectedTierName}</strong></div>
                      <div>Selected Add-Ons: <strong className="text-white">{executedContract.selectedAddons?.length || 0}</strong></div>
                      <div>Locked Total: <strong className="text-amber-300">{fmt(executedContract.grandTotal)}</strong></div>
                      <div>Kickoff Milestone Due: <strong className="text-emerald-300">{fmt(executedContract.milestones?.[0]?.amount || 0)}</strong></div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmitSignature} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <label className="block">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                      Signatory Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      placeholder="e.g. Alexander Vance"
                      className="mt-1.5 w-full rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                      Role / Title *
                    </span>
                    <input
                      type="text"
                      required
                      value={signerTitle}
                      onChange={(e) => setSignerTitle(e.target.value)}
                      placeholder="e.g. VP Brand Strategy"
                      className="mt-1.5 w-full rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                      Company Email *
                    </span>
                    <input
                      type="email"
                      required
                      value={signerEmail}
                      onChange={(e) => setSignerEmail(e.target.value)}
                      placeholder="executive@company.com"
                      className="mt-1.5 w-full rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </label>
                </div>

                <SignaturePadCanvas
                  disabled={isLocked || signing}
                  initialDataUrl={signatureDataUrl}
                  onSignatureChange={(dataUrl, drawn) => {
                    setSignatureDataUrl(dataUrl);
                    setHasStroke(drawn);
                  }}
                />

                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-amber-400 shrink-0 cursor-pointer"
                  />
                  <span className="text-xs text-zinc-300 leading-relaxed">
                    I confirm that I am authorized to bind <strong className="text-white">{brief.clientCompany}</strong> to the selected{' '}
                    <strong className="text-amber-300">{fin.activeTier?.name} Package</strong> ({fmt(fin.grandTotal)}), optional add-ons, delivery milestones, and commercial license schedule above.
                  </span>
                </label>

                {formError && (
                  <div className="px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/45 text-rose-200 text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <div className="text-xs text-zinc-400">
                    Executing mints a timestamped <span className="font-mono text-zinc-200">V10-CNTR-XXXX</span> contract serial &amp; instant Pro-Forma Invoice PDF.
                  </div>
                  <button
                    type="submit"
                    disabled={signing}
                    data-testid="v10-sign-lock-contract-btn"
                    className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_12px_36px_rgba(212,175,55,0.3)] cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <Lock className="w-4 h-4" />
                    <span>{signing ? 'Locking Contract…' : 'Sign & Lock B2B Contract'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
