import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BookOpen, Building2, Check, Crown, HelpCircle,
  KeyRound, Mail, PlayCircle, Search, ShieldCheck, Sparkles, X
} from 'lucide-react';
import { V10StudioShell, B2B_SUPPORT_EMAIL } from './shared/V10StudioShell';
import { useV10AppEntitlement } from './shared/useV10AppEntitlement';
import { APPS_CATEGORIES, APPS_INTENT_CHIPS, APPS_REGISTRY } from './appsRegistry';
import { V10CorporateQuoteRoiSection } from './shared/V10CorporateQuoteRoiSection';
import { useVipSession } from './shared/V10VipPitchBar';
import { V10WhiteLabelAppsBanner } from '../aiagents/V10WhiteLabelConciergeShowcase';
import V10HermesConcierge from '../hermes/V10HermesConcierge';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length;
const PER_APP_ANNUAL_COST = Math.round(1490 / LIVE_STUDIO_COUNT);

const SUITE_PRODUCTS = {
  pro: {
    paketId: 'v10-enterprise-apps-suite-pro',
    productName: `V10 Enterprise Browser Suite — All ${LIVE_STUDIO_COUNT} Studio Apps Pro License`,
    shortTitle: `All ${LIVE_STUDIO_COUNT} Studios Pro Bundle`,
    price: 2490,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      `Unlocks ALL ${LIVE_STUDIO_COUNT} zero-server B2B Production & Agency Ops studios`,
      'Unlimited unwatermarked 4K sRGB, 18-Format Ad ZIPs, 16-Market Campaigns, SOW & Vector PDFs',
      'Zero recurring SaaS subscription fees — perpetual commercial studio license',
      'Worldwide B2B agency client production & white-glove delivery rights',
    ],
  },
  whitelabel: {
    paketId: 'v10-enterprise-apps-suite-whitelabel',
    productName: `V10 Enterprise Browser Suite — Full ${LIVE_STUDIO_COUNT}-Studio White-Label Source Buyout`,
    shortTitle: `Full ${LIVE_STUDIO_COUNT}-Studio Source Buyout`,
    price: 7900,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      `Complete React/Vite source code for all ${LIVE_STUDIO_COUNT} V10 Browser Production & Agency Ops Studios`,
      'Rebrand & deploy under your own agency domain with unlimited client seats',
      'Full commercial resale, SaaS embedding & client white-label licensing rights',
      'Direct white-glove engineering handoff via info@aitoolsprosmart.com',
    ],
  },
  retainerMonthly: {
    paketId: 'v10-agency-retainer-monthly',
    productName: 'V10 White-Label Agency All-Access Portal Pass — Monthly Retainer ($199/mo)',
    shortTitle: 'Agency All-Access Retainer',
    price: 199,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      `Unlocks ALL ${LIVE_STUDIO_COUNT} current + ALL future V10 Studios as they ship`,
      'Custom Agency Name, Logo & Brand Accent Color on every client-facing Vector PDF & .ZIP',
      'Includes Scope Gatekeeper, Onboarding Validator, Retainer ROI, IP Dossier, 16-Market Localizer & SOW Architect',
      'Cancel anytime — priority B2B support via info@aitoolsprosmart.com',
    ],
  },
  retainerAnnual: {
    paketId: 'v10-agency-whitelabel-annual',
    productName: 'V10 White-Label Agency Suite — Annual All-Access Portal Pass ($1,490/yr)',
    shortTitle: 'White-Label Agency Suite Annual',
    price: 1490,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      `Full 12-month White-Label Agency Pass across ALL ${LIVE_STUDIO_COUNT} current + ALL future V10 Studios (Save $898/yr)`,
      'Unbranded Boardroom ROI PDFs, Signed IP Clearance Dossiers, Change Orders & SOW Contracts',
      'Unlimited client deliverables, zero API fees, 100% browser-side privacy',
      'Dedicated agency onboarding & custom domain consultation',
    ],
  },
};

