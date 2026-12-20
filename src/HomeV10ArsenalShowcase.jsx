// ============================================================================
// FAJL: src/HomeV10ArsenalShowcase.jsx
// NAMENA: Centralna B2B vitrina svih 25 auditovanih (*) V10 Browser Studija,
//         All-Access Agency Paketa i svih produkt vertikala na HomePage.jsx
// ============================================================================
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  Check,
  Clapperboard,
  Crown,
  FileText,
  Gem,
  Grid3X3,
  LayoutGrid,
  Mail,
  ShieldCheck,
  Sparkles,
  Wand2
} from 'lucide-react';
import { APPS_CATEGORIES, APPS_REGISTRY } from './apps/appsRegistry';
import autoCatalogManifest from './data/v10AutoCatalogManifest.json';
import { trackQuickLaunchClick } from './utils/v10Analytics';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length || autoCatalogManifest?.studios?.total || 25;
const AUDITED_STUDIO_COUNT =
  APPS_REGISTRY.filter((app) => app.completedAudit).length ||
  autoCatalogManifest?.studios?.audited ||
  LIVE_STUDIO_COUNT;
const SUITE_ANNUAL_USD = autoCatalogManifest?.studios?.suitePricing?.annualAgencyPassUsd || 1490;
const SUITE_MONTHLY_USD = autoCatalogManifest?.studios?.suitePricing?.monthlyRetainerUsd || 199;
const SUITE_PRO_LIFETIME_USD = autoCatalogManifest?.studios?.suitePricing?.proLifetimeUsd || 2490;
const SUITE_WL_SOURCE_USD = autoCatalogManifest?.studios?.suitePricing?.whiteLabelSourceUsd || 7900;
const PER_APP_ANNUAL_COST =
  autoCatalogManifest?.studios?.perAppAnnualUsd || Math.round(SUITE_ANNUAL_USD / LIVE_STUDIO_COUNT);
const ANNUAL_SAVINGS_USD =
  autoCatalogManifest?.studios?.suitePricing?.annualSavingsVsMonthlyUsd ||
  SUITE_MONTHLY_USD * 12 - SUITE_ANNUAL_USD;
const PRO_PRICE_RANGE_TEXT = autoCatalogManifest?.studios?.proPriceRange?.formatted || '$199 – $790';
const WL_PRICE_RANGE_TEXT =
  autoCatalogManifest?.studios?.whiteLabelPriceRange?.formatted || '$690 – $2,490';
const OBSIDIAN_PROMPTS_COUNT = autoCatalogManifest?.collections?.obsidianGoldPrompts || 7200;
const OBSIDIAN_PROMPTS_LABEL = OBSIDIAN_PROMPTS_COUNT.toLocaleString('en-US');
const AI_AGENTS_HEADLINE = autoCatalogManifest?.collections?.aiAgents?.displayHeadlineCount || '29+';
const AI_HERMES_WL_COUNT = autoCatalogManifest?.collections?.aiAgents?.hermesWhiteLabelAgents || 15;
const AI_ENTERPRISE_MULTI_COUNT =
  autoCatalogManifest?.collections?.aiAgents?.enterpriseMultiAgentSystems || 5;

const NEWEST_FLAGSHIP_IDS = [
  'packaging-dieline-studio',
  'storyboard-animatic-studio',
  'client-proofing-room',
  'ip-provenance-vault',
  'scope-gatekeeper',
  'ip-clearance-dossier',
  'campaign-localizer',
  'sow-profit-architect',
  'ad-preflight-lab',
  'brand-book-engine',
  'pdf-translator',
  'product-3d-studio'
];

