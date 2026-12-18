// ============================================================================
// FAJL: src/dodatno/V10CorporateQuoteGuideModal.jsx
// NAMENA: B2B Pro-Forma Quote Generator (PDF + Firestore Snapshot `v10_b2b_quotes`
//         sa kodom V10-MIX-XXXX / V10-QT-XXXX i 14-dnevnim reload linkom)
//         + Podrška za sva 3 nivoa licenci (Standard / Enterprise / $1,290 Buyout)
//         + +$99 VIP Cross-Sell Add-On & Specimen IP Clearance Certificate PDF
// ============================================================================
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  FileText, FileCheck2, Info, X, Building2, ShieldCheck,
  CheckCircle2, Sparkles, ArrowRight, Scale, Landmark, Copy, Crown, ExternalLink, Search
} from 'lucide-react';
import {
  EXCLUSIVE_BUYOUT_PRICE,
  VIP_CROSS_SELL_PRICE,
  generateQuoteCode,
  saveB2BQuoteSnapshot,
  generateB2BProFormaQuotePdf,
  generateIPClearanceCertificatePdf,
  resolveSmartCrossSellOffer
} from './V10B2BConversionEngine';
import { trackV8Action } from '../utils/analytics';
import { v8Toast } from '../v8Utils';

export default function V10CorporateQuoteGuideModal({
  scenes = [],
  mixCode = '',
  paketId = '',
  isMix = false,
  defaultEmail = '',
  defaultTier = 'enterprise',
  priceStandard = '349.00',
  priceEnterprise = '590.00',
  priceBuyout = EXCLUSIVE_BUYOUT_PRICE,
  packageTitleOverride = '',
  previewUrl = '/v8-secure-blue.webp',
  crossSellOffer = null,
  crossSellSelected = false,
  compactButton = false,
  buttonLabel = 'Download Official B2B Quote (PDF)',
  lightTheme = false,
  disableExclusiveBuyout = false,
  className = ''
}) {
  const normalizeTier = (t) => {
    const lower = String(t || 'enterprise').toLowerCase();
    if (disableExclusiveBuyout && lower === 'buyout') return 'enterprise';
    return lower;
  };
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('generator'); // 'generator' | 'guide' | 'reload'
  const [companyName, setCompanyName] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [country, setCountry] = useState('');
  const [vatId, setVatId] = useState('');
  const [contactName, setContactName] = useState('');
  const [clientEmail, setClientEmail] = useState(defaultEmail || '');
  const [selectedTier, setSelectedTier] = useState(() => normalizeTier(defaultTier));
  const [includeCrossSell, setIncludeCrossSell] = useState(Boolean(crossSellSelected));

  const [isGenerating, setIsGenerating] = useState(false);
  const [savedQuoteInfo, setSavedQuoteInfo] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [reloadCodeInput, setReloadCodeInput] = useState('');

  const effectiveIsMix = Boolean(isMix || (Array.isArray(scenes) && scenes.length > 0 && String(mixCode || '').startsWith('V10-MIX')));
  const matchedCrossSell = crossSellOffer || resolveSmartCrossSellOffer({
    productName: packageTitleOverride,
    scenes
  });

  useEffect(() => {
    if (defaultEmail && !clientEmail) setClientEmail(defaultEmail);
  }, [defaultEmail, clientEmail]);

  useEffect(() => {
    if (defaultTier) {
      const lower = String(defaultTier).toLowerCase();
      setSelectedTier(disableExclusiveBuyout && lower === 'buyout' ? 'enterprise' : lower);
    }
  }, [defaultTier, disableExclusiveBuyout]);

  useEffect(() => {
    setIncludeCrossSell(Boolean(crossSellSelected));
  }, [crossSellSelected]);

  const effectiveSelectedTier =
    disableExclusiveBuyout && selectedTier === 'buyout' ? 'enterprise' : selectedTier;

  const basePriceNum =
    effectiveSelectedTier === 'buyout'
      ? Number(priceBuyout || EXCLUSIVE_BUYOUT_PRICE)
      : effectiveSelectedTier === 'enterprise' || effectiveSelectedTier === 'whitelabel'
      ? Number(priceEnterprise || 590)
      : Number(priceStandard || 349);

  const addonPriceNum = includeCrossSell && matchedCrossSell ? Number(matchedCrossSell.price || VIP_CROSS_SELL_PRICE) : 0;
  const totalUsdNum = basePriceNum + addonPriceNum;

  const subjectTitle =
    packageTitleOverride ||
    (effectiveIsMix
      ? `Custom ${scenes.length || 20}-Scene 150MP Master Mix Vault`
      : 'Visionary Factory V10 Commercial Asset Bundle');

  const handleGenerateAndDownloadQuote = async (e) => {
    if (e) e.preventDefault();
    setIsGenerating(true);
    try {
      const quoteCode = generateQuoteCode(effectiveIsMix, mixCode);
      const snapshot = await saveB2BQuoteSnapshot({
        quoteCode,
        isMix: effectiveIsMix,
        paketId,
        productName: subjectTitle,
        items: scenes,
        licenseTier: effectiveSelectedTier,
        basePrice: basePriceNum,
        crossSellOffer: includeCrossSell ? matchedCrossSell : null,
        totalPrice: totalUsdNum,
        buyerCompany: companyName.trim() || 'Corporate Client',
        billingAddress: billingAddress.trim(),
        country: country.trim(),
        vatId: vatId.trim(),
        contactName: contactName.trim(),
        contactEmail: (clientEmail || defaultEmail || 'procurement@company.com').trim(),
        previewUrl
      });

      setSavedQuoteInfo(snapshot);
      generateB2BProFormaQuotePdf(snapshot.quoteRecord);

      trackV8Action('b2b_proforma_quote_generated', {
        quote_code: snapshot.quoteCode,
        tier: effectiveSelectedTier,
        total_usd: totalUsdNum,
        has_vat: Boolean(vatId.trim()),
        has_cross_sell: Boolean(includeCrossSell)
      });

      if (typeof v8Toast !== 'undefined') {
        v8Toast.success(`📄 Official B2B Quote ${snapshot.quoteCode} saved & downloaded (Valid 14 Days)!`);
      }
    } catch (err) {
      console.error('B2B Quote error:', err);
      if (typeof v8Toast !== 'undefined') {
        v8Toast.error('Could not generate B2B Quote PDF. Please try again.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadSpecimenCert = () => {
    trackV8Action('b2b_specimen_clearance_cert_downloaded', {
      tier: effectiveSelectedTier,
      scenes: scenes.length
    });
    generateIPClearanceCertificatePdf(
      {
        productName: subjectTitle,
        licenseTier: effectiveSelectedTier,
        paketId: paketId || mixCode || 'V10-ASSET',
        assetIds: scenes.map((s) => s.uid || s.paketId).filter(Boolean)
      },
      { isSpecimen: true }
    );
  };

  const handleCopyShareUrl = async () => {
    if (!savedQuoteInfo?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(savedQuoteInfo.shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2400);
    } catch { /* ignore */ }
  };

  const handleReloadQuoteByCode = (e) => {
    e.preventDefault();
    const clean = reloadCodeInput.trim().toUpperCase();
    if (!clean) return;
    setIsOpen(false);
    window.location.href = `${window.location.origin}/?quote=${encodeURIComponent(clean)}`;
  };

  return (
    <>
      {compactButton ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActiveTab('generator');
            setIsOpen(true);
          }}
          className={`inline-flex items-center justify-center gap-1.5 font-black uppercase tracking-wider transition cursor-pointer rounded-xl px-4 py-2.5 text-[10.5px] ${
            lightTheme
              ? 'bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-300 shadow-sm'
              : 'bg-[#0C1D36] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/50 shadow-md'
          } ${className}`}
        >
          <FileText size={14} className="shrink-0" />
          <span>{buttonLabel}</span>
        </button>
      ) : (
        <div className="rounded-2xl bg-gradient-to-r from-[#0C192E] via-[#10223F] to-[#0C192E] border border-sky-400/45 p-4 shadow-[0_12px_35px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-left">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-cyan-300">
                <Building2 size={13} className="text-sky-400" /> Need CFO, Accounting or Legal Approval First?
              </div>
              <p className="text-xs text-sky-100/85 mt-1 leading-relaxed">
                Generate an instant <strong className="text-white">Official B2B Quote (PDF)</strong> with a 14-day Firestore cart snapshot (<code className="text-[#F3E5AB]">V10-MIX-XXXX</code>) + shareable instant-payment URL &amp; <strong className="text-emerald-300">IP-Safe Specimen Certificate</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reload');
                  setIsOpen(true);
                }}
                className="px-3 py-2.5 rounded-xl bg-[#091324] hover:bg-sky-500/20 text-cyan-200 border border-sky-400/40 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
              >
                <Search size={13} />
                <span>Load Quote Code</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('generator');
                  setIsOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 hover:brightness-110 text-slate-950 font-black text-[10px] sm:text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_rgba(56,189,248,0.35)] transition cursor-pointer"
              >
                <FileText size={14} strokeWidth={2.6} />
                <span>{buttonLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[10000006] bg-[#040812]/88 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 font-sans"
            onClick={() => setIsOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-b from-[#0D1B33] via-[#091324] to-[#060C18] border-2 border-sky-400/55 shadow-[0_30px_95px_rgba(0,0,0,0.95)] overflow-hidden text-white"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-cyan-300 to-[#C5A059]" />

              <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-300/40 text-cyan-200 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Landmark size={12} /> Corporate Procurement &amp; Legal Desk
                  </span>
                  <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-white mt-2">
                    Official B2B Pro-Forma Quote (PDF)
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="self-end sm:self-auto p-2.5 rounded-full bg-[#122444] hover:bg-sky-400 text-sky-200 hover:text-slate-950 border border-sky-400/40 transition cursor-pointer"
                >
                  <X size={18} strokeWidth={2.6} />
                </button>
              </div>

              <div className="px-6 sm:px-8 pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('generator')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-[10.5px] font-black uppercase tracking-wider border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    activeTab === 'generator'
                      ? 'bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] border-[#F3E5AB] shadow-md'
                      : 'bg-[#0B1528] text-[#F3E5AB] border-[#C5A059]/40 hover:border-[#F3E5AB]'
                  }`}
                >
                  <FileCheck2 size={14} /> 1. Generate PDF Quote
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reload')}
                  className={`py-2.5 px-3 rounded-xl text-[10.5px] font-black uppercase tracking-wider border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    activeTab === 'reload'
                      ? 'bg-emerald-400 text-slate-950 border-white shadow-md'
                      : 'bg-[#0B1528] text-emerald-200 border-emerald-400/30 hover:border-emerald-300'
                  }`}
                >
                  <Search size={13} /> Reload Code
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('guide')}
                  className={`py-2.5 px-3 rounded-xl text-[10.5px] font-black uppercase tracking-wider border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    activeTab === 'guide'
                      ? 'bg-sky-400 text-slate-950 border-white shadow-md'
                      : 'bg-[#0B1528] text-sky-200 border-sky-400/30 hover:border-sky-300'
                  }`}
                >
                  <Info size={13} /> Buyer Guide
                </button>
              </div>

              {activeTab === 'guide' ? (
                <div className="px-6 sm:px-8 py-6 space-y-4 max-h-[68vh] overflow-y-auto text-left">
                  <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
                    Designed for agencies, studios, and corporate finance teams needing <strong className="text-white">CFO approval</strong> and <strong className="text-white">legal IP sign-off</strong> before payment settlement:
                  </p>
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-[#071122] border border-sky-400/25 p-4 flex items-start gap-3.5">
                      <span className="w-7 h-7 rounded-xl bg-sky-500/20 border border-sky-400/50 text-cyan-200 font-black text-xs flex items-center justify-center shrink-0">1</span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-cyan-300">
                          14-Day Saved Cart Snapshot (V10-MIX-XXXX / V10-QT-XXXX)
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {disableExclusiveBuyout
                            ? 'Your exact selected software license tier (Standard Pro or Non-Exclusive Agency White-Label) and any +$99 VIP bundle add-on are locked in Firestore for 14 days with a direct reload link for your finance team.'
                            : 'Your exact selected visuals, license tier (Standard, Global Enterprise, or $1,290 Exclusive Buyout), and any +$99 VIP bundle add-on are locked in Firestore for 14 days with a direct reload link for your finance team.'}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#071122] border border-amber-400/25 p-4 flex items-start gap-3.5">
                      <span className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-400/50 text-[#F3E5AB] font-black text-xs flex items-center justify-center shrink-0">2</span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1.5">
                          <Scale size={14} /> Specimen IP-Safe Clearance Certificate
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          Give legal counsel a pre-purchase watermarked SPECIMEN certificate confirming zero watermarks, zero embedded text, and zero third-party trademarks across 150MP + 4K UHD deliverables.
                        </p>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-emerald-950/25 border border-emerald-400/35 p-4 flex items-start gap-3.5">
                      <span className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-black text-xs flex items-center justify-center shrink-0">3</span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                          <ShieldCheck size={15} /> Instant Checkout or Direct Corporate Settlement
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          Pay via the embedded instant checkout link (Card, PayPal, Crypto, Payoneer) or coordinate corporate wire settlement via <strong className="text-white">info@aitoolsprosmart.com</strong>.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveTab('generator')}
                      className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer shadow-lg"
                    >
                      <span>Generate Company Quote PDF</span>
                      <ArrowRight size={15} strokeWidth={2.8} />
                    </button>
                  </div>
                </div>
              ) : activeTab === 'reload' ? (
                <form onSubmit={handleReloadQuoteByCode} className="px-6 sm:px-8 py-6 space-y-4 text-left">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Already received a Visionary Factory V10 Pro-Forma Quote? Paste your reference code (<code className="text-[#F3E5AB]">V10-MIX-XXXX</code> or <code className="text-[#F3E5AB]">V10-QT-XXXX</code>) below to restore the exact pre-configured cart and checkout total:
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      required
                      value={reloadCodeInput}
                      onChange={(e) => setReloadCodeInput(e.target.value.toUpperCase())}
                      placeholder="e.g. V10-MIX-A4F9 or V10-QT-8C21"
                      className="flex-1 bg-[#060D1A] border border-emerald-400/45 focus:border-emerald-300 rounded-xl px-4 py-3 text-sm font-mono font-black text-white uppercase outline-none"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase tracking-widest cursor-pointer shrink-0"
                    >
                      Restore Cart →
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleGenerateAndDownloadQuote} className="px-6 sm:px-8 py-5 space-y-4 max-h-[70vh] overflow-y-auto text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        Company Legal Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Sterling Architecture Partners LLC"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        VAT / Tax ID / EIN
                      </label>
                      <input
                        type="text"
                        value={vatId}
                        onChange={(e) => setVatId(e.target.value)}
                        placeholder="e.g. GB123456789 / DE294810293 / EIN"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        Billing Street Address
                      </label>
                      <input
                        type="text"
                        value={billingAddress}
                        onChange={(e) => setBillingAddress(e.target.value)}
                        placeholder="e.g. 425 Park Ave, Suite 1800, New York"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        Country *
                      </label>
                      <input
                        type="text"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="USA / UK / Germany / Switzerland / UAE"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        Contact Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="e.g. Marcus Vance, Creative Director"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-sky-200 mb-1">
                        Contact / Billing Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="finance@agency.com"
                        className="w-full bg-[#060D1A] border border-sky-400/35 focus:border-[#F3E5AB] rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                      />
                    </div>
                  </div>

                  {/* 3-Tier License Scope Selector */}
                  <div>
                    <span className="block text-[10px] font-black uppercase tracking-widest text-[#F3E5AB] mb-2">
                      Select License Tier For Pro-Forma Quote:
                    </span>
                    <div className={`grid grid-cols-1 ${disableExclusiveBuyout ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-2.5`}>
                      <button
                        type="button"
                        onClick={() => setSelectedTier('standard')}
                        className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                          effectiveSelectedTier === 'standard'
                            ? 'bg-sky-500/15 border-sky-400 shadow-md'
                            : 'bg-[#070E1B] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-black uppercase text-white">
                            {disableExclusiveBuyout ? 'Studio Pro' : 'Standard'}
                          </span>
                          <span className="text-sm font-black text-sky-300">${Number(priceStandard).toFixed(0)}</span>
                        </div>
                        <p className="text-[10px] text-slate-300 mt-1">
                          {disableExclusiveBuyout ? 'Single Studio Commercial License' : '1 Client / 1 Project • Print ≤5K'}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedTier(disableExclusiveBuyout ? 'whitelabel' : 'enterprise')}
                        className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                          effectiveSelectedTier === 'enterprise' || effectiveSelectedTier === 'whitelabel'
                            ? 'bg-amber-500/15 border-[#F3E5AB] shadow-md'
                            : 'bg-[#070E1B] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-black uppercase text-[#F3E5AB] flex items-center gap-1">
                            <Sparkles size={11} /> {disableExclusiveBuyout ? 'Agency White-Label' : 'Enterprise'}
                          </span>
                          <span className="text-sm font-black text-[#F3E5AB]">${Number(priceEnterprise).toFixed(0)}</span>
                        </div>
                        <p className="text-[10px] text-slate-300 mt-1">
                          {disableExclusiveBuyout
                            ? 'Non-Exclusive Agency White-Label & Source License'
                            : 'Unlimited Clients, OOH & TV'}
                        </p>
                      </button>

                      {!disableExclusiveBuyout && (
                        <button
                          type="button"
                          onClick={() => setSelectedTier('buyout')}
                          className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                            effectiveSelectedTier === 'buyout'
                              ? 'bg-gradient-to-br from-[#35260C] to-[#1D1508] border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)]'
                              : 'bg-[#070E1B] border-amber-500/30 hover:border-amber-400/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-black uppercase text-amber-300 flex items-center gap-1">
                              <Crown size={11} /> Buyout
                            </span>
                            <span className="text-sm font-black text-amber-300">${Number(priceBuyout).toFixed(0)}</span>
                          </div>
                          <p className="text-[10px] text-amber-100/80 mt-1">Retires Asset From Public Store</p>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Optional +$99 VIP Cross-Sell Toggle on Quote */}
                  {matchedCrossSell && (
                    <label
                      className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition ${
                        includeCrossSell
                          ? 'bg-emerald-950/35 border-emerald-400'
                          : 'bg-[#070E1B] border-dashed border-emerald-500/40 hover:border-emerald-400/70'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={includeCrossSell}
                        onChange={(e) => setIncludeCrossSell(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-emerald-500 cursor-pointer shrink-0"
                      />
                      <div className="text-[11px] leading-snug">
                        <div className="font-black uppercase text-emerald-300">
                          Include VIP Bundle Add-On (+${VIP_CROSS_SELL_PRICE}): {matchedCrossSell.shortTitle}
                        </div>
                        <span className="text-slate-300">
                          Regularly ${matchedCrossSell.regularPrice} — itemized as a discounted line on your official PDF quote.
                        </span>
                      </div>
                    </label>
                  )}

                  {/* Saved Shareable Checkout URL Banner */}
                  {savedQuoteInfo && (
                    <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-400/60 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[10.5px] font-black uppercase text-emerald-300">
                        <span>✓ Saved Quote {savedQuoteInfo.quoteCode} (Valid 14 Days)</span>
                        <span className="font-mono text-[#F3E5AB]">${totalUsdNum.toFixed(2)} USD</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={savedQuoteInfo.shareUrl}
                          className="flex-1 bg-[#060D1A] border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-cyan-300 outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleCopyShareUrl}
                          className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-[10px] uppercase flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Copy size={12} /> {linkCopied ? 'Copied!' : 'Copy Link'}
                        </button>
                        <a
                          href={savedQuoteInfo.localShareUrl}
                          className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 text-sky-200 border border-sky-400/40 font-black text-[10px] uppercase flex items-center gap-1 shrink-0"
                        >
                          <ExternalLink size={12} /> Test
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Download Buttons */}
                  <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadSpecimenCert}
                      className="px-4 py-3.5 rounded-xl bg-[#0E1C36] hover:bg-[#162B52] text-emerald-200 border border-emerald-400/45 text-[10.5px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <ShieldCheck size={15} />
                      <span>Specimen IP Certificate PDF</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="flex-1 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-[#0B0E14] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(197,160,89,0.45)] transition cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 size={16} strokeWidth={2.6} />
                      <span>
                        {isGenerating
                          ? 'Saving Snapshot & Building PDF...'
                          : `Download Official B2B Quote PDF ($${totalUsdNum.toFixed(2)})`}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
// KRAJ FAJLA: src/dodatno/V10CorporateQuoteGuideModal.jsx
