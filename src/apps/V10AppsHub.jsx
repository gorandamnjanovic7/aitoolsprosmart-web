import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, Box, Briefcase, Crown, FileText, Film, Layers, Mail,
  ShieldCheck, Sparkles, Utensils, Vault, Wand2
} from 'lucide-react';
import { V10StudioShell, B2B_SUPPORT_EMAIL } from './shared/V10StudioShell';
import { useV10AppEntitlement } from './shared/useV10AppEntitlement';

const SUITE_PRODUCTS = {
  pro: {
    paketId: 'v10-enterprise-apps-suite-pro',
    productName: 'V10 Enterprise Browser Suite — All 8 Studio Apps Pro License',
    shortTitle: 'All-Apps Studio Pro',
    price: 1490,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Unlocks ALL 5 new flagship B2B studios + 3D Product Studio Pro',
      'Unlimited unwatermarked 4K sRGB, WebM, HTML/ZIP & Vector PDF exports',
      'Zero recurring SaaS subscription fees — perpetual studio license',
      'Commercial client production & delivery rights worldwide',
    ],
  },
  whitelabel: {
    paketId: 'v10-enterprise-apps-suite-whitelabel',
    productName: 'V10 Enterprise Browser Suite — Agency White-Label Master Source Buyout',
    shortTitle: 'Full Suite White-Label Source',
    price: 4900,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite source code for the entire V10 Browser Suite',
      'Rebrand & deploy under your own agency domain with unlimited seats',
      'Full commercial resale & client white-label licensing rights',
      'Direct white-glove engineering handoff via info@aitoolsprosmart.com',
    ],
  },
};

const SUITE_APPS = [
  {
    id: 'mockup-composer',
    title: 'V10 · Billboard & Perspective Mockup Studio',
    category: 'Visual & 3D',
    path: '/apps/mockup-composer',
    image: '/og/og-mockup-composer.jpg',
    icon: Layers,
    badge: 'NEW',
    price: '$390 Pro / $1,690 White-Label',
    summary: 'HTML5 Canvas 4-corner perspective homography + curved billboard arch warp, glass specular sheen, ambient shadow blending, sRGB PNG/WebP export & .JSON projects.',
    highlights: ['4-Corner Homography Mesh', 'Curved Arch Warp', 'Clean sRGB 4K Export'],
  },
  {
    id: 'scroll-engine-studio',
    title: 'V10 · 60FPS Scroll-Website Builder',
    category: 'Web & Motion',
    path: '/apps/scroll-engine-studio',
    image: '/og/og-scroll-engine-studio.jpg',
    icon: Film,
    badge: 'NEW',
    price: '$590 Pro / $2,290 White-Label',
    summary: 'Browser video-to-Canvas WebP frame extractor (60–150 frames), 0–100% scroll callout editor, Sunlit Luxury vs. Obsidian themes, live 60FPS Lerp preview & white-label HTML/ZIP bundle export.',
    highlights: ['60–150 WebP Extractor', '60FPS Lerp Preview', 'Standalone HTML / ZIP'],
  },
  {
    id: 'asset-cleanroom',
    title: 'V10 · Studio Cleanroom & Batch Aspect Converter',
    category: 'Visual & 3D',
    path: '/apps/asset-cleanroom',
    image: '/og/og-asset-cleanroom.jpg',
    icon: Wand2,
    badge: 'NEW',
    price: '$349 Pro / $1,490 White-Label',
    summary: 'Drag-and-drop batch image & video converter to exact 16:9, 21:9, 9:16, or 1:1 (Smart Crop, Frosted Ambient Blur Fill, Studio Matte Frame) with 100% EXIF/AI metadata stripping & ZIP download.',
    highlights: ['16:9 · 21:9 · 9:16 · 1:1', 'EXIF & AI Tag Strip', 'Batch Rename + ZIP'],
  },
  {
    id: 'culinary-studio',
    title: 'V10 · Michelin Culinary & Hospitality Menu Studio',
    category: 'Hospitality & Sales',
    path: '/apps/culinary-studio',
    image: '/og/og-culinary-studio.jpg',
    icon: Utensils,
    badge: 'NEW',
    price: '$390 Pro / $1,690 White-Label',
    summary: 'Multi-course tasting menu & sommelier pairing builder for fine dining, hotels & superyachts — dish photo uploads, 3 luxury palettes, 6 languages (EN/FR/IT/DE/ES/SR), live QR mobile preview & vector PDF.',
    highlights: ['6-Language Switcher', 'Live QR Mobile Preview', 'Print-Ready Vector PDF'],
  },
  {
    id: 'agency-pitch-deck',
    title: 'V10 · Executive B2B Proposal, ROI & License Studio',
    category: 'Hospitality & Sales',
    path: '/apps/agency-pitch-deck',
    image: '/og/og-agency-pitch-deck.jpg',
    icon: Briefcase,
    badge: 'NEW',
    price: '$390 Pro / $1,690 White-Label',
    summary: 'Interactive agency proposal, commercial IP license & ROI calculator with itemized deliverables, visual moodboard grid, .JSON brief save/reopen, and executive vector PDF export.',
    highlights: ['Live ROI & Payback Model', 'Moodboard Grid', 'Proposal + License PDF'],
  },
  {
    id: 'product-3d-studio',
    title: 'V10 · 3D Product Studio',
    category: 'Visual & 3D',
    path: '/apps/product-3d-studio',
    image: '/og/og-product-3d-studio.jpg',
    icon: Box,
    badge: 'FLAGSHIP',
    price: '$790 Pro / $2,490 White-Label',
    summary: 'Interactive Three.js PBR product studio with 15 luxury 3D models, 2D Photo-to-3D Hero engine & .GLB import, 4K PNG cutouts, deterministic 360° 1080p 60FPS turntable video, and embeddable storefront configurators.',
    highlights: ['15 Luxury 3D Models', '2D Photo → 3D Hero', '360° 60FPS & .GLB'],
  },
  {
    id: 'client-vault',
    title: 'V10 · Client Proofing Vault',
    category: 'Client Ops',
    path: '/apps/client-vault',
    image: '/og/og-ui-ux-vault.jpg',
    icon: Vault,
    badge: 'LIVE',
    price: 'Agency Portal',
    summary: 'Branded client proofing rooms with pinned annotations, approval sign-off, version tracking, and gated commercial delivery links.',
    highlights: ['Client Review Rooms', 'Pinned Proof Notes', 'Secure Asset Delivery'],
  },
  {
    id: 'pdf-translator',
    title: 'V10 · Neural PDF Translator',
    category: 'Client Ops',
    path: '/apps/pdf',
    image: '/og/og-pdf-translator.webp?v=v10prism',
    icon: FileText,
    badge: '160+ AI',
    price: '$399 (5 Pages Free)',
    summary: 'Translate technical manuals, books, and luxury catalogs up to 1,000 pages while preserving exact page geometry, tables, typography, and illustrations.',
    summaryEmphasis: ' Not Google Translate — True Neural AI Translation across 160+ languages, from any language to any language.',
    highlights: ['160+ Languages · Any-to-Any AI', 'Up to 1,000 Pages', '100% Intact Layout'],
  },
];