const ARSENAL_VERTICALS = [
  {
    id: 'obsidian-gold',
    badge: `${OBSIDIAN_PROMPTS_LABEL} PROMPTS • DARK LUXURY`,
    title: 'Obsidian & 24K Gold Prompt Vault',
    price: 'B2B Vault Access',
    description: `${OBSIDIAN_PROMPTS_LABEL} precision-engineered dark-luxury commercial prompts with live Left / Center / Right UI negative-space framing, RAW optical camera tags, and persistent copy tracking.`,
    route: '/obsidian-gold',
    cta: 'Open Obsidian Gold Vault',
    image: '/og/og-brand-book-engine.jpg',
    icon: Gem,
    accentBorder: 'hover:border-amber-400/75',
    badgeClass: 'bg-amber-400/15 text-amber-300 border-amber-400/40'
  },
  {
    id: 'ai-agents',
    badge: `${AI_AGENTS_HEADLINE} AI SYSTEMS • HERMES SUITE`,
    title: 'White-Label AI Agents & Multi-Agent Systems',
    price: '$199 – $14,500',
    description: `Turnkey React + n8n White-Label AI Agents, ${AI_HERMES_WL_COUNT} Nous Hermes Function-Calling Agents, ${AI_ENTERPRISE_MULTI_COUNT} Enterprise Multi-Agent Systems, Aurelia Pulse 24/7 Booking Bar & 170-City Lead Hunter.`,
    route: '/ai-agents',
    cta: 'Explore AI Agents',
    image: '/videos/v10-ai-agents-poster.webp',
    icon: Bot,
    accentBorder: 'hover:border-cyan-400/75',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
  },
  {
    id: 'pdf-translator',
    badge: '160+ LANGUAGES • UP TO 1,000 PAGES',
    title: 'V10 Neural PDF Translator (DTP Locked)',
    price: '$399 · 3 Pages Free',
    description:
      'True Neural AI translation across 160+ any-to-any languages preserving exact page geometry, tables, typography, rotated text, and illustrations with async job tracking.',
    route: '/pdf-translator',
    cta: 'Translate PDF (3 Pages Free)',
    image: '/og/og-pdf-translator.jpg',
    icon: FileText,
    accentBorder: 'hover:border-sky-400/75',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/40'
  },
  {
    id: 'video-ads',
    badge: '4K UHD MOTION • KLING 4.0 & SEEDANCE 2.5',
    title: '4K Commercial Motion & Video Ads Studio',
    price: '$79 – $1,490',
    description:
      'Unbranded 4K commercial video packs, scroll-stopping campaign hooks, and bespoke agency spec commercials with instant clean ZIP delivery & commercial rights.',
    route: '/video-ads',
    cta: 'Open Video Ads Studio',
    image: '/og/og-storyboard-animatic-studio.jpg',
    icon: Clapperboard,
    accentBorder: 'hover:border-fuchsia-400/75',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/40'
  },
  {
    id: 'ui-ux-vault',
    badge: '150MP INTERFACES • MASTER PSD',
    title: 'UI/UX Design Vault & Storytelling Systems',
    price: '$200/mo – $7,000',
    description:
      'Exclusive B2B repository of 150MP luxury UI/UX systems, Michelin culinary interfaces, executive glass plaque compositions, and layered Master PSD pitch files.',
    route: '/ui-ux/vault',
    cta: 'Enter UI/UX Vault',
    image: '/og/og-ui-ux-vault.jpg',
    icon: LayoutGrid,
    accentBorder: 'hover:border-orange-400/75',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-400/40'
  },
  {
    id: 'prompt-engines',
    badge: 'NEURAL FORGE • 10X ENHANCER • 60MP',
    title: 'Prompt Engines, 10X Enhancer & Upscalers',
    price: 'Interactive Suite',
    description:
      'Access Neural Forge Prompt Factory, 10X Vizion Enhancer (/enxance), Seedance 2.0 & Kling 3.0 motion prompt compilers, Raw Reality engine, and 16MP–60MP upscalers.',
    route: '/prompt-factory',
    cta: 'Launch Neural Forge',
    extraLinks: [
      { label: '10X Enhancer', path: '/enxance' },
      { label: 'Seedance', path: '/seedance' },
      { label: 'Kling 3.0', path: '/kling' }
    ],
    image: '/og/og-ad-preflight-lab.jpg',
    icon: Wand2,
    accentBorder: 'hover:border-emerald-400/75',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
  }
];

