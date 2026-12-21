// ============================================================================
// FILE: src/HomeB2BStarterPacks.jsx
// PURPOSE: Instant B2B Entry Packs & Bestsellers ($49–$199 / Single-Portal)
//          immediately below HeroBanner on HomePage.jsx for fast B2B conversions.
// ============================================================================
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  Clapperboard,
  Gem,
  Grid3X3,
  Layers,
  Mail,
  MessageSquare,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  Tag,
  Zap
} from 'lucide-react';
import { APPS_REGISTRY } from './apps/appsRegistry';
import autoCatalogManifest from './data/v10AutoCatalogManifest.json';
import { trackQuickLaunchClick } from './utils/v10Analytics';
import { AURELIA_PULSE_KIT_ZIP_PATH, getStudioPaketId } from './utils/v10DeliveryResolver';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length;
const OBSIDIAN_PROMPTS_LABEL = (
  autoCatalogManifest?.collections?.obsidianGoldPrompts || 7200
).toLocaleString('en-US');

const FALLBACK_CARD_IMG = '/og-cover-v10.jpg';

const SIXTY_FPS_VERTICAL_OPTIONS = [
  {
    id: 'watches',
    label: 'Swiss Watches (60FPS Chronograph Portal)',
    shortLabel: 'Swiss Watches',
    paketId: 'v10-60fps-watches',
    zipLink: 'https://drive.google.com/file/d/1qGDVYwVbE8WaMuMtzoPakFknC9Do3bXs/view?usp=sharing',
    image: '/web/watches/preview.webp',
    demoUrl: '/web/watches/index.html',
  },
  {
    id: 'villas',
    label: 'Architectural Villas (Ultra-Prime Estate Portal)',
    shortLabel: 'Villas',
    paketId: 'v10-60fps-villas',
    zipLink: 'https://drive.google.com/file/d/1QZwMYGBriviDZxdo9BQ80Gc75KFT4Jy4/view?usp=sharing',
    image: '/web/villas/preview.webp',
    demoUrl: '/web/villas/index.html',
  },
  {
    id: 'jewelry',
    label: 'Diamonds & High Jewelry (Maison Lumière Portal)',
    shortLabel: 'Diamonds',
    paketId: 'v10-60fps-jewelry',
    zipLink: 'https://drive.google.com/file/d/1mx4JyhuccfJvBlfUQiPY0zowGxzBBE5W/view?usp=sharing',
    image: '/web/jewelry/preview.webp',
    demoUrl: '/web/jewelry/index.html',
  },
  {
    id: 'yachts',
    label: 'Superyachts Fleet (5 Scroll-Exploded Portals)',
    shortLabel: 'Superyachts',
    paketId: 'v10-60fps-superyachts-fleet',
    zipLink: 'https://drive.google.com/file/d/1zPRl9GFZ42VEDUimdIxlv49tIhjmQS1r/view?usp=sharing',
    image: '/web/superyachts/preview.webp',
    demoUrl: '/web/superyachts/index.html',
  },
  {
    id: 'aviation',
    label: 'Private Aviation Fleet (4 Bright 60FPS Portals)',
    shortLabel: 'Aviation',
    paketId: 'v10-60fps-aviation-fleet',
    zipLink: 'https://drive.google.com/file/d/1uNWQBFyzwzF7FnKnt6s_H3b_iUajJJ41/view?usp=sharing',
    image: '/web/aviation/preview.webp',
    demoUrl: '/web/aviation/index.html',
  },
  {
    id: 'restaurants',
    label: 'Michelin Restaurants (Villa Verde 60FPS Portal)',
    shortLabel: 'Restaurants',
    paketId: 'v10-60fps-restaurant-01',
    zipLink: 'https://drive.google.com/file/d/1m8mRsM3MPyiXlLq13uZPX1EquDLNmigi/view?usp=sharing',
    image: '/web/restaurants/preview.webp',
    demoUrl: '/web/restaurants/index.html',
  },
];

