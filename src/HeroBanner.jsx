// ============================================================================
// POČETAK FAJLA: HeroBanner.jsx
// ============================================================================
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Grid3X3,
  Layers,
  Sparkles,
  Tag,
  Volume2,
  VolumeX
} from 'lucide-react';
import { MatrixRain } from './data';
import { APPS_REGISTRY } from './apps/appsRegistry';
import autoCatalogManifest from './data/v10AutoCatalogManifest.json';
import { trackQuickLaunchClick } from './utils/v10Analytics';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length;
const LIVE_PORTALS_COUNT =
  autoCatalogManifest?.collections?.luxuryShowcases60fps?.totalLivePortals || 22;
const AI_AGENTS_HEADLINE =
  autoCatalogManifest?.collections?.aiAgents?.displayHeadlineCount || '29+';

// ============================================================================
// POČETAK: BANNER_DATA NIZ (100% ČISTI VIZUALI BEZ HALUCINIRANOG AI TEKSTA)
// ============================================================================
// eslint-disable-next-line react-refresh/only-export-components
export const BANNER_DATA = [
  {
    video: "/videos/2.mp4",
    poster: "/videos/v10-hero-vault-poster.webp",
    fallbackPoster: "/videos/2.png",
    loopVideo: true,
    objectFit: "cover",
    isHeroVault: true,
    badge: `150MP ULTRA-PRINT · ${LIVE_PORTALS_COUNT} LIVE 60FPS PORTALS · ${LIVE_STUDIO_COUNT} STUDIOS`,
    title: "ZERO-SUBSCRIPTION B2B CREATIVE INFRASTRUCTURE",
    subtitle: `Run ${LIVE_STUDIO_COUNT} audited zero-server browser studios, spin ${LIVE_PORTALS_COUNT} interactive 60FPS luxury web portals, and deploy 100% IP-safe 150MP commercial visuals with instant white-label delivery.`,
    duration: 11500,
  },
  {
    video: "/videos/v10-glass-plaque.webm",
    loopVideo: true,
    badge: "V10 KINETIC PROTOCOL",
    title: "PREMIUM GLASS PLAQUE MOCKUPS",
    subtitle: "Experience flawless 3D UI motion tracking and absolute material realism. Engineered exclusively for elite corporate branding and architectural presentations.",
    duration: 14000,
  },
  {
    video: "/videos/coffe.webm",
    poster: "/videos/coffe-poster.jpg",
    loopVideo: true,
    badge: "3D BEVERAGE & PRODUCT CINEMATOGRAPHY",
    title: "OBSIDIAN BREW — LUXURY PACKAGING",
    subtitle: "Hyper-realistic liquid splash dynamics, crystal ice refraction, and dark marble studio aesthetics engineered for high-converting commercial beverage campaigns.",
    duration: 14000,
  },
  {
    video: "/videos/ai_agenti_2.webm",
    fallbackVideo: "/videos/v10-ai-agents.webm",
    poster: "/videos/v10-ai-agents-poster.webp",
    fallbackPoster: "/og/og-ad-preflight-lab.webp",
    loopVideo: true,
    badge: `${AI_AGENTS_HEADLINE} WHITE-LABEL AI AGENTS`,
    title: "OMNICHANNEL AI AUTOMATION",
    subtitle: "Deploy turnkey white-label AI concierges, B2B deal-scoping agents, WhatsApp lead routing, and multi-agent workflows with full React + n8n source code.",
    duration: 14000,
  },
  {
    video: "/videos/v10-food-ui.webm",
    loopVideo: true,
    badge: "MICHELIN STAR DIGITAL ASSETS",
    title: "GOURMET UI/UX INTEGRATION",
    subtitle: "Micro-macro cinematography meets holographic UI design. Flawless digital menu integrations for luxury high-end Food & Beverage commercial assets.",
    duration: 14000,
  },
  {
    video: "/videos/v10-billboard-ui.webm",
    loopVideo: true,
    badge: "GLOBAL CAMPAIGN ARCHITECTURE",
    title: "NEXT-GEN DIGITAL BILLBOARDS",
    subtitle: "Uncompromising outdoor and indoor display aesthetics. Fluid dynamic rendering with realistic environmental reflections for luxury brand positioning.",
    duration: 14000,
  }
];
// ============================================================================
// KRAJ: BANNER_DATA NIZ
// ============================================================================

