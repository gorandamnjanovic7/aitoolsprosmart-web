// ============================================================================
// POČETAK FAJLA: HeroBanner.jsx
// ============================================================================
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { MatrixRain } from './data';

// ============================================================================
// POČETAK: BANNER_DATA NIZ
// ============================================================================
export const BANNER_DATA = [
  { 
    video: "/videos/v10-ai-agents.webm", 
    badge: "24/7 AUTONOMOUS AGENCY", 
    title: "AI WORKFORCE ECOSYSTEM", 
    subtitle: "Deploy an elite executive core that never sleeps. Automate visual asset routing, B2B deal scoping, and technical infrastructure 24/7.",
    duration: 30000, 
  },
  { 
    video: "/videos/ai_agenti_2.webm", 
    badge: "25 SPECIALIZED AI AGENTS", 
    title: "OMNICHANNEL AI AUTOMATION", 
    subtitle: "Synchronize e-commerce sales, WhatsApp & social DMs, legal contracts, brand inspection, and CRM billing in milliseconds. Ready for turnkey embedding or cloud deployment.",
    duration: 30000, 
  },
  { 
    video: "/videos/v10-glass-plaque.webm", 
    badge: "V10 KINETIC PROTOCOL", 
    title: "PREMIUM GLASS PLAQUE MOCKUPS", 
    subtitle: "Experience flawless 3D UI motion tracking and absolute material realism. Engineered exclusively for elite corporate branding and architectural presentations.",
    duration: 30000, 
  },
  { 
    video: "/videos/coffe.webm", 
    poster: "/videos/coffe-poster.jpg",
    badge: "3D BEVERAGE & PRODUCT CINEMATOGRAPHY", 
    title: "OBSIDIAN BREW — LUXURY PACKAGING", 
    subtitle: "Hyper-realistic liquid splash dynamics, crystal ice refraction, and dark marble studio aesthetics engineered for high-converting commercial beverage campaigns.",
    duration: 30000, 
  },
  { 
    video: "/videos/v10-food-ui.webm", 
    badge: "MICHELIN STAR DIGITAL ASSETS", 
    title: "GOURMET UI/UX INTEGRATION", 
    subtitle: "Micro-macro cinematography meets holographic UI design. Flawless digital menu integrations for luxury high-end Food & Beverage commercial assets.",
    duration: 30000, 
  },
  { 
    video: "/videos/v10-billboard-ui.webm", 
    badge: "GLOBAL CAMPAIGN ARCHITECTURE", 
    title: "NEXT-GEN DIGITAL BILLBOARDS", 
    subtitle: "Uncompromising outdoor and indoor display aesthetics. Fluid dynamic rendering with realistic environmental reflections for luxury brand positioning.",
    duration: 30000, 
  }
];
// ============================================================================
// KRAJ: BANNER_DATA NIZ
// ============================================================================

const HeroBanner = ({ setIsBannerHovered }) => {
  const [activeSlide, setActiveSlide] = useState(0); 
  const [isHovered, setIsHovered] = useState(false);
  
  // Zvuk je odmah uključen (false)
  const [isMuted, setIsMuted] = useState(false); 
  const videoRefs = useRef([]);
  const retriedVideos = useRef(new WeakSet());
  const [retryCount, setRetryCount] = useState(0);

  const nextSlide = useCallback(() => {
    setActiveSlide(s => (s + 1) % (BANNER_DATA?.length || 1));
  }, []);

  const prevSlide = useCallback(() => {
    setActiveSlide(s => (s - 1 + (BANNER_DATA?.length || 1)) % (BANNER_DATA?.length || 1));
  }, []);
  
  // Promena zvuka ne vraća video na početak.
  useEffect(() => {
    const vid = videoRefs.current[activeSlide];
    if (!vid) return;
    if (vid.currentTime > 0) vid.currentTime = 0;
    return () => vid.pause();
  }, [activeSlide]);

  useEffect(() => {
    const vid = videoRefs.current[activeSlide];
    if (!vid) return;

    const controller = new AbortController();
    const { signal } = controller;
    const reportFailure = error => {
      if (!signal.aborted && error.name !== 'AbortError') {
        console.warn('HeroBanner: reprodukcija nije uspela', vid.currentSrc || vid.src, error);
      }
    };

    const play = async () => {
      vid.muted = isMuted;
      try {
        await vid.play();
      } catch (error) {
        if (signal.aborted) return;
        if (error.name !== 'NotAllowedError') throw error;

        // Privremeno utišaj samo ovaj video, bez promene korisničkog izbora.
        vid.muted = true;
        if (!isMuted) {
          const restoreSound = () => {
            controller.abort();
            vid.muted = false;
            if (vid.paused && !vid.ended) {
              vid.play().catch(err => console.warn('HeroBanner: nastavak reprodukcije nije uspeo', err));
            }
          };
          window.addEventListener('pointerdown', restoreSound, { once: true, signal });
          window.addEventListener('keydown', restoreSound, { once: true, signal });
        }
        await vid.play();
      }
    };

    play().catch(reportFailure);
    return () => controller.abort();
  }, [activeSlide, isMuted, retryCount]);

  const handleVideoError = event => {
    const vid = event.currentTarget;
    const active = vid === videoRefs.current[activeSlide];
    const stalled = event.type === 'stalled';
    if (stalled && (!active || vid.networkState !== vid.NETWORK_LOADING ||
        vid.readyState >= vid.HAVE_FUTURE_DATA)) return;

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
    if(setIsBannerHovered) setIsBannerHovered(true); 
  };
  
  const handleMouseLeave = () => { 
    setIsHovered(false); 
    if(setIsBannerHovered) setIsBannerHovered(false); 
  };

  return (
    <div 
      id="home-banner" 
      className="relative w-full h-[70vh] md:h-[88vh] lg:h-[95vh] flex items-center justify-center overflow-hidden bg-black text-white border-b border-orange-500/30 isolate after:absolute after:inset-0 after:z-30 after:pointer-events-none after:shadow-[inset_0_0_40px_rgba(234,88,12,0.10)]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Video Pozadina */}
      <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
        {(BANNER_DATA || []).map((item, idx) => (
          <div key={idx} className={`absolute inset-0 transition-opacity duration-1000 ${idx === activeSlide ? 'opacity-100' : 'opacity-0'} z-0 flex items-center justify-center`}>
            {item.video && (
              <video 
                ref={el => { videoRefs.current[idx] = el; }}
                src={item.video}
                poster={item.poster || undefined}
                preload={idx === activeSlide ? 'auto' : 'metadata'}
                onError={handleVideoError}
                onStalled={handleVideoError}
                playsInline
                muted={isMuted}
                onEnded={nextSlide}
                className="w-full h-full object-contain object-center"
              />
            )}
          </div>
        ))}
      </div>

      {/* Gradijent na dnu za tekst */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/50 to-transparent z-10" />
      
      {/* Matrix kiša sa slabim opacitetom */}
      <div className="absolute inset-0 z-20 w-full h-full pointer-events-none opacity-10"><MatrixRain /></div>
      
      {/* Dugme za zvuk (Mute / Unmute) */}
      <button 
        type="button" 
        onClick={() => setIsMuted(!isMuted)} 
        className="absolute top-6 right-6 z-50 bg-black/60 hover:bg-orange-500 text-white p-3 rounded-full min-h-[44px] min-w-[44px] transition-colors duration-300 ease-out border border-white/20 backdrop-blur-md cursor-pointer"
      >
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-orange-400" />}
      </button>

      {/* Navigacione strelice */}
      <button type="button" onClick={prevSlide} className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-40 text-white/80 hover:text-orange-500 min-h-[44px] min-w-[44px] transition-colors duration-300 ease-out p-3 bg-black/40 rounded-full backdrop-blur-sm cursor-pointer">
        <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" strokeWidth={3} />
      </button>
      <button type="button" onClick={nextSlide} className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-40 text-white/80 hover:text-orange-500 min-h-[44px] min-w-[44px] transition-colors duration-300 ease-out p-3 bg-black/40 rounded-full backdrop-blur-sm cursor-pointer">
        <ChevronRight className="w-6 h-6 md:w-8 md:h-8" strokeWidth={3} />
      </button>
      
      {/* Indikatori (tačkice) dole */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex z-50">
        {(BANNER_DATA || []).map((_, i) => (
          <button 
            key={i} 
            type="button" 
            onClick={() => setActiveSlide(i)} 
            className={`flex h-[44px] w-[44px] items-center justify-center cursor-pointer after:h-[3px] after:rounded-full after:transition-[width,background-color,box-shadow] after:duration-300 after:ease-out ${i === activeSlide ? 'after:w-8 after:bg-orange-500 after:shadow-[0_0_10px_rgba(249,115,22,0.8)]' : 'after:w-2 after:bg-white/30 hover:after:bg-white/60'}`} 
          />
        ))}
      </div>
      
      {/* Glavni tekst i badge */}
      <div className="relative z-40 max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 w-full text-left mt-auto pb-14 sm:pb-16 md:pb-24">
        <div className="inline-block px-3.5 py-1.5 rounded-full bg-orange-600/90 text-[11px] leading-4 text-white drop-shadow-sm font-black uppercase mb-3 tracking-widest shadow-lg">
          {BANNER_DATA?.[activeSlide]?.badge}
        </div>
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black uppercase mb-2 tracking-tighter drop-shadow-2xl">
          {BANNER_DATA?.[activeSlide]?.title}
        </h1>
        <p className="text-zinc-100 text-[13px] md:text-sm max-w-2xl font-medium drop-shadow-md leading-relaxed">
          {BANNER_DATA?.[activeSlide]?.subtitle}
        </p>
      </div>
    </div>
  );
};

export default HeroBanner;
// ============================================================================
// KRAJ FAJLA: HeroBanner.jsx
// ============================================================================