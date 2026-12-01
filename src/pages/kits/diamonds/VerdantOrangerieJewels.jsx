// ============================================================================
// FAJL: src/pages/kits/diamonds/VerdantOrangerieJewels.jsx
// STANDALONE KIT 01 OF 05 — SOLD INDIVIDUALLY ($349 AGENCY / $1,490 BUYOUT)
// Local DIAMOND_KIT_CONFIG exclusively for Page 01 ZIPs, Sample, Video & Webhook
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Maximize2,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  DiamondCinemaSection,
  DiamondCommercialSuite,
  DiamondFloatingNav,
  DiamondLightbox,
  DiamondSubHeader,
  SpatialButton,
  SpotlightBentoCard,
} from './diamondLinks';

// ============================================================================
// POJEDINAČNI CONFIG SAMO ZA STRANICU 1 (VERDANT SPATIAL KIT 01)
// ============================================================================
export const DIAMOND_KIT_CONFIG = {
  pageId: 'diamond_page_01_verdant',
  standardZipLink: 'https://drive.google.com/your-page-01-standard-349-diamonds-kit-link',
  buyoutZipLink: 'https://drive.google.com/your-page-01-exclusive-1490-diamonds-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-sparkles-of-light-in-the-dark-42646-large.mp4',
  n8nWebhook:
    'https://n8n-production-720dcf20.up.railway.app/webhook/DIAMONDS_Concierge_And_Calendar',
};

const FLY_STAGES = [
  {
    id: 'stage-00',
    badge: 'Stage 01 / 06 • Genesis Carbon',
    title: 'Raw crystal to D-flawless precision.',
    desc: 'Scroll your mouse wheel inside this spatial stage or click the right-hand HUD stack to fly through six 150MP macro environments included in Kit 01.',
    spec: '14,200 × 10,600 px • PhaseOne IQ4 RAW',
    src: '/dijamnti/hero_1.webp',
  },
  {
    id: 'stage-01',
    badge: 'Stage 02 / 06 • Architectural Cuff',
    title: 'Pont d’Or 18k Rose-Gold Bridge.',
    desc: 'Sculpted colonnade cuff joining cabochon moonstone and vivid marquise peridot.',
    spec: '42.8 ct Total • Unbranded Commercial Master',
    src: '/dijamnti/1.webp',
  },
  {
    id: 'stage-02',
    badge: 'Stage 03 / 06 • Radiant Pink',
    title: 'Fancy Intense Pink Double-Halo.',
    desc: '6.40 ct radiant pink diamond set in dual platinum and rose-gold micro-pavé.',
    spec: 'Focus-Stacked 16-Bit Master • sRGB ICC',
    src: '/dijamnti/2.webp',
  },
  {
    id: 'stage-03',
    badge: 'Stage 04 / 06 • Spectral Chandeliers',
    title: 'Prismatique Baguette & Trillion Drops.',
    desc: 'Natural rainbow caustic dispersion across wet obsidian slate.',
    spec: '14.2 ct • 950 Platinum Geometry',
    src: '/dijamnti/3.webp',
  },
  {
    id: 'stage-04',
    badge: 'Stage 05 / 06 • Sunburst Lapidary',
    title: 'Helios Banded Green Agate Cuff.',
    desc: 'Radial brushed gold channels framing a translucent green cabochon.',
    spec: '58.0 ct • Brushed 24k Satin Finish',
    src: '/dijamnti/4.webp',
  },
  {
    id: 'stage-05',
    badge: 'Stage 06 / 06 • Celestial Dress',
    title: 'Astral Sapphire Star-Map Cufflinks.',
    desc: 'Stepped white-gold shields laser-engraved with nocturnal constellations.',
    spec: '7.90 ct Pear Sapphires • Macro Clarity',
    src: '/dijamnti/5.webp',
  },
];

const DRAG_RAIL_PLATES = [
  {
    id: 'm06',
    code: 'Plate 06',
    src: '/dijamnti/6.webp',
    title: 'Monolith Baguette & Rough Cufflinks',
    cut: 'Brushed 950 Platinum',
    spec: '5.10 ct • Raw Crystal Contrast',
  },
  {
    id: 'm07',
    code: 'Plate 07',
    src: '/dijamnti/7.webp',
    title: 'Ouroboros Full-Pavé Serpent Coil',
    cut: 'Articulated Gold & Emerald Eyes',
    spec: '38.5 ct • 400+ Brilliants',
  },
  {
    id: 'm08',
    code: 'Plate 08',
    src: '/dijamnti/8.webp',
    title: 'Mirror-Step Emerald Solitaire Studs',
    cut: 'Matched D-Flawless Pair',
    spec: '8.04 ct Pair • Optical Glass',
  },
  {
    id: 'm10',
    code: 'Plate 10',
    src: '/dijamnti/10.webp',
    title: 'Jardin Vitalis Emerald Trinity',
    cut: 'Vivid Step-Cut & Baguettes',
    spec: '9.65 ct • Natural Jardin',
  },
  {
    id: 'm11',
    code: 'Plate 11',
    src: '/dijamnti/11.webp',
    title: 'Nocturne Peacock Pearl Couture',
    cut: 'Five-Strand Iridescent Choker',
    spec: '94 Pearls • Diamond Clasp',
  },
];

