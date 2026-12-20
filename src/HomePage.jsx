// ============================================================================
// FAJL: C:/goranov-sajt/frontend/src/HomePage.jsx
// RUTA / NAMENA: / (Naslovna V10 B2B stranica — 70mm bioskopska traka sa redosledom sl7, sl6, sl1, sl2, sl3, sl4, sl5 s leva na desno)
// ============================================================================
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Film, ArrowUpRight, Layers, Sparkles, ChevronDown,
  Tag, Clapperboard, Bot, Grid3X3, MonitorPlay, LayoutGrid
} from 'lucide-react';

// AKTIVNI POSTOJEĆI V10 B2B BLOKOVI IZ ISTOG src/ FOLDERA
import HeroBanner from './HeroBanner';
import TechSlant from './TechSlant';
import HomeB2BStarterPacks from './HomeB2BStarterPacks';
import HomeVideoAdsSpotlight from './HomeVideoAdsSpotlight';
import HomeShowcaseSpotlight from './web/HomeShowcaseSpotlight';
import HomeAIAgentsSpotlight from './HomeAIAgentsSpotlight';
import HomeV10ArsenalShowcase from './HomeV10ArsenalShowcase';
import VerticalCardsBox from './VerticalCardsBox';
import V10PipelineMatrix from './V10PipelineMatrix';
import B2BProtocols from './B2BProtocols';
import SaasPromo from './SaasPromo';
import UnlockTheBeast from './UnlockTheBeast';
import { APPS_REGISTRY } from './apps/appsRegistry';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length;

// REDOSLED S LEVA NA DESNO: sl7 -> sl6 -> sl1 -> sl2 -> sl3 -> sl4 -> sl5
const CINEMA_REEL_FRAMES = [
  {
    code: '70MM // FRM 01',
    spec: '150MP + 4K',
    niche: '150MP AUTOMOTIVE MACRO',
    title: 'Studio Tail-Light Precision',
    subtitle: 'High-Gloss Metallic Bodywork & Optical LED Reflections',
    images: ['/7.webp', '/og-cover-v10.jpg'],
    route: '/stock'
  },
  {
    code: '70MM // FRM 02',
    spec: '150MP + 4K',
    niche: 'AERIAL & HYPERCAR STOCK',
    title: 'Coastal Hypercar Pursuit',
    subtitle: 'Matte Carbon Aerodynamics & Cinema Drone Framing',
    images: ['/6.webp', '/og-cover-v10.jpg'],
    route: '/stock'
  },
  {
    code: '70MM // FRM 03',
    spec: 'OOH MASTER',
    niche: 'OOH BILLBOARD MOCKUP',
    title: 'Zenith Stormfront Promenade',
    subtitle: 'Nocturnal Coastal OOH Display with Wet-Stone Reflections',
    images: ['/1.webp', '/og-cover-v10.jpg'],
    route: '/standard-mockup'
  },
  {
    code: '70MM // FRM 04',
    spec: 'SPATIAL 150MP',
    niche: 'PANORAMIC ARCHITECTURAL DISPLAY',
    title: 'Skyline Sanctuary Monolith',
    subtitle: 'Ultra-Wide Curved Glass Showcase in Dark Concrete Suite',
    images: ['/2.webp', '/og-cover-v10.jpg'],
    route: '/standard-mockup'
  },
  {
    code: '70MM // FRM 05',
    spec: 'OOH MASTER',
    niche: 'ILLUMINATED STREET TOTEM',
    title: 'City Brews Waterfront Sign',
    subtitle: 'Edge-Lit Frosted Acrylic Frame in Sunlit Marina Plaza',
    images: ['/3.webp', '/og-cover-v10.jpg'],
    route: '/standard-mockup'
  },
  {
    code: '70MM // FRM 06',
    spec: 'CRYSTAL 150MP',
    niche: 'EXECUTIVE GLASS PLAQUE',
    title: 'Vitality Optical Glass Stand',
    subtitle: 'Freestanding Beveled Crystal Display on Travertine Plinth',
    images: ['/4.webp', '/og-cover-v10.jpg'],
    route: '/standard-mockup'
  },
  {
    code: '70MM // FRM 07',
    spec: 'LOBBY 150MP',
    niche: 'ARCHITECTURAL WALL MOCKUP',
    title: 'Aura Pure Corporate Lobby',
    subtitle: 'Recessed Brass-Framed Feature Wall in Luxury Reception',
    images: ['/5.webp', '/og-cover-v10.jpg'],
    route: '/standard-mockup'
  }
];

