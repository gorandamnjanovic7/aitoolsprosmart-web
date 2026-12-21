// ============================================================================
// FAJL: C:/goranov-sajt/frontend/src/web/HomeShowcaseSpotlight.jsx
// NAMENA: Animirana 60fps Flagship sekcija na vrhu HomePage-a (Satovi, Vile, Nakit)
// ============================================================================
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import {
  Watch,
  Building2,
  Diamond,
  Anchor,
  Plane,
  Utensils,
  ArrowUpRight,
  Sparkles,
  Layers,
  ShieldCheck,
  Cpu
} from 'lucide-react';
import { trackQuickLaunchClick } from '../utils/v10Analytics';

const SPOTLIGHT_PORTALS = [
  {
    id: 'watches',
    code: 'PORTAL 01 // 60FPS LIVE',
    category: 'HAUTE HORLOGERIE',
    title: 'Swiss Chronograph Exploded Site',
    subtitle: '603 WebP Frames • 3 Watch Calibres • Interactive Scroll Disassembly',
    price: 'From $490',
    isExternalLive: true,
    directUrl: '/web/watches/index.html',
    btnLabel: 'Launch Watches Site',
    images: [
      '/web/watches/preview.webp',
      '/web/watches/frames/watch1/frame_0201.webp',
      '/vertikal_1.webp'
    ],
    icon: Watch,
    glow: 'from-amber-500/30 via-orange-500/10 to-transparent',
    borderHover: 'hover:border-amber-400',
    badgeClass: 'bg-emerald-400 text-slate-950',
    accentText: 'text-amber-300'
  },
  {
    id: 'villas',
    code: 'PORTAL 02 // 60FPS LIVE',
    category: 'ULTRA-PRIME REAL ESTATE',
    title: 'Signature Architectural Villas Site',
    subtitle: 'Multi-Estate Sanctuary Routes • VIP Viewing Concierge • 4K & 150MP',
    price: 'From $490',
    isExternalLive: true,
    directUrl: '/web/villas/index.html',
    btnLabel: 'Launch Villas Site',
    images: [
      '/web/villas/preview.webp',
      '/web/villas/villas/hero_5.webp',
      '/web/villas/villas/hero_1.webp'
    ],
    icon: Building2,
    glow: 'from-emerald-500/30 via-cyan-500/10 to-transparent',
    borderHover: 'hover:border-emerald-400',
    badgeClass: 'bg-emerald-400 text-slate-950',
    accentText: 'text-emerald-300'
  },
  {
    id: 'jewelry',
    code: 'PORTAL 03 // 60FPS LIVE',
    category: 'LEVITATING HIGH JEWELRY',
    title: 'Maison Lumière Diamond Portal',
    subtitle: '603 WebP Frames • 3 Maison Collections • Scroll Gemstone Levitation',
    price: 'From $490',
    isExternalLive: true,
    directUrl: '/web/jewelry/index.html',
    btnLabel: 'Launch Jewelry Site',
    images: [
      '/web/jewelry/preview.webp',
      '/web/jewelry/frames/jewelry2/frame_0100.webp',
      '/web/jewelry/gallery/10.webp'
    ],
    icon: Diamond,
    glow: 'from-fuchsia-500/30 via-rose-500/15 to-transparent',
    borderHover: 'hover:border-fuchsia-400',
    badgeClass: 'bg-emerald-400 text-slate-950',
    accentText: 'text-fuchsia-300'
  },
  {
    id: 'superyachts',
    code: 'PORTAL 04 // 60FPS LIVE',
    category: 'SUPERYACHTS • 5 PORTALS',
    title: 'Superyachts 60FPS Fleet (5 Portals)',
    subtitle: '1,205 WebP 60fps Frames • 67 High-Res Visuals • 5 Scroll-Exploded Vessels',
    price: 'From $490',
    isExternalLive: true,
    directUrl: '/web/superyachts/index.html',
    btnLabel: 'Launch 60FPS Live Demo',
    images: [
      '/web/superyachts/preview.webp',
      '/web/superyachts/preview-2.webp',
      '/web/superyachts/gallery/aura-twilight/img_08.webp'
    ],
    icon: Anchor,
    glow: 'from-sky-500/30 via-blue-500/15 to-transparent',
    borderHover: 'hover:border-sky-400',
    badgeClass: 'bg-emerald-400 text-slate-950',
    accentText: 'text-sky-300'
  },
  {
    id: 'aviation',
    code: 'PORTAL 05 // 60FPS LIVE',
    category: 'PRIVATE AVIATION • 4 PORTALS',
    title: 'Private Aviation 60FPS Fleet (4 Portals)',
    subtitle: '603 WebP 60fps Frames • 63 Sunlit Visuals • Sapphire, Emerald & Aurum Jets',
    price: 'From $490',
    isExternalLive: true,
    directUrl: '/web/aviation/index.html',
    btnLabel: 'Launch Aviation Fleet',
    images: [
      '/web/aviation/preview.webp',
      '/web/aviation/frames/aurum/0095.webp',
      '/web/aviation/frames/atelier/0095.webp'
    ],
    icon: Plane,
    glow: 'from-amber-400/25 via-sky-400/15 to-transparent',
    borderHover: 'hover:border-sky-300',
    badgeClass: 'bg-emerald-400 text-slate-950',
    accentText: 'text-sky-200'
  },
  {
    id: 'restaurants',
    code: 'PORTAL 06 // 60FPS LIVE',
    category: 'RESTAURANTS • 10 PORTALS',
    title: 'Sunlit Luxury Restaurants (10 Portals)',
    subtitle: '10 Bespoke Light-Luxury Sanctuaries • 6 Drone 60FPS Heroes + 4 Cinema Sliders',
    price: '$490 / $1,490',
    isExternalLive: true,
    directUrl: '/web/restaurants/index.html',
    btnLabel: 'Launch 10-Portal Hub',
    images: [
      '/web/restaurants/preview.webp',
      '/web/restaurants/thumbs/portal-02.webp',
      '/web/restaurants/thumbs/portal-04.webp'
    ],
    icon: Utensils,
    glow: 'from-amber-300/25 via-emerald-400/15 to-transparent',
    borderHover: 'hover:border-amber-300',
    badgeClass: 'bg-emerald-400 text-slate-950',
    accentText: 'text-amber-200'
  }
];