export default function V10AppsHub() {
  const location = useLocation();
  const { session: vipSession, industryMeta: vipIndustryMeta } = useVipSession();
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIntentId, setActiveIntentId] = useState('');
  const [vipOnlyFilter, setVipOnlyFilter] = useState(
    () => new URLSearchParams(location.search || '').get('vipFocus') === '1'
  );
  const [prevSearch, setPrevSearch] = useState(location.search);
  const [guideModalApp, setGuideModalApp] = useState(null);
  const catalogRef = useRef(null);

  const vipMatchIds = useMemo(
    () => new Set(vipIndustryMeta?.appsStudioIds || []),
    [vipIndustryMeta]
  );

  if (location.search !== prevSearch) {
    setPrevSearch(location.search);
    const params = new URLSearchParams(location.search || '');
    if (params.get('vipFocus') === '1') {
      setCategory('All');
      setActiveIntentId('');
      setSearchQuery('');
      setVipOnlyFilter(true);
    }
  }

  const entitlement = useV10AppEntitlement('apps-suite', [
    SUITE_PRODUCTS.pro.paketId,
    SUITE_PRODUCTS.whitelabel.paketId,
    SUITE_PRODUCTS.retainerMonthly.paketId,
    SUITE_PRODUCTS.retainerAnnual.paketId,
  ]);

  useEffect(() => {
    if (!guideModalApp) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setGuideModalApp(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideModalApp]);

  const categoryCounts = useMemo(() => {
    const counts = { All: APPS_REGISTRY.length };
    for (const cat of APPS_CATEGORIES) {
      counts[cat.id] = APPS_REGISTRY.filter((a) => a.category === cat.id).length;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APPS_REGISTRY.filter((app) => {
      if (vipOnlyFilter && vipMatchIds.size > 0 && !vipMatchIds.has(app.id)) return false;
      if (activeIntentId && app.id !== activeIntentId) return false;
      if (category !== 'All' && app.category !== category) return false;
      if (!q) return true;
      const hay = [
        app.title,
        app.shortTitle,
        app.category,
        app.problemSolved,
        app.summary,
        app.ioFlow?.input,
        app.ioFlow?.action,
        app.ioFlow?.output,
        ...(app.deliverables || []),
        ...(app.idealFor || []),
        app.keywords,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [category, searchQuery, activeIntentId, vipOnlyFilter, vipMatchIds]);

  const handleIntentClick = (chip) => {
    setVipOnlyFilter(false);
    if (activeIntentId === chip.studioId) {
      setActiveIntentId('');
      setSearchQuery('');
      return;
    }
    setCategory('All');
    setSearchQuery('');
    setActiveIntentId(chip.studioId);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCategory = (catId) => {
    setVipOnlyFilter(false);
    setActiveIntentId('');
    setCategory(catId);
  };

  const resetFilters = () => {
    setVipOnlyFilter(false);
    setCategory('All');
    setSearchQuery('');
    setActiveIntentId('');
  };

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <V10StudioShell
      appName="V10 · Enterprise Browser Application Suite"
      appSubtitle={`${LIVE_STUDIO_COUNT} ZERO-SERVER CLIENT-SIDE B2B PRODUCTION & AGENCY OPS STUDIOS`}
      appPath="/apps"
      metaTitle={`V10 Enterprise Browser Applications Suite | ${LIVE_STUDIO_COUNT} Zero-Server B2B Studios`}
      metaDescription={`Launch ${LIVE_STUDIO_COUNT} zero-server client-side B2B production & agency operations studios: Ad Pre-Flight & Eye-Tracking Heatmap Lab, Custom AI Brand Book & 70-Prompt Engine, Neural PDF Translator (160+ languages), 3D Product Studio, 60FPS Scroll Builder, 18-Format Ad Engine, Billboard Mockups, 300 DPI Pre-Press Preflight, Executive Proposal & e-Sign Deal Room, Scope Creep Gatekeeper, Retainer ROI & SOW Profit Architect.`}
      ogImage="/og/og-apps-suite.jpg"
      accentClass="from-emerald-400 to-amber-400"
      products={SUITE_PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal, openCheckoutForTier, openCheckoutForProduct }) => (
        <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#131b2b_0%,#07090e_60%)] min-w-0 overflow-x-clip">
          {/* Top Hero + Quick Problem-Finder + 3-Option Buying Clarity Strip */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-white/10">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-black uppercase tracking-[0.2em] mb-3.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {isAdmin
                      ? `Admin Master Access · All ${LIVE_STUDIO_COUNT} Studios Unlocked`
                      : `${LIVE_STUDIO_COUNT} ZERO-SERVER B2B PRODUCTION & AGENCY OPS STUDIOS`}
                  </span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.06]">
                  Zero-Install B2B{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-emerald-400">
                    Browser Studio App Store
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-zinc-300 mt-3 leading-relaxed">
                  Test any of our <strong className="text-white">{LIVE_STUDIO_COUNT} live production &amp; agency operations studios</strong> right in your browser with pre-loaded demo data, zero installation, and $0 cloud API cost. Pick what you need to solve below and launch in 1 click.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={openLicenseModal}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>{isProUnlocked ? `All-${LIVE_STUDIO_COUNT} Suite License Active` : `All-${LIVE_STUDIO_COUNT} Suite Pro · $2,490`}</span>
                </button>
                <a
                  href={`mailto:${B2B_SUPPORT_EMAIL}?subject=${encodeURIComponent(`V10 ${LIVE_STUDIO_COUNT}-Studio Enterprise Browser Suite — White-Label Inquiry`)}`}
                  className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs flex items-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4 text-emerald-400" />
                  <span>{B2B_SUPPORT_EMAIL}</span>
                </a>
              </div>
            </div>

            {/* 3-Option Buying Clarity Strip */}
            <div className="mt-7 grid grid-cols-1 lg:grid-cols-3 gap-4" data-v10-buying-clarity="true">
              {/* Option A: Free Instant Live Test */}
              <div className="rounded-2xl border border-white/12 bg-[#0d111a]/95 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300">
                      <PlayCircle className="w-3.5 h-3.5" />
                      Option A · Try Free Now
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[9px] font-black uppercase">
                      $0 · No Install
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-white mt-2">Free Instant Live Test</h2>
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                    Every studio opens immediately with pre-loaded B2B demo data &amp; interactive controls. Test the full workflow locally in your browser before spending a dollar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-black text-[11px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Test Any of {LIVE_STUDIO_COUNT} Studios Free</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                </button>
              </div>

              {/* Option B: Single Studio Buyout */}
              <div className="rounded-2xl border border-amber-400/30 bg-[#11131d]/95 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">
                      <KeyRound className="w-3.5 h-3.5" />
                      Option B · Own One Studio
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[9px] font-black uppercase">
                      $390–$590 Lifetime
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-white mt-2">Single Studio Buyout</h2>
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                    Buy only the exact studio you need with a one-time commercial lifetime license ($390–$590). Unlimited unwatermarked 4K, PDF &amp; ZIP exports — zero monthly fees.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="flex-1 py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400 text-amber-200 hover:text-black border border-amber-400/45 font-black text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Pick a Studio Below
                  </button>
                  <button
                    type="button"
                    onClick={openLicenseModal}
                    className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-bold text-[11px] uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                  >
                    Full Buyout
                  </button>
                </div>
              </div>

              {/* Option C: All-Access White-Label Agency Pass */}
              <div className="rounded-2xl border-2 border-emerald-400/60 bg-gradient-to-br from-[#0e1b1c] via-[#0d1522] to-[#17141f] p-5 flex flex-col justify-between gap-4 shadow-[0_18px_55px_rgba(16,185,129,0.16)]">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300">
                      <Building2 className="w-3.5 h-3.5" />
                      Option C · Best for Agencies
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-black text-[9px] font-black uppercase">
                      SAVE $898/YR · ~${PER_APP_ANNUAL_COST}/APP
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-white mt-2">
                    All-Access White-Label Agency Pass
                  </h2>
                  <p className="text-xs text-zinc-200 mt-1.5 leading-relaxed">
                    <strong className="text-emerald-300">
                      Unlocks ALL current ({LIVE_STUDIO_COUNT}) + ALL future V10 Studios + White-Label Agency Logo on PDF/ZIP exports.
                    </strong>{' '}
                    <span className="text-zinc-400 font-bold">
                      (Cost: ~${PER_APP_ANNUAL_COST} per app/year)
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[10.5px] text-zinc-300 font-semibold">
                    <span className="inline-flex items-center gap-1"><Check className="w-3 h-3 text-emerald-400" /> Custom Logo &amp; Brand Color</span>
                    <span className="inline-flex items-center gap-1"><Check className="w-3 h-3 text-emerald-400" /> Unlimited Clients</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-v10-checkout-monthly="true"
                    onClick={() => openCheckoutForTier('retainerMonthly')}
                    className="py-2.5 px-2.5 rounded-xl bg-white/10 hover:bg-amber-400 text-white hover:text-black border border-white/15 hover:border-amber-300 font-black text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    $199/mo Pass
                  </button>
                  <button
                    type="button"
                    data-v10-checkout-annual="true"
                    onClick={() => openCheckoutForTier('retainerAnnual')}
                    className="py-2.5 px-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-300 hover:brightness-110 text-black font-black text-[11px] uppercase tracking-wider shadow-lg cursor-pointer"
                  >
                    $1,490/yr Pass
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Agency ROI Calculator & Corporate Proforma Quote Vector PDF */}
            <V10CorporateQuoteRoiSection
              openCheckoutForTier={openCheckoutForTier}
              openCheckoutForProduct={openCheckoutForProduct}
            />

            {/* Featured 100% White-Label VIP AI Sales Concierge & 24/7 WhatsApp Lead Engine Banner */}
            <V10WhiteLabelAppsBanner />

            {/* Quick Problem-Finder Search + 1-Click "I need to..." Intent Chips */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0d111a]/95 p-4 sm:p-5 flex flex-col gap-3.5">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    data-v10-hub-search="true"
                    onChange={(e) => {
                      setActiveIntentId('');
                      setSearchQuery(e.target.value);
                    }}
                    placeholder={`Quick Problem-Finder: search all ${LIVE_STUDIO_COUNT} studios (e.g. "PDF", "18 ads", "billboard", "300 DPI", "revisions", "CSV")...`}
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400/70 text-xs sm:text-sm text-white placeholder:text-zinc-500 outline-none"
                  />
                  {(searchQuery || activeIntentId) && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      aria-label="Clear search and filters"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-400 shrink-0">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Showing <strong className="text-white">{filtered.length}</strong> of {LIVE_STUDIO_COUNT} studios · 100% Client-Side
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2" data-v10-intent-chips="true">
                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400 mr-1">
                  I need to...
                </span>
                {APPS_INTENT_CHIPS.map((chip) => {
                  const isActive = activeIntentId === chip.studioId;
                  return (
                    <button
                      key={chip.studioId}
                      type="button"
                      onClick={() => handleIntentClick(chip)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-emerald-400 text-black border-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.4)]'
                          : 'bg-white/[0.04] hover:bg-white/[0.1] text-zinc-200 hover:text-white border-white/10 hover:border-emerald-400/40'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
                {(activeIntentId || searchQuery || category !== 'All') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-3 py-1.5 rounded-full text-[11px] font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/35 cursor-pointer"
                  >
                    Show All ({LIVE_STUDIO_COUNT})
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Sticky 5-Category Filter Tabs Bar */}
          <div
            ref={catalogRef}
            data-v10-category-tabs="true"
            className="sticky top-14 z-30 border-y border-white/10 bg-[#090b10]/95 backdrop-blur-xl scroll-mt-16"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <button
                type="button"
                data-v10-cat-tab="All"
                onClick={() => handleSelectCategory('All')}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer border flex items-center gap-2 ${
                  category === 'All' && !activeIntentId && !vipOnlyFilter
                    ? 'bg-emerald-400 text-black border-emerald-200 shadow-lg'
                    : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>All Studios</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                  category === 'All' && !activeIntentId && !vipOnlyFilter ? 'bg-black/15 text-black' : 'bg-black/50 text-emerald-300'
                }`}>
                  {categoryCounts.All}
                </span>
              </button>

              {vipSession && vipIndustryMeta && vipMatchIds.size > 0 && (
                <button
                  type="button"
                  data-v10-cat-tab="vip-picks"
                  onClick={() => {
                    setActiveIntentId('');
                    setCategory('All');
                    setVipOnlyFilter((v) => !v);
                  }}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer border flex items-center gap-2 ${
                    vipOnlyFilter
                      ? 'bg-[#D4AF37] text-black border-[#F3E5AB] shadow-lg'
                      : 'bg-[#D4AF37]/15 text-[#F3E5AB] border-[#D4AF37]/50 hover:bg-[#D4AF37]/25'
                  }`}
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>VIP Picks ({vipIndustryMeta.shortLabel})</span>
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                    vipOnlyFilter ? 'bg-black/15 text-black' : 'bg-black/50 text-[#F3E5AB]'
                  }`}>
                    {vipMatchIds.size}
                  </span>
                </button>
              )}

              {APPS_CATEGORIES.map((cat) => {
                const isSelected = category === cat.id && !activeIntentId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-v10-cat-tab={cat.id}
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`shrink-0 px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer border flex items-center gap-2 ${
                      isSelected
                        ? 'bg-amber-400 text-black border-amber-200 shadow-lg'
                        : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                      isSelected ? 'bg-black/15 text-black' : 'bg-black/50 text-amber-300'
                    }`}>
                      {categoryCounts[cat.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Studio Cards Grid */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            {filtered.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#0d1119] p-12 text-center">
                <p className="text-base font-bold text-white">No studios match &ldquo;{searchQuery}&rdquo;.</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Try searching for &ldquo;PDF&rdquo;, &ldquo;3D&rdquo;, &ldquo;Billboard&rdquo;, &ldquo;300 DPI&rdquo;, &ldquo;CSV&rdquo;, or &ldquo;Scope&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-emerald-400 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  Reset Filters &amp; Show All {LIVE_STUDIO_COUNT} Studios
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((app) => {
                  const Icon = app.icon;
                  const isVipMatch = Boolean(vipSession && vipMatchIds.has(app.id));
                  return (
                    <article
                      key={app.id}
                      data-v10-studio-card={app.id}
                      data-vip-match={isVipMatch ? 'true' : undefined}
                      className={`group rounded-2xl border bg-[#0d1119]/95 hover:border-amber-400/60 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5 shadow-[0_18px_50px_rgba(0,0,0,0.5)] min-w-0 ${
                        isVipMatch
                          ? 'border-[#D4AF37]/70 ring-1 ring-[#D4AF37]/35 shadow-[0_18px_55px_rgba(212,175,55,0.18)]'
                          : 'border-white/10'
                      }`}
                    >
                      {/* 16:9 1200x675 Visual Header */}
                      <Link to={app.path} className="relative aspect-[16/9] overflow-hidden bg-black block">
                        <img
                          src={app.image}
                          alt={app.title}
                          width="1200"
                          height="675"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1119] via-transparent to-black/35" />

                        <div className="absolute top-3 left-3 flex items-center gap-2 max-w-[72%]">
                          <span className="p-2 rounded-xl bg-black/80 backdrop-blur-md border border-white/15 text-amber-400 shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-bold text-zinc-100 uppercase tracking-wider truncate">
                            {app.category}
                          </span>
                        </div>

                        <span
                          className={`absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                            app.badge === 'NEW OPS'
                              ? 'bg-amber-400 text-black'
                              : app.badge === '160+ AI'
                              ? 'bg-sky-400 text-black'
                              : 'bg-emerald-400 text-black'
                          }`}
                        >
                          {app.badge}
                        </span>

                        <span className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-lg bg-black/85 border border-amber-400/40 text-[10px] font-black text-amber-300 tracking-wide">
                          {app.price}
                        </span>
                        {isVipMatch && (
                          <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-lg bg-[#D4AF37] text-black text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg">
                            <Crown className="w-3 h-3" />
                            <span>VIP Pick · {vipIndustryMeta?.shortLabel}</span>
                          </span>
                        )}
                      </Link>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col min-w-0">
                        <Link to={app.path} className="block">
                          <h2 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors leading-snug">
                            {app.title}
                          </h2>
                        </Link>

                        {/* Problem Solved Statement */}
                        <p className="text-xs font-semibold text-emerald-200/95 bg-emerald-500/[0.08] border border-emerald-400/20 rounded-xl px-3 py-2 mt-2.5 leading-snug">
                          {app.problemSolved}
                        </p>

                        {/* Special PDF Translator 160+ Languages Emphasis preserved strictly */}
                        {app.summaryEmphasis && (
                          <p className="text-[11.5px] text-zinc-300 mt-2 leading-relaxed">
                            <strong className="font-bold text-amber-200">{app.summaryEmphasis.trim()}</strong>
                          </p>
                        )}

                        {/* Visual INPUT -> AUTO-PROCESS -> EXPORT Strip */}
                        <div className="mt-3 rounded-xl bg-black/45 border border-white/10 p-2.5 grid grid-cols-3 gap-2">
                          <div className="min-w-0">
                            <div className="text-[8.5px] font-black uppercase tracking-widest text-emerald-400">1. Input</div>
                            <div className="text-[10.5px] text-zinc-200 leading-tight mt-0.5 line-clamp-2">{app.ioFlow.input}</div>
                          </div>
                          <div className="min-w-0 border-x border-white/10 px-2">
                            <div className="text-[8.5px] font-black uppercase tracking-widest text-amber-300">2. Auto-Process</div>
                            <div className="text-[10.5px] text-zinc-200 leading-tight mt-0.5 line-clamp-2">{app.ioFlow.action}</div>
                          </div>
                          <div className="min-w-0">
                            <div className="text-[8.5px] font-black uppercase tracking-widest text-sky-300">3. Export</div>
                            <div className="text-[10.5px] text-zinc-200 leading-tight mt-0.5 line-clamp-2">{app.ioFlow.output}</div>
                          </div>
                        </div>

                        {/* 3 Concrete Deliverables */}
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {app.deliverables.map((d) => (
                            <span
                              key={d}
                              className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-zinc-200"
                            >
                              {d}
                            </span>
                          ))}
                        </div>

                        {/* Ideal For Tags */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-2.5 mb-4 text-[10px] text-zinc-400">
                          <span className="font-bold uppercase tracking-wider text-zinc-500">For:</span>
                          {app.idealFor.map((tag, idx) => (
                            <span key={tag}>
                              {tag}
                              {idx < app.idealFor.length - 1 ? ' ·' : ''}
                            </span>
                          ))}
                        </div>

                        {/* Action Row: How to Use (3 Steps) + Launch Live Studio */}
                        <div className="mt-auto pt-4 border-t border-white/10 flex items-center gap-2">
                          <button
                            type="button"
                            data-v10-how-to-use-btn={app.id}
                            onClick={() => setGuideModalApp(app)}
                            className="px-3 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/12 text-zinc-200 hover:text-white text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                          >
                            <HelpCircle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>How to Use (3 Steps)</span>
                          </button>

                          <Link
                            to={app.path}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1 transition-colors text-center"
                          >
                            <span>Launch Live Studio</span>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* How to Use (3 Steps) Preview Modal */}
          {guideModalApp && (
            <div
              className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
              onClick={() => setGuideModalApp(null)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="v10-guide-modal-title"
                data-v10-how-to-use-modal="true"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl rounded-3xl border border-white/15 bg-[#090b10] shadow-[0_30px_90px_rgba(0,0,0,0.96)] overflow-hidden"
              >
                <div className="p-5 sm:p-6 border-b border-white/10 flex items-start justify-between gap-4 bg-[#0f131d]">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-black uppercase tracking-widest mb-2">
                      <BookOpen className="w-3 h-3" />
                      <span>How to Use · 3-Step Workflow</span>
                    </div>
                    <h3 id="v10-guide-modal-title" className="text-xl font-black text-white leading-snug">
                      {guideModalApp.title}
                    </h3>
                    <p className="text-xs text-emerald-200/90 mt-1 leading-relaxed">
                      {guideModalApp.problemSolved}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuideModalApp(null)}
                    aria-label="Close How to Use modal"
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  {/* Pipeline Strip */}
                  <div className="rounded-2xl bg-[#111622] border border-white/10 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-emerald-400">1. Drop In</div>
                      <div className="text-xs font-semibold text-white mt-0.5">{guideModalApp.ioFlow.input}</div>
                    </div>
                    <div className="sm:border-x sm:border-white/10 sm:px-3">
                      <div className="text-[9px] font-black uppercase tracking-widest text-amber-300">2. Auto-Process</div>
                      <div className="text-xs font-semibold text-white mt-0.5">{guideModalApp.ioFlow.action}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-sky-300">3. Commercial Export</div>
                      <div className="text-xs font-semibold text-white mt-0.5">{guideModalApp.ioFlow.output}</div>
                    </div>
                  </div>

                  {/* 3 Steps */}
                  <div className="space-y-2.5">
                    {guideModalApp.steps3.map((s) => (
                      <div
                        key={s.step}
                        className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 flex items-start gap-3"
                      >
                        <span className="w-7 h-7 rounded-xl bg-emerald-400 text-black font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {s.step}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-black text-white">
                            Step {s.step}: {s.title}
                          </div>
                          <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{s.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Deliverables & Price */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <div className="flex flex-wrap gap-1.5">
                      {guideModalApp.deliverables.map((d) => (
                        <span
                          key={d}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-[10.5px] font-bold text-emerald-200"
                        >
                          ✓ {d}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-black text-amber-300">{guideModalApp.price}</span>
                  </div>
                </div>

                <div className="px-5 sm:px-6 py-4 bg-[#0d111a] border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setGuideModalApp(null)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-300 cursor-pointer"
                  >
                    Close Preview
                  </button>
                  <Link
                    to={guideModalApp.path}
                    onClick={() => setGuideModalApp(null)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-300 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-lg"
                  >
                    <span>Launch Live Studio</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
          <V10HermesConcierge />
        </div>
      )}
    </V10StudioShell>
  );
}