const ReelFrameImage = ({ sources, alt }) => {
  const [idx, setIdx] = useState(0);

  return (
    <img
      src={sources[idx]}
      onError={() => {
        if (idx < sources.length - 1) setIdx((prev) => prev + 1);
      }}
      alt={alt}
      className="w-full h-full object-cover object-center group-hover/frame:scale-105 transition-transform duration-700"
    />
  );
};

const SprocketTrack = () => (
  <div className="w-full h-7 bg-[#090d14] border-y border-white/10 flex items-center justify-around px-2 overflow-hidden select-none">
    {Array.from({ length: 38 }).map((_, i) => (
      <span
        key={i}
        className="w-3.5 h-2.5 rounded-[3px] bg-[#05070b] border border-orange-500/25 shadow-[inset_0_1px_3px_rgba(0,0,0,0.95)] shrink-0 mx-1.5"
      />
    ))}
  </div>
);

function UiUxCinemaReel() {
  const navigate = useNavigate();
  const infiniteFrames = [...CINEMA_REEL_FRAMES, ...CINEMA_REEL_FRAMES];

  return (
    <section className="w-full pt-5 pb-8 sm:pt-6 sm:pb-12 lg:pt-8 lg:pb-16 relative z-10 overflow-hidden select-none">
      <style>{`
        @keyframes v10CinemaScroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .v10-cinema-track {
          display: flex;
          width: max-content;
          animation: v10CinemaScroll 80s linear infinite;
        }
        .v10-cinema-wrapper:hover .v10-cinema-track {
          animation-play-state: paused;
        }
      `}</style>

      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[280px] bg-orange-500/12 rounded-full blur-[130px]" />

      <div className="max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8 lg:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121822] border border-orange-500/40 text-orange-400 text-[11px] font-extrabold uppercase tracking-widest mb-3">
            <Film size={13} className="text-orange-400" />
            70MM COMMERCIAL SHOWCASE REEL
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl leading-tight font-black uppercase tracking-tight text-white">
            V10{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500">
              Master Cinema Vault
            </span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/standard-mockup')}
            className="min-h-[44px] px-4 sm:px-6 py-3 rounded-xl bg-[#121822] hover:bg-orange-500 text-white hover:text-slate-950 border border-orange-500/45 font-bold uppercase tracking-wide text-xs transition-colors duration-300 ease-out flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Layers size={14} /> OOH &amp; Plaque Mockups
          </button>

          <button
            type="button"
            onClick={() => navigate('/ui-ux/vault')}
            className="min-h-[44px] px-4 sm:px-6 py-3 rounded-xl bg-orange-400 hover:bg-orange-300 border border-orange-300/60 text-slate-950 font-bold uppercase tracking-wide text-xs transition-colors duration-300 ease-out flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Sparkles size={14} /> Open B2B Vault <ArrowUpRight size={15} strokeWidth={2.8} />
          </button>
        </div>
      </div>

      <div className="v10-cinema-wrapper relative w-full bg-[#121822] border-y border-orange-500/30 shadow-[0_16px_40px_rgba(0,0,0,0.22)]">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-[#050505] via-[#050505]/70 to-transparent z-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-[#050505] via-[#050505]/70 to-transparent z-20" />

        <SprocketTrack />

        <div className="py-5 bg-[#0d121b] overflow-hidden">
          <div className="v10-cinema-track gap-6 px-3">
            {infiniteFrames.map((frame, index) => (
              <div
                key={`${frame.code}-${index}`}
                onClick={() => navigate(frame.route)}
                className="group/frame relative w-[320px] sm:w-[420px] h-[250px] sm:h-[280px] shrink-0 rounded-2xl bg-[#121822] border border-white/15 hover:border-orange-400/70 transition-colors duration-300 ease-out overflow-hidden cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.25)] flex flex-col"
              >
                <div className="h-8 px-3.5 bg-[#090d14] border-b border-white/10 flex items-center justify-between text-[10px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-500/80" />
                    <span className="w-2 h-2 rounded-full bg-amber-400/70" />
                    <span className="w-2 h-2 rounded-full bg-emerald-400/70" />
                    <span className="ml-2 text-amber-300/90 font-bold tracking-wider">
                      {frame.code}
                    </span>
                  </div>
                  <span className="text-slate-300 uppercase tracking-wide text-[11px] font-bold">
                    {frame.spec}
                  </span>
                </div>

                <div className="relative flex-1 w-full overflow-hidden bg-[#0b0f17]">
                  <ReelFrameImage sources={frame.images} alt={frame.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090d14] via-[#090d14]/35 to-transparent pointer-events-none" />

                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#121822]/90 backdrop-blur-md border border-orange-500/35 text-orange-300 font-mono text-[11px] font-extrabold uppercase tracking-widest">
                    {frame.niche}
                  </span>

                  <span className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-orange-500 text-slate-950 flex items-center justify-center opacity-0 group-hover/frame:opacity-100 translate-y-1 group-hover/frame:translate-y-0 transition-all duration-300 ease-out shadow-sm">
                    <ArrowUpRight size={16} strokeWidth={2.8} />
                  </span>

                  <div className="absolute bottom-3.5 left-4 right-4 text-left">
                    <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white group-hover/frame:text-amber-300 transition-colors leading-tight">
                      {frame.title}
                    </h3>
                    <p className="text-xs text-slate-300 font-medium truncate mt-0.5">
                      {frame.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <SprocketTrack />
      </div>
    </section>
  );
}

// ============================================================================
// MOBILE-ONLY (<= 768px) CATEGORY ACCORDION & QUICK SEGMENTED BUTTON BAR
// Desktop (> 768px / > 1024px) renders children directly with ZERO DOM changes.
// ============================================================================
const MOBILE_HOME_CATEGORIES = [
  {
    id: 'starter',
    shortLabel: 'Starter Kits',
    badge: '$49–$199',
    title: 'B2B Starter Kits & Micro-Packs',
    subtitle: 'Instant 4K clips, 150MP mockups, single studio & AI bar',
    anchorId: 'v10-b2b-starter-deals',
    icon: Tag,
  },
  {
    id: 'video',
    shortLabel: 'Video Ads',
    badge: 'Live Sim',
    title: '4K Commercial Video Ads & Brand Simulator',
    subtitle: 'Type your brand live on 4K video · $79 single / $199 vault',
    anchorId: 'v10-video-ads-spotlight',
    icon: Clapperboard,
  },
  {
    id: 'portals',
    shortLabel: '60FPS Portals',
    badge: '22 Live',
    title: 'Interactive 60FPS Luxury Web Portals',
    subtitle: 'Watches, Villas, Jewelry, Yachts, Aviation & 10 Restaurants',
    anchorId: 'interactive-showcases',
    icon: Layers,
  },
  {
    id: 'agents',
    shortLabel: 'AI Agents',
    badge: '29+ Systems',
    title: 'White-Label AI Agents & Hermes OS',
    subtitle: 'WhatsApp lead bar ($199), 15 Hermes Pro & Enterprise OS',
    anchorId: 'v10-ai-agents-spotlight',
    icon: Bot,
  },
  {
    id: 'apps',
    shortLabel: `Apps (${LIVE_STUDIO_COUNT})`,
    badge: `${LIVE_STUDIO_COUNT} Studios`,
    title: `V10 Enterprise Browser Studios (${LIVE_STUDIO_COUNT})`,
    subtitle: 'Zero-server client-side apps · $199/mo or $1,490/yr pass',
    anchorId: 'v10-arsenal-showcase',
    icon: Grid3X3,
  },
  {
    id: 'mockups',
    shortLabel: 'Stock & Mockups',
    badge: '150MP',
    title: '150MP Stock Vaults & SaaS Mockups',
    subtitle: 'Stock Vault I & II, OOH Billboards, Walls & Glass Plaques',
    anchorId: 'mobile-sec-mockups',
    icon: MonitorPlay,
  },
  {
    id: 'uiux',
    shortLabel: 'UI/UX & Specs',
    badge: 'Pipeline',
    title: 'UI/UX Systems, V10 Pipeline & B2B Protocols',
    subtitle: 'Licensing, 150MP pipeline, ecosystem & 70mm cinema reel',
    anchorId: 'mobile-sec-uiux',
    icon: LayoutGrid,
  },
];

const ANCHOR_TO_MOBILE_CATEGORY = {
  'v10-b2b-starter-deals': 'starter',
  'v10-video-ads-spotlight': 'video',
  'interactive-showcases': 'portals',
  'v10-ai-agents-spotlight': 'agents',
  'v10-arsenal-showcase': 'apps',
  'v10-full-arsenal': 'apps',
  'saas-promo': 'mockups',
  'v10-150mp-protocol': 'uiux',
};

function MobileCategorySection({ isMobile, category, isOpen, onToggle, children }) {
  if (!isMobile) return <>{children}</>;
  const Icon = category.icon;
  return (
    <div id={`mobile-cat-${category.id}`} className="scroll-mt-24 px-4 pt-3">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={`w-full min-h-[64px] rounded-2xl border p-4 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
          isOpen
            ? 'bg-gradient-to-r from-[#1a150b] via-[#141926] to-[#0f1420] border-amber-400/75 shadow-[0_8px_28px_rgba(245,158,11,0.18)]'
            : 'bg-[#0e1420] border-white/15 hover:border-amber-400/45'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
            isOpen
              ? 'bg-amber-400 text-slate-950 border-amber-200'
              : 'bg-black/60 text-amber-300 border-white/15'
          }`}>
            <Icon className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-black uppercase tracking-wide text-white leading-snug">
                {category.title}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/45 text-amber-200 text-[12px] font-black uppercase shrink-0">
                {category.badge}
              </span>
            </div>
            <p className="text-[13px] text-slate-300 font-medium leading-snug mt-0.5 line-clamp-2">
              {category.subtitle}
            </p>
            <span className="inline-block mt-1.5 text-[12px] font-black uppercase tracking-wider text-amber-300">
              {isOpen ? 'Tap to Collapse' : 'Tap to Expand / View Kits'}
            </span>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-amber-300 shrink-0 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="mt-3 -mx-4">
          {children}
        </div>
      )}
    </div>
  );
}

// GLAVNA KOMPONENTA NASLOVNE STRANICE
export default function HomePage({ openCheckout }) {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  // First primary B2B section ('starter') open by default on mobile
  const [activeMobileCategory, setActiveMobileCategory] = useState('starter');
  const [openMobileSections, setOpenMobileSections] = useState(() => ({
    starter: true,
    video: false,
    portals: false,
    agents: false,
    apps: false,
    mockups: false,
    uiux: false,
  }));

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
    else mq.addListener(sync);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', sync);
      else mq.removeListener(sync);
    };
  }, []);

  useEffect(() => {
    const handleOpenSectionEvent = (ev) => {
      const anchorId = ev?.detail?.anchorId;
      const catId = ANCHOR_TO_MOBILE_CATEGORY[anchorId];
      if (!catId) return;
      setActiveMobileCategory(catId);
      setOpenMobileSections((prev) => ({ ...prev, [catId]: true }));
    };
    window.addEventListener('v10:open-mobile-section', handleOpenSectionEvent);
    return () => window.removeEventListener('v10:open-mobile-section', handleOpenSectionEvent);
  }, []);

  const [prevHash, setPrevHash] = useState(location.hash);
  if (location.hash !== prevHash) {
    setPrevHash(location.hash);
    const targetId = location.hash.replace('#', '');
    const mappedCat = ANCHOR_TO_MOBILE_CATEGORY[targetId];
    if (mappedCat) {
      setActiveMobileCategory(mappedCat);
      setOpenMobileSections((prev) => ({ ...prev, [mappedCat]: true }));
    }
  }

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [location.hash]);

  const handleMobilePillClick = (cat) => {
    setActiveMobileCategory(cat.id);
    setOpenMobileSections((prev) => ({ ...prev, [cat.id]: true }));
    window.setTimeout(() => {
      const el = document.getElementById(`mobile-cat-${cat.id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const toggleMobileSection = (catId) => {
    setOpenMobileSections((prev) => {
      const nextVal = !prev[catId];
      if (nextVal) setActiveMobileCategory(catId);
      return { ...prev, [catId]: nextVal };
    });
  };

  const catById = Object.fromEntries(MOBILE_HOME_CATEGORIES.map((c) => [c.id, c]));

  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden">
      <Helmet>
        <title>{`Visionary Factory V10 | ${LIVE_STUDIO_COUNT} B2B Browser Studios, 60FPS Portals, 150MP Stock & White-Label AI`}</title>
        <meta
          name="description"
          content={`Launch ${LIVE_STUDIO_COUNT} zero-server B2B browser studios, 60FPS luxury web portals (incl. 10-in-1 Sunlit Restaurants), Obsidian & 24K Gold 7,200-Prompt Vault, 29+ White-Label AI Agents, Neural PDF Translator (160+ languages), 150MP commercial stock & OOH mockups.`}
        />
        <meta name="thumbnail" content="https://aitoolsprosmart.com/og-cover-v10.jpg" />
        <link rel="canonical" href="https://aitoolsprosmart.com/" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Visionary Factory V10" />
        <meta
          property="og:title"
          content={`Visionary Factory V10 | ${LIVE_STUDIO_COUNT} B2B Studios, 60FPS Portals, 150MP Stock & AI Systems`}
        />
        <meta
          property="og:description"
          content={`100% IP-safe 150MP Master Print & 4K stock vaults, ${LIVE_STUDIO_COUNT} audited zero-server B2B studios, 60FPS luxury web portals, Obsidian Gold Vault, Neural PDF Translator & White-Label AI Agents.`}
        />
        <meta property="og:url" content="https://aitoolsprosmart.com/" />
        <meta property="og:image" content="https://aitoolsprosmart.com/og-cover-v10.jpg" />
        <meta property="og:image:secure_url" content="https://aitoolsprosmart.com/og-cover-v10.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={`Visionary Factory V10 commercial visuals, ${LIVE_STUDIO_COUNT} B2B studios, and luxury UI systems`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content={`Visionary Factory V10 | ${LIVE_STUDIO_COUNT} B2B Studios, 60FPS Portals, 150MP Stock & AI Systems`}
        />
        <meta
          name="twitter:description"
          content={`100% IP-safe 150MP Master Print & 4K stock vaults, ${LIVE_STUDIO_COUNT} audited zero-server B2B studios, 60FPS luxury web portals, Obsidian Gold Vault & White-Label AI Agents.`}
        />
        <meta name="twitter:image" content="https://aitoolsprosmart.com/og-cover-v10.jpg" />
      </Helmet>

      {/* 1. GLAVNI 150MP B2B HERO (2.mp4 24K GOLD TOURBILLON VAULT) */}
      <HeroBanner />

      {/* 2. TEHNIČKA TRAKA */}
      <TechSlant />

      {/* MOBILE QUICK CATEGORY BUTTON BAR (<= 768px ONLY) */}
      {isMobile && (
        <div
          data-testid="v10-mobile-category-bar"
          className="px-4 pt-5 pb-2 bg-[#050505]"
        >
          <div className="rounded-2xl bg-[#0d121d] border border-amber-400/35 p-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.75)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[13px] font-black uppercase tracking-wider text-amber-300">
                Browse V10 Verticals
              </span>
              <span className="text-[12px] font-bold text-slate-400">
                Tap any category
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {MOBILE_HOME_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeMobileCategory === cat.id && openMobileSections[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleMobilePillClick(cat)}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
                      isActive
                        ? 'bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-slate-950 border-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.35)]'
                        : 'bg-[#121826] text-white border-white/12 hover:border-amber-400/50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                    <span className="text-[13px] font-black uppercase tracking-tight leading-tight truncate">
                      {cat.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2.1 INSTANT B2B ENTRY PACKS & BESTSELLERS ($49–$199 ONE-TIME) */}
      <MobileCategorySection
        isMobile={isMobile}
        category={catById.starter}
        isOpen={openMobileSections.starter}
        onToggle={() => toggleMobileSection('starter')}
      >
        <HomeB2BStarterPacks openCheckout={openCheckout} />
      </MobileCategorySection>

      {/* 2.2 4K COMMERCIAL VIDEO ADS & LIVE BRAND SIMULATOR (HOME MAGNET) */}
      <MobileCategorySection
        isMobile={isMobile}
        category={catById.video}
        isOpen={openMobileSections.video}
        onToggle={() => toggleMobileSection('video')}
      >
        <HomeVideoAdsSpotlight openCheckout={openCheckout} />
      </MobileCategorySection>

      {/* 2.5 ANIMIRANI 60FPS PORTALI (SATOVI, VILE, NAKIT, JAHTE, AVIJACIJA, 10 RESTORANA) */}
      <MobileCategorySection
        isMobile={isMobile}
        category={catById.portals}
        isOpen={openMobileSections.portals}
        onToggle={() => toggleMobileSection('portals')}
      >
        <HomeShowcaseSpotlight />
      </MobileCategorySection>

      {/* 2.8 WHITE-LABEL AI AGENTS & HERMES MULTI-AGENT SYSTEMS */}
      <MobileCategorySection
        isMobile={isMobile}
        category={catById.agents}
        isOpen={openMobileSections.agents}
        onToggle={() => toggleMobileSection('agents')}
      >
        <HomeAIAgentsSpotlight openCheckout={openCheckout} />
      </MobileCategorySection>

      {/* 3. CENTRALNI B2B PANELI (#121822) */}
      {isMobile ? (
        <div className="pb-6">
          <MobileCategorySection
            isMobile={isMobile}
            category={catById.apps}
            isOpen={openMobileSections.apps}
            onToggle={() => toggleMobileSection('apps')}
          >
            <div className="px-4 py-4">
              <HomeV10ArsenalShowcase openCheckout={openCheckout} />
            </div>
          </MobileCategorySection>

          <MobileCategorySection
            isMobile={isMobile}
            category={catById.mockups}
            isOpen={openMobileSections.mockups}
            onToggle={() => toggleMobileSection('mockups')}
          >
            <div className="px-4 py-4 space-y-6">
              <VerticalCardsBox />
              <SaasPromo />
            </div>
          </MobileCategorySection>

          <MobileCategorySection
            isMobile={isMobile}
            category={catById.uiux}
            isOpen={openMobileSections.uiux}
            onToggle={() => toggleMobileSection('uiux')}
          >
            <div className="px-4 py-4 space-y-6">
              <V10PipelineMatrix />
              <B2BProtocols />
              <UnlockTheBeast />
            </div>
            <UiUxCinemaReel />
          </MobileCategorySection>
        </div>
      ) : (
        <>
          <div className="max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 text-left relative space-y-14 sm:space-y-20 lg:space-y-24">
            <div className="absolute top-32 left-1/4 w-[500px] h-[500px] bg-[#ff5500]/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-[#ff5500]/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10">
              <HomeV10ArsenalShowcase openCheckout={openCheckout} />
            </div>

            <div className="relative z-10">
              <VerticalCardsBox />
            </div>

            <div className="relative z-10">
              <V10PipelineMatrix />
            </div>

            <div className="relative z-10">
              <B2BProtocols />
            </div>

            <div className="relative z-10">
              <SaasPromo />
            </div>

            <div className="relative z-10">
              <UnlockTheBeast />
            </div>
          </div>

          {/* 4. BIOSKOPSKA 70MM FILMSKA TRAKA U PUNOJ ŠIRINI EKRANA */}
          <UiUxCinemaReel />
        </>
      )}
    </div>
  );
}
// KRAJ FAJLA: C:/goranov-sajt/frontend/src/HomePage.jsx