const STARTER_PACKS = [
  {
    id: 'starter-video-ad',
    badge: '4K 60FPS VIDEO · BESTSELLER',
    priceHeadline: '$79',
    altPriceLabel: '8-Video Vault $199',
    title: '4K Commercial Video Ad — Single Master',
    subtitle:
      'Instant unbranded 4K 60FPS MP4 master + Global Commercial License for Meta, TikTok, YouTube & Web Hero headers. Upgrade to an 8-Clip Motion Vault for $199.',
    image: '/videos/v10-spot-watch-poster.webp',
    fallbackImage: '/og/og-storyboard-animatic-studio.jpg',
    icon: Clapperboard,
    accentBorder: 'border-fuchsia-400/45 hover:border-fuchsia-300',
    badgeStyle: 'bg-fuchsia-500/20 border-fuchsia-400/45 text-fuchsia-200',
    primaryBtnStyle: 'from-fuchsia-400 via-amber-300 to-amber-400 text-slate-950',
    bullets: [
      'Zero third-party logos, zero watermarks',
      '16:9 Widescreen & 9:16 Vertical Reels ready',
      'Commercial PDF License + instant ZIP delivery'
    ],
    primaryCheckout: {
      label: 'Buy 1 Master ($79)',
      paketId: 'v10_starter_single_4k_video_79',
      name: 'SINGLE 4K CLIP: 4K Commercial Video Ad Master [STANDARD COMMERCIAL]',
      price: '79.00',
      zipLink: '/videos/download-video/watch_1.mp4',
      licenseTier: 'standard',
      projectImage: '/videos/v10-spot-watch-poster.webp'
    },
    secondaryCheckout: {
      label: '8-Clip Vault ($199)',
      paketId: '3KgVPp0YZPrDEKtg7Az7',
      name: 'MOTION VAULT PACK: 8-Video 4K Commercial Motion Vault [STANDARD COMMERCIAL]',
      price: '199.00',
      zipLink: 'https://drive.google.com/file/d/1DjPouJfh_WMeXYpvFd2hUMEVvU6Z2RXH/view?usp=sharing',
      licenseTier: 'standard',
      projectImage: '/videos/v10-spot-jewelry-poster.webp'
    },
    previewRoute: '/video-ads',
    previewLabel: 'Test Brand Overlay Live'
  },
  {
    id: 'starter-stock-mockup',
    badge: '150MP ULTRA-PRINT · ZERO TEXT',
    priceHeadline: '$49.99',
    altPriceLabel: '150MP Stock $79',
    title: '150MP Stock & OOH Mockup Starter Pack',
    subtitle:
      'Zero-text clean architectural surfaces engineered for OOH billboards, executive glass plaques, wall signage & luxury print campaigns at 150MP master sharpness.',
    image: '/promo-mockup.webp',
    fallbackImage: '/5.webp',
    icon: MonitorPlay,
    accentBorder: 'border-orange-400/45 hover:border-orange-300',
    badgeStyle: 'bg-orange-500/20 border-orange-400/45 text-orange-200',
    primaryBtnStyle: 'from-orange-400 via-amber-400 to-orange-500 text-slate-950',
    bullets: [
      'Clean blank billboard, wall & glass plaque surfaces',
      '150MP sRGB master plates (0% AI artifacting)',
      'Perpetual worldwide agency & client print rights'
    ],
    primaryCheckout: {
      label: 'Mockup Pack ($49.99)',
      paketId: 'cLQOEbsdRDi3zXB7fvaq',
      name: 'V10 150MP OOH Billboard, Wall & Glass Plaque Mockup Starter Pack',
      price: '49.99',
      zipLink: 'https://drive.google.com/file/d/1U4NTAhjK2G6SXqMyo3Tz1YnFFR0UpAnA/view?usp=sharing',
      licenseTier: 'standard',
      projectImage: '/promo-mockup.webp'
    },
    secondaryCheckout: {
      label: 'Stock Starter ($79)',
      paketId: 'nVxfblhVvAmHQJshHx1a',
      name: 'V10 150MP Ultra-Print Commercial Stock Starter Pack (Vault I/II)',
      price: '79.00',
      zipLink: 'https://drive.google.com/file/d/14YsFWn1UKJiODHP8jigtGTwCwsrFbYl-/view?usp=sharing',
      licenseTier: 'standard',
      projectImage: '/vertikal_1.webp'
    },
    previewRoute: '/standard-mockup',
    previewLabel: 'Inspect 150MP Mockups',
    extraPreviewRoute: '/stock',
    extraPreviewLabel: 'Stock Vault'
  },
  {
    id: 'starter-single-studio',
    badge: `PICK 1 OF ${LIVE_STUDIO_COUNT} (*) STUDIOS · LIFETIME`,
    priceHeadline: '$199',
    altPriceLabel: '$0/mo Forever',
    title: 'Single V10 Audited (*) Browser Studio — Pro',
    subtitle:
      'Choose any 1 studio (e.g. EXIF & AI Leak Scrubber, 20-Format Ad Engine, or Client Proofing Vault). Runs 100% locally in your browser with $0 cloud API fees forever.',
    image: '/og/og-ip-provenance-vault.webp',
    fallbackImage: '/og/og-ad-preflight-lab.webp',
    icon: Grid3X3,
    accentBorder: 'border-emerald-400/45 hover:border-emerald-300',
    badgeStyle: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200',
    primaryBtnStyle: 'from-emerald-400 via-teal-300 to-amber-300 text-slate-950',
    bullets: [
      `Pick 1 from all ${LIVE_STUDIO_COUNT} audited (*) V10 studios`,
      '100% browser-local execution · 0 server uploads',
      'One-time lifetime unlock · zero SaaS subscriptions'
    ],
    primaryCheckout: {
      label: 'License 1 Studio ($199)',
      paketId: 'v10_single_studio_pro_lifetime_199',
      name: 'V10 Single Audited Browser Studio — Pro Lifetime License (Buyer Choice)',
      price: '199.00',
      licenseTier: 'standard',
      projectImage: '/og/og-ip-provenance-vault.webp'
    },
    previewRoute: '/apps',
    previewLabel: 'Try Free Scan First'
  },
  {
    id: 'starter-aurelia-ai',
    badge: 'WHITE-LABEL AI ENTRY · 100% SOURCE',
    priceHeadline: '$199',
    altPriceLabel: '24/7 WhatsApp Alerts',
    title: 'Aurelia Pulse 24/7 AI & WhatsApp Lead Bar Kit',
    subtitle:
      'Lowest-cost entry into our White-Label AI Agents ecosystem. Drop-in multilingual booking & concierge bar with full source code + 6-node n8n WhatsApp/Telegram alerts.',
    image: '/videos/v10-ai-agents-poster.webp',
    fallbackImage: '/og/og-ad-preflight-lab.webp',
    icon: Bot,
    accentBorder: 'border-cyan-400/45 hover:border-cyan-300',
    badgeStyle: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200',
    primaryBtnStyle: 'from-cyan-400 via-sky-300 to-emerald-300 text-slate-950',
    bullets: [
      '100% clean React/HTML source + n8n .JSON workflow',
      'Real-time WhatsApp, Telegram & mobile lead alerts',
      'Installs on any client site in 60 seconds · $0/mo'
    ],
    primaryCheckout: {
      label: 'Buy Aurelia Kit ($199)',
      paketId: 'aurelia-pulse-booking-bar_kit_199',
      name: 'Aurelia Pulse 24/7 AI Sales Concierge & WhatsApp Lead Bar Kit (100% Source)',
      price: '199.00',
      zipLink: AURELIA_PULSE_KIT_ZIP_PATH,
      licenseTier: 'standard',
      projectImage: '/videos/v10-ai-agents-poster.webp'
    },
    previewRoute: '/ai-agents',
    previewLabel: 'Test Live Demo'
  },
  {
    id: 'starter-obsidian-vault',
    badge: `${OBSIDIAN_PROMPTS_LABEL} PROMPTS · AGENCY BATCH`,
    priceHeadline: '$49',
    altPriceLabel: '10X Engine Pass $99',
    title: `Obsidian & 24K Gold Vault (${OBSIDIAN_PROMPTS_LABEL}) + 10X Pass`,
    subtitle:
      'Instant copy + .TXT batch export of engineered dark-luxury commercial prompts with Left/Center/Right UI negative-space framing for ad agencies & art directors.',
    image: '/og/og-brand-book-engine.webp',
    fallbackImage: '/raw-1.webp',
    icon: Gem,
    accentBorder: 'border-amber-400/50 hover:border-amber-300',
    badgeStyle: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
    primaryBtnStyle: 'from-amber-300 via-amber-400 to-orange-400 text-slate-950',
    bullets: [
      `${OBSIDIAN_PROMPTS_LABEL} zero-text luxury commercial prompts`,
      '1-click Copy + .TXT batch export & UI framing tags',
      'Optional 10X Prompt Engine Pass ($99 bundle)'
    ],
    primaryCheckout: {
      label: 'Obsidian Vault ($49)',
      paketId: 'v10_obsidian_gold_7200_vault_49',
      name: `Obsidian & 24K Gold Vault (${OBSIDIAN_PROMPTS_LABEL} Commercial Prompts) — Instant Access`,
      price: '49.00',
      licenseTier: 'standard',
      disableExclusiveBuyout: true,
      productCategory: 'software_studio',
      projectImage: '/og/og-brand-book-engine.webp'
    },
    secondaryCheckout: {
      label: 'Full 10X Pass ($99)',
      paketId: 'v10_obsidian_10x_prompt_pass_99',
      name: `Obsidian & 24K Gold Vault (${OBSIDIAN_PROMPTS_LABEL} Prompts) + 10X Prompt Engine Pass`,
      price: '99.00',
      licenseTier: 'enterprise',
      disableExclusiveBuyout: true,
      productCategory: 'software_studio',
      projectImage: '/og/og-brand-book-engine.webp'
    },
    previewRoute: '/stock',
    previewLabel: 'Preview 150MP Visuals'
  },
  {
    id: 'starter-single-portal',
    badge: '60FPS LUXURY SITE · COMPLETE .JSX',
    priceHeadline: '$290',
    altPriceLabel: 'Single-Site Starter',
    title: 'Turnkey 60FPS Luxury React Portal — Single Site',
    subtitle:
      'Complete standalone React/Vite .JSX source code + static $0/mo build for 1 flagship vertical: Swiss Watch, Private Jet, Superyacht, Villa, or Michelin Restaurant.',
    image: '/web/restaurants/preview.webp',
    fallbackImage: '/web/watches/preview.webp',
    icon: Layers,
    accentBorder: 'border-sky-400/45 hover:border-sky-300',
    badgeStyle: 'bg-sky-500/20 border-sky-400/45 text-sky-200',
    primaryBtnStyle: 'from-sky-400 via-amber-300 to-orange-400 text-slate-950',
    bullets: [
      'Complete .JSX source + 60FPS WebP frame assets',
      'Pick Watch, Private Jet, Yacht, Villa or Restaurant',
      'Zero server fees · deploy on Netlify/Vercel in 2 min'
    ],
    primaryCheckout: {
      label: 'Single Site ($290)',
      paketId: 'v10_single_60fps_portal_starter_290',
      name: 'Turnkey 60FPS Luxury React Landing Portal — Single Site Commercial License',
      price: '290.00',
      licenseTier: 'standard',
      projectImage: '/web/restaurants/preview.webp'
    },
    previewRoute: '/ui-ux/showcases',
    previewLabel: 'Spin Live 60FPS Demo'
  }
];

