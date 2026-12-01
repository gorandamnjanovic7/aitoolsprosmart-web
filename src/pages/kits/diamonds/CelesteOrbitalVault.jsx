// ============================================================================
// FAJL: src/pages/kits/diamonds/CelesteOrbitalVault.jsx
// STANDALONE KIT 03 OF 05 — URL: /celeste-orbital-vault
// 2026 CRYO-SCANNER ARCHITECTURE (Zero Serifs, Split X-Ray Wipe + 2.5x Loupe)
// Strictly Unique Files: hero_3.webp + 22.webp..31.webp (33 Production Files)
// ============================================================================
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  Download,
  Maximize2,
  Scan,
  Sparkles,
} from 'lucide-react';
import {
  DiamondCinemaSection,
  DiamondCommercialSuite,
  DiamondFloatingNav,
  DiamondLightbox,
  DiamondSubHeader,
  SpatialButton,
} from './diamondLinks';

// ============================================================================
// POJEDINAČNI CONFIG SAMO ZA STRANICU 3 (CELESTE ORBITAL VAULT)
// ============================================================================
export const DIAMOND_KIT_CONFIG = {
  pageId: 'celeste_orbital_vault_03',
  standardZipLink: 'https://drive.google.com/your-page-03-standard-349-diamonds-kit-link',
  buyoutZipLink: 'https://drive.google.com/your-page-03-exclusive-1490-diamonds-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-sparkles-of-light-in-the-dark-42646-large.mp4',
  n8nWebhook:
    'https://n8n-production-720dcf20.up.railway.app/webhook/DIAMONDS_Concierge_And_Calendar',
};

const CRYO_SCAN_PLATES = [
  {
    id: 'c22',
    index: '22',
    src: '/dijamnti/22.webp',
    title: 'Dune Solis Marquise Solitaire',
    cut: 'Milgrain Bezel Marquise • 18k Rose Gold',
    spec: '4.85 ct • 150MP Master',
  },
  {
    id: 'c23',
    index: '23',
    src: '/dijamnti/23.webp',
    title: 'Acanthus Imperial Yellow Marquise',
    cut: 'Fancy Golden Sapphire & Satin Relief',
    spec: '7.10 ct • 150MP Master',
  },
  {
    id: 'c24',
    index: '24',
    src: '/dijamnti/24.webp',
    title: 'Binary Star Pear Duo Studs',
    cut: 'Asymmetric D-Flawless & Blue Sapphire',
    spec: '6.20 ct Pair • 950 Platinum',
  },
  {
    id: 'c25',
    index: '25',
    src: '/dijamnti/25.webp',
    title: 'Glacier Asscher Aquamarine',
    cut: 'Octagonal Step-Cut on Sub-Zero Ice',
    spec: '9.40 ct • Santa Maria Beryl',
  },
  {
    id: 'c26',
    index: '26',
    src: '/dijamnti/26.webp',
    title: 'Pax Botanica Emerald Brooch',
    cut: 'Cabochon Emeralds & Marquise Foliage',
    spec: '11.8 ct • Engraved White Gold',
  },
];

const HOVER_MATRIX_PLATES = [
  {
    id: 'c27',
    num: 'Plate 27',
    src: '/dijamnti/27.webp',
    title: 'Nebula Lightning-Ridge Black Opal',
    cut: 'Oval Spectral Cabochon & Pavé Halo',
    spec: '12.6 ct • Platinum',
  },
  {
    id: 'c28',
    num: 'Plate 28',
    src: '/dijamnti/28.webp',
    title: 'Eclipse Half-Moon Oval Trilogy',
    cut: 'Oval Brilliant & Half-Moon Side Diamonds',
    spec: '5.90 ct Total • Horizon Beam',
  },
  {
    id: 'c29',
    num: 'Plate 29',
    src: '/dijamnti/29.webp',
    title: 'Pleochroic Bi-Color Tourmaline Halo',
    cut: 'Green-Violet Specimen on Optical Block',
    spec: '8.75 ct • Floral Diamonds',
  },
  {
    id: 'c30',
    num: 'Plate 30',
    src: '/dijamnti/30.webp',
    title: 'Scalloped Morganite Couture Bracelet',
    cut: 'Calibrated Peach Beryl & Milgrain',
    spec: '34.2 ct Total • 18k Rose Gold',
  },
  {
    id: 'c31',
    num: 'Plate 31',
    src: '/dijamnti/31.webp',
    title: 'Paraíba Supernova Starburst Ring',
    cut: 'Electric Neon Teal & Pear-Diamond Halo',
    spec: '6.80 ct • 950 Platinum',
  },
];