export default function VerdantOrangerieJewels() {
  const [stageIdx, setStageIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [railIdx, setRailIdx] = useState(0);
  const [includeMotionBump, setIncludeMotionBump] = useState(false);
  const [lightboxItem, setLightboxItem] = useState(null);

  const wheelCooldown = useRef(0);
  const railRef = useRef(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);

  const agencyPriceNum = includeMotionBump ? 548 : 349;
  const activeStage = FLY_STAGES[stageIdx];

  useEffect(() => {
    if (!autoPlay) return undefined;
    const t = setInterval(() => {
      setStageIdx((p) => (p + 1) % FLY_STAGES.length);
    }, 4500);
    return () => clearInterval(t);
  }, [autoPlay]);

  const handleStageWheel = (e) => {
    const now = Date.now();
    if (now - wheelCooldown.current < 520) return;
    if (e.deltaY > 25 && stageIdx < FLY_STAGES.length - 1) {
      wheelCooldown.current = now;
      setStageIdx((p) => p + 1);
    } else if (e.deltaY < -25 && stageIdx > 0 && window.scrollY < 200) {
      wheelCooldown.current = now;
      setStageIdx((p) => p - 1);
    }
  };

  const scrollRailTo = (idx) => {
    const clamped = Math.max(0, Math.min(DRAG_RAIL_PLATES.length - 1, idx));
    setRailIdx(clamped);
    const el = railRef.current;
    if (!el) return;
    const card = el.children[clamped];
    if (card) {
      el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#040608] text-white font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-emerald-400 selection:text-black overflow-x-hidden">
      <Helmet>
        <title>Verdant Spatial — Standalone High-Jewelry React + 150MP Kit (01)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-48 left-1/4 h-[520px] w-[880px] rounded-full bg-gradient-to-r from-emerald-500/16 via-teal-500/10 to-cyan-500/12 blur-[150px]" />
      </div>

      <DiamondSubHeader
        brandName="Verdant Spatial"
        pageCode="01"
        accentDot="bg-emerald-400 shadow-[0_0_12px_#34D399]"
        navItems={[
          ['Fly-Through', 'fly-stage'],
          ['Spatial Rail', 'spatial-rail'],
          ['4K Stream', 'cinema-reel'],
          ['Pricing & Sample', 'licensing'],
        ]}
        agencyPriceNum={agencyPriceNum}
        kitConfig={DIAMOND_KIT_CONFIG}
      />

      {/* 01. 6-STAGE SPATIAL FLY-THROUGH */}
      <section
        id="fly-stage"
        onWheel={handleStageWheel}
        className="relative z-10 mx-auto max-w-[1480px] px-4 sm:px-8 pt-8 pb-20"
      >
        <div className="rounded-[34px] border border-white/[0.14] bg-[#090D11]/90 p-2.5 sm:p-3.5 shadow-[0_40px_120px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)]">
          <div className="relative min-h-[76vh] w-full overflow-hidden rounded-[26px] bg-black flex flex-col justify-between p-6 sm:p-10 lg:p-14">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeStage.id}
                src={activeStage.src}
                alt={activeStage.title}
                initial={{ opacity: 0, scale: 1.12 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </AnimatePresence>

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040608]/92 via-[#040608]/55 to-black/20" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040608]/90 via-transparent to-black/25" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-black/55 backdrop-blur-2xl px-4 py-1.5 text-xs font-medium text-emerald-300">
                <Sparkles size={13} />
                <span>{activeStage.badge}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoPlay((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 backdrop-blur-2xl px-4 py-2 text-xs font-medium text-white hover:bg-white hover:text-black transition cursor-pointer"
                >
                  {autoPlay ? <Pause size={13} /> : <Play size={13} />}
                  <span>{autoPlay ? 'Auto-Fly Active' : 'Auto-Fly'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxItem(activeStage)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 backdrop-blur-2xl px-4 py-2 text-xs font-medium text-white hover:bg-white hover:text-black transition cursor-pointer"
                >
                  <Maximize2 size={13} />
                  <span className="hidden sm:inline">150MP</span>
                </button>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-8">
              <div className="lg:col-span-8 max-w-2xl">
                <motion.div
                  key={`txt-${activeStage.id}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <h1 className="text-4xl sm:text-6xl lg:text-[4.6rem] font-semibold tracking-[-0.045em] leading-[1.01] text-white">
                    {activeStage.title}
                  </h1>
                  <p className="mt-5 text-sm sm:text-base text-white/70 leading-relaxed max-w-xl">
                    {activeStage.desc}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] backdrop-blur-xl px-4 py-1.5 text-xs font-medium text-white/85">
                    {activeStage.spec}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <SpatialButton
                      onClick={() => setStageIdx((p) => (p + 1) % FLY_STAGES.length)}
                      primary
                      icon={ArrowRight}
                    >
                      Fly Next Chamber ({stageIdx + 1}/6)
                    </SpatialButton>

                    <SpatialButton
                      href={DIAMOND_KIT_CONFIG.freeSampleLink}
                      external
                      icon={Download}
                    >
                      Free 150MP Sample + .TXT
                    </SpatialButton>
                  </div>
                </motion.div>
              </div>

              <div className="lg:col-span-4 flex lg:justify-end">
                <div className="grid grid-cols-3 lg:grid-cols-2 gap-2.5 rounded-3xl border border-white/15 bg-black/60 backdrop-blur-3xl p-3 w-full max-w-xs">
                  {FLY_STAGES.map((st, i) => {
                    const active = i === stageIdx;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStageIdx(i)}
                        className={`group relative aspect-[16/10] overflow-hidden rounded-2xl transition cursor-pointer ${
                          active
                            ? 'ring-2 ring-emerald-400 scale-[1.03]'
                            : 'opacity-50 hover:opacity-90'
                        }`}
                      >
                        <img
                          src={st.src}
                          alt={st.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          0{i + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-4">
              <div className="h-1 flex-1 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-500"
                  style={{ width: `${((stageIdx + 1) / FLY_STAGES.length) * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-white/60 shrink-0">
                Standalone Kit 01 • 11 Unique Scenes (33 Files)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 02. DRAGGABLE HORIZONTAL SPATIAL BENTO RAIL */}
      <section id="spatial-rail" className="scroll-mt-28 relative z-10 py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Kit 01 Exclusive Assets • Plates 06 – 11
            </span>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-white mt-2">
              Drag through included 150MP masters.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollRailTo(railIdx - 1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:bg-white hover:text-black transition cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollRailTo(railIdx + 1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:bg-white hover:text-black transition cursor-pointer"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          onMouseDown={(e) => {
            isDragging.current = true;
            startX.current = e.pageX - railRef.current.offsetLeft;
            scrollLeftStart.current = railRef.current.scrollLeft;
          }}
          onMouseMove={(e) => {
            if (!isDragging.current || !railRef.current) return;
            e.preventDefault();
            const x = e.pageX - railRef.current.offsetLeft;
            railRef.current.scrollLeft = scrollLeftStart.current - (x - startX.current) * 1.4;
          }}
          onMouseUp={() => {
            isDragging.current = false;
          }}
          onMouseLeave={() => {
            isDragging.current = false;
          }}
          style={{ scrollbarWidth: 'none' }}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory px-4 sm:px-[max(2rem,calc((100vw-1440px)/2+2rem))] pb-4 cursor-grab active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
        >
          {DRAG_RAIL_PLATES.map((item) => (
            <div
              key={item.id}
              className="w-[85vw] sm:w-[520px] lg:w-[600px] shrink-0 snap-start select-none"
            >
              <SpotlightBentoCard
                glowColor="rgba(52,211,153,0.45)"
                onClick={() => setLightboxItem(item)}
                className="cursor-pointer"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-black relative">
                  <img
                    src={item.src}
                    alt={item.title}
                    draggable={false}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/60 backdrop-blur-xl px-3.5 py-1 text-xs font-medium text-emerald-300">
                    {item.code}
                  </span>
                </div>
                <div className="p-6 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-white/50">{item.cut}</div>
                    <h3 className="text-xl font-semibold tracking-[-0.025em] text-white mt-0.5">
                      {item.title}
                    </h3>
                  </div>
                  <span className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-white/80 shrink-0">
                    {item.spec}
                  </span>
                </div>
              </SpotlightBentoCard>
            </div>
          ))}
        </div>
      </section>

      <DiamondCinemaSection
        badge="Native 16:9 4K Motion Engine"
        title="Test your Seedance 2.5 & Kling 4.0 loops live."
        kitConfig={DIAMOND_KIT_CONFIG}
      />

      <DiamondCommercialSuite
        maisonTitle="Verdant Spatial"
        pageCode="01"
        kitConfig={DIAMOND_KIT_CONFIG}
        includeMotionBump={includeMotionBump}
        setIncludeMotionBump={setIncludeMotionBump}
      />

      <DiamondLightbox
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
        sampleLink={DIAMOND_KIT_CONFIG.freeSampleLink}
      />
      <DiamondFloatingNav />
    </div>
  );
}