import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, BarChart3, BookOpen, Box, Briefcase, Building2, Check, Crown,
  FileSignature, FileText, Film, Fingerprint, Globe2, Layers, Lock, Mail,
  Megaphone, Printer, ScanSearch, ShieldCheck, SlidersHorizontal, Sparkles,
  Target, Utensils, Vault, Wand2
} from 'lucide-react';
import { V10StudioShell, B2B_SUPPORT_EMAIL } from './shared/V10StudioShell';
import { useV10AppEntitlement } from './shared/useV10AppEntitlement';

const SUITE_PRODUCTS = {
  pro: {
    paketId: 'v10-enterprise-apps-suite-pro',
    productName: 'V10 Enterprise Browser Suite — All 19 Studio Apps Pro License',
    shortTitle: 'All 19 Studios Pro Bundle',
    price: 2490,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Unlocks ALL 19 zero-server B2B Production & Agency Ops studios',
      'Unlimited unwatermarked 4K sRGB, 18-Format Ad ZIPs, 16-Market Campaigns, SOW & Vector PDFs',
      'Zero recurring SaaS subscription fees — perpetual commercial studio license',
      'Worldwide B2B agency client production & white-glove delivery rights',
    ],
  },
  whitelabel: {
    paketId: 'v10-enterprise-apps-suite-whitelabel',
    productName: 'V10 Enterprise Browser Suite — Full 19-Studio White-Label Source Buyout',
    shortTitle: 'Full 19-Studio Source Buyout',
    price: 7900,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Complete React/Vite source code for all 19 V10 Browser Production & Agency Ops Studios',
      'Rebrand & deploy under your own agency domain with unlimited client seats',
      'Full commercial resale, SaaS embedding & client white-label licensing rights',
      'Direct white-glove engineering handoff via info@aitoolsprosmart.com',
    ],
  },
  retainerMonthly: {
    paketId: 'v10-agency-retainer-monthly',
    productName: 'V10 White-Label Agency All-Access Portal Pass — Monthly Retainer ($199/mo)',
    shortTitle: 'Agency All-Access Retainer',
    price: 199,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Instant White-Label Agency Header unlock across all 19 zero-server B2B studios',
      'Custom Agency Name, Logo & Brand Accent Color on every client-facing Vector PDF & .ZIP',
      'Includes Scope Gatekeeper, Onboarding Validator, Retainer ROI, IP Dossier, 16-Market Localizer & SOW Architect',
      'Cancel anytime — priority B2B support via info@aitoolsprosmart.com',
    ],
  },
  retainerAnnual: {
    paketId: 'v10-agency-whitelabel-annual',
    productName: 'V10 White-Label Agency Suite — Annual All-Access Portal Pass ($1,490/yr)',
    shortTitle: 'White-Label Agency Suite Annual',
    price: 1490,
    licenseTier: 'enterprise',
    zipLink: '',
    features: [
      'Full 12-month White-Label Agency Portal Pass across all 19 studios (Save $898/yr)',
      'Unbranded Boardroom ROI PDFs, Signed IP Clearance Dossiers, Change Orders & SOW Contracts',
      'Unlimited client deliverables, zero API fees, 100% browser-side privacy',
      'Dedicated agency onboarding & custom domain consultation',
    ],
  },
};

const SUITE_APPS = [
  {
    id: 'scope-gatekeeper',
    title: 'V10 · Scope Creep & Change-Order Gatekeeper',
    category: 'Agency Ops & Retainer',
    path: '/apps/scope-gatekeeper',
    image: '/og/og-scope-gatekeeper.webp',
    icon: Lock,
    badge: 'NEW OPS',
    price: '$490 Pro / $1,890 White-Label',
    summary: 'Visual Revision Token Tracker with automatic OUT-OF-SCOPE LOCK ACTIVE badge, itemized In-Scope vs. Billable Out-of-Scope calculator, Rush Turnaround Multipliers (1.0x–2.0x), multi-currency (USD/EUR/GBP/CHF), client digital approval block & Change-Order Vector PDF.',
    highlights: ['Revision Token Lock', 'Rush 1.0x–2.0x SLA', 'Change-Order Vector PDF'],
  },
  {
    id: 'onboarding-validator',
    title: 'V10 · Smart Client Onboarding & Asset Validator',
    category: 'Agency Ops & Retainer',
    path: '/apps/onboarding-validator',
    image: '/og/og-onboarding-validator.webp',
    icon: ScanSearch,
    badge: 'NEW OPS',
    price: '$490 Pro / $1,890 White-Label',
    summary: 'Drag-and-drop client intake gate verifying 300 DPI print readiness, PNG/SVG alpha transparency, aspect ratio & EXIF metadata live in-browser — auto-grading VERIFIED MASTER / WARNING / REJECTED with brand HEX/RGB/CMYK extraction & 1-Click Intake .ZIP + Cert PDF.',
    highlights: ['300 DPI & Alpha Gate', 'HEX/RGB/CMYK Extractor', 'Validated Intake .ZIP + PDF'],
  },
  {
    id: 'retainer-roi-studio',
    title: 'V10 · Executive Retainer ROI & CSV Report Studio',
    category: 'Agency Ops & Retainer',
    path: '/apps/retainer-roi-studio',
    image: '/og/og-retainer-roi-studio.webp',
    icon: BarChart3,
    badge: 'NEW OPS',
    price: '$490 Pro / $1,890 White-Label',
    summary: '100% client-side CSV/JSON parser auto-mapping Meta, Google, LinkedIn & Shopify exports into live Blended ROAS, CPA/CPL, CTR & MoM Lift KPIs, executive charts, Top Performing Creative Winners strip, Next-Month Scaling Simulator & Boardroom Monthly Vector PDF.',
    highlights: ['Meta/Google/Shopify CSV', 'Scaling ROI Simulator', 'Boardroom Vector PDF'],
  },
  {
    id: 'ip-clearance-dossier',
    title: 'V10 · IP, AI-Metadata & Brand-Safety Clearance Dossier',
    category: 'Agency Ops & Retainer',
    path: '/apps/ip-clearance-dossier',
    image: '/og/og-ip-clearance-dossier.webp',
    icon: Fingerprint,
    badge: 'NEW OPS',
    price: '$590 Pro / $1,990 White-Label',
    summary: 'Batch campaign binary auditor detecting residual EXIF, PNG tEXt/iTXt & AI prompt/workflow chunks, computing genuine Web Crypto SHA-256 hashes, 1-click clean sRGB sanitization, commercial IP transfer manifest & Signed Clearance Dossier PDF + Sanitized .ZIP.',
    highlights: ['Web Crypto SHA-256', 'EXIF / AI Chunk Scanner', 'Signed IP PDF + Clean ZIP'],
  },
  {
    id: 'campaign-localizer',
    title: 'V10 · Multi-Market Campaign Localizer & Layout Stress-Tester',
    category: 'Agency Ops & Retainer',
    path: '/apps/campaign-localizer',
    image: '/og/og-campaign-localizer.webp',
    icon: Globe2,
    badge: 'NEW OPS',
    price: '$590 Pro / $1,990 White-Label',
    summary: 'Render campaign artwork & copy simultaneously across 16 global markets (EN-US, UK, DE, FR, IT, ES, NL, CH, AE-AR RTL, JP, CN, KR, PT-BR, PL, SE, SR) with +30%–45% overflow stress detection, currency converter, 16-Banner .ZIP & Localization QA Vector PDF.',
    highlights: ['16 Markets + Arabic RTL', 'Overflow Stress Meter', '16-Banner .ZIP + QA PDF'],
  },
  {
    id: 'sow-profit-architect',
    title: 'V10 · Agency Profit Guard & SOW Contract Architect',
    category: 'Agency Ops & Retainer',
    path: '/apps/sow-profit-architect',
    image: '/og/og-sow-profit-architect.webp',
    icon: FileSignature,
    badge: 'NEW OPS',
    price: '$590 Pro / $1,990 White-Label',
    summary: 'True agency margin calculator across team roles, internal cost, overhead % & 40%–75% net profit guard with live underpricing alerts, Rush/IP/Source/Exclusivity multipliers, 50/30/20 milestones, 5 protective legal clauses & Ready-to-Sign multi-page SOW Vector PDF.',
    highlights: ['40–75% Net Margin Guard', '5 Protective Clauses', 'Ready-to-Sign SOW PDF'],
  },
  {
    id: 'ad-campaign-engine',
    title: 'V10 · 18-Format Ad Campaign Engine',
    category: 'Ad & Brand',
    path: '/apps/ad-campaign-engine',
    image: '/og/og-ad-campaign-engine.webp',
    icon: Megaphone,
    badge: 'LIVE',
    price: '$490 Pro / $1,890 White-Label',
    summary: 'Simultaneously render & preview all 18 paid-media ad formats (Meta 1:1/4:5, 9:16 Reels, LinkedIn, Google Display, YouTube 4K, X, Pinterest, DOOH Billboards) with focal-point crop, safe-zone overlays & 1-click Batch ZIP.',
    highlights: ['All 18 Paid-Media Formats', 'Safe-Zone Guides', '1-Click Batch ZIP'],
  },
  {
    id: 'brand-book-studio',
    title: 'V10 · Executive Brand Book & Identity Guidelines Studio',
    category: 'Ad & Brand',
    path: '/apps/brand-book-studio',
    image: '/og/og-brand-book-studio.webp',
    icon: BookOpen,
    badge: 'LIVE',
    price: '$490 Pro / $1,890 White-Label',
    summary: 'Luxury monogram crest generator or logo upload, 5-swatch HEX/RGB/CMYK/Pantone builder with live WCAG 2.1 AA/AAA Contrast Matrix, 1x/2x clear-space grid, Do/Don\'t specimens, live Glass Plaque & Wall previews, Vector PDF & CSS/JSON tokens.',
    highlights: ['WCAG 2.1 Contrast Matrix', 'Glass Plaque & Wall Previews', 'Vector PDF + CSS/JSON'],
  },
  {
    id: 'before-after-studio',
    title: 'V10 · Before / After Retouch & Revision Proofing Studio',
    category: 'Print & Proofing',
    path: '/apps/before-after-studio',
    image: '/og/og-before-after-studio.webp',
    icon: SlidersHorizontal,
    badge: 'LIVE',
    price: '$390 Pro / $1,690 White-Label',
    summary: 'Interactive Horizontal, Vertical & Onion-Skin comparison curtains, synchronized 2x/4x precision inspection loupe, pixel-difference thermal heatmap, numbered callout pins, client sign-off stamp, 4K PNG/PDF & Standalone HTML Embed.',
    highlights: ['2x / 4x Dual Loupe', 'Pixel Diff Heatmap', 'Standalone HTML Embed'],
  },
  {
    id: 'prepress-preflight',
    title: 'V10 · 300 DPI Large-Format & Pre-Press Preflight Studio',
    category: 'Print & Proofing',
    path: '/apps/prepress-preflight',
    image: '/og/og-prepress-preflight.webp',
    icon: Printer,
    badge: 'LIVE',
    price: '$590 Pro / $1,990 White-Label',
    summary: 'Real Highway Mega-Billboard, City Light Totem, Magazine, Packaging & 150MP Gallery presets, effective-DPI & optimal viewing-distance calculator, Trim/Bleed/Safe guides, CMYK TAC >300% & Out-of-Gamut heatmaps, crop-marked PNG & Signed Preflight PDF.',
    highlights: ['CMYK TAC >300% Heatmap', 'Effective DPI & Distance', 'Signed Preflight PDF'],
  },
  {
    id: 'ux-audit-studio',
    title: 'V10 · B2B UI/UX & Conversion Teardown Studio',
    category: 'Hospitality & Sales',
    path: '/apps/ux-audit-studio',
    image: '/og/og-ux-audit-studio.webp',
    icon: Target,
    badge: 'LIVE',
    price: '$490 Pro / $1,890 White-Label',
    summary: 'Interactive UX friction pin teardown (Critical Friction, High Impact, Quick Win), 6-pillar weighted B2B Conversion Scorecard, live Conversion Lift & Monthly Revenue ROI Simulator, and multi-page Executive Audit & Redesign Proposal PDF.',
    highlights: ['6-Pillar B2B Scorecard', 'Live Revenue ROI Model', 'Redesign Proposal PDF'],
  },
  {
    id: 'mockup-composer',
    title: 'V10 · Billboard & Perspective Mockup Studio',
    category: 'Visual & 3D',
    path: '/apps/mockup-composer',
    image: '/og/og-mockup-composer.jpg',
    icon: Layers,
    badge: 'LIVE',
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
    badge: 'LIVE',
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
    badge: 'LIVE',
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
    badge: 'LIVE',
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
    badge: 'LIVE',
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

const CATEGORIES = [
  'All',
  'Agency Ops & Retainer',
  'Ad & Brand',
  'Print & Proofing',
  'Visual & 3D',
  'Web & Motion',
  'Hospitality & Sales',
  'Client Ops',
];

export default function V10AppsHub() {
  const [category, setCategory] = useState('All');
  const entitlement = useV10AppEntitlement('apps-suite', [
    SUITE_PRODUCTS.pro.paketId,
    SUITE_PRODUCTS.whitelabel.paketId,
    SUITE_PRODUCTS.retainerMonthly.paketId,
    SUITE_PRODUCTS.retainerAnnual.paketId,
  ]);

  const filtered = category === 'All' ? SUITE_APPS : SUITE_APPS.filter((a) => a.category === category);

  return (
    <V10StudioShell
      appName="V10 · Enterprise Browser Application Suite"
      appSubtitle="19 ZERO-SERVER CLIENT-SIDE B2B PRODUCTION & AGENCY OPS STUDIOS"
      appPath="/apps"
      metaTitle="V10 Enterprise Browser Applications Suite | 19 Zero-Server B2B Studios"
      metaDescription="Launch 19 zero-server client-side B2B production & agency operations studios: Scope Creep Gatekeeper, Smart Client Onboarding Validator, Executive Retainer ROI Studio, IP Clearance Dossier, 16-Market Campaign Localizer, Agency Profit Guard & SOW Architect, 18-Format Ad Engine, Brand Book, Pre-Press Preflight, 3D Product Studio & Neural PDF Translator."
      ogImage="/og/og-apps-suite.jpg"
      accentClass="from-emerald-400 to-amber-400"
      products={SUITE_PRODUCTS}
      entitlement={entitlement}
    >
      {({ isProUnlocked, isAdmin, openLicenseModal, openCheckoutForTier }) => (
        <div className="flex-1 bg-[radial-gradient(ellipse_at_top,#131b2b_0%,#07090e_60%)] min-w-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            {/* Hero Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {isAdmin
                      ? 'Admin Master Access · All 19 Studios Unlocked'
                      : '19 ZERO-SERVER CLIENT-SIDE B2B PRODUCTION & AGENCY OPS STUDIOS'}
                  </span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.06]">
                  V10 Enterprise Browser{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-emerald-400">
                    Production &amp; Agency Ops Suite
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-zinc-400 mt-3 leading-relaxed">
                  Nineteen self-contained, zero-server B2B production &amp; agency retainer studios running natively in your browser ($0 API cost) — spanning scope-creep change orders, 300 DPI client onboarding validation, boardroom retainer ROI reports, SHA-256 IP clearance, 16-market localization, SOW profit protection, 18-format ads, WCAG brand books, 3D PBR &amp; 60FPS scroll engineering.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={openLicenseModal}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>{isProUnlocked ? 'All-19 Suite License Active' : 'All-19 Suite Pro · $2,490'}</span>
                </button>
                <a
                  href={`mailto:${B2B_SUPPORT_EMAIL}?subject=${encodeURIComponent('V10 19-Studio Enterprise Browser Suite — White-Label Inquiry')}`}
                  className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs flex items-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4 text-emerald-400" />
                  <span>{B2B_SUPPORT_EMAIL}</span>
                </a>
              </div>
            </div>

            {/* Executive White-Label Agency All-Access Portal Pass Banner */}
            <div className="mt-7 rounded-3xl border border-amber-400/45 bg-gradient-to-r from-[#121622] via-[#0d1119] to-[#0c1a17] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.6)] relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-2.5 min-w-0">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Executive B2B Retainer Licensing · All 19 Studios</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    White-Label Agency All-Access Portal Pass
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    Inject your custom <strong className="text-white">Agency Name, Logo &amp; Brand Accent Color</strong> across all 19 studios — exporting unbranded Change Orders, Intake Audit Certificates, Boardroom Retainer ROI PDFs, Signed SHA-256 IP Clearance Dossiers, 16-Market Campaign ZIPs, and Ready-to-Sign SOW Contracts with zero per-seat SaaS bloat.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-emerald-300 font-bold">
                    <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Custom White-Label Header &amp; PDFs</span>
                    <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Unlimited Client Projects</span>
                    <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5" /> $0 Cloud API Cost</span>
                  </div>
                </div>

                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/15 bg-black/50 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Monthly Agency Pass</div>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl font-black text-white">$199</span>
                        <span className="text-xs text-zinc-400">/mo Retainer</span>
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-1">Full White-Label unlock across all 19 studios</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCheckoutForTier('retainerMonthly')}
                      className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-amber-400 text-white hover:text-black border border-white/15 hover:border-amber-300 font-black text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Start $199/mo Retainer
                    </button>
                  </div>

                  <div className="rounded-2xl border border-emerald-400/50 bg-emerald-950/25 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300">Annual Suite Pass</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-400 text-black text-[8px] font-black uppercase">SAVE $898</span>
                      </div>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl font-black text-white">$1,490</span>
                        <span className="text-xs text-emerald-300">/yr White-Label</span>
                      </div>
                      <div className="text-[10px] text-zinc-300 mt-1">Best value for active B2B agencies</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCheckoutForTier('retainerAnnual')}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-300 hover:brightness-110 text-black font-black text-[11px] uppercase tracking-wider shadow-lg cursor-pointer"
                    >
                      Unlock $1,490/yr Suite
                    </button>
                  </div>
                </div>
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
                        : cat === 'Agency Ops & Retainer'
                        ? 'bg-amber-400/15 text-amber-300 border border-amber-400/40 hover:bg-amber-400/25'
                        : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>19 Isolated Lazy Chunks · 100% Client-Side Privacy</span>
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
                    className="group rounded-2xl border border-white/10 bg-[#0d1119]/90 hover:border-amber-400/60 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-[0_18px_50px_rgba(0,0,0,0.5)] min-w-0"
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
                      <span
                        className={`absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                          app.badge === 'NEW OPS'
                            ? 'bg-amber-400 text-black'
                            : 'bg-emerald-400 text-black'
                        }`}
                      >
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
