// ============================================================================
// FAJL: src/pages/kits/diamonds/SolenneHighJewelry.jsx
// 2026 Awwwards Interactive Architecture (Page 02 of 05):
// 1. Cursor-Tracked Prismatic Spotlight Hero (hero_2.webp) + Kinetic Ticker
// 2. Hydraulic Expanding Accordion Curtain Stage (12.webp – 16.webp)
// 3. 3D Gyroscopic Tilt + Live Specular Glare Cards (17.webp – 21.webp)
// Zero Duplicate Images • Zero Dead Space • Full V8 Checkout ($349 / $1,490)
// ============================================================================
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Maximize2, Sparkles } from 'lucide-react';
import {
  DiamondSubHeader,
  DiamondCinemaSection,
  DiamondCommercialSuite,
  DiamondLightbox,
  DiamondFloatingNav,
} from './diamondLinks';

// ============================================================================
// STAGE 1: HYDRAULIC ACCORDION CURTAINS (PLATES 12 – 16, ZERO REPEATS)
// ============================================================================
const ACCORDION_PIECES = [
  {
    id: 's12',
    num: '01',
    src: '/dijamnti/12.webp',
    title: 'Aurelia Ribbon Collar',
    cut: 'Interwoven Brushed Gold & Pavé',
    spec: 'Golden South Sea Pearls • 18k Satin Gold',
    desc: 'Sculpted gold ribbons intertwined with micro-pavé diamond streams and luminous golden pearls.',
  },
  {
    id: 's13',
    num: '02',
    src: '/dijamnti/13.webp',
    title: 'Lumière Baroque Hoops',
    cut: 'Micro-Pavé Huggies & Organic Drops',
    spec: 'Natural Nacre Iridescence • Travertine',
    desc: 'Architectural diamond-set hoops suspending unrepeatable organic baroque pearls in warm daylight.',
  },
  {
    id: 's14',
    num: '03',
    src: '/dijamnti/14.webp',
    title: 'Duo Céleste Toi et Moi',
    cut: 'Pear D-Flawless & Vivid Emerald',
    spec: '9.10 ct Combined • 950 Bypass Platinum',
    desc: 'Two opposing pear-cut silhouettes—icy colorless diamond and Colombian-tone emerald—poised in tension.',
  },
  {
    id: 's15',
    num: '04',
    src: '/dijamnti/15.webp',
    title: 'Tectonic Forged Cuff',
    cut: 'Flush-Set Brilliant Constellation',
    spec: '74g Hand-Hammered 24k Finish',
    desc: 'Brutalist goldsmithing meets haute joaillerie with star-scattered flush diamonds across faceted gold.',
  },
  {
    id: 's16',
    num: '05',
    src: '/dijamnti/16.webp',
    title: 'Coeur Rosé Solitaire',
    cut: 'Heart-Cut Champagne-Pink Diamond',
    spec: '11.20 ct • Bezel Station Platinum Chain',
    desc: 'Monumental heart-shaped fancy pink-champagne diamond suspended along an airy bezel-set station chain.',
  },
];

// ============================================================================
// STAGE 2: 3D GYROSCOPIC TILT + GLARE CARDS (PLATES 17 – 21, ZERO REPEATS)
// ============================================================================
const TILT_MASTERPIECES = [
  {
    id: 's17',
    code: 'VENDÔME — 17',
    src: '/dijamnti/17.webp',
    title: 'Astral Sapphire Hinged Torque',
    cut: 'Twin Pear-Cut Royal Blue Sapphires',
    spec: '3-Row Micro-Pavé • Nero Marquina Plinth',
    span: 'lg:col-span-7',
  },
  {
    id: 's18',
    code: 'VENDÔME — 18',
    src: '/dijamnti/18.webp',
    title: 'Hexa-Lattice Honeycomb Cuff',
    cut: 'Articulated Geometric Pavé Links',
    spec: '26.4 ct Total • White Gold Engineering',
    span: 'lg:col-span-5',
  },
  {
    id: 's19',
    code: 'VENDÔME — 19',
    src: '/dijamnti/19.webp',
    title: 'Impératrice Nine-Drop Emerald Bib',
    cut: 'Diamond Lattice Collar & Cabochon Drops',
    spec: '64.0 ct Graduated Emeralds • Platinum',
    span: 'lg:col-span-12',
  },
  {
    id: 's20',
    code: 'VENDÔME — 20',
    src: '/dijamnti/20.webp',
    title: 'Triad Spectral Loose Masters',
    cut: 'Emerald, Pear & Marquise Trio',
    spec: 'Wet Volcanic Basalt • Natural Rainbow Fire',
    span: 'lg:col-span-6',
  },
  {
    id: 's21',
    code: 'VENDÔME — 21',
    src: '/dijamnti/21.webp',
    title: 'Calibrated Brilliants & Tweezers',
    cut: 'Hearts & Arrows Optical Symmetry',
    spec: 'Six Loose D-IF Masters • Atelier Study',
    span: 'lg:col-span-6',
  },
];

// ============================================================================
// INTERACTIVE 3D TILT + SPECULAR LIGHT-SHEEN CARD COMPONENT
// ============================================================================
function GyroGlareCard({ item, onInspect }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const smoothX = useSpring(mx, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(my, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [8, -8]);
  const rotateY = useTransform(smoothX, [0, 1], [-8, 8]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const glareBg = useMotionTemplate`radial-gradient(520px circle at ${glareX} ${glareY}, rgba(255,255,255,0.22), rgba(253,230,138,0.08) 32%, transparent 70%)`;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <div
      style={{ perspective: 1300 }}
      className={`${item.span} group cursor-pointer`}
      onClick={() => onInspect(item)}
    >
      <motion.article
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative overflow-hidden bg-[#07070A] border border-white/10 group-hover:border-white/40 transition-colors duration-500"
      >
        <div
          className={`${
            item.span === 'lg:col-span-12' ? 'aspect-[21/9]' : 'aspect-[16/10]'
          } w-full overflow-hidden bg-black`}
        >
          <img
            src={item.src}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
          />
        </div>

        {/* LIVE SPECULAR DIAMOND GLARE LAYER */}
        <motion.div
          style={{ background: glareBg }}
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-screen"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030304] via-[#030304]/20 to-transparent" />

        {/* FLOATING 3D Z-TRANSLATED TELEMETRY */}
        <div
          style={{ transform: 'translateZ(36px)' }}
          className="absolute top-5 left-5 right-5 flex items-center justify-between"
        >
          <span className="px-3 py-1 bg-black/65 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-[0.24em] text-amber-200/90">
            {item.code}
          </span>
          <span className="flex h-10 w-10 items-center justify-center bg-black/65 backdrop-blur-md border border-white/20 text-white group-hover:bg-white group-hover:text-black transition">
            <Maximize2 size={14} />
          </span>
        </div>

        <div
          style={{ transform: 'translateZ(42px)' }}
          className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-white/55">
              {item.cut}
            </p>
            <h3 className="text-2xl sm:text-3xl font-serif font-light text-white mt-1">
              {item.title}
            </h3>
          </div>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-100/80 shrink-0">
            {item.spec}
          </span>
        </div>
      </motion.article>
    </div>
  );
}

export default function SolenneHighJewelry() {
  const [activeCurtain, setActiveCurtain] = useState(2);
  const [includeMotionBump, setIncludeMotionBump] = useState(false);
  const [selectedGem, setSelectedGem] = useState(null);

  // Hero Cursor Spotlight Coordinates
  const spotX = useMotionValue(65);
  const spotY = useMotionValue(50);
  const smoothSpotX = useSpring(spotX, { stiffness: 120, damping: 25 });
  const smoothSpotY = useSpring(spotY, { stiffness: 120, damping: 25 });
  const heroSpotlight = useMotionTemplate`radial-gradient(650px circle at ${smoothSpotX}% ${smoothSpotY}%, rgba(253,230,138,0.18), rgba(255,255,255,0.05) 35%, rgba(3,3,4,0.88) 78%)`;

  const agencyPriceNum = includeMotionBump ? 548 : 349;

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spotX.set(((e.clientX - rect.left) / rect.width) * 100);
    spotY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <div className="min-h-screen bg-[#030304] text-white selection:bg-amber-200 selection:text-black">
      <Helmet>
        <title>Maison Solenne — Interactive Curtain & 3D Gyro Showcase (02/05)</title>
      </Helmet>

      <DiamondSubHeader
        brandName="Maison Solenne"
        vaultLabel="Maison 02 / 05 • Interactive Curtain & 3D Specular Tilt"
        agencyPriceNum={agencyPriceNum}
      />

      {/* =================================================================== */}
      {/* 01. INTERACTIVE CURSOR-SPOTLIGHT HERO + KINETIC TICKER (hero_2.webp)*/}
      {/* =================================================================== */}
      <section
        id="fly-through"
        onMouseMove={handleHeroMouseMove}
        className="relative min-h-[86vh] w-full overflow-hidden flex flex-col justify-between border-b border-white/[0.08]"
      >
        <div className="absolute inset-0">
          <img
            src="/dijamnti/hero_2.webp"
            alt="Pear-cut diamond split-shank ring in dramatic light"
            className="h-full w-full object-cover object-center scale-[1.02]"
          />
          <motion.div
            style={{ background: heroSpotlight }}
            className="absolute inset-0 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#030304] via-[#030304]/60 to-transparent pointer-events-none" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1520px] px-6 pt-10 lg:px-12 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.28em] text-white/55">
          <span>PLACE VENDÔME ATELIER • MAISON 02</span>
          <span className="hidden sm:inline text-amber-200/80">
            MOVE CURSOR TO ILLUMINATE FACETS
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1520px] px-6 py-16 lg:px-12 my-auto">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.19, 1, 0.22, 1] }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2.5 border border-amber-200/30 bg-black/50 backdrop-blur-md px-4 py-1.5 mb-6">
              <Sparkles size={12} className="text-amber-200" />
              <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-amber-100">
                Interactive Light-Field Edition
              </span>
            </div>

            <h1 className="text-5xl sm:text-7xl lg:text-[5.8rem] font-serif font-light leading-[0.96] tracking-tight">
              Sculpted Light,{' '}
              <span className="block italic text-amber-100">Unbound by Weight.</span>
            </h1>

            <p className="mt-6 max-w-xl text-sm sm:text-base text-white/65 font-light leading-relaxed">
              Move your cursor across the darkness to awaken real-time diamond dispersion—then
              expand our hydraulic couture curtains and 3D gyroscopic vitrines below.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#museum-rail"
                className="inline-flex items-center gap-3 bg-white text-black px-8 py-4 text-[10px] font-mono uppercase tracking-[0.24em] hover:bg-amber-100 transition"
              >
                <span>Open Curtain Gallery</span>
                <ArrowDownRight size={14} />
              </a>
              <a
                href="#licensing"
                className="inline-flex items-center gap-3 border border-white/25 bg-black/55 backdrop-blur-md px-7 py-4 text-[10px] font-mono uppercase tracking-[0.24em] text-white hover:border-white transition"
              >
                <span>Acquire 5-Page Kit — ${agencyPriceNum}</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </motion.div>
        </div>

        {/* INFINITE KINETIC MARQUEE RIBBON */}
        <div className="relative z-10 border-t border-white/10 bg-black/65 backdrop-blur-xl py-3.5 overflow-hidden">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
            className="flex whitespace-nowrap gap-12 text-[10px] font-mono uppercase tracking-[0.32em] text-white/55 w-max"
          >
            {[...Array(2)].map((_, idx) => (
              <div key={idx} className="flex items-center gap-12">
                <span>D-FLAWLESS TYPE IIa</span>
                <span className="text-amber-200">✦</span>
                <span>150MP PHASEONE IQ4 MACRO</span>
                <span className="text-amber-200">✦</span>
                <span>INTERACTIVE 3D GYROSCOPIC GLARE</span>
                <span className="text-amber-200">✦</span>
                <span>ZERO DUPLICATE PLATES</span>
                <span className="text-amber-200">✦</span>
                <span>PLACE VENDÔME HAUTE JOAILLERIE</span>
                <span className="text-amber-200">✦</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 02. HYDRAULIC EXPANDING ACCORDION CURTAIN STAGE (PLATES 12 – 16)    */}
      {/* =================================================================== */}
      <section id="museum-rail" className="py-28 px-6 lg:px-12 mx-auto max-w-[1520px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-amber-200/75">
              02 / Hydraulic Curtain Stage (Plates 12 – 16)
            </p>
            <h2 className="text-4xl sm:text-6xl font-serif font-light text-white mt-3 leading-[1.04]">
              Hover to Unfold Each Silhouette.
            </h2>
          </div>
          <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-white/45">
            Hover Any Vertical Panel • Click Active Panel for 150MP Loupe
          </p>
        </div>

        {/* DESKTOP INTERACTIVE ACCORDION + MOBILE STACK */}
        <div className="flex flex-col lg:flex-row gap-3 lg:h-[620px]">
          {ACCORDION_PIECES.map((piece, idx) => {
            const isOpen = activeCurtain === idx;
            return (
              <div
                key={piece.id}
                onMouseEnter={() => setActiveCurtain(idx)}
                onClick={() => (isOpen ? setSelectedGem(piece) : setActiveCurtain(idx))}
                style={{
                  flex: isOpen ? '4.6 1 0%' : '1 1 0%',
                  transition: 'flex 700ms cubic-bezier(0.19, 1, 0.22, 1)',
                }}
                className="group relative min-h-[300px] lg:min-h-0 overflow-hidden border border-white/15 bg-[#08080C] cursor-pointer"
              >
                <img
                  src={piece.src}
                  alt={piece.title}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ${
                    isOpen ? 'scale-100 brightness-100' : 'scale-110 brightness-50 grayscale-[35%]'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

                {/* TOP INDEX */}
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                  <span className="text-xs font-mono tracking-[0.25em] text-amber-200">
                    {piece.num}
                  </span>
                  {isOpen && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedGem(piece);
                      }}
                      className="flex h-9 w-9 items-center justify-center bg-black/70 border border-white/25 text-white hover:bg-white hover:text-black transition"
                    >
                      <Maximize2 size={14} />
                    </button>
                  )}
                </div>

                {/* COLLAPSED VERTICAL LABEL (DESKTOP) */}
                {!isOpen && (
                  <div className="hidden lg:flex absolute inset-x-0 bottom-8 justify-center">
                    <span className="[writing-mode:vertical-rl] rotate-180 text-xs font-mono uppercase tracking-[0.28em] text-white/75">
                      {piece.title}
                    </span>
                  </div>
                )}

                {/* EXPANDED CAPTION */}
                <div
                  className={`absolute bottom-0 inset-x-0 p-6 sm:p-8 transition-all duration-500 ${
                    isOpen
                      ? 'opacity-100 translate-y-0'
                      : 'lg:opacity-0 lg:translate-y-6 opacity-100'
                  }`}
                >
                  <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-amber-200">
                    {piece.cut}
                  </p>
                  <h3 className="text-2xl sm:text-4xl font-serif font-light text-white mt-1.5">
                    {piece.title}
                  </h3>
                  <p className="mt-2 max-w-lg text-xs sm:text-sm text-white/70 font-light leading-relaxed">
                    {piece.desc}
                  </p>
                  <p className="mt-3 text-[10px] font-mono uppercase tracking-[0.22em] text-white/50">
                    {piece.spec}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 02B. 3D GYROSCOPIC TILT + SPECULAR GLARE GRID (PLATES 17 – 21)      */}
      {/* =================================================================== */}
      <section className="py-20 px-6 lg:px-12 mx-auto max-w-[1520px] border-t border-white/[0.08]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-amber-200/75">
              Interactive 3D Specular Matrix (Plates 17 – 21)
            </p>
            <h2 className="text-3xl sm:text-5xl font-serif font-light text-white mt-3">
              Gyroscopic Light-Reflection Vitrines.
            </h2>
          </div>
          <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-white/45">
            Move Cursor Over Any Card for Real-Time 3D Tilt & Diamond Glare
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {TILT_MASTERPIECES.map((item) => (
            <GyroGlareCard key={item.id} item={item} onInspect={setSelectedGem} />
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 03. 16:9 WIDESCREEN CINEMA (ZERO POSTER DUPLICATION)                */}
      {/* =================================================================== */}
      <DiamondCinemaSection
        badge="03 / Bridal & High-Collar MotionViewport"
        title="Weightless Place Vendôme Cinematography."
        desc="True 16:9 4K/60fps video container with instant URL live preview for Seedance 2.5 and Kling 4.0 reels."
      />

      {/* =================================================================== */}
      {/* 04 & 05. PRIVATE SALON AI + SWISS PRICING ($349 / $1,490 + BUMP)    */}
      {/* =================================================================== */}
      <DiamondCommercialSuite
        maisonTitle="Maison Solenne"
        pageCode="02"
        includeMotionBump={includeMotionBump}
        setIncludeMotionBump={setIncludeMotionBump}
      />

      <DiamondLightbox item={selectedGem} onClose={() => setSelectedGem(null)} />
      <DiamondFloatingNav />
    </div>
  );
}