export default function HomeV10ArsenalShowcase({ openCheckout }) {
  const [selectedTab, setSelectedTab] = useState('featured');

  const displayedStudios = useMemo(() => {
    if (selectedTab === 'featured') {
      const byId = new Map(APPS_REGISTRY.map((a) => [a.id, a]));
      return NEWEST_FLAGSHIP_IDS.map((id) => byId.get(id)).filter(Boolean);
    }
    if (selectedTab === 'all') {
      return APPS_REGISTRY;
    }
    return APPS_REGISTRY.filter((app) => app.category === selectedTab);
  }, [selectedTab]);

  const handleSuiteCheckout = (tier) => {
    if (typeof openCheckout !== 'function') return;
    if (tier === 'monthly') {
      openCheckout({
        paketId: 'v10-agency-retainer-monthly',
        name: `V10 Non-Exclusive White-Label Agency All-Access Portal Pass — Monthly Retainer ($199/mo · All ${LIVE_STUDIO_COUNT} Studios)`,
        price: 199,
        licenseTier: 'whitelabel',
        projectImage: '/og/og-apps-suite.jpg'
      });
    } else if (tier === 'annual') {
      openCheckout({
        paketId: 'v10-agency-whitelabel-annual',
        name: `V10 Non-Exclusive White-Label Agency Suite — Annual All-Access Pass ($1,490/yr · All ${LIVE_STUDIO_COUNT} Studios)`,
        price: 1490,
        licenseTier: 'whitelabel',
        projectImage: '/og/og-apps-suite.jpg'
      });
    } else if (tier === 'proLifetime') {
      openCheckout({
        paketId: 'v10-enterprise-apps-suite-pro',
        name: `V10 Enterprise Browser Suite — All ${LIVE_STUDIO_COUNT} Studio Apps Pro Lifetime License`,
        price: 2490,
        licenseTier: 'enterprise',
        projectImage: '/og/og-apps-suite.jpg'
      });
    }
  };

  return (
    <section
      id="v10-arsenal-showcase"
      className="scroll-mt-24 w-full relative z-10 space-y-14 sm:space-y-16"
    >
      {/* ================================================================== */}
      {/* BLOCK 1: ALL 25 AUDITED (*) V10 B2B BROWSER STUDIOS + SUITE TIERS  */}
      {/* ================================================================== */}
      <div id="v10-full-arsenal" className="relative rounded-3xl sm:rounded-[2.6rem] bg-[#121822] border-2 border-emerald-400/40 shadow-[0_25px_85px_rgba(0,0,0,0.8)] p-4 sm:p-9 lg:p-11 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent" />
        <div className="pointer-events-none absolute -top-28 -right-24 w-[460px] h-[460px] bg-emerald-500/10 rounded-full blur-[130px]" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 w-[460px] h-[460px] bg-amber-500/10 rounded-full blur-[130px]" />

        {/* Header */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div className="max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0b0f17] border border-emerald-400/45 text-emerald-300 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>
                {AUDITED_STUDIO_COUNT} / {LIVE_STUDIO_COUNT} AUDITED (*) ZERO-SERVER B2B STUDIOS LIVE
              </span>
            </div>

            <h2 className="max-[768px]:text-[clamp(1.65rem,5.8vw,2.45rem)] max-[768px]:leading-[1.15] sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-white sm:leading-[1.06]">
              V10 Enterprise{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-amber-300 to-orange-400">
                Browser Studio Suite ({LIVE_STUDIO_COUNT})
              </span>
            </h2>

            <p className="mt-3 text-[14px] sm:text-sm md:text-[15px] text-slate-300 leading-relaxed max-w-3xl">
              Launch all <strong className="text-white">{LIVE_STUDIO_COUNT} production-audited (*) B2B browser apps</strong> with $0 cloud API cost — from{' '}
              <strong className="text-amber-300">Packaging Die-Line &amp; 24K Gold-Foil</strong>,{' '}
              <strong className="text-amber-300">Director&apos;s 60FPS Storyboard &amp; Animatic</strong>,{' '}
              <strong className="text-amber-300">Client Visual Proofing Room</strong>, and{' '}
              <strong className="text-amber-300">EXIF Scrubber &amp; SHA-256 Provenance Vault</strong> to{' '}
              <strong className="text-emerald-300">Scope Creep Gatekeeper</strong>,{' '}
              <strong className="text-emerald-300">16-Market Campaign Localizer</strong>,{' '}
              <strong className="text-emerald-300">Profit Guard &amp; SOW Architect</strong>, and{' '}
              <strong className="text-emerald-300">Neural PDF Translator (160+ Languages)</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 w-full lg:w-auto">
            <Link
              to="/apps"
              className="w-full lg:w-auto min-h-[48px] px-5 sm:px-6 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-amber-300 to-orange-400 text-slate-950 font-black text-[14px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] hover:brightness-110 transition-all shadow-[0_0_30px_rgba(16,185,129,0.35)] inline-flex items-center justify-center gap-2"
            >
              <Grid3X3 className="w-4 h-4" />
              <span>Open All {LIVE_STUDIO_COUNT} Studios Hub</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* 3 Clear B2B Licensing & All-Access Package Tiers */}
        <div className="relative z-10 mt-7 grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Tier 1: Single Studio Pro / White-Label */}
          <div className="rounded-2xl bg-[#0b0f17]/95 border border-white/12 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">
                  Single Studio License
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[9px] font-black uppercase">
                  {PRO_PRICE_RANGE_TEXT} Pro
                </span>
              </div>
              <h3 className="text-lg font-black text-white uppercase">
                Per-Studio Lifetime / White-Label
              </h3>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Test any of the {LIVE_STUDIO_COUNT} studios free in-browser, then license individual tools ({PRO_PRICE_RANGE_TEXT} Pro Lifetime or {WL_PRICE_RANGE_TEXT} White-Label) with zero monthly fees.
              </p>
            </div>
            <Link
              to="/apps"
              className="w-full min-h-[48px] sm:min-h-0 py-3 px-4 rounded-xl bg-white/[0.06] hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/40 font-black text-[13px] sm:text-[11px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Browse All {LIVE_STUDIO_COUNT} Studios &amp; ROI Guide</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Tier 2: Best Value — Annual All-Access White-Label Agency Pass */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0e1d1e] via-[#0d1522] to-[#17141f] border-2 border-emerald-400/65 p-5 flex flex-col justify-between gap-4 shadow-[0_18px_50px_rgba(16,185,129,0.16)]">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300">
                  <Crown className="w-3.5 h-3.5" /> Best for Agencies
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-black uppercase">
                  ~${PER_APP_ANNUAL_COST}/APP/YR · SAVE ${ANNUAL_SAVINGS_USD}
                </span>
              </div>
              <h3 className="text-lg font-black text-white uppercase">
                All-Access White-Label Agency Pass
              </h3>
              <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
                Unlocks <strong className="text-emerald-300">ALL {LIVE_STUDIO_COUNT} current + ALL future V10 studios</strong> with your Agency Logo &amp; Brand Color on every client-facing PDF &amp; .ZIP.
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[10.5px] text-slate-300 font-semibold">
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" /> Unlimited Client Exports
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" /> $0 Cloud API Fees
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2">
              <button
                type="button"
                onClick={() => handleSuiteCheckout('monthly')}
                className="w-full min-h-[48px] sm:min-h-0 py-3 px-3 rounded-xl bg-white/10 hover:bg-amber-400 text-white hover:text-slate-950 border border-white/15 hover:border-amber-300 font-black text-[14px] sm:text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                $199/mo Pass
              </button>
              <button
                type="button"
                onClick={() => handleSuiteCheckout('annual')}
                className="w-full min-h-[48px] sm:min-h-0 py-3 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-300 hover:brightness-110 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider shadow-lg cursor-pointer"
              >
                $1,490/yr Pass
              </button>
            </div>
          </div>

          {/* Tier 3: Full Suite Lifetime Pro & White-Label Source */}
          <div className="rounded-2xl bg-[#0b0f17]/95 border border-orange-500/35 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-400">
                  Perpetual Suite &amp; Source
                </span>
                <span className="px-2 py-0.5 rounded-full bg-orange-500/15 border border-orange-400/40 text-orange-300 text-[9px] font-black uppercase">
                  ${SUITE_PRO_LIFETIME_USD.toLocaleString('en-US')} Pro / ${SUITE_WL_SOURCE_USD.toLocaleString('en-US')} Source
                </span>
              </div>
              <h3 className="text-lg font-black text-white uppercase">
                All-{LIVE_STUDIO_COUNT} Lifetime Suite Buyout
              </h3>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Own perpetual commercial Pro access to all {LIVE_STUDIO_COUNT} studios (${SUITE_PRO_LIFETIME_USD.toLocaleString('en-US')} one-time) or license the complete React/Vite White-Label Source Code (${SUITE_WL_SOURCE_USD.toLocaleString('en-US')}) for your agency domain.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-2">
              <button
                type="button"
                onClick={() => handleSuiteCheckout('proLifetime')}
                className="w-full sm:flex-1 min-h-[48px] sm:min-h-0 py-3 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider transition-all cursor-pointer"
              >
                Unlock All-{LIVE_STUDIO_COUNT} · $2,490
              </button>
              <Link
                to="/apps#corporate-quote"
                className="w-full sm:w-auto min-h-[48px] sm:min-h-0 py-3 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-200 font-bold text-[13.5px] sm:text-[10px] uppercase tracking-wider transition-colors flex items-center justify-center shrink-0"
              >
                Proforma PDF
              </Link>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs for Live Studio Showcase */}
        <div className="relative z-10 mt-8 flex flex-wrap items-center gap-2 pb-4 border-b border-white/10">
          <button
            type="button"
            onClick={() => setSelectedTab('featured')}
            className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
              selectedTab === 'featured'
                ? 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-md'
                : 'bg-[#0b0f17] text-slate-300 border-white/10 hover:text-white hover:border-emerald-400/40'
            }`}
          >
            Flagship &amp; Newest ({NEWEST_FLAGSHIP_IDS.length})
          </button>
          <button
            type="button"
            onClick={() => setSelectedTab('all')}
            className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
              selectedTab === 'all'
                ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-md'
                : 'bg-[#0b0f17] text-slate-300 border-white/10 hover:text-white hover:border-amber-400/40'
            }`}
          >
            All {LIVE_STUDIO_COUNT} Audited (*) Studios
          </button>
          {APPS_CATEGORIES.map((cat) => {
            const count = APPS_REGISTRY.filter((a) => a.category === cat.id).length;
            const active = selectedTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedTab(cat.id)}
                className={`px-3 py-2 rounded-xl text-[10.5px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
                  active
                    ? 'bg-orange-400 text-slate-950 border-orange-200 shadow-md'
                    : 'bg-[#0b0f17] text-slate-300 border-white/10 hover:text-white hover:border-orange-400/40'
                }`}
              >
                {cat.shortLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Studio Grid */}
        <div className="relative z-10 mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedStudios.map((studio) => {
            const Icon = studio.icon;
            return (
              <Link
                key={studio.id}
                to={studio.path}
                onClick={() =>
                  trackQuickLaunchClick({
                    source: 'home_studios_grid',
                    label: studio.shortTitle || studio.title,
                    destination: studio.path,
                    category: 'launch_live_studio',
                  })
                }
                className="group rounded-2xl bg-[#0b0f17]/95 border border-white/10 hover:border-amber-400/65 p-4 flex flex-col justify-between gap-3 transition-all duration-300 hover:-translate-y-0.5 shadow-lg"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-2 rounded-xl bg-[#121822] border border-white/10 text-amber-400 shrink-0 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[9.5px] font-black uppercase tracking-wider text-slate-400 truncate">
                        {studio.category}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[9px] font-black uppercase shrink-0">
                      {studio.badge}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-[15px] font-black text-white group-hover:text-amber-300 transition-colors leading-snug">
                    {studio.completedAudit && (
                      <span className="text-amber-400" title="Completed & audited studio">
                        *{' '}
                      </span>
                    )}
                    {studio.title}
                  </h3>
                  <p className="text-[11.5px] text-slate-300 mt-1.5 leading-relaxed line-clamp-2">
                    {studio.problemSolved}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-black text-amber-300 tracking-wide">
                    {studio.price}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-300 group-hover:text-white transition-colors">
                    <span>Launch Live</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {selectedTab !== 'all' && (
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
            <span className="text-xs text-slate-400 font-semibold">
              Showing {displayedStudios.length} of {LIVE_STUDIO_COUNT} audited (*) V10 B2B Browser Studios. Every studio includes a live browser test &amp; ROI modal.
            </span>
            <button
              type="button"
              onClick={() => setSelectedTab('all')}
              className="w-full sm:w-auto min-h-[48px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-xl bg-white/[0.06] hover:bg-amber-400 text-amber-300 hover:text-slate-950 border border-amber-400/40 text-[12.5px] sm:text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer"
            >
              Expand All {LIVE_STUDIO_COUNT} Studios Here
            </button>
          </div>
        )}
      </div>

      {/* ================================================================== */}
      {/* BLOCK 2: COMPLETE V10 PRODUCT VERTICALS (100% ARSENAL COVERAGE)    */}
      {/* ================================================================== */}
      <div className="relative rounded-3xl sm:rounded-[2.6rem] bg-[#121822] border border-orange-500/35 shadow-[0_25px_85px_rgba(0,0,0,0.78)] p-4 sm:p-9 lg:p-11 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-[2px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0b0f17] border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-[0.2em] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              COMPLETE V10 COMMERCIAL ARSENAL
            </div>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              AI Systems, Vaults &amp;{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-amber-500">
                Production Engines
              </span>
            </h2>
          </div>

          <a
            href="mailto:info@aitoolsprosmart.com?subject=Free%20Commercial%20Samples%20%26%20B2B%20Agency%20Catalog%20Request"
            className="w-full md:w-auto min-h-[48px] md:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400/15 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/50 text-[12.5px] sm:text-[11px] font-black uppercase tracking-wider transition-all shrink-0"
          >
            <Mail className="w-4 h-4" />
            <span>Request Free Commercial Samples</span>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {ARSENAL_VERTICALS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`group rounded-3xl bg-[#0b0f17]/95 border border-white/10 ${item.accentBorder} overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-[0_18px_45px_rgba(0,0,0,0.6)]`}
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-black border-b border-white/10">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      onError={(e) => {
                        if (e.currentTarget.getAttribute('data-fb') !== '1') {
                          e.currentTarget.setAttribute('data-fb', '1');
                          e.currentTarget.src = '/og-cover-v10.jpg';
                        }
                      }}
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-[#0b0f17]/35 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="p-2 rounded-xl bg-black/80 backdrop-blur-md border border-white/15 text-amber-300">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${item.badgeClass}`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/85 border border-amber-400/40 text-[10px] font-black text-amber-300">
                      {item.price}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-black uppercase tracking-tight text-white group-hover:text-amber-300 transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                      {item.description}
                    </p>

                    {item.extraLinks && item.extraLinks.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.extraLinks.map((sub) => (
                          <Link
                            key={sub.path}
                            to={sub.path}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-emerald-400/20 border border-white/10 hover:border-emerald-400/45 text-[10px] font-bold uppercase tracking-wider text-slate-200 hover:text-emerald-200 transition-colors"
                          >
                            {sub.label} →
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-1">
                  <Link
                    to={item.route}
                    className="w-full min-h-[48px] sm:min-h-0 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black text-[13px] sm:text-[11px] uppercase tracking-widest hover:brightness-110 transition-all flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(249,115,22,0.25)]"
                  >
                    <span>{item.cta}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom B2B Enterprise Concierge & Free Samples Strip */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 text-slate-300">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              <strong className="text-white uppercase tracking-wider">Enterprise &amp; Agency B2B Desk:</strong>{' '}
              Need a custom white-label bundle, corporate proforma invoice, or <strong className="text-amber-300">Free Commercial Samples Upon Request</strong>?
            </span>
          </div>
          <a
            href="mailto:info@aitoolsprosmart.com?subject=B2B%20Enterprise%20Inquiry%20%26%20Free%20Commercial%20Samples"
            className="w-full md:w-auto min-h-[48px] md:min-h-0 inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0b0f17] hover:bg-emerald-400 text-emerald-300 hover:text-slate-950 border border-emerald-400/45 font-black uppercase tracking-wider text-[12px] sm:text-[11px] transition-colors shrink-0"
          >
            info@aitoolsprosmart.com
          </a>
        </div>
      </div>
    </section>
  );
}