const QUICK_LAUNCH_ITEMS = [
  {
    id: 'starter_deals',
    num: '1.',
    label: 'Starter Deals ($49–$199)',
    sublabel: 'Instant B2B Micro-Packs',
    anchorId: 'v10-b2b-starter-deals',
    fallbackRoute: '/apps',
    icon: Tag,
    accent: 'text-emerald-300 border-emerald-400/40 hover:border-emerald-300/85 hover:bg-emerald-500/15',
  },
  {
    id: 'video_ads_simulator',
    num: '2.',
    label: '4K Video Ads Simulator',
    sublabel: 'Type Brand Name Live on Video',
    anchorId: 'v10-video-ads-spotlight',
    fallbackRoute: '/video-ads',
    icon: Clapperboard,
    accent: 'text-fuchsia-300 border-fuchsia-400/40 hover:border-fuchsia-300/85 hover:bg-fuchsia-500/15',
  },
  {
    id: 'spin_60fps_portals',
    num: '3.',
    label: `${LIVE_PORTALS_COUNT} Live 60FPS Portals`,
    sublabel: 'Watches · Jets · 10 Dining',
    anchorId: 'interactive-showcases',
    fallbackRoute: '/ui-ux/showcases',
    icon: Layers,
    accent: 'text-amber-300 border-amber-400/40 hover:border-amber-300/85 hover:bg-amber-500/15',
  },
  {
    id: 'white_label_ai_agents',
    num: '4.',
    label: 'White-Label AI Agents',
    sublabel: 'Hermes OS & 24/7 WhatsApp',
    anchorId: 'v10-ai-agents-spotlight',
    fallbackRoute: '/ai-agents',
    icon: Bot,
    accent: 'text-cyan-300 border-cyan-400/40 hover:border-cyan-300/85 hover:bg-cyan-500/15',
  },
  {
    id: 'inspect_all_studios',
    num: '5.',
    label: `All ${LIVE_STUDIO_COUNT} B2B Studios`,
    sublabel: 'Scan EXIF & SOW Margin Live',
    anchorId: 'v10-arsenal-showcase',
    fallbackRoute: '/apps',
    icon: Grid3X3,
    accent: 'text-orange-300 border-orange-400/40 hover:border-orange-300/85 hover:bg-orange-500/15',
  },
];