// eslint-disable-next-line no-unused-vars
const PortalPreviewMedia = ({ sources, title, Icon, glow }) => {
  const [imgIdx, setImgIdx] = useState(0);
  const [failedAll, setFailedAll] = useState(false);

  return (
    <div className={`relative w-full h-full bg-gradient-to-br ${glow} bg-[#090d16] overflow-hidden`}>
      {!failedAll && sources && sources.length > 0 ? (
        <img
          src={sources[imgIdx]}
          alt={title}
          onError={() => {
            if (imgIdx < sources.length - 1) {
              setImgIdx((prev) => prev + 1);
            } else {
              setFailedAll(true);
            }
          }}
          className="w-full h-full object-cover object-center opacity-90 group-hover:scale-110 group-hover:opacity-100 transition-all duration-700"
        />
      ) : (
        /* Luksuzni animirani 3D dijamantski fallback dok slika Nakita ne bude eksportovana */
        <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute w-44 h-44 rounded-full bg-fuchsia-500/20 blur-2xl animate-pulse" />
          <motion.div
            animate={{ rotateY: [0, 180, 360], y: [0, -6, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="relative z-10 p-5 rounded-3xl bg-black/60 border border-fuchsia-400/40 shadow-[0_0_40px_rgba(217,70,239,0.35)]"
          >
            <Icon className="w-12 h-12 text-fuchsia-300" />
          </motion.div>
          <span className="relative z-10 mt-3 text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-fuchsia-200/80">
            150MP GEMSTONE VAULT
          </span>
        </div>
      )}

      {/* Svetlosni "shimmer" prelaz preko slike na hover */}
      <div className="v10-shine-sweep pointer-events-none absolute inset-0" />

      {/* Tamni donji prelaz za čitljivost teksta */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-[#0b0f17]/30 to-transparent" />
    </div>
  );
};

export default function HomeShowcaseSpotlight() {
  return (
    <section id="interactive-showcases" className="scroll-mt-24 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-14 pb-6 relative z-20">
      <style>{`
        @keyframes v10ScanLine {
          0% { transform: translateY(-100%); opacity: 0; }
          30% { opacity: 0.65; }
          100% { transform: translateY(320px); opacity: 0; }
        }
        .v10-card-scan {
          animation: v10ScanLine 4.2s linear infinite;
        }
        .group:hover .v10-shine-sweep {
          background: linear-gradient(
            115deg,
            transparent 20%,
            rgba(255, 255, 255, 0.16) 48%,
            transparent 75%
          );
          animation: v10SweepMove 1.1s ease forwards;
        }
        @keyframes v10SweepMove {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(120%); }
        }
      `}</style>

      {/* Pozadinski narandžasto-zlatni sjaj */}
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[820px] h-[260px] bg-gradient-to-r from-orange-600/15 via-amber-500/15 to-fuchsia-600/15 blur-[120px] rounded-full" />

      {/* ZAGLAVLJE SEKCIJE */}
      <div className="relative rounded-3xl bg-[#0d121b] border-2 border-orange-500/40 p-4 sm:p-9 shadow-[0_30px_90px_rgba(0,0,0,0.9)] overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-6 sm:mb-8 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/15 border border-orange-400/40 text-amber-300 text-[12px] sm:text-[11px] font-black uppercase tracking-[0.14em] sm:tracking-[0.2em] mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              6 VERTICALS • 22 LIVE 60FPS STANDALONE WEBSITES
            </div>

            <h2 className="max-[768px]:text-[clamp(1.6rem,5.8vw,2.4rem)] max-[768px]:leading-[1.15] sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-white sm:leading-[1.06]">
              Interactive 60fps{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-amber-500">
                Luxury Web Portals
              </span>
            </h2>

            <p className="mt-3 text-[14px] sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Launch our standalone multi-page luxury websites directly below. Includes full React + Vite source code, static zero-server build, 600–1,205+ WebP scroll frames, and 100% watermark-free 4K/150MP visuals — ready for your brand or agency clients.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 w-full lg:w-auto">
            <Link
              to="/ui-ux/showcases"
              className="w-full lg:w-auto min-h-[48px] px-5 sm:px-6 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black text-[14px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] hover:brightness-110 transition-all shadow-[0_0_30px_rgba(249,115,22,0.4)] inline-flex items-center justify-center gap-2"
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>All Portals, Specs &amp; Pricing ($490+)</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>

        {/* 6 ANIMIRANE KARTICE: SATOVI, VILE, NAKIT, SUPERJAHTE, AVIJACIJA, RESTORANI */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {SPOTLIGHT_PORTALS.map((portal, index) => {
            const Icon = portal.icon;

            return (
              <motion.div
                key={portal.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.12 }}
                whileHover={{ y: -7 }}
                className={`group relative rounded-2xl bg-[#121822] border border-white/15 ${portal.borderHover} transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-[0_18px_45px_rgba(0,0,0,0.8)]`}
              >
                {/* Gornja HUD filmska lajsna */}
                <div>
                  <div className="h-9 px-3.5 bg-[#090d14] border-b border-white/10 flex items-center justify-between text-[10px] font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-orange-500" />
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className={`ml-1.5 font-bold tracking-wider ${portal.accentText}`}>
                        {portal.code}
                      </span>
                    </div>
                    <span className="font-black text-white bg-white/10 px-2 py-0.5 rounded text-[9px] tracking-wider">
                      {portal.price}
                    </span>
                  </div>

                  {/* Slika sa laserskim skenom i zumom */}
                  <div className="relative h-56 w-full overflow-hidden">
                    <PortalPreviewMedia
                      sources={portal.images}
                      title={portal.title}
                      Icon={Icon}
                      glow={portal.glow}
                    />

                    {/* Tanka laserska linija koja klizi preko slike */}
                    <div className="v10-card-scan pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300/80 to-transparent" />

                    {/* Gornji bedževi na slici */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <div className="p-2 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-amber-300">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${portal.badgeClass}`}>
                        {portal.category}
                      </span>
                    </div>

                    {/* Naslov preko dna slike */}
                    <div className="absolute bottom-3 left-4 right-4">
                      <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white group-hover:text-amber-300 transition-colors leading-tight">
                        {portal.title}
                      </h3>
                    </div>
                  </div>

                  {/* Kratak opis */}
                  <div className="p-4 pb-3">
                    <p className="text-[14px] sm:text-xs text-slate-300 leading-relaxed">
                      {portal.subtitle}
                    </p>
                  </div>
                </div>

                {/* DUGMAD ZA DIREKTAN ULAZ NA SAJT + CENOVNIK */}
                <div className="p-4 pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-2">
                  {portal.isExternalLive ? (
                    <a
                      href={portal.directUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackQuickLaunchClick({
                          source: 'home_60fps_spotlight',
                          label: portal.btnLabel,
                          destination: portal.directUrl,
                          category: 'launch_live_portal',
                        })
                      }
                      className="w-full sm:flex-1 min-h-[48px] sm:min-h-0 py-3 px-4 sm:px-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest hover:brightness-110 transition-all inline-flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(249,115,22,0.3)]"
                    >
                      <span>{portal.btnLabel}</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </a>
                  ) : (
                    <Link
                      to={portal.directUrl}
                      onClick={() =>
                        trackQuickLaunchClick({
                          source: 'home_60fps_spotlight',
                          label: portal.btnLabel,
                          destination: portal.directUrl,
                          category: 'launch_live_portal',
                        })
                      }
                      className="w-full sm:flex-1 min-h-[48px] sm:min-h-0 py-3 px-4 sm:px-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black text-[14px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest hover:brightness-110 transition-all inline-flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(249,115,22,0.3)]"
                    >
                      <span>{portal.btnLabel}</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </Link>
                  )}

                  <Link
                    to="/ui-ux/showcases#pricing-packages"
                    className="w-full sm:w-auto min-h-[48px] sm:min-h-0 py-3 px-4 sm:px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-[14px] sm:text-[10px] font-black uppercase tracking-wider text-amber-300 hover:text-white transition-all flex items-center justify-center shrink-0"
                  >
                    Order
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Donja info traka za kupce */}
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              Agency Source Code ($490)
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-orange-400" />
              Turnkey Brand Setup ($990)
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Bespoke 3D + Exclusive Buyout ($1,990)
            </span>
          </div>

          <Link
            to="/ui-ux/showcases"
            className="text-amber-300 hover:text-orange-400 underline underline-offset-4 font-black"
          >
            See Full Deliverables &amp; Order Steps →
          </Link>
        </div>
      </div>
    </section>
  );
}