const CATEGORIES = ['All', 'Visual & 3D', 'Web & Motion', 'Hospitality & Sales', 'Client Ops'];

export default function V10AppsHub() {
  const [category, setCategory] = useState('All');
  const entitlement = useV10AppEntitlement('apps-suite', [
    SUITE_PRODUCTS.pro.paketId,
    SUITE_PRODUCTS.whitelabel.paketId,
  ]);

  const filtered = category === 'All' ? SUITE_APPS : SUITE_APPS.filter((a) => a.category === category);

  return (
    <V10StudioShell
      appName="V10 · Enterprise Browser Application Suite"
      appSubtitle="8 Zero-Server Client-Side B2B Production Studios"
      appPath="/apps"
      metaTitle="V10 Enterprise Browser Applications Suite | AI Tools Pro Smart"
      metaDescription="Launch 8 production-grade B2B browser studios: Billboard Perspective Mockup Studio, 60FPS Scroll-Website Builder, Studio Cleanroom, Michelin Culinary Studio, Executive Proposal & ROI Studio, 3D Product Studio, Client Vault & Neural PDF Translator."
      ogImage="/og/og-apps-suite.jpg"
      accentClass="from-emerald-400 to-amber-400"
      products={SUITE_PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal }) => (
        <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#131b2b_0%,#07090e_60%)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            {/* Hero Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isAdmin ? 'Admin Master Access · All 8 Studios Unlocked' : '100% Browser-Native · Zero Cloud Upload · One-Time Buyout'}</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.06]">
                  V10 Enterprise Browser <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-emerald-400">Production Suite</span>
                </h1>
                <p className="text-sm sm:text-base text-zinc-400 mt-3 leading-relaxed">
                  Eight self-contained, code-split B2B creative & agency operations studios running natively in your browser — with instant interactive demo access, Admin Master unlock, and full white-label source buyouts.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={openLicenseModal}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>{isProUnlocked ? 'Suite License Details' : 'All-Apps Suite Pro · $1,490'}</span>
                </button>
                <a
                  href={`mailto:${B2B_SUPPORT_EMAIL}?subject=${encodeURIComponent('V10 Enterprise Browser Suite — B2B White-Label Inquiry')}`}
                  className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs flex items-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4 text-emerald-400" />
                  <span>{B2B_SUPPORT_EMAIL}</span>
                </a>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-6">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      category === cat
                        ? 'bg-emerald-400 text-black shadow-lg'
                        : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Isolated Lazy Chunks · 100% Client-Side Privacy</span>
              </div>
            </div>

            {/* App Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((app) => {
                const Icon = app.icon;
                return (
                  <Link
                    key={app.id}
                    to={app.path}
                    className="group rounded-2xl border border-white/10 bg-[#0d1119]/90 hover:border-amber-400/60 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-[0_18px_50px_rgba(0,0,0,0.5)]"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-black">
                      <img
                        src={app.image}
                        alt={app.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d1119] via-transparent to-black/30" />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="p-2 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-amber-400">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-[10px] font-bold text-zinc-200 uppercase tracking-wider">
                          {app.category}
                        </span>
                      </div>
                      <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-emerald-400 text-black text-[10px] font-black uppercase tracking-wider">
                        {app.badge}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <h2 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors leading-snug">
                        {app.title}
                      </h2>
                      <p className="text-xs text-zinc-400 mt-2 leading-relaxed flex-1">
                        {app.summary}
                        {app.summaryEmphasis && (
                          <strong className="font-bold text-amber-200">{app.summaryEmphasis}</strong>
                        )}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {app.highlights.map((h) => (
                          <span key={h} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-semibold text-zinc-300">
                            {h}
                          </span>
                        ))}
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-amber-300">{app.price}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-emerald-400 group-hover:translate-x-0.5 transition-transform">
                          Launch Studio <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </V10StudioShell>
  );
}