const HeroBanner = ({ setIsBannerHovered }) => {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const [isMuted, setIsMuted] = useState(true);
  const videoRefs = useRef([]);
  const retriedVideos = useRef(new WeakSet());
  const [retryCount, setRetryCount] = useState(0);

  const activeBanner = BANNER_DATA?.[activeSlide];

  const nextSlide = useCallback(() => {
    setActiveSlide(s => (s + 1) % (BANNER_DATA?.length || 1));
  }, []);

  const prevSlide = useCallback(() => {
    setActiveSlide(s => (s - 1 + (BANNER_DATA?.length || 1)) % (BANNER_DATA?.length || 1));
  }, []);

  // Auto-advance slides when not hovered (every video loops cleanly while active)
  useEffect(() => {
    if (!activeBanner || isHovered) return undefined;
    const timer = window.setTimeout(nextSlide, activeBanner.duration || 14000);
    return () => window.clearTimeout(timer);
  }, [activeBanner, isHovered, nextSlide]);

  const isMutedRef = useRef(isMuted);
  useEffect(() => {
    isMutedRef.current = isMuted;
    const vid = videoRefs.current[activeSlide];
    if (!vid) return;
    vid.muted = Boolean(activeBanner?.isHeroVault || isMuted);
  }, [isMuted, activeSlide, activeBanner]);

  // Explicitly pause inactive videos and load + play the newly active video slide
  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (v && i !== activeSlide) {
        try {
          v.pause();
        } catch {
          // Ignore pause errors
        }
      }
    });

    const vid = videoRefs.current[activeSlide];
    if (!vid) return undefined;

    let cancelled = false;
    const shouldMute = Boolean(activeBanner?.isHeroVault || isMutedRef.current);
    vid.defaultMuted = true;
    vid.muted = shouldMute;
    vid.playsInline = true;

    try {
      if (vid.currentTime > 0) vid.currentTime = 0;
    } catch {
      // Ignore seek errors while metadata loads
    }

    const attemptPlay = () => {
      if (cancelled) return;
      vid.muted = Boolean(activeBanner?.isHeroVault || isMutedRef.current);
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((error) => {
          if (cancelled || error?.name === 'AbortError') return;
          if (error?.name === 'NotAllowedError' && !vid.muted) {
            vid.muted = true;
            isMutedRef.current = true;
            setIsMuted(true);
            vid.play().catch(() => {});
            return;
          }
          console.warn('HeroBanner: reprodukcija nije uspela', vid.currentSrc || vid.src, error);
        });
      }
    };

    const handleReady = () => attemptPlay();

    if (vid.readyState < 2) {
      vid.addEventListener('loadeddata', handleReady, { once: true });
      vid.addEventListener('canplay', handleReady, { once: true });
      try {
        vid.load();
      } catch {
        // Ignore load error
      }
    }
    attemptPlay();

    return () => {
      cancelled = true;
      vid.removeEventListener('loadeddata', handleReady);
      vid.removeEventListener('canplay', handleReady);
    };
  }, [activeSlide, activeBanner, retryCount]);

  const handleVideoError = (idx) => (event) => {
    const vid = event.currentTarget;
    const slideItem = BANNER_DATA[idx];
    const active = idx === activeSlide;
    const stalled = event.type === 'stalled';
    if (stalled && (!active || vid.networkState !== vid.NETWORK_LOADING ||
        vid.readyState >= vid.HAVE_FUTURE_DATA)) return;

    if (
      event.type === 'error' &&
      slideItem?.fallbackVideo &&
      vid.getAttribute('data-fb-video') !== '1'
    ) {
      vid.setAttribute('data-fb-video', '1');
      vid.src = slideItem.fallbackVideo;
      vid.load();
      if (active) setRetryCount(count => count + 1);
      return;
    }

    const { error, networkState, readyState } = vid;
    const retry = (stalled || error?.code === 2) && !retriedVideos.current.has(vid);
    console.warn('HeroBanner: problem sa učitavanjem videa', {
      src: vid.currentSrc || vid.src, event: event.type, code: error?.code,
      message: error?.message, networkState, readyState, retry,
    });

    if (retry) {
      retriedVideos.current.add(vid);
      vid.load();
      if (active) setRetryCount(count => count + 1);
    }
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (setIsBannerHovered) setIsBannerHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (setIsBannerHovered) setIsBannerHovered(false);
  };

  const handleQuickLaunch = (item) => {
    const destination = item.route || `#${item.anchorId}`;
    trackQuickLaunchClick({
      source: 'hero_above_fold',
      label: item.label,
      destination,
      category: 'hero_quick_launch',
    });

    if (item.anchorId) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('v10:open-mobile-section', { detail: { anchorId: item.anchorId } })
        );
      }
      window.setTimeout(() => {
        const target = document.getElementById(item.anchorId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (item.fallbackRoute) {
          navigate(item.fallbackRoute);
        }
      }, 60);
      return;
    }

    if (item.route) {
      navigate(item.route);
    }
  };

  return (
    <div
      id="home-banner"
      className="relative w-full max-[768px]:min-h-0 max-[768px]:px-4 max-[768px]:pt-4 max-[768px]:pb-6 max-[768px]:gap-4 max-[768px]:justify-start min-[769px]:min-h-[640px] lg:h-[calc(100svh-80px)] lg:max-h-[880px] flex flex-col min-[769px]:justify-end overflow-hidden bg-black text-white border-b border-orange-500/30 isolate after:absolute after:inset-0 after:z-30 after:pointer-events-none after:shadow-[inset_0_0_40px_rgba(234,88,12,0.10)]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Vizuelna / Video Pozadina (On <=768px: clean unobstructed 16:9 rounded frame; On >768px: full-bleed background) */}
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-orange-500/35 shadow-[0_14px_40px_rgba(0,0,0,0.8)] min-[769px]:aspect-auto min-[769px]:rounded-none min-[769px]:border-0 min-[769px]:shadow-none min-[769px]:absolute min-[769px]:inset-0 z-0 bg-black flex items-center justify-center">
        {(BANNER_DATA || []).map((item, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-700 ${idx === activeSlide ? 'opacity-100' : 'opacity-0'} z-0 flex items-center justify-center`}
          >
            {item.image && (
              <img
                src={item.image}
                alt={item.title}
                loading={idx === 0 ? 'eager' : 'lazy'}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                onError={(e) => {
                  if (item.fallbackImage && e.currentTarget.getAttribute('data-fb') !== '1') {
                    e.currentTarget.setAttribute('data-fb', '1');
                    e.currentTarget.src = item.fallbackImage;
                  }
                }}
                className="w-full h-full object-cover object-center"
              />
            )}
            {item.video && (
              <video
                ref={el => { videoRefs.current[idx] = el; }}
                src={item.video}
                poster={item.poster || item.fallbackPoster || undefined}
                preload={
                  idx === 0 ||
                  idx === activeSlide ||
                  idx === (activeSlide + 1) % BANNER_DATA.length
                    ? 'auto'
                    : 'metadata'
                }
                onError={handleVideoError(idx)}
                onStalled={handleVideoError(idx)}
                autoPlay
                loop
                playsInline
                muted={item.isHeroVault ? true : isMuted}
                className={`w-full h-full ${item.objectFit === 'cover' ? 'object-cover' : 'object-contain'} object-center`}
              />
            )}
          </div>
        ))}

        {/* Mobile-only unobtrusive controls inside the 16:9 frame */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous Hero Slide"
          className="min-[769px]:hidden absolute left-2 top-1/2 -translate-y-1/2 z-40 text-white hover:text-orange-400 min-h-[44px] min-w-[44px] flex items-center justify-center bg-black/60 rounded-full backdrop-blur-sm cursor-pointer border border-white/15"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={3} />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next Hero Slide"
          className="min-[769px]:hidden absolute right-2 top-1/2 -translate-y-1/2 z-40 text-white hover:text-orange-400 min-h-[44px] min-w-[44px] flex items-center justify-center bg-black/60 rounded-full backdrop-blur-sm cursor-pointer border border-white/15"
        >
          <ChevronRight className="w-5 h-5" strokeWidth={3} />
        </button>
        {Boolean(activeBanner?.video) && !activeBanner?.isHeroVault && (
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            className="min-[769px]:hidden absolute top-2.5 right-2.5 z-40 bg-black/70 hover:bg-orange-500 text-white p-2.5 rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors border border-white/20 backdrop-blur-md cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-orange-400" />}
          </button>
        )}
      </div>

      {/* Gradijent: Desktop only (na <=768px video je u čistom 16:9 okviru bez teksta preko) */}
      {activeBanner?.isHeroVault ? (
        <>
          <div className="hidden min-[769px]:block absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent z-10 pointer-events-none" />
          <div className="hidden min-[769px]:block absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#05070c]/90 via-[#05070c]/30 to-transparent z-10 pointer-events-none" />
        </>
      ) : (
        <div className="hidden min-[769px]:block absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-[#05070c] via-[#05070c]/80 to-transparent z-10 pointer-events-none" />
      )}

      {/* Matrix kiša sa slabim opacitetom (Desktop only) */}
      <div className={`hidden min-[769px]:block absolute inset-0 z-20 w-full h-full pointer-events-none ${activeBanner?.isHeroVault ? 'opacity-[0.04]' : 'opacity-10'}`}><MatrixRain /></div>

      {/* Dugme za zvuk (Desktop only; mobile mute sits inside 16:9 frame) */}
      {Boolean(activeBanner?.video) && !activeBanner?.isHeroVault && (
        <button
          type="button"
          onClick={() => setIsMuted(!isMuted)}
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
          className="hidden min-[769px]:flex items-center justify-center absolute top-5 right-5 z-50 bg-black/65 hover:bg-orange-500 text-white p-3 rounded-full min-h-[44px] min-w-[44px] transition-colors duration-300 ease-out border border-white/20 backdrop-blur-md cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-orange-400" />}
        </button>
      )}

      {/* Navigacione strelice (Desktop only; mobile arrows sit inside 16:9 frame) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous Hero Slide"
        className="hidden min-[769px]:flex items-center justify-center absolute left-3 md:left-7 top-[38%] -translate-y-1/2 z-40 text-white/80 hover:text-orange-500 min-h-[44px] min-w-[44px] transition-colors duration-300 ease-out p-2.5 bg-black/45 rounded-full backdrop-blur-sm cursor-pointer border border-white/10"
      >
        <ChevronLeft className="w-5 h-5 md:w-7 md:h-7" strokeWidth={3} />
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next Hero Slide"
        className="hidden min-[769px]:flex items-center justify-center absolute right-3 md:right-7 top-[38%] -translate-y-1/2 z-40 text-white/80 hover:text-orange-500 min-h-[44px] min-w-[44px] transition-colors duration-300 ease-out p-2.5 bg-black/45 rounded-full backdrop-blur-sm cursor-pointer border border-white/10"
      >
        <ChevronRight className="w-5 h-5 md:w-7 md:h-7" strokeWidth={3} />
      </button>

      {/* Mobile slide indicator dots right below 16:9 video */}
      <div className="min-[769px]:hidden flex items-center justify-center -my-1.5 z-40">
        {(BANNER_DATA || []).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setActiveSlide(i)}
            className={`flex h-[32px] w-[34px] items-center justify-center cursor-pointer after:h-[3px] after:rounded-full after:transition-[width,background-color,box-shadow] after:duration-300 after:ease-out ${i === activeSlide ? 'after:w-7 after:bg-orange-500 after:shadow-[0_0_10px_rgba(249,115,22,0.8)]' : 'after:w-2 after:bg-white/30 hover:after:bg-white/60'}`}
          />
        ))}
      </div>

      {/* Glavni tekst + Above-the-Fold Quick Launch Bar */}
      <div className="relative z-40 max-w-7xl 2xl:max-w-[1480px] mx-auto px-0 min-[769px]:px-6 w-full text-left pt-0 pb-0 min-[769px]:pt-24 min-[769px]:pb-20">
        <div className="max-w-xl lg:max-w-2xl mb-4 min-[769px]:mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-600/90 text-[12px] min-[769px]:text-[11px] leading-snug text-white drop-shadow-sm font-black uppercase mb-3 tracking-wider min-[769px]:tracking-widest shadow-lg border border-amber-300/30">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="break-words">{activeBanner?.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl leading-tight min-[769px]:text-4xl lg:text-[42px] font-black uppercase mb-2.5 tracking-tight min-[769px]:leading-[1.06] drop-shadow-2xl break-words">
            {activeBanner?.title}
          </h1>
          <p className="text-zinc-100 text-[14px] min-[769px]:text-sm max-w-xl font-medium drop-shadow-md leading-relaxed">
            {activeBanner?.subtitle}
          </p>
        </div>

        {/* ABOVE-THE-FOLD INSTANT INTERACTIVE B2B HOOK — 5 CLEAN BUTTONS, ZERO TRUNCATE */}
        <div
          data-testid="v10-hero-quick-launch"
          className="rounded-2xl bg-[#090d16]/92 backdrop-blur-xl border border-amber-400/35 shadow-[0_18px_50px_rgba(0,0,0,0.85)] p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5 mb-3 border-b border-white/10">
            <div className="inline-flex items-center gap-2 text-[12px] min-[769px]:text-[11px] font-black uppercase tracking-[0.14em] min-[769px]:tracking-[0.2em] text-amber-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>TRY LIVE IN BROWSER — NO SIGNUP REQUIRED</span>
            </div>
            <span className="hidden sm:inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
              $49–$199 Entry Packs · 0ms Client-Side Proof
            </span>
          </div>

          <div className="grid grid-cols-1 min-[769px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5 min-[769px]:gap-2">
            {QUICK_LAUNCH_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleQuickLaunch(item)}
                  className={`group flex items-center justify-between gap-2.5 min-h-[48px] min-[769px]:min-h-0 px-3 min-[769px]:px-2.5 py-2.5 rounded-xl bg-white/[0.045] border text-left transition-all duration-200 cursor-pointer w-full ${item.accent}`}
                >
                  <div className="flex items-start gap-2.5 min-[769px]:gap-2 min-w-0">
                    <span className="w-8 h-8 min-[769px]:w-7 min-[769px]:h-7 rounded-lg bg-black/65 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 min-[769px]:w-3.5 min-[769px]:h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14px] min-[769px]:text-[11px] font-black text-white group-hover:text-amber-200 leading-snug whitespace-normal">
                        <span className="text-amber-400 mr-1">{item.num}</span>
                        {item.label}
                      </div>
                      <div className="text-[12.5px] min-[769px]:text-[10px] text-slate-300 group-hover:text-slate-100 leading-snug whitespace-normal mt-0.5">
                        {item.sublabel}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 min-[769px]:w-3.5 min-[769px]:h-3.5 shrink-0 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Indikatori (tačkice) dole — Desktop only */}
      <div className="hidden min-[769px]:flex absolute bottom-0.5 left-1/2 -translate-x-1/2 z-50">
        {(BANNER_DATA || []).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setActiveSlide(i)}
            className={`flex h-[34px] w-[36px] items-center justify-center cursor-pointer after:h-[3px] after:rounded-full after:transition-[width,background-color,box-shadow] after:duration-300 after:ease-out ${i === activeSlide ? 'after:w-7 after:bg-orange-500 after:shadow-[0_0_10px_rgba(249,115,22,0.8)]' : 'after:w-2 after:bg-white/30 hover:after:bg-white/60'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroBanner;
// ============================================================================
// KRAJ FAJLA: HeroBanner.jsx
// ============================================================================