export default function HomeB2BStarterPacks({ openCheckout }) {
  const [selectedStudioId, setSelectedStudioId] = useState(
    () => APPS_REGISTRY.find((s) => s.id === 'ip-provenance-vault')?.id || APPS_REGISTRY[0]?.id || 'pdf-translator'
  );
  const [selectedVerticalId, setSelectedVerticalId] = useState(SIXTY_FPS_VERTICAL_OPTIONS[0].id);

  const selectedStudio =
    APPS_REGISTRY.find((s) => s.id === selectedStudioId) || APPS_REGISTRY[0];
  const selectedVertical =
    SIXTY_FPS_VERTICAL_OPTIONS.find((v) => v.id === selectedVerticalId) || SIXTY_FPS_VERTICAL_OPTIONS[0];

  const triggerCheckout = (pkg, sourceTag) => {
    trackQuickLaunchClick({
      source: 'home_b2b_starter_deals',
      label: `${pkg.label} (${sourceTag})`,
      destination: `checkout:${pkg.paketId}`,
      category: 'starter_pack_checkout'
    });
    if (typeof openCheckout === 'function') {
      openCheckout({
        paketId: pkg.paketId,
        name: pkg.name,
        price: pkg.price,
        zipLink: pkg.zipLink || '',
        licenseTier: pkg.licenseTier || 'standard',
        disableExclusiveBuyout: Boolean(pkg.disableExclusiveBuyout),
        productCategory: pkg.productCategory || '',
        projectImage: pkg.projectImage || FALLBACK_CARD_IMG
      });
    }
  };

  return (
    <section
      id="v10-b2b-starter-deals"
      className="scroll-mt-24 w-full max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-4 relative z-20"
    >
      <div className="relative rounded-3xl sm:rounded-[2.4rem] bg-gradient-to-b from-[#121928] via-[#0d1320] to-[#0a0f1a] border-2 border-amber-400/45 shadow-[0_28px_90px_rgba(0,0,0,0.85)] p-4 sm:p-8 lg:p-10 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
        <div className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] bg-emerald-500/10 rounded-full blur-[130px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-[420px] h-[420px] bg-amber-500/12 rounded-full blur-[130px]" />

        {/* Section Header */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5 pb-6 sm:pb-7 border-b border-white/10 text-left">
          <div className="max-w-4xl">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-[12px] sm:text-[11px] font-black uppercase tracking-[0.14em] sm:tracking-[0.2em] mb-3">
              <Tag className="w-3.5 h-3.5 shrink-0" />
              <span>INSTANT B2B ENTRY PACKS · ONE-TIME · $0 SUBSCRIPTION</span>
            </div>

            <h2 className="max-[768px]:text-[clamp(1.55rem,5.8vw,2.35rem)] max-[768px]:leading-[1.15] sm:text-4xl lg:text-[42px] font-black uppercase tracking-tight text-white sm:leading-[1.06]">
              Start From{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-amber-300 to-orange-400">
                $49 To $199
              </span>{' '}
              — Test-Drive Any V10 Vertical Today
            </h2>

            <p className="mt-2.5 text-[14px] sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
              Skip the $1,490–$14,500 commitment on day one. Grab a single 4K video master, 150MP OOH mockup pack, audited browser studio, white-label AI bar, or 7,200-prompt vault in 30 seconds — with <strong className="text-white">instant delivery, perpetual commercial rights, and $0/mo recurring fees</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/55 border border-white/15 text-[13px] sm:text-[11px] font-black uppercase tracking-wider text-amber-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              Card · PayPal · Payoneer · Crypto
            </span>
          </div>
        </div>

        {/* 6 Micro-Pack Cards (Strict 1-col on <640px, 2-col on md, 3-col on xl) */}
        <div className="relative z-10 mt-6 sm:mt-7 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {STARTER_PACKS.map((pack) => {
            const Icon = pack.icon;
            const isSingleStudioCard = pack.id === 'starter-single-studio';
            const isSinglePortalCard = pack.id === 'starter-single-portal';

            const cardImage = isSingleStudioCard
              ? selectedStudio?.image || pack.image
              : isSinglePortalCard
              ? selectedVertical?.image || pack.image
              : pack.image;

            const resolvedPrimaryCheckout = isSingleStudioCard && selectedStudio
              ? {
                  label: 'License 1 Studio ($199)',
                  paketId: getStudioPaketId(selectedStudio.id),
                  name: `${selectedStudio.title} — Single Studio Pro Lifetime License`,
                  price: '199.00',
                  licenseTier: 'standard',
                  disableExclusiveBuyout: true,
                  productCategory: 'software_studio',
                  projectImage: selectedStudio.image || pack.image
                }
              : isSinglePortalCard && selectedVertical
              ? {
                  label: `Buy ${selectedVertical.shortLabel} ($290)`,
                  paketId: selectedVertical.paketId,
                  name: `Turnkey 60FPS Luxury Portal — ${selectedVertical.label} [SINGLE SITE]`,
                  price: '290.00',
                  zipLink: selectedVertical.zipLink,
                  licenseTier: 'standard',
                  projectImage: selectedVertical.image || pack.image
                }
              : pack.primaryCheckout;

            const resolvedPreviewRoute = isSingleStudioCard && selectedStudio
              ? selectedStudio.path
              : pack.previewRoute;

            return (
              <div
                key={pack.id}
                className={`group rounded-2xl sm:rounded-3xl bg-[#090e18]/95 border ${pack.accentBorder} overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-[0_18px_45px_rgba(0,0,0,0.65)]`}
              >
                <div>
                  {/* Visual Preview Header */}
                  <div className="relative h-44 sm:h-40 w-full overflow-hidden bg-[#060911] border-b border-white/10">
                    <img
                      src={cardImage}
                      alt={pack.title}
                      loading="lazy"
                      onError={(e) => {
                        if (e.currentTarget.getAttribute('data-fb') !== '1') {
                          e.currentTarget.setAttribute('data-fb', '1');
                          e.currentTarget.src = pack.fallbackImage || FALLBACK_CARD_IMG;
                        }
                      }}
                      className="w-full h-full object-cover object-center opacity-90 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090e18] via-[#090e18]/30 to-transparent" />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="p-2 rounded-xl bg-black/80 backdrop-blur-md border border-white/15 text-amber-300 shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] sm:text-[9px] font-black uppercase tracking-wide border backdrop-blur-md text-right leading-tight ${pack.badgeStyle}`}>
                        {pack.badge}
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-end justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl sm:text-3xl font-black text-white drop-shadow-md">
                          {pack.priceHeadline}
                        </span>
                        <span className="text-[12.5px] sm:text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                          One-Time
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-black/80 border border-amber-400/40 text-[12px] sm:text-[9.5px] font-black uppercase text-amber-200 shrink-0">
                        {pack.altPriceLabel}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 sm:p-5 text-left space-y-3">
                    <h3 className="text-[17px] sm:text-lg font-black uppercase tracking-tight text-white group-hover:text-amber-300 transition-colors leading-snug">
                      {pack.title}
                    </h3>
                    <p className="text-[14px] sm:text-xs text-slate-300 leading-relaxed">
                      {pack.subtitle}
                    </p>

                    {isSingleStudioCard && (
                      <div className="pt-1">
                        <label
                          htmlFor="v10-starter-studio-select"
                          className="block text-[10px] font-black uppercase tracking-widest text-emerald-300 mb-1.5"
                        >
                          Choose Your Studio (1 of {LIVE_STUDIO_COUNT}):
                        </label>
                        <div className="relative">
                          <select
                            id="v10-starter-studio-select"
                            value={selectedStudioId}
                            onChange={(e) => setSelectedStudioId(e.target.value)}
                            className="w-full appearance-none bg-[#0d1526] border border-emerald-400/50 hover:border-emerald-300 focus:border-emerald-300 rounded-xl px-3 py-2.5 pr-8 text-[12px] sm:text-[11px] font-extrabold text-white outline-none cursor-pointer"
                          >
                            {APPS_REGISTRY.map((studio, sIdx) => (
                              <option key={studio.id} value={studio.id} className="bg-[#0b101d] text-white">
                                #{String(sIdx + 1).padStart(2, '0')} · {studio.shortTitle}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-emerald-300 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    )}

                    {isSinglePortalCard && (
                      <div className="pt-1">
                        <label
                          htmlFor="v10-starter-portal-select"
                          className="block text-[10px] font-black uppercase tracking-widest text-sky-300 mb-1.5"
                        >
                          Choose Luxury Vertical (1 of {SIXTY_FPS_VERTICAL_OPTIONS.length}):
                        </label>
                        <div className="relative">
                          <select
                            id="v10-starter-portal-select"
                            value={selectedVerticalId}
                            onChange={(e) => setSelectedVerticalId(e.target.value)}
                            className="w-full appearance-none bg-[#0d1526] border border-sky-400/50 hover:border-sky-300 focus:border-sky-300 rounded-xl px-3 py-2.5 pr-8 text-[12px] sm:text-[11px] font-extrabold text-white outline-none cursor-pointer"
                          >
                            {SIXTY_FPS_VERTICAL_OPTIONS.map((v) => (
                              <option key={v.id} value={v.id} className="bg-[#0b101d] text-white">
                                {v.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-sky-300 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    )}

                    <ul className="space-y-2 sm:space-y-1.5 pt-2.5 sm:pt-2 border-t border-white/10">
                      {pack.bullets.map((b) => (
                        <li key={b} className="text-[13.5px] sm:text-[11px] text-slate-200 flex items-start gap-2">
                          <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-400 shrink-0 mt-0.5" strokeWidth={3} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Checkout + Live Preview CTAs (Full-width stacked >=48px on mobile, zero clipping on desktop) */}
                <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 space-y-2.5 sm:space-y-2">
                  <div className={`grid grid-cols-1 ${pack.secondaryCheckout ? 'sm:grid-cols-2' : ''} gap-2.5 sm:gap-2`}>
                    <button
                      type="button"
                      onClick={() => triggerCheckout(resolvedPrimaryCheckout, pack.id)}
                      className={`w-full min-h-[48px] sm:min-h-[42px] py-2.5 px-3 sm:px-2.5 rounded-xl bg-gradient-to-r ${pack.primaryBtnStyle} font-black text-[13px] sm:text-[10px] uppercase tracking-wide leading-tight text-center whitespace-normal hover:brightness-110 transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer`}
                    >
                      <Zap className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                      <span>{resolvedPrimaryCheckout.label}</span>
                    </button>

                    {pack.secondaryCheckout && (
                      <button
                        type="button"
                        onClick={() => triggerCheckout(pack.secondaryCheckout, `${pack.id}_alt`)}
                        className="w-full min-h-[48px] sm:min-h-[42px] py-2.5 px-3 sm:px-2.5 rounded-xl bg-white/[0.08] hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/40 font-black text-[13px] sm:text-[10px] uppercase tracking-wide leading-tight text-center whitespace-normal transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>{pack.secondaryCheckout.label}</span>
                      </button>
                    )}
                  </div>

                  <div className={`grid grid-cols-1 ${pack.extraPreviewRoute ? 'sm:grid-cols-2' : ''} gap-2`}>
                    <Link
                      to={resolvedPreviewRoute}
                      onClick={() =>
                        trackQuickLaunchClick({
                          source: 'home_b2b_starter_deals',
                          label: pack.previewLabel,
                          destination: resolvedPreviewRoute,
                          category: 'starter_pack_preview'
                        })
                      }
                      className="w-full min-h-[46px] sm:min-h-[38px] py-2 px-3 sm:px-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.12] border border-white/12 text-slate-200 hover:text-white font-bold text-[13px] sm:text-[10px] uppercase tracking-wide leading-tight text-center whitespace-normal transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>{isSingleStudioCard && selectedStudio ? `Try ${selectedStudio.shortTitle}` : pack.previewLabel}</span>
                      <ArrowUpRight className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                    </Link>

                    {pack.extraPreviewRoute && (
                      <Link
                        to={pack.extraPreviewRoute}
                        className="w-full min-h-[46px] sm:min-h-[38px] py-2 px-3 sm:px-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.12] border border-white/12 text-amber-200 hover:text-white font-bold text-[13px] sm:text-[10px] uppercase tracking-wide leading-tight text-center whitespace-normal transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>{pack.extraPreviewLabel}</span>
                        <ArrowUpRight className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ZERO-RISK AGENCY HOOK BAR */}
        <div className="relative z-10 mt-6 sm:mt-7 rounded-2xl bg-gradient-to-r from-[#161c2c] via-[#131d27] to-[#1a1626] border-2 border-emerald-400/45 p-4 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-left shadow-xl">
          <div className="flex items-start gap-3.5 max-w-3xl">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 shrink-0 mt-0.5">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] sm:text-[10px] font-black uppercase tracking-[0.16em] sm:tracking-[0.22em] text-emerald-300 mb-1">
                ZERO-RISK AGENCY HOOK · REPLY WITHIN 2H
              </div>
              <p className="text-[14px] sm:text-sm text-slate-200 font-semibold leading-relaxed">
                Testing for an upcoming client pitch? Request <strong className="text-amber-300">3 Free 150MP Unwatermarked Sample Masters</strong> or a <strong className="text-fuchsia-300">Custom Branded Video Preview</strong> — direct reply within 2h from <span className="font-mono text-cyan-300 break-all">info@aitoolsprosmart.com</span>.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 shrink-0 w-full lg:w-auto">
            <a
              href="mailto:info@aitoolsprosmart.com?subject=Request%203%20Free%20150MP%20Unwatermarked%20Masters%20%2F%20Branded%20Video%20Preview&body=Hi%20V10%20Team%2C%0A%0AWe%20are%20testing%20for%20an%20upcoming%20client%20pitch%20and%20would%20like%20to%20request%203%20Free%20150MP%20Unwatermarked%20Sample%20Masters%20or%20a%20Custom%20Branded%20Video%20Preview.%0A%0AAgency%20%2F%20Brand%20Name%3A%20%0ANiche%3A%20"
              className="w-full sm:flex-1 lg:flex-none min-h-[48px] sm:min-h-0 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-400 via-amber-300 to-orange-400 hover:brightness-110 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-lg"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Request 3 Free 150MP Samples</span>
            </a>

            <a
              href="https://wa.me/381648201496?text=Hi%20V10%20Desk%2C%20I%20would%20like%20to%20request%203%20Free%20150MP%20Unwatermarked%20Sample%20Masters%20or%20a%20Branded%20Video%20Preview."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[48px] sm:min-h-0 px-4 py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 font-black text-[13.5px] sm:text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>WhatsApp 2h Desk</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
