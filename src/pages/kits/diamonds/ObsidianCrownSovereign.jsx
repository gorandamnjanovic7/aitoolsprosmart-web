// ============================================================================
// FAJL: src/pages/kits/diamonds/ObsidianCrownSovereign.jsx
// STANDALONE KIT 05 OF 05 — URL: /obsidian-crown-sovereign
// Connected Directly to Next Niche: /solis-sky-penthouses (Real Estate)
// ============================================================================
import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  Download,
  Layers,
  Maximize2,
  Sliders,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import {
  DIAMOND_KIT_PAGES,
  DiamondCinemaSection,
  DiamondCommercialSuite,
  DiamondLightbox,
  DiamondSubHeader,
  SpatialButton,
  SpotlightBentoCard,
} from './diamondLinks';

// ============================================================================
// POJEDINAČNI CONFIG SAMO ZA STRANICU 5 (OBSIDIAN CROWN SOVEREIGN)
// ============================================================================
export const DIAMOND_KIT_CONFIG = {
  pageId: 'obsidian_crown_sovereign_05',
  standardZipLink: 'https://drive.google.com/your-page-05-standard-349-diamonds-kit-link',
  buyoutZipLink: 'https://drive.google.com/your-page-05-exclusive-1490-diamonds-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-sparkles-of-light-in-the-dark-42646-large.mp4',
  n8nWebhook:
    'https://n8n-production-720dcf20.up.railway.app/webhook/DIAMONDS_Concierge_And_Calendar',
};

const SPATIAL_DOCK_PLATES = [
  {
    id: 'o42',
    tag: 'Asset #42',
    src: '/dijamnti/42.webp',
    title: 'Vortex Ribbon Gold Sculpture',
    cut: '18k Mirror Gold & Micro-Pavé Curves',
    spec: '150MP RAW • Architectural Reflection',
  },
  {
    id: 'o43',
    tag: 'Asset #43',
    src: '/dijamnti/43.webp',
    title: 'Basilisk Onyx & Diamond Torque',
    cut: 'Carved Black Onyx & Center Brilliant',
    spec: '150MP RAW • Beaded 24k Medallion',
  },
  {
    id: 'o44',
    tag: 'Asset #44',
    src: '/dijamnti/44.webp',
    title: 'Travertine Prism Marquise',
    cut: 'Six-Prong D-IF Marquise Solitaire',
    spec: '4.60 ct • Natural Spectral Fire',
  },
  {
    id: 'o45',
    tag: 'Asset #45',
    src: '/dijamnti/45.webp',
    title: 'Stellar Acanthus Medallions',
    cut: 'Platinum Starburst & Akoya Centers',
    spec: '150MP RAW • Openwork Precision',
  },
  {
    id: 'o46',
    tag: 'Asset #46',
    src: '/dijamnti/46.webp',
    title: 'Step-Cut Rivière Collar',
    cut: 'Graduated Emerald & Pear Drops',
    spec: '86.4 ct Total • High-Jewelry Suite',
  },
];

const BENTO_MATRIX_PLATES = [
  {
    id: 'o47',
    badge: 'Plate 47 • Crimson Suite',
    src: '/dijamnti/47.webp',
    title: 'Three-Strand Burmese Ruby Collar',
    cut: '142 ct Translucent Beads & Baguette Lock',
    spec: 'WebP + 4K UHD + 150MP',
    span: 'lg:col-span-7',
    aspect: 'aspect-[16/10]',
  },
  {
    id: 'o48',
    badge: 'Plate 48 • Zero-G Tension',
    src: '/dijamnti/48.webp',
    title: 'Suspended Titanium Tension Ring',
    cut: 'Grade-5 Brushed Titanium & Rose Sleeve',
    spec: 'Floating Brilliant • 150MP',
    span: 'lg:col-span-5',
    aspect: 'aspect-[16/10]',
  },
  {
    id: 'o49',
    badge: 'Plate 49 • Collet Cushion',
    src: '/dijamnti/49.webp',
    title: 'Champagne Cushion Three-Stone',
    cut: 'Blackened Silver & 18k Gold Bezel',
    spec: 'Antique Geometry • 150MP',
    span: 'lg:col-span-4',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'o50',
    badge: 'Plate 50 • Violet Tanzanite',
    src: '/dijamnti/50.webp',
    title: 'Polaris Tanzanite Starburst',
    cut: '10.30 ct Violet-Blue Cushion Halo',
    spec: '950 Platinum • 150MP',
    span: 'lg:col-span-4',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'o51',
    badge: 'Plate 51 • Canary Finale',
    src: '/dijamnti/51.webp',
    title: 'Fancy Intense Canary Cushion',
    cut: '8.90 ct Yellow Diamond • Double Claw',
    spec: '150MP Master',
    span: 'lg:col-span-4',
    aspect: 'aspect-[4/3]',
  },
];

function ScrollPerspectiveCard({ item, onInspect }) {
  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'center center'],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [9, 0]);

  return (
    <motion.div
      ref={cardRef}
      style={{ scale, rotateX, transformPerspective: 1200 }}
      className={item.span}
    >
      <SpotlightBentoCard
        glowColor="rgba(167,139,250,0.45)"
        onClick={() => onInspect(item)}
        className="h-full cursor-pointer"
      >
        <div className="flex flex-col h-full">
          <div className={`${item.aspect} w-full overflow-hidden bg-black relative`}>
            <img
              src={item.src}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/60 backdrop-blur-xl px-3.5 py-1 text-[11px] font-medium text-violet-200">
              {item.badge}
            </span>
          </div>
          <div className="p-6 flex items-end justify-between gap-4 mt-auto">
            <div>
              <div className="text-xs font-medium text-violet-300/90 mb-1">{item.cut}</div>
              <h3 className="text-xl font-semibold tracking-[-0.03em] text-white">
                {item.title}
              </h3>
            </div>
            <span className="text-xs font-medium text-white/50 shrink-0">{item.spec}</span>
          </div>
        </div>
      </SpotlightBentoCard>
    </motion.div>
  );
}

function SovereignFloatingNav() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <button
          type="button"
          onClick={() => navigate('/aurelia-lumina-maison')}
          className="group flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0B0B12]/90 px-5 py-3 text-xs font-medium text-white backdrop-blur-2xl shadow-2xl hover:border-white/40 transition cursor-pointer"
        >
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
          <span>Prev: Aurelia Lumina Maison</span>
        </button>
      </div>

      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end gap-2.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-80 rounded-3xl border border-white/15 bg-[#0B0B12]/95 p-2 backdrop-blur-3xl shadow-2xl"
            >
              <div className="px-3.5 py-2.5 flex items-center justify-between text-[11px] font-medium text-white/50">
                <Link
                  to="/sol-y-obsidiana"
                  onClick={() => setOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  ← Restaurants
                </Link>
                <Link
                  to="/solis-sky-penthouses"
                  onClick={() => setOpen(false)}
                  className="text-amber-300 hover:text-white font-semibold"
                >
                  Real Estate →
                </Link>
              </div>

              <div className="space-y-1">
                {DIAMOND_KIT_PAGES.map((item) => {
                  const isCurrent = item.id === 5;
                  return (
                    <Link
                      key={item.id}
                      to={item.path}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 transition ${
                        isCurrent ? 'bg-white text-black' : 'text-white/80 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${item.dot}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{item.name}</div>
                          <div
                            className={`text-[10px] truncate ${
                              isCurrent ? 'text-black/65' : 'text-white/45'
                            }`}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium opacity-60 shrink-0">$349</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0B12]/90 px-4 py-3 text-xs font-medium text-white backdrop-blur-2xl hover:border-white/40 transition cursor-pointer"
          >
            <Layers size={14} />
            <span>Kit 05 / 05</span>
            <ChevronUp size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/solis-sky-penthouses')}
            className="group flex items-center gap-2.5 rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#050507] shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:bg-amber-300 transition cursor-pointer"
          >
            <span className="hidden sm:inline">Next Niche: Real Estate</span>
            <span className="sm:hidden">Real Estate</span>
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}

function ObsidianCrownSovereign() {
  const [activeDockIdx, setActiveDockIdx] = useState(0);
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 50, y: 50 });
  const [includeMotionBump, setIncludeMotionBump] = useState(false);
  const [modalPlate, setModalPlate] = useState(null);

  const heroTiltX = useMotionValue(0);
  const heroTiltY = useMotionValue(0);
  const smoothTiltX = useSpring(heroTiltX, { stiffness: 150, damping: 22 });
  const smoothTiltY = useSpring(heroTiltY, { stiffness: 150, damping: 22 });

  const agencyPriceNum = includeMotionBump ? 548 : 349;
  const activeDockItem = SPATIAL_DOCK_PLATES[activeDockIdx];

  return (
    <div className="min-h-screen bg-[#050507] text-white font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-violet-500 selection:text-white overflow-x-hidden">
      <Helmet>
        <title>ObsidianCrownSovereign — 2026 VisionOS Standalone Kit (05)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[980px] rounded-full bg-gradient-to-r from-violet-600/18 via-sky-500/12 to-fuchsia-500/15 blur-[150px]" />
      </div>

      <DiamondSubHeader
        brandName="Obsidian Sovereign"
        pageCode="05"
        accentDot="bg-violet-400 shadow-[0_0_12px_#A78BFA]"
        navItems={[
          ['Spatial Dock', 'spatial-dock'],
          ['Bento Matrix', 'bento-matrix'],
          ['4K Stream', 'cinema-reel'],
          ['Pricing & Sample', 'licensing'],
        ]}
        agencyPriceNum={agencyPriceNum}
        kitConfig={DIAMOND_KIT_CONFIG}
      />

      {/* 01. VISION-OS SPATIAL HERO (hero_5.webp) */}
      <section className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 pt-12 pb-20">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.05] backdrop-blur-2xl px-4 py-1.5 text-xs font-medium text-white/85 mb-7">
            <Sparkles size={13} className="text-violet-400" />
            <span>Standalone Kit 05 • 11 Exclusive 150MP Masters (33 Files)</span>
          </div>

          <h1 className="text-5xl sm:text-7xl lg:text-[5.4rem] font-semibold tracking-[-0.045em] leading-[0.98] bg-gradient-to-b from-white via-white to-white/50 bg-clip-text text-transparent">
            Precision jewelry visuals. Built for modern brands.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-white/55 max-w-2xl mx-auto leading-relaxed">
            Interactive spatial glass components, live 150MP zoom scrubbing, and standalone turnkey
            licensing (Hero 05 + Plates 42–51).
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <SpatialButton
              onClick={() => {
                document.getElementById('licensing')?.scrollIntoView({ behavior: 'smooth' });
              }}
              primary
            >
              License Kit 05 — ${agencyPriceNum}
            </SpatialButton>

            <SpatialButton
              href={DIAMOND_KIT_CONFIG.freeSampleLink}
              external
              icon={Download}
            >
              Free 150MP Sample + .TXT
            </SpatialButton>

            <SpatialButton
              onClick={() => {
                document.getElementById('spatial-dock')?.scrollIntoView({ behavior: 'smooth' });
              }}
              icon={Sliders}
            >
              Test 150MP Zoom
            </SpatialButton>
          </div>
        </div>

        <div
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            heroTiltX.set(((e.clientY - r.top) / r.height - 0.5) * -8);
            heroTiltY.set(((e.clientX - r.left) / r.width - 0.5) * 8);
          }}
          onMouseLeave={() => {
            heroTiltX.set(0);
            heroTiltY.set(0);
          }}
          style={{ perspective: 1600 }}
          className="mt-12"
        >
          <motion.div
            style={{ rotateX: smoothTiltX, rotateY: smoothTiltY }}
            onClick={() =>
              setModalPlate({
                src: '/dijamnti/hero_5.webp',
                title: 'Art Deco Platinum & Baguette Wide Cuff',
                cut: 'Museum Spotlight • Hero Master 05',
                spec: '150MP RAW + 4K UHD + WebP',
              })
            }
            className="group relative rounded-[32px] p-[1.5px] bg-gradient-to-b from-white/30 via-white/10 to-white/[0.04] shadow-[0_40px_120px_rgba(0,0,0,0.85)] cursor-zoom-in"
          >
            <div className="relative aspect-[21/9] min-h-[300px] w-full overflow-hidden rounded-[30.5px] bg-black">
              <img
                src="/dijamnti/hero_5.webp"
                alt="Platinum Art Deco wide diamond cuff bracelet"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute top-5 left-5 rounded-full border border-white/15 bg-black/55 backdrop-blur-2xl px-4 py-1.5 text-xs font-medium text-white/90">
                Hero 05 • Platinum Art Deco Cuff
              </div>
              <div className="absolute bottom-5 right-5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black flex items-center gap-1.5">
                <Maximize2 size={12} /> Full Resolution
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 02. VISION-OS DOCK + LIVE ZOOM SCRUBBER (PLATES 42 – 46) */}
      <section id="spatial-dock" className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              Kit 05 Optical Inspector • Plates 42 – 46
            </span>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-white mt-2">
              Scrub right into 150MP macro detail.
            </h2>
          </div>

          <div className="flex items-center gap-4 rounded-full border border-white/[0.14] bg-white/[0.05] backdrop-blur-2xl px-5 py-2.5">
            <ZoomIn size={15} className="text-violet-300 shrink-0" />
            <span className="text-xs font-medium text-white/70 whitespace-nowrap">
              Zoom {zoomScale.toFixed(1)}×
            </span>
            <input
              type="range"
              min="1"
              max="2.8"
              step="0.1"
              value={zoomScale}
              onChange={(e) => setZoomScale(parseFloat(e.target.value))}
              className="w-28 sm:w-36 accent-white cursor-pointer"
            />
          </div>
        </div>

        <div className="rounded-[32px] border border-white/[0.12] bg-[#0B0B11]/90 backdrop-blur-3xl p-3 sm:p-4 shadow-2xl">
          <div
            onMouseMove={(e) => {
              if (zoomScale <= 1) return;
              const r = e.currentTarget.getBoundingClientRect();
              setPanOffset({
                x: ((e.clientX - r.left) / r.width) * 100,
                y: ((e.clientY - r.top) / r.height) * 100,
              });
            }}
            onClick={() => setModalPlate(activeDockItem)}
            className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-black cursor-crosshair"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeDockItem.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, scale: zoomScale }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ transformOrigin: `${panOffset.x}% ${panOffset.y}%` }}
                src={activeDockItem.src}
                alt={activeDockItem.title}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>

            <div className="pointer-events-none absolute top-5 left-5 rounded-2xl border border-white/15 bg-black/60 backdrop-blur-2xl px-4 py-3">
              <div className="text-[11px] font-medium text-violet-300">
                {activeDockItem.tag} • {activeDockItem.spec}
              </div>
              <div className="text-lg font-semibold tracking-[-0.02em] text-white mt-0.5">
                {activeDockItem.title}
              </div>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-5 left-1/2 -translate-x-1/2 max-w-[92%] overflow-x-auto rounded-2xl border border-white/20 bg-black/65 backdrop-blur-3xl p-2 flex items-center gap-2 shadow-2xl"
            >
              {SPATIAL_DOCK_PLATES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveDockIdx(idx);
                    setZoomScale(1);
                  }}
                  className={`relative h-12 w-20 sm:h-14 sm:w-24 shrink-0 overflow-hidden rounded-xl transition cursor-pointer ${
                    idx === activeDockIdx
                      ? 'ring-2 ring-white scale-105'
                      : 'opacity-55 hover:opacity-90'
                  }`}
                >
                  <img src={item.src} alt={item.title} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03. SCROLL-DRIVEN 3D PERSPECTIVE BENTO (PLATES 47 – 51) */}
      <section id="bento-matrix" className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20">
        <div className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-violet-400">
            Kit 05 Bento Matrix • Plates 47 – 51
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-white mt-2">
            Engineered for high-ticket conversion.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {BENTO_MATRIX_PLATES.map((item) => (
            <ScrollPerspectiveCard key={item.id} item={item} onInspect={setModalPlate} />
          ))}
        </div>
      </section>

      <DiamondCinemaSection
        badge="Native 16:9 4K Motion Engine"
        title="Plug in Seedance 2.5 or Kling 4.0 loops instantly."
        kitConfig={DIAMOND_KIT_CONFIG}
      />

      <DiamondCommercialSuite
        maisonTitle="Obsidian Crown Sovereign"
        pageCode="05"
        kitConfig={DIAMOND_KIT_CONFIG}
        includeMotionBump={includeMotionBump}
        setIncludeMotionBump={setIncludeMotionBump}
      />

      <DiamondLightbox
        item={modalPlate}
        onClose={() => setModalPlate(null)}
        sampleLink={DIAMOND_KIT_CONFIG.freeSampleLink}
      />

      <SovereignFloatingNav />
    </div>
  );
}

export default ObsidianCrownSovereign;