export default function CelesteOrbitalVault() {
  const [leftIdx, setLeftIdx] = useState(3);
  const [rightIdx, setRightIdx] = useState(0);
  const [splitPct, setSplitPct] = useState(52);
  const [loupeOn, setLoupeOn] = useState(false);
  const [loupePos, setLoupePos] = useState({ x: 50, y: 50, px: 0, py: 0 });

  const [hoveredRow, setHoveredRow] = useState(0);
  const [tableHovered, setTableHovered] = useState(false);

  const [includeMotionBump, setIncludeMotionBump] = useState(false);
  const [lightboxItem, setLightboxItem] = useState(null);

  const previewX = useMotionValue(0);
  const previewY = useMotionValue(0);
  const springX = useSpring(previewX, { stiffness: 210, damping: 24 });
  const springY = useSpring(previewY, { stiffness: 210, damping: 24 });

  const agencyPriceNum = includeMotionBump ? 548 : 349;
  const leftGem = CRYO_SCAN_PLATES[leftIdx];
  const rightGem = CRYO_SCAN_PLATES[rightIdx];

  const handleComparatorMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    if (!loupeOn) {
      setSplitPct(Math.max(4, Math.min(96, (px / r.width) * 100)));
    }
    setLoupePos({
      x: Math.max(0, Math.min(100, (px / r.width) * 100)),
      y: Math.max(0, Math.min(100, (py / r.height) * 100)),
      px,
      py,
    });
  };

  return (
    <div className="min-h-screen bg-[#030710] text-white font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-sky-400 selection:text-black overflow-x-hidden">
      <Helmet>
        <title>CelesteOrbitalVault — Standalone Cryo-Scanner Jewelry Kit (03)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-44 left-1/3 h-[520px] w-[900px] rounded-full bg-gradient-to-r from-sky-500/16 via-cyan-500/10 to-indigo-500/14 blur-[150px]" />
      </div>

      <DiamondSubHeader
        brandName="Celeste Orbital"
        pageCode="03"
        accentDot="bg-sky-400 shadow-[0_0_12px_#38BDF8]"
        navItems={[
          ['Split Scanner', 'cryo-scanner'],
          ['Hover Matrix', 'hover-matrix'],
          ['4K Stream', 'cinema-reel'],
          ['Pricing & Sample', 'licensing'],
        ]}
        agencyPriceNum={agencyPriceNum}
        kitConfig={DIAMOND_KIT_CONFIG}
      />

      {/* 01. CYAN TELEMETRY BENTO HERO (hero_3.webp) */}
      <section className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 pt-10 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-[32px] border border-sky-300/15 bg-[#070E1D]/90 backdrop-blur-3xl p-8 sm:p-11 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1.5 text-xs font-medium text-sky-300 mb-7">
                <Sparkles size={13} />
                <span>Standalone Kit 03 • Cryo-Optical Edition</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-semibold tracking-[-0.045em] leading-[1.01] bg-gradient-to-b from-white via-white to-sky-200/60 bg-clip-text text-transparent">
                Compare 150MP gemstone clarity side by side.
              </h1>

              <p className="mt-5 text-sm sm:text-base text-white/60 leading-relaxed">
                Interactive dual-beam optical split scanner, live 2.5× laser magnifier, and 11
                exclusively assigned colored-gemstone & rivière masters (Hero 03 + Plates 22–31).
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <SpatialButton
                  onClick={() => {
                    document
                      .getElementById('cryo-scanner')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  primary
                  icon={ArrowDownRight}
                >
                  Launch Split Scanner
                </SpatialButton>

                <SpatialButton
                  href={DIAMOND_KIT_CONFIG.freeSampleLink}
                  external
                  icon={Download}
                >
                  Free 150MP Sample + .TXT
                </SpatialButton>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-8 mt-8 border-t border-white/10">
              <div>
                <div className="text-xl font-semibold tracking-[-0.03em] text-white">2.5×</div>
                <div className="text-[11px] text-white/45">Live Loupe</div>
              </div>
              <div>
                <div className="text-xl font-semibold tracking-[-0.03em] text-sky-300">22–31</div>
                <div className="text-[11px] text-white/45">Exclusive Plates</div>
              </div>
              <div>
                <div className="text-xl font-semibold tracking-[-0.03em] text-white">33 Files</div>
                <div className="text-[11px] text-white/45">WebP + 4K + 150MP</div>
              </div>
            </div>
          </div>

          <div
            onClick={() =>
              setLightboxItem({
                src: '/dijamnti/hero_3.webp',
                title: 'Graduated Emerald-Cut & Pear Rivière Collar',
                cut: '950 Platinum • Hero Master 03',
                spec: '150MP + 4K UHD + WebP',
              })
            }
            className="lg:col-span-7 group relative min-h-[380px] rounded-[32px] border border-sky-200/15 bg-black overflow-hidden shadow-[0_35px_100px_rgba(0,0,0,0.85)] cursor-zoom-in"
          >
            <img
              src="/dijamnti/hero_3.webp"
              alt="Graduated emerald-cut diamond rivière collar"
              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />

            <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
              <span className="rounded-full border border-white/15 bg-black/55 backdrop-blur-2xl px-4 py-1.5 text-xs font-medium text-sky-200">
                Hero 03 • Articulated Emerald-Cut Rivière
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/55 backdrop-blur-2xl text-white group-hover:bg-white group-hover:text-black transition">
                <Maximize2 size={15} />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 02. INTERACTIVE SPLIT-BEAM COMPARATOR + 2.5x LOUPE (PLATES 22 – 26) */}
      <section id="cryo-scanner" className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Dual-Beam Optical Comparator • Plates 22 – 26
            </span>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-white mt-2">
              Slide across or switch to 2.5× laser loupe.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SpatialButton
              onClick={() => setLoupeOn((v) => !v)}
              primary={loupeOn}
              icon={Scan}
            >
              {loupeOn ? '2.5× Loupe: Active' : 'Enable 2.5× Loupe'}
            </SpatialButton>
            <SpatialButton
              onClick={() => setLightboxItem(leftGem)}
              icon={Maximize2}
            >
              Inspect Plate #{leftGem.index}
            </SpatialButton>
          </div>
        </div>

        {/* 5 PLATE SELECTOR */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
          {CRYO_SCAN_PLATES.map((gem, idx) => {
            const isLeft = idx === leftIdx;
            const isRight = idx === rightIdx;
            return (
              <button
                key={gem.id}
                type="button"
                onClick={() => {
                  if (idx !== rightIdx) setLeftIdx(idx);
                  else {
                    setRightIdx(leftIdx);
                    setLeftIdx(idx);
                  }
                }}
                className={`rounded-2xl p-2.5 text-left border transition cursor-pointer ${
                  isLeft
                    ? 'border-sky-400 bg-sky-400/15'
                    : isRight
                    ? 'border-indigo-400/50 bg-indigo-400/10'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                }`}
              >
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-black mb-2">
                  <img src={gem.src} alt={gem.title} className="h-full w-full object-cover" />
                </div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-sky-300">
                  <span>Plate #{gem.index}</span>
                  {isLeft && <span>LEFT</span>}
                  {isRight && !isLeft && <span className="text-indigo-300">RIGHT</span>}
                </div>
                <div className="text-xs font-semibold text-white truncate mt-0.5">{gem.title}</div>
              </button>
            );
          })}
        </div>

        {/* LIVE SPLIT STAGE */}
        <div
          onMouseMove={handleComparatorMove}
          onTouchMove={(e) => {
            const t = e.touches[0];
            if (!t) return;
            const r = e.currentTarget.getBoundingClientRect();
            setSplitPct(Math.max(5, Math.min(95, ((t.clientX - r.left) / r.width) * 100)));
          }}
          className="relative aspect-[16/9] w-full rounded-[28px] overflow-hidden border border-sky-300/20 bg-black select-none cursor-ew-resize shadow-2xl"
        >
          <img
            src={rightGem.src}
            alt={rightGem.title}
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            className="absolute inset-0"
          >
            <img
              src={leftGem.src}
              alt={leftGem.title}
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>

          {!loupeOn && (
            <div
              style={{ left: `${splitPct}%` }}
              className="pointer-events-none absolute inset-y-0 -translate-x-1/2 flex items-center justify-center"
            >
              <div className="h-full w-[1.5px] bg-sky-300 shadow-[0_0_20px_#38BDF8]" />
              <div className="absolute flex h-11 w-11 items-center justify-center rounded-full border border-sky-200 bg-[#030710]/90 text-sky-300 backdrop-blur-xl shadow-xl">
                <ArrowLeftRight size={15} />
              </div>
            </div>
          )}

          {loupeOn && (
            <div
              style={{
                left: `${loupePos.px - 120}px`,
                top: `${loupePos.py - 120}px`,
                width: '240px',
                height: '240px',
                backgroundImage: `url(${leftGem.src})`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: '250%',
                backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
              }}
              className="pointer-events-none absolute rounded-full border-2 border-sky-300 shadow-[0_0_50px_rgba(56,189,248,0.5)] z-30"
            />
          )}

          <div className="pointer-events-none absolute bottom-4 left-4 rounded-2xl bg-black/70 backdrop-blur-xl border border-white/15 px-4 py-2">
            <div className="text-[10px] font-semibold text-sky-300">Left • #{leftGem.index}</div>
            <div className="text-sm font-semibold text-white">{leftGem.title}</div>
          </div>

          <div className="pointer-events-none absolute bottom-4 right-4 rounded-2xl bg-black/70 backdrop-blur-xl border border-white/15 px-4 py-2 text-right">
            <div className="text-[10px] font-semibold text-indigo-300">
              Right • #{rightGem.index}
            </div>
            <div className="text-sm font-semibold text-white">{rightGem.title}</div>
          </div>
        </div>
      </section>

      {/* 03. FLOATING SPRING CURSOR-FOLLOWER MATRIX (PLATES 27 – 31) */}
      <section
        id="hover-matrix"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          previewX.set(e.clientX - r.left - 190);
          previewY.set(e.clientY - r.top - 120);
        }}
        onMouseEnter={() => setTableHovered(true)}
        onMouseLeave={() => setTableHovered(false)}
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20"
      >
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Interactive Specimen Matrix • Plates 27 – 31
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-white mt-2">
            Hover rows for live floating preview.
          </h2>
        </div>

        <AnimatePresence>
          {tableHovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              style={{ left: springX, top: springY }}
              className="pointer-events-none hidden lg:block absolute z-30 w-96 aspect-[16/10] rounded-2xl overflow-hidden border border-sky-300/50 bg-black shadow-2xl"
            >
              <img
                src={HOVER_MATRIX_PLATES[hoveredRow].src}
                alt={HOVER_MATRIX_PLATES[hoveredRow].title}
                className="h-full w-full object-cover"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="rounded-[28px] border border-white/[0.12] bg-[#070E1D]/80 backdrop-blur-3xl divide-y divide-white/10 overflow-hidden">
          {HOVER_MATRIX_PLATES.map((item, idx) => (
            <div
              key={item.id}
              onMouseEnter={() => setHoveredRow(idx)}
              onClick={() => setLightboxItem(item)}
              className="group p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-sky-400/[0.06] transition cursor-pointer"
            >
              <div className="flex items-center gap-5">
                <span className="rounded-full bg-sky-400/15 border border-sky-400/30 px-3 py-1 text-xs font-semibold text-sky-300">
                  {item.num}
                </span>
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-white group-hover:translate-x-1.5 transition-transform">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/55 mt-0.5">{item.cut}</p>
                </div>
              </div>

              <div className="lg:hidden aspect-[16/10] w-full rounded-2xl overflow-hidden bg-black">
                <img src={item.src} alt={item.title} className="h-full w-full object-cover" />
              </div>

              <div className="hidden lg:flex items-center gap-4">
                <span className="text-xs font-medium text-white/60">{item.spec}</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white group-hover:bg-white group-hover:text-black transition">
                  <ArrowUpRight size={15} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <DiamondCinemaSection
        badge="16:9 4K Cryo-Refraction Stream"
        title="Seamless widescreen video slot for Kit 03."
        kitConfig={DIAMOND_KIT_CONFIG}
      />

      <DiamondCommercialSuite
        maisonTitle="Celeste Orbital Vault"
        pageCode="03"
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