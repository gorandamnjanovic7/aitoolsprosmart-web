// ============================================================================
// FAJL: src/pages/kits/diamonds/AureliaLuminaMaison.jsx
// STANDALONE KIT 04 OF 05 — URL: /aurelia-lumina-maison
// 2026 APPLE STUDIO PRO DAYLIGHT SILVER-WHITE ARCHITECTURE (Zero Serifs!)
// Palette: Apple Studio Silver (#F5F5F7), Carbon Ink (#0A0A0C) & Rose-Titanium
// Strictly Unique Files: hero_4.webp + 32.webp..41.webp (33 Production Files)
// ============================================================================
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Maximize2,
  RotateCw,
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
// POJEDINAČNI CONFIG SAMO ZA STRANICU 4 (AURELIA LUMINA MAISON)
// ============================================================================
export const DIAMOND_KIT_CONFIG = {
  pageId: 'aurelia_lumina_maison_04',
  standardZipLink: 'https://drive.google.com/your-page-04-standard-349-diamonds-kit-link',
  buyoutZipLink: 'https://drive.google.com/your-page-04-exclusive-1490-diamonds-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-sparkles-of-light-in-the-dark-42646-large.mp4',
  n8nWebhook:
    'https://n8n-production-720dcf20.up.railway.app/webhook/DIAMONDS_Concierge_And_Calendar',
};

const STUDIO_DECK_PLATES = [
  {
    id: 'a32',
    badge: 'Plate 32 • Peach Sapphire',
    src: '/dijamnti/32.webp',
    title: 'Padparadscha Octagon Halo',
    cut: '6.15 ct Step-Cut Sapphire • 18k Gold',
    desc: 'Focus-stacked macro clarity capturing natural water droplets and warm travertine reflections.',
    spec: 'WebP + 4K UHD + 150MP',
  },
  {
    id: 'a33',
    badge: 'Plate 33 • Caustic Pear',
    src: '/dijamnti/33.webp',
    title: 'Split-Shank Pear Solitaire',
    cut: '5.40 ct D-Flawless • Micro-Pavé Chevron',
    desc: 'Crisp cyan and champagne optical dispersion webs across honed stone.',
    spec: 'WebP + 4K UHD + 150MP',
  },
  {
    id: 'a34',
    badge: 'Plate 34 • Titanium Noir',
    src: '/dijamnti/34.webp',
    title: 'Black Diamond & Raw Gold Signet',
    cut: 'Brushed Grade-5 Titanium • 24k Vein',
    desc: 'Modern architectural signet engineered for contemporary men’s jewelry campaigns.',
    spec: 'WebP + 4K UHD + 150MP',
  },
  {
    id: 'a35',
    badge: 'Plate 35 • Dichroic Radiant',
    src: '/dijamnti/35.webp',
    title: 'Optical Prism Radiant Solitaire',
    cut: '7.02 ct Rectangular Radiant • Platinum',
    desc: 'Balanced on a beveled optical glass disc with natural rainbow edge refraction.',
    spec: 'WebP + 4K UHD + 150MP',
  },
  {
    id: 'a36',
    badge: 'Plate 36 • Rose Lariat',
    src: '/dijamnti/36.webp',
    title: 'Riviera Bezel-Station Lariat',
    cut: '18k Rose Gold & Pear Terminus',
    desc: 'Clean architectural shadow geometry designed for minimalist hero banners.',
    spec: 'WebP + 4K UHD + 150MP',
  },
];

const APPLE_BENTO_PLATES = [
  {
    id: 'a37',
    badge: 'Plate 37 • Dual Carbon',
    src: '/dijamnti/37.webp',
    title: 'Rough Octahedron & Brilliant',
    cut: 'Uncut Crystal Beside 4-Prong Solitaire',
    spec: '150MP Master',
    span: 'lg:col-span-5',
  },
  {
    id: 'a38',
    badge: 'Plate 38 • Equilibrium',
    src: '/dijamnti/38.webp',
    title: 'Standing Full-Eternity Band',
    cut: '9.80 ct Shared-Prong Brilliants',
    spec: '150MP Master',
    span: 'lg:col-span-7',
  },
  {
    id: 'a39',
    badge: 'Plate 39 • Rivière Coils',
    src: '/dijamnti/39.webp',
    title: 'Triple Concentric Tennis Suite',
    cut: '48.5 ct Total • 950 Platinum',
    spec: '150MP Master',
    span: 'lg:col-span-7',
  },
  {
    id: 'a40',
    badge: 'Plate 40 • Burmese Ruby',
    src: '/dijamnti/40.webp',
    title: 'Pigeon-Blood Ruby Sunburst',
    cut: '8.25 ct Oval Ruby & Marquise Halo',
    spec: '150MP Master',
    span: 'lg:col-span-5',
  },
  {
    id: 'a41',
    badge: 'Plate 41 • Crown Finale',
    src: '/dijamnti/41.webp',
    title: 'Sovereign Royal Diamond Diadem',
    cut: '72.0 ct Pear-Drop & Brilliant Tiara',
    spec: '21:9 Ultra-Wide 150MP Master',
    span: 'lg:col-span-12',
  },
];

export default function AureliaLuminaMaison() {
  const [deckIdx, setDeckIdx] = useState(0);
  const [includeMotionBump, setIncludeMotionBump] = useState(false);
  const [zoomedItem, setZoomedItem] = useState(null);

  const agencyPriceNum = includeMotionBump ? 548 : 349;
  const activeCard = STUDIO_DECK_PLATES[deckIdx];

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#0A0A0C] font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-rose-500 selection:text-white overflow-x-hidden">
      <Helmet>
        <title>AureliaLuminaMaison — 2026 Studio Pro Daylight Jewelry Kit (04)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <DiamondSubHeader
        brandName="Aurelia Studio Pro"
        pageCode="04"
        accentDot="bg-rose-500"
        lightMode
        navItems={[
          ['3D Card Deck', 'studio-deck'],
          ['Apple Bento', 'studio-bento'],
          ['4K Stream', 'cinema-reel'],
          ['Pricing & Sample', 'licensing'],
        ]}
        agencyPriceNum={agencyPriceNum}
        kitConfig={DIAMOND_KIT_CONFIG}
      />

      {/* 01. APPLE STUDIO DISPLAY DAYLIGHT HERO (hero_4.webp) */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-12 pb-20">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-1.5 text-xs font-semibold text-rose-600 shadow-sm mb-6">
            <Sparkles size={13} />
            <span>Standalone Kit 04 • Clean Daylight Studio Architecture</span>
          </div>

          <h1 className="text-5xl sm:text-7xl lg:text-[5.4rem] font-semibold tracking-[-0.045em] leading-[0.98] text-[#0A0A0C]">
            Ultra-clean daylight luxury. Zero clutter.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-black/60 max-w-2xl mx-auto leading-relaxed">
            Designed in a crisp Apple Studio silver-white aesthetic for modern e-commerce & D2C
            jewelry brands. Includes this React UI + 11 exclusive 150MP scenes (Hero 04 + Plates
            32–41).
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <SpatialButton
              onClick={() => {
                document.getElementById('licensing')?.scrollIntoView({ behavior: 'smooth' });
              }}
              primary
              lightMode
            >
              License Kit 04 — ${agencyPriceNum}
            </SpatialButton>

            <SpatialButton
              href={DIAMOND_KIT_CONFIG.freeSampleLink}
              external
              lightMode
              icon={Download}
            >
              Download Free 150MP Sample + .TXT
            </SpatialButton>
          </div>
        </div>

        {/* STUDIO DISPLAY FLOATING HARDWARE FRAME */}
        <div
          onClick={() =>
            setZoomedItem({
              src: '/dijamnti/hero_4.webp',
              title: 'Fancy Intense Pink Radiant Diamond Ring',
              cut: 'Platinum & 18k Rose Gold • Hero Master 04',
              spec: '150MP + 4K UHD + WebP',
            })
          }
          className="mt-12 group rounded-[34px] bg-white p-3 sm:p-4 shadow-[0_35px_90px_rgba(0,0,0,0.12)] border border-black/[0.08] cursor-zoom-in"
        >
          <div className="relative aspect-[21/9] min-h-[300px] w-full overflow-hidden rounded-[26px] bg-black">
            <img
              src="/dijamnti/hero_4.webp"
              alt="Fancy intense pink radiant diamond ring"
              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute top-5 left-5 rounded-full bg-white/90 backdrop-blur-xl px-4 py-1.5 text-xs font-semibold text-[#0A0A0C]">
              Hero 04 • Fancy Intense Pink Radiant
            </div>
            <div className="absolute bottom-5 right-5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black flex items-center gap-1.5 shadow-lg">
              <Maximize2 size={12} /> Full 150MP Preview
            </div>
          </div>
        </div>
      </section>

      {/* 02. INTERACTIVE 3D SPRING CARD DECK (PLATES 32 – 36) */}
      <section id="studio-deck" className="scroll-mt-28 mx-auto max-w-[1440px] px-4 sm:px-8 py-20">
        <div className="rounded-[36px] bg-white border border-black/[0.07] p-6 sm:p-12 shadow-[0_25px_70px_rgba(0,0,0,0.06)] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 relative h-[340px] sm:h-[440px] flex items-center justify-center">
            {STUDIO_DECK_PLATES.map((card, i) => {
              const offset =
                (i - deckIdx + STUDIO_DECK_PLATES.length) % STUDIO_DECK_PLATES.length;
              if (offset > 3) return null;
              return (
                <motion.div
                  key={card.id}
                  animate={{
                    scale: 1 - offset * 0.05,
                    y: offset * 14,
                    rotate: offset === 0 ? 0 : offset % 2 === 0 ? -2.5 : 2.5,
                    opacity: 1 - offset * 0.2,
                    zIndex: 20 - offset,
                  }}
                  transition={{ type: 'spring', stiffness: 250, damping: 24 }}
                  onClick={() =>
                    offset === 0
                      ? setDeckIdx((p) => (p + 1) % STUDIO_DECK_PLATES.length)
                      : setDeckIdx(i)
                  }
                  className="absolute w-full max-w-[580px] rounded-[26px] bg-[#F5F5F7] p-2.5 shadow-2xl border border-black/10 cursor-pointer select-none"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-black">
                    <img src={card.src} alt={card.title} className="h-full w-full object-cover" />
                    {offset === 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setZoomedItem(card);
                        }}
                        className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black hover:bg-black hover:text-white transition cursor-pointer"
                      >
                        <Maximize2 size={14} />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="lg:col-span-5 space-y-5">
            <span className="inline-block rounded-full bg-rose-500/10 px-3.5 py-1 text-xs font-semibold text-rose-600">
              {activeCard.badge}
            </span>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeCard.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.035em] text-[#0A0A0C]">
                  {activeCard.title}
                </h2>
                <div className="text-xs font-semibold text-black/50">{activeCard.cut}</div>
                <p className="text-sm text-black/65 leading-relaxed">{activeCard.desc}</p>
              </motion.div>
            </AnimatePresence>

            <div className="pt-3 flex flex-wrap items-center gap-2.5">
              <SpatialButton
                onClick={() => setDeckIdx((p) => (p + 1) % STUDIO_DECK_PLATES.length)}
                primary
                lightMode
                icon={RotateCw}
              >
                Next Card ({deckIdx + 1}/5)
              </SpatialButton>
              <button
                type="button"
                onClick={() =>
                  setDeckIdx(
                    (p) => (p - 1 + STUDIO_DECK_PLATES.length) % STUDIO_DECK_PLATES.length
                  )
                }
                className="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-black hover:bg-black hover:text-white transition cursor-pointer"
              >
                <ArrowLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => setDeckIdx((p) => (p + 1) % STUDIO_DECK_PLATES.length)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-black hover:bg-black hover:text-white transition cursor-pointer"
              >
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 03. APPLE STORE BENTO GRID (PLATES 37 – 41) */}
      <section id="studio-bento" className="scroll-mt-28 mx-auto max-w-[1440px] px-4 sm:px-8 py-16">
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">
            Kit 04 Bento Showcase • Plates 37 – 41
          </span>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[#0A0A0C] mt-2">
            Precision studio framing. Zero duplicates.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {APPLE_BENTO_PLATES.map((item) => (
            <div key={item.id} className={item.span}>
              <SpotlightBentoCard
                lightMode
                glowColor="rgba(244,63,94,0.35)"
                onClick={() => setZoomedItem(item)}
                className="h-full cursor-pointer"
              >
                <div className="p-3">
                  <div
                    className={`${
                      item.span === 'lg:col-span-12' ? 'aspect-[21/9]' : 'aspect-[16/10]'
                    } w-full overflow-hidden rounded-[20px] bg-black relative`}
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-3.5 left-3.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-black">
                      {item.badge}
                    </span>
                  </div>
                  <div className="px-3 pt-4 pb-2 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium text-black/50">{item.cut}</div>
                      <h3 className="text-xl font-semibold tracking-[-0.025em] text-[#0A0A0C]">
                        {item.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-black/[0.05] px-3 py-1 text-xs font-semibold text-black/75 shrink-0">
                      {item.spec}
                    </span>
                  </div>
                </div>
              </SpotlightBentoCard>
            </div>
          ))}
        </div>
      </section>

      <DiamondCinemaSection
        badge="16:9 4K Studio Motion Engine"
        title="Plug in your widescreen campaign film."
        lightMode
        kitConfig={DIAMOND_KIT_CONFIG}
      />

      <DiamondCommercialSuite
        maisonTitle="Aurelia Lumina Maison"
        pageCode="04"
        kitConfig={DIAMOND_KIT_CONFIG}
        lightMode
        includeMotionBump={includeMotionBump}
        setIncludeMotionBump={setIncludeMotionBump}
      />

      <DiamondLightbox
        item={zoomedItem}
        onClose={() => setZoomedItem(null)}
        sampleLink={DIAMOND_KIT_CONFIG.freeSampleLink}
      />
      <DiamondFloatingNav />
    </div>
  );
}