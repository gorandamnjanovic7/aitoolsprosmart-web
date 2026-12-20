import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  Sparkles, Watch, Diamond, Building2, Anchor, Plane, Utensils,
  ArrowUpRight, Layers, ShieldCheck, Mail, ArrowLeft, Lock,
  Check, Cpu, Zap, Crown, Globe, FileText, Image as ImageIcon,
  LayoutGrid, Briefcase, X, ChevronDown, Download, Loader2, Film, Images
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { isV10AdminUser } from '../dodatno/V10AdminMediaGuard';
import V10CorporateQuoteGuideModal from '../dodatno/V10CorporateQuoteGuideModal';
import V10IPClearancePreviewModal from '../dodatno/V10IPClearancePreviewModal';
import { EXCLUSIVE_BUYOUT_PRICE } from '../dodatno/V10B2BConversionEngine';
import { v8Toast } from '../v8Utils';
import { RESTAURANT_MASTER_BUNDLE, RESTAURANT_PORTALS } from './restaurantPortalsData';

// ============================================================================
// 1. KATALOG 60FPS STANDALONE SAJTOVA
// ============================================================================
// CLIENT DELIVERY .ZIP ARCHIVES (DO NOT PLACE LARGE .ZIP FILES IN public/ OR GIT):
// For each READY NOW portal, V8SecureCheckout unlocks the download URL after verified
// payment using this lookup priority:
//   1. Firestore private vault doc: v8_stock_vault_links/{deliveryVaultId} -> { zipLink }
//      (Recommended — keeps your Google Drive / Storj URL out of the public JS bundle)
//   2. Fallback direct external cloud URL in `zipLink` below (Storj / Google Drive / R2)
const SHOWCASES = [
  {
    id: 'watches',
    deliveryVaultId: 'v10-60fps-watches',
    // External delivery archive: WATCHES-60FPS-CLIENT-DELIVERY.zip (68.80 MB)
    // Primary lookup: Firestore doc `v8_stock_vault_links/v10-60fps-watches` -> { zipLink }
    // Guaranteed fallback below so paid buyers always unlock the download link immediately.
    zipLink: 'https://drive.google.com/file/d/1qGDVYwVbE8WaMuMtzoPakFknC9Do3bXs/view?usp=sharing',
    badge: '60FPS BOOMERANG ENGINE • LIVE',
    category: 'HAUTE HORLOGERIE',
    title: 'Swiss Chronograph 60fps Exploded Portal',
    startingPrice: '$490',
    description:
      'Interactive scroll-scrubbed mechanical disassembly & precision reassembly across 3 flagship calibres, synchronized engineering HUD callouts, and watermark-free macro horology galleries.',
    url: '/web/watches/index.html',
    previewImg: '/web/watches/preview.webp',
    icon: Watch,
    accent: 'from-amber-400/25 via-orange-500/10 to-transparent',
    borderAccent: 'hover:border-amber-400/80',
    pillColor: 'bg-emerald-400 text-black',
    specs: ['603 WebP Frames', '3 Calibre Routes', '60fps Canvas Scrub', '18 Macro Visuals'],
    status: 'LIVE'
  },
  {
    id: 'villas',
    deliveryVaultId: 'v10-60fps-villas',
    // External delivery archive: VILLAS-60FPS-CLIENT-DELIVERY.zip (223.46 MB)
    // Primary lookup: Firestore doc `v8_stock_vault_links/v10-60fps-villas` -> { zipLink }
    // Guaranteed fallback below so paid buyers always unlock the download link immediately.
    zipLink: 'https://drive.google.com/file/d/1QZwMYGBriviDZxdo9BQ80Gc75KFT4Jy4/view?usp=sharing',
    badge: 'ARCHITECTURAL PORTAL • LIVE',
    category: 'ULTRA-PRIME REAL ESTATE',
    title: 'Signature Estates & Architectural Villa Sanctuaries',
    startingPrice: '$490',
    description:
      'Bespoke real estate flagship experience tailored for private brokerages, Mediterranean cliffside residences, and alpine sanctuaries with private viewing concierge flows.',
    url: '/web/villas/index.html',
    previewImg: '/web/villas/preview.webp',
    icon: Building2,
    accent: 'from-cyan-400/25 via-emerald-500/10 to-transparent',
    borderAccent: 'hover:border-emerald-400/80',
    pillColor: 'bg-emerald-400 text-black',
    specs: ['Multi-Estate Architecture', 'VIP Viewing Modal', '4K & 150MP Ready', 'Zero Server Cost'],
    status: 'LIVE'
  },
  {
    id: 'jewelry',
    deliveryVaultId: 'v10-60fps-jewelry',
    // External delivery archive: JEWELRY-60FPS-CLIENT-DELIVERY.zip (83.96 MB)
    // Primary lookup: Firestore doc `v8_stock_vault_links/v10-60fps-jewelry` -> { zipLink }
    // Guaranteed fallback below so paid buyers always unlock the download link immediately.
    zipLink: 'https://drive.google.com/file/d/1mx4JyhuccfJvBlfUQiPY0zowGxzBBE5W/view?usp=sharing',
    badge: '60FPS BOOMERANG ENGINE • LIVE',
    category: 'HAUTE JOAILLERIE',
    title: 'Maison Lumière — Levitating High Jewelry Portal',
    startingPrice: '$490',
    description:
      'Standalone 60fps luxury jewelry showcase featuring scroll-controlled gemstone levitation, Platinum 950 / Muzo Emerald / Fancy Pink Diamond studies, and macro lightbox vault.',
    url: '/web/jewelry/index.html',
    previewImg: '/web/jewelry/preview.webp',
    icon: Diamond,
    accent: 'from-rose-400/20 via-fuchsia-500/10 to-transparent',
    borderAccent: 'hover:border-fuchsia-400/80',
    pillColor: 'bg-emerald-400 text-black',
    specs: ['603 WebP Frames', '3 Maison Collections', '18 Curated Visuals'],
    status: 'LIVE'
  },
  {
    id: 'yachts',
    deliveryVaultId: 'v10-60fps-superyachts-fleet',
    // External delivery archive: SUPERYACHTS-5-PORTALS-CLIENT-DELIVERY.zip (361 MB)
    // Primary lookup: Firestore doc `v8_stock_vault_links/v10-60fps-superyachts-fleet` -> { zipLink }
    // Guaranteed fallback below so paid buyers always unlock the download link immediately.
    zipLink: 'https://drive.google.com/file/d/1zPRl9GFZ42VEDUimdIxlv49tIhjmQS1r/view?usp=sharing',
    badge: '60FPS LIVE • 5 PORTALS',
    category: 'SUPERYACHTS & NAVAL ARCHITECTURE',
    title: 'Superyachts 60FPS Fleet (5 Portals)',
    startingPrice: '$490',
    description:
      'Standalone 60FPS superyacht fleet hub & 5 scroll-exploded vessel portals — Aura Twilight 52M, Nocturne Royale 58M, Solaris Horizon 48M, Azurea Coast 50M, and Champagne Sovereign 55M — featuring synchronized naval HUD callouts, macro lightbox galleries, and private charter/acquisition concierge.',
    url: '/web/superyachts/index.html',
    previewImg: '/web/superyachts/preview.webp',
    icon: Anchor,
    accent: 'from-sky-400/25 via-blue-500/10 to-transparent',
    borderAccent: 'hover:border-sky-400/80',
    pillColor: 'bg-emerald-400 text-black',
    specs: [
      '1,205 WebP 60FPS Frames',
      '67 High-Res Yacht Visuals',
      '5 Scroll-Exploded Portals',
      'React/Vite Source + Static Build'
    ],
    vessels: [
      { name: 'Aura Twilight 52M', href: '/web/superyachts/index.html#/aura-twilight' },
      { name: 'Nocturne Royale 58M', href: '/web/superyachts/index.html#/nocturne-royale' },
      { name: 'Solaris Horizon 48M', href: '/web/superyachts/index.html#/solaris-horizon' },
      { name: 'Azurea Coast 50M', href: '/web/superyachts/index.html#/azurea-coast' },
      { name: 'Champagne Sovereign 55M', href: '/web/superyachts/index.html#/champagne-sovereign' }
    ],
    ctaLabel: 'Launch 60FPS Live Demo',
    includesSummary: 'Includes: 1,205 WebP Frames + 67 High-Res Visuals + React/Vite Source + Static Build',
    status: 'LIVE'
  },
  {
    id: 'aviation',
    deliveryVaultId: 'v10-60fps-aviation-fleet',
    // External delivery archive: v10-60fps-aviation-fleet-turnkey.zip (63.80 MB)
    // Primary lookup: Firestore doc `v8_stock_vault_links/v10-60fps-aviation-fleet` -> { zipLink }
    // Guaranteed fallback below so paid buyers and Admin always unlock the download link immediately.
    zipLink: 'https://drive.google.com/file/d/1uNWQBFyzwzF7FnKnt6s_H3b_iUajJJ41/view?usp=sharing',
    badge: '60FPS LIVE • 4 PORTALS',
    category: 'PRIVATE AVIATION FLEET',
    title: 'Private Aviation 60FPS Fleet (4 Portals)',
    startingPrice: '$490',
    description:
      'Sunlit, color-rich standalone 60FPS aviation fleet hub & 3 flagship jet portals — Azure Sapphire, Atelier Emerald, and Aurum Horizon — with 603 WebP scroll-scrubbed frames, 63 daylight visuals, optional Night Ops tab, and white-label Charter Inquiry concierge.',
    url: '/web/aviation/index.html',
    previewImg: '/web/aviation/preview.webp',
    icon: Plane,
    accent: 'from-sky-400/25 via-amber-400/15 to-transparent',
    borderAccent: 'hover:border-sky-400/80',
    pillColor: 'bg-emerald-400 text-black',
    specs: [
      '603 WebP 60FPS Frames',
      '63 High-Res Jet Visuals',
      '4 Bright Luxury Portals',
      'White-Label Static Build'
    ],
    vesselsLabel: '4 Direct Bright 60FPS Portals:',
    vessels: [
      { name: 'Master Fleet Hub', href: '/web/aviation/index.html' },
      { name: 'Azure Sapphire', href: '/web/aviation/sapphire/index.html' },
      { name: 'Atelier Emerald', href: '/web/aviation/atelier/index.html' },
      { name: 'Aurum Horizon', href: '/web/aviation/aurum/index.html' }
    ],
    ctaLabel: 'Launch 60FPS Live Demo',
    includesSummary: 'Includes: 603 WebP Frames + 63 High-Res Visuals + 4 Bright Portals + README',
    status: 'LIVE'
  },
  {
    id: 'restaurants',
    deliveryVaultId: RESTAURANT_MASTER_BUNDLE.deliveryVaultId,
    zipLink: RESTAURANT_MASTER_BUNDLE.zipLink,
    isMasterRestaurantBundle: true,
    badge: '60FPS LIVE • 10 PORTALS + HUB',
    category: 'HAUTE GASTRONOMIE • 10-IN-1',
    title: RESTAURANT_MASTER_BUNDLE.title,
    startingPrice: '$490 / $1,490',
    description: RESTAURANT_MASTER_BUNDLE.description,
    url: RESTAURANT_MASTER_BUNDLE.url,
    previewImg: RESTAURANT_MASTER_BUNDLE.previewImg,
    icon: Utensils,
    accent: 'from-amber-300/25 via-emerald-500/15 to-transparent',
    borderAccent: 'hover:border-amber-300/80',
    pillColor: 'bg-emerald-400 text-black',
    specs: RESTAURANT_MASTER_BUNDLE.specs,
    vesselsLabel: '10-in-1 Master Hub + 10 Sunlit 60FPS Portals:',
    vessels: [
      { name: 'Master 10-in-1 Hub', href: '/web/restaurants/index.html' },
      ...RESTAURANT_PORTALS.map((p) => ({ name: `${p.num} ${p.name}`, href: p.liveUrl }))
    ],
    ctaLabel: 'Launch 10-Portal Live Hub',
    includesSummary: RESTAURANT_MASTER_BUNDLE.includesSummary,
    status: 'LIVE'
  }
];

// ============================================================================
// 2. ŠTA KUPAC TAČNO DOBIJA UZ SAJT (DELIVERABLES)
// ============================================================================
const DELIVERABLES = [
  {
    num: '01',
    icon: FileText,
    title: 'Full Source Code + Ready-to-Upload Build',
    desc: 'You receive both the clean editable React + Vite + Tailwind source project AND the compiled static production folder (`dist/`) ready to drop onto Netlify, Vercel, cPanel, AWS, or Hostinger in 60 seconds.'
  },
  {
    num: '02',
    icon: Cpu,
    title: '60fps HTML5 Canvas Boomerang Engine',
    desc: 'Hardware-accelerated `requestAnimationFrame` scroll engine with 600–1,205+ optimized WebP frames per portal, Retina HiDPI scaling, smooth Lerp damping, and automatic mobile viewport adaptation.'
  },
  {
    num: '03',
    icon: LayoutGrid,
    title: 'Multi-Page Routes & VIP Booking Concierge',
    desc: 'Complete 3- to 5-collection standalone routing architecture, synchronized engineering HUD specification callouts, interactive Lightbox zoom gallery, and private client inquiry/viewing modal.'
  },
  {
    num: '04',
    icon: ImageIcon,
    title: '4K UHD + 150MP Master Visual Vault',
    desc: 'Includes all high-resolution gallery visuals processed through the V10 Master Engine (LANCZOS, UnsharpMask micro-contrast, sRGB ICC profile) — 100% free of third-party text, logos, or watermarks.'
  },
  {
    num: '05',
    icon: Globe,
    title: '$0/Month Static Hosting Architecture',
    desc: 'Engineered with zero heavy backend dependencies or database maintenance. Runs at instant CDN edge speeds on free or standard static hosting with 99.99% uptime.'
  },
  {
    num: '06',
    icon: ShieldCheck,
    title: 'Full Commercial & Agency Client Rights',
    desc: '100% IP-safe cleaned metadata and commercial license included. Deploy for your own luxury brand or customize and resell as a high-ticket deliverable to your agency clients.'
  }
];

// ============================================================================
// 3. TRI JASNA CENOVNA PAKETA
// ============================================================================
const PRICING_TIERS = [
  {
    id: 'agency-source',
    name: 'Agency Source License',
    tag: 'INSTANT DIGITAL CODE PACKAGE',
    price: '$490',
    numericPrice: 490,
    delivery: 'Instant / Same-Day Vault Delivery',
    idealFor: 'For developers, web agencies & in-house teams who want to swap text & logo themselves.',
    highlight: false,
    features: [
      '1 Selected 60fps Standalone Portal (Full React + Vite Source)',
      'Pre-Compiled Static Build (`dist/`) for Instant Hosting Upload',
      'All 600–1,205+ High-Speed WebP Animation Frames Included',
      'Complete 4K UHD & 150MP Master Gallery Visuals (No Watermarks)',
      'Clean Brand Config File (Change Brand Name, Copy, Colors & Links)',
      'Full Commercial & Agency Client Resale License'
    ]
  },
  {
    id: 'turnkey-brand',
    name: 'Turnkey Brand Setup',
    tag: 'MOST POPULAR • DONE FOR YOU',
    price: '$990',
    numericPrice: 990,
    delivery: '3–5 Business Days Turnaround',
    idealFor: 'For luxury brands & founders who want a finished website deployed live on their domain.',
    highlight: true,
    features: [
      'Everything in Agency Source License ($490 Value)',
      'Full Custom Rebranding (Your Logo, Typography & Color Palette)',
      'Insertion of Your Product Copy, Pricing & Technical Specs',
      'VIP Booking / Inquiry Form Connected Directly to Your Email or CRM',
      'Custom Domain, SSL & Ultra-Fast CDN Deployment Included',
      ' Desktop, Tablet & Mobile QA Verification + 14 Days Priority Support'
    ]
  },
  {
    id: 'bespoke-buyout',
    name: 'Bespoke 3D + Exclusive Buyout',
    tag: '100% CUSTOM PRODUCT & OWNERSHIP',
    price: '$1,990',
    numericPrice: 1990,
    delivery: '7–10 Business Days Turnaround',
    idealFor: 'For flagship maisons needing their exact watch, jewel, villa, jet or yacht animated in 60fps.',
    highlight: false,
    features: [
      'Everything in Turnkey Brand Setup ($990 Value)',
      'Custom 60fps Scroll-Exploded Animation Built Around YOUR Product',
      '50× Bespoke 150MP Master + 4K UHD Commercial Product Visuals',
      'Up to 5 Custom Collection Sub-Pages & Interactive Spec Callouts',
      'Exclusive Visual Vault Ownership (Never Resold to Competitors)',
      '1-on-1 Creative Direction & Direct White-Glove Launch'
    ]
  }
];

// ============================================================================
// 4. KAKO FUNKCIONIŠE NARUČIVANJE (4 KORAKA) + FAQ
// ============================================================================
const ORDER_STEPS = [
  {
    step: 'STEP 01',
    title: 'Test the Live 60fps Portal',
    text: 'Click "Live Demo" on any showcase card above to inspect the real scroll physics, multi-page navigation, and macro galleries in a separate tab.'
  },
  {
    step: 'STEP 02',
    title: 'Select Portal & Package Tier',
    text: 'Click "Order / Pricing" and choose between Agency Source ($490), Turnkey Brand Setup ($990), or Bespoke Custom Build ($1,990).'
  },
  {
    step: 'STEP 03',
    title: 'Checkout or Request B2B Invoice',
    text: 'Complete your order online or submit your company details in the order modal for an official B2B commercial invoice.'
  },
  {
    step: 'STEP 04',
    title: 'Download ZIP or Start Onboarding',
    text: 'Receive your complete Source + Assets ZIP download link immediately, or kick off custom brand setup within 2 hours of confirmation.'
  }
];

const FAQS = [
  {
    q: 'Do I need expensive servers or monthly subscriptions to run this website?',
    a: 'No. Every showcase compiles into a pure, ultra-fast static build (`HTML5 + JS + WebP`). You can host it for $0/month on Netlify, Vercel, or Cloudflare Pages, or upload it via FTP/cPanel to any existing hosting plan.'
  },
  {
    q: 'Are all images and 3D frames 100% free of third-party logos and watermarks?',
    a: 'Yes. Every single frame and high-resolution visual is generated and processed under strict Visionary Factory V10 commercial standards: zero third-party brand markings, zero text overlays, cleaned EXIF/IP metadata, and embedded sRGB ICC color profiles.'
  },
  {
    q: 'Can my web developer easily change texts, prices, and links in the $490 package?',
    a: 'Yes. All collection titles, engineering callouts, prices, and contact links are cleanly structured inside modular React configuration files (`src/`), allowing any React/HTML developer to rebrand the portal in under an hour.'
  },
  {
    q: 'What if I want a custom portal for Private Aviation, Perfumery, Supercars, or my own luxury product line?',
    a: 'Select the Turnkey ($990) or Bespoke ($1,990) tier in the Order Modal and specify your niche. We engineer custom 60fps scroll-exploded portals tailored to your exact product line.'
  }
];

const LuxuryShowcasesHub = ({ openCheckout }) => {
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedPortal, setSelectedPortal] = useState(SHOWCASES[0].title);
  const [selectedTierId, setSelectedTierId] = useState('turnkey-brand');
  const [brandName, setBrandName] = useState('');
  const [clientDomain, setClientDomain] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminDownloadingId, setAdminDownloadingId] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setIsAdmin(isV10AdminUser(user));
    });
    return () => unsub();
  }, []);

  const allOrderablePortals = [
    ...SHOWCASES,
    ...RESTAURANT_PORTALS.map((p) => ({
      id: p.id,
      deliveryVaultId: p.deliveryVaultId,
      zipLink: p.zipLink,
      title: p.title,
      status: 'LIVE'
    }))
  ];

  const isSelectedMasterRestaurantBundle = selectedPortal === RESTAURANT_MASTER_BUNDLE.title;
  const modalTiers = isSelectedMasterRestaurantBundle ? RESTAURANT_MASTER_BUNDLE.tiers : PRICING_TIERS;
  const activeTier = modalTiers.find((t) => t.id === selectedTierId) || modalTiers[0];
  const activeShowcaseObj = allOrderablePortals.find((s) => s.title === selectedPortal) || null;

  const handleAdminInstantDownload = async (showcase) => {
    if (!isAdmin || !showcase) return;
    setAdminDownloadingId(showcase.id);
    try {
      let resolvedUrl = '';
      if (showcase.deliveryVaultId) {
        try {
          const snap = await getDoc(doc(db, 'v8_stock_vault_links', showcase.deliveryVaultId));
          if (snap.exists() && snap.data()?.zipLink) {
            resolvedUrl = snap.data().zipLink;
          }
        } catch (err) {
          console.warn('Firestore vault lookup fallback:', err);
        }
      }
      if (!resolvedUrl && showcase.zipLink) {
        resolvedUrl = showcase.zipLink;
      }
      if (!resolvedUrl) {
        v8Toast?.error?.('No delivery archive URL found for this portal yet.');
        return;
      }
      window.open(resolvedUrl, '_blank', 'noopener,noreferrer');
      v8Toast?.success?.(`ADMIN UNLOCK: Opening ${showcase.title} (.ZIP)`);
    } finally {
      setAdminDownloadingId(null);
    }
  };

  const handleOpenOrderModal = (portalTitle, tierId = 'turnkey-brand') => {
    const isMasterBundle = portalTitle === RESTAURANT_MASTER_BUNDLE.title;
    if (portalTitle) setSelectedPortal(portalTitle);
    if (isMasterBundle) {
      const validMasterIds = RESTAURANT_MASTER_BUNDLE.tiers.map((t) => t.id);
      setSelectedTierId(validMasterIds.includes(tierId) ? tierId : 'agency-master-10in1');
    } else if (tierId) {
      const validStdIds = PRICING_TIERS.map((t) => t.id);
      setSelectedTierId(validStdIds.includes(tierId) ? tierId : 'turnkey-brand');
    }
    setOrderModalOpen(true);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDirectCheckout = () => {
    if (typeof openCheckout === 'function') {
      const selectedShowcase = allOrderablePortals.find((s) => s.title === selectedPortal);
      const paketId = selectedShowcase?.deliveryVaultId || `v10-60fps-${selectedTierId}`;
      const deliveryZipLink = selectedShowcase?.zipLink || '';
      const checkoutProductName = `${selectedPortal} — ${activeTier.name}`;

      openCheckout(checkoutProductName, activeTier.numericPrice, deliveryZipLink, paketId);
      setOrderModalOpen(false);
      return;
    }
    handleEmailOrder();
  };

  const handleEmailOrder = () => {
    const subject = `ORDER: ${activeTier.name} (${activeTier.price}) — ${selectedPortal}`;
    const body = [
      `Hello Visionary Factory V10 Team,`,
      ``,
      `I would like to order the following 60fps Luxury Web Portal package:`,
      `• Selected Portal: ${selectedPortal}`,
      `• Selected Package: ${activeTier.name} (${activeTier.price})`,
      `• Estimated Delivery: ${activeTier.delivery}`,
      `• Brand / Company Name: ${brandName || 'To be provided'}`,
      `• Target Domain: ${clientDomain || 'To be provided'}`,
      `• Custom Notes / Payment Preference (Card Link or B2B Invoice):`,
      `${clientNotes || 'Please send payment / checkout link and onboarding instructions.'}`,
      ``,
      `Best regards`
    ].join('\n');

    window.location.href = `mailto:info@aitoolsprosmart.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white pt-28 md:pt-36 pb-28 px-4 sm:px-6 lg:px-10 relative overflow-hidden">
      <Helmet>
        <title>Luxury React Website Showcases | Visionary Factory V10</title>
        <meta name="description" content="Explore multi-page React website designs for luxury real estate, private aviation, yacht charters, fine jewelry, watches and restaurants." />
        <link rel="canonical" href="https://aitoolsprosmart.com/ui-ux/showcases" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Visionary Factory V10" />
        <meta property="og:title" content="Luxury React Website Showcases | Visionary Factory V10" />
        <meta property="og:description" content="Explore multi-page React website designs for luxury real estate, private aviation, yacht charters, fine jewelry, watches and restaurants." />
        <meta property="og:url" content="https://aitoolsprosmart.com/ui-ux/showcases" />
        <meta property="og:image" content="https://aitoolsprosmart.com/og/og-luxury-showcases.jpg" />
        <meta property="og:image:secure_url" content="https://aitoolsprosmart.com/og/og-luxury-showcases.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="675" />
        <meta property="og:image:alt" content="Luxury property from the React showcase collection" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Luxury React Website Showcases | Visionary Factory V10" />
        <meta name="twitter:description" content="Explore multi-page React website designs for luxury real estate, private aviation, yacht charters, fine jewelry, watches and restaurants." />
        <meta name="twitter:image" content="https://aitoolsprosmart.com/og/og-luxury-showcases.jpg" />
      </Helmet>
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[960px] h-[440px] bg-gradient-to-r from-orange-600/15 via-amber-500/15 to-fuchsia-600/15 blur-[135px] rounded-full" />

      <div className="max-w-[1440px] mx-auto relative z-10">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            to="/ui-ux/vault"
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-orange-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to UI/UX Engineering
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Admin Master Access Active
              </div>
            )}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[10px] font-black uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5" />
              Standalone 60fps Portals • Source Code + Turnkey Setup ($490 – $1,990)
            </div>
          </div>
        </div>

        {/* HERO HEADER */}
        <div className="max-w-4xl mb-10 sm:mb-12">
          <h1 className="max-[768px]:text-[clamp(1.65rem,6vw,2.45rem)] max-[768px]:leading-[1.15] sm:text-5xl lg:text-6xl font-black uppercase tracking-tight sm:leading-[1.05] text-white">
            60FPS <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-amber-200">Scroll-Exploded</span> Luxury Web Portals
          </h1>
          <p className="mt-5 text-sm sm:text-base text-zinc-300 leading-relaxed max-w-3xl">
            Complete, standalone luxury websites engineered with HiDPI HTML5 Canvas 3D frame scrubbing, multi-collection routing, VIP booking modals, and 100% watermark-free 4K/150MP commercial visuals. Buy the ready-to-deploy source code or let our team launch it fully branded on your domain.
          </p>

          {/* Quick Navigation Anchor Pills */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('restaurant-collection-10')}
              className="px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-[11px] font-black uppercase tracking-widest text-emerald-300 transition-all cursor-pointer"
            >
              NEW • 10 Luxury 60FPS Restaurants + Master Hub
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('what-you-get')}
              className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[11px] font-black uppercase tracking-widest text-zinc-200 transition-all cursor-pointer"
            >
              What&apos;s Included in Package
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pricing-packages')}
              className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-[11px] font-black uppercase tracking-widest text-amber-300 transition-all cursor-pointer"
            >
              View Pricing ($490 / $990 / $1,990)
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-to-order')}
              className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[11px] font-black uppercase tracking-widest text-zinc-200 transition-all cursor-pointer"
            >
              How Ordering &amp; Delivery Works
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* SEKCIJA 1: GRID SA LIVE DEMO SAJTOVIMA                               */}
        {/* ==================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7 mb-24">
          {SHOWCASES.map((item, idx) => {
            const Icon = item.icon;
            const isLive = item.status === 'LIVE';

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className={`group relative rounded-3xl bg-[#0B0B10] border border-white/10 ${item.borderAccent} transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-[0_25px_60px_rgba(0,0,0,0.75)]`}
              >
                <div>
                  <div className={`relative h-56 w-full overflow-hidden bg-gradient-to-br ${item.accent} border-b border-white/10`}>
                    {item.previewImg && (
                      <img
                        src={item.previewImg}
                        alt={item.title}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="absolute inset-0 w-full h-full object-cover object-center opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B10] via-[#0B0B10]/35 to-transparent" />

                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <div className="bg-black/80 backdrop-blur-md border border-white/15 p-2.5 rounded-2xl text-amber-300">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${item.pillColor}`}>
                        {!isLive && <Lock className="w-3 h-3" />}
                        {item.badge}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-black/80 border border-amber-400/40 text-white">
                        From {item.startingPrice}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h2 className="text-xl font-black uppercase tracking-wide text-white group-hover:text-amber-200 transition-colors leading-snug">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {item.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {item.specs.map((spec, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-zinc-300"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>

                    {item.vessels && item.vessels.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-white/5">
                        <div className="text-[9px] font-black uppercase tracking-[0.18em] text-sky-300/90 mb-2">
                          {item.vesselsLabel || `${item.vessels.length} Direct Scroll-Exploded Portals:`}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {item.vessels.map((vessel) => (
                            <a
                              key={vessel.name}
                              href={vessel.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-1 rounded-md bg-sky-500/10 hover:bg-sky-400/20 border border-sky-400/30 hover:border-sky-300 text-sky-200 hover:text-white transition-colors"
                            >
                              <span>{vessel.name}</span>
                              <ArrowUpRight className="w-2.5 h-2.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      <span>{item.includesSummary || 'Includes: React Source + Static Build + 150MP Visuals'}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Buttons */}
                <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-1 flex flex-col gap-2.5">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    {isLive ? (
                      <>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full sm:flex-1 min-h-[48px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 py-3.5 px-3 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-black font-black text-[14px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_0_25px_rgba(249,115,22,0.35)] text-center"
                        >
                          <span>{item.ctaLabel || 'Live Demo'}</span>
                          <ArrowUpRight className="w-4 h-4 shrink-0" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleOpenOrderModal(item.title, 'turnkey-brand')}
                          className="w-full sm:flex-1 min-h-[48px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 py-3.5 px-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.14] border border-amber-400/50 text-amber-200 hover:text-white font-black text-[14px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest transition-all cursor-pointer"
                        >
                          <span>Order / Pricing</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenOrderModal(item.title, 'bespoke-buyout')}
                        className="w-full min-h-[48px] sm:min-h-0 inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/10 hover:border-amber-400/40 text-zinc-300 hover:text-amber-200 font-black text-[14px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest transition-all cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Pre-Order Custom Build ({item.startingPrice}+)</span>
                      </button>
                    )}
                  </div>

                  {isAdmin && isLive && (
                    <button
                      type="button"
                      disabled={adminDownloadingId === item.id}
                      onClick={() => handleAdminInstantDownload(item)}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500 border border-emerald-400/60 text-emerald-300 hover:text-black font-black text-[11px] uppercase tracking-widest transition-all cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.2)] disabled:opacity-60"
                    >
                      {adminDownloadingId === item.id ? (
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      ) : (
                        <Download className="w-4 h-4 shrink-0" />
                      )}
                      <span>ADMIN: INSTANT DOWNLOAD (.ZIP)</span>
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ==================================================================== */}
        {/* SEKCIJA 1B: 10 SUNLIT LUXURY 60FPS RESTAURANTS + 10-IN-1 MASTER HUB */}
        {/* ==================================================================== */}
        <div id="restaurant-collection-10" className="mb-24 scroll-mt-32">
          <div className="rounded-3xl bg-gradient-to-br from-[#101318] via-[#0B0D12] to-[#0A0A0F] border border-amber-400/35 p-4 sm:p-9 shadow-[0_30px_80px_rgba(0,0,0,0.85)]">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-[0.2em] mb-3">
                  <Utensils className="w-3.5 h-3.5" />
                  NEW FLAGSHIP RELEASE • 11 COMMERCIAL .ZIP PACKAGES LIVE
                </div>
                <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
                  10 Sunlit Light-Luxury <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-emerald-300">60FPS Restaurant Portals</span>
                </h2>
                <p className="mt-3 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  Acquire any individual restaurant sanctuary standalone (<strong className="text-white">$490 Agency Source</strong> / <strong className="text-white">$990 Turnkey</strong>) or unlock all 10 portals + the Master Collection Hub + single-portal standalone build compiler in the <strong className="text-amber-300">10-in-1 Master Agency Bundle ($1,490 — Save $3,410)</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={RESTAURANT_MASTER_BUNDLE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-black font-black text-[11px] uppercase tracking-widest hover:brightness-110 transition-all shadow-[0_0_25px_rgba(249,115,22,0.35)]"
                >
                  <span>Launch 10-in-1 Master Hub</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => handleOpenOrderModal(RESTAURANT_MASTER_BUNDLE.title, 'agency-master-10in1')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-400 border border-emerald-400/60 text-emerald-300 hover:text-black font-black text-[11px] uppercase tracking-widest transition-all cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>Order 10-in-1 Bundle ($1,490)</span>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    disabled={adminDownloadingId === RESTAURANT_MASTER_BUNDLE.id}
                    onClick={() => handleAdminInstantDownload(RESTAURANT_MASTER_BUNDLE)}
                    className="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-white/[0.06] hover:bg-emerald-500 border border-emerald-400/50 text-emerald-300 hover:text-black font-black text-[10px] uppercase tracking-widest transition-all cursor-pointer disabled:opacity-60"
                  >
                    {adminDownloadingId === RESTAURANT_MASTER_BUNDLE.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>ADMIN: 00 MASTER .ZIP</span>
                  </button>
                )}
              </div>
            </div>

            {/* 10 Individual Restaurant Portals Grid */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {RESTAURANT_PORTALS.map((portal) => (
                <div
                  key={portal.id}
                  className="group rounded-2xl bg-[#07090D] border border-white/10 hover:border-amber-400/60 overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-lg"
                >
                  <div>
                    <div className="relative h-36 w-full overflow-hidden bg-zinc-950">
                      <img
                        src={portal.previewImg}
                        alt={`${portal.name} — ${portal.subtitle}`}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/20 to-transparent" />
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
                        <span className="px-2 py-0.5 rounded-full bg-black/80 border border-amber-400/40 text-amber-300 text-[9px] font-black uppercase tracking-wider">
                          Portal {portal.num}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/90 text-black text-[8.5px] font-black uppercase tracking-wider">
                          {portal.heroMode === 'drone' ? <Film className="w-2.5 h-2.5" /> : <Images className="w-2.5 h-2.5" />}
                          {portal.heroMode === 'drone' ? 'Drone 60FPS' : 'Auto-Slider'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="text-[9.5px] font-bold uppercase tracking-wider text-amber-300/90 truncate">
                        {portal.location}
                      </div>
                      <h3 className="mt-0.5 text-sm font-black uppercase tracking-wide text-white group-hover:text-amber-200 transition-colors leading-snug">
                        {portal.name}
                      </h3>
                      <p className="mt-1 text-[11px] text-zinc-400 leading-snug">
                        {portal.subtitle}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between text-[10px] font-bold text-zinc-400">
                        <span>{portal.zipSizeMB} MB .ZIP</span>
                        <span className="text-white font-black">{portal.singlePrice}+</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1 flex flex-col gap-2">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={portal.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-[10px] uppercase tracking-wider transition-all"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleOpenOrderModal(portal.title, 'agency-source')}
                        className="flex-1 inline-flex items-center justify-center py-2 px-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/15 text-zinc-200 hover:text-white font-black text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                      >
                        Order {portal.singlePrice}
                      </button>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        disabled={adminDownloadingId === portal.id}
                        onClick={() => handleAdminInstantDownload(portal)}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 border border-emerald-400/50 text-emerald-300 hover:text-black font-black text-[9.5px] uppercase tracking-wider transition-all cursor-pointer disabled:opacity-60"
                      >
                        {adminDownloadingId === portal.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Download className="w-3 h-3" />
                        )}
                        <span>ADMIN .ZIP ({portal.num})</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* SEKCIJA 2: ŠTA SVE KUPAC DOBIJA UZ SAJT (DELIVERABLES)               */}
        {/* ==================================================================== */}
        <div id="what-you-get" className="mb-24 scroll-mt-32">
          <div className="max-w-3xl mb-10">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-orange-400">
              Complete Deliverable Breakdown
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              What Exactly You Receive With Every Portal
            </h2>
            <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
              No hidden recurring fees, no locked proprietary builders, and zero watermarked placeholder stock. Every order delivers a self-contained commercial asset ready for immediate production deployment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {DELIVERABLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.num}
                  className="rounded-3xl bg-[#0B0B10] border border-white/10 hover:border-orange-500/40 p-6 transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-black tracking-[0.2em] text-zinc-600">
                      {item.num}
                    </span>
                  </div>
                  <h3 className="text-base font-black uppercase tracking-wide text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ==================================================================== */}
        {/* SEKCIJA 3: CENOVNI PAKETI ($490 / $990 / $1,990)                     */}
        {/* ==================================================================== */}
        <div id="pricing-packages" className="mb-24 scroll-mt-32">
          <div className="max-w-3xl mb-10">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-amber-400">
              Transparent One-Time Licensing
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              Choose Your Licensing &amp; Setup Package
            </h2>
            <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
              Pay once — own your portal forever. Choose instant source code download if you have a developer, or select Turnkey / Bespoke setup and let our team deliver your finished luxury site live on your domain.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`relative rounded-3xl p-7 flex flex-col justify-between transition-all ${
                  tier.highlight
                    ? 'bg-gradient-to-b from-amber-500/[0.12] via-[#0E0E14] to-[#0B0B10] border-2 border-amber-400 shadow-[0_0_50px_rgba(245,158,11,0.18)]'
                    : 'bg-[#0B0B10] border border-white/10'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full ${
                        tier.highlight
                          ? 'bg-amber-400 text-black'
                          : 'bg-white/[0.06] text-zinc-300 border border-white/10'
                      }`}
                    >
                      {tier.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-black uppercase tracking-wide text-white">
                    {tier.name}
                  </h3>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                      {tier.price}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                      One-Time Payment
                    </span>
                  </div>

                  <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-400">
                    <Zap className="w-3.5 h-3.5" />
                    {tier.delivery}
                  </div>

                  <p className="mt-4 text-xs text-zinc-400 leading-relaxed pb-5 border-b border-white/10">
                    {tier.idealFor}
                  </p>

                  <ul className="mt-5 space-y-3">
                    {tier.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-200 leading-snug">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenOrderModal(SHOWCASES[0].title, tier.id)}
                  className={`mt-8 w-full py-4 px-5 rounded-2xl font-black text-xs uppercase tracking-[0.18em] transition-all cursor-pointer ${
                    tier.highlight
                      ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-black hover:brightness-110 shadow-[0_0_25px_rgba(249,115,22,0.4)]'
                      : 'bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-white'
                  }`}
                >
                  Select {tier.name} ({tier.price})
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ==================================================================== */}
        {/* SEKCIJA 4: KAKO SE NARUČUJE (4 KORAKA) + ČESTA PITANJA KUPACA        */}
        {/* ==================================================================== */}
        <div id="how-to-order" className="grid grid-cols-1 lg:grid-cols-12 gap-10 scroll-mt-32">
          {/* Left: 4 Steps */}
          <div className="lg:col-span-6">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-emerald-400">
              Simple 4-Step Acquisition
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight text-white mb-6">
              How Ordering &amp; Delivery Works
            </h2>

            <div className="space-y-4">
              {ORDER_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl bg-[#0B0B10] border border-white/10 p-5 flex items-start gap-4"
                >
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest shrink-0 mt-0.5">
                    {s.step}
                  </span>
                  <div>
                    <h4 className="text-sm font-black uppercase tracking-wide text-white">
                      {s.title}
                    </h4>
                    <p className="mt-1 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {s.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Buyer FAQ */}
          <div className="lg:col-span-6">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-orange-400">
              Zero Ambiguity Guarantee
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight text-white mb-6">
              Buyer Questions &amp; Technical Specs
            </h2>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#0B0B10] border border-white/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-white/[0.02] transition-colors"
                    >
                      <span className="text-xs sm:text-sm font-black uppercase tracking-wide text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-amber-400 shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-xs sm:text-sm text-zinc-400 leading-relaxed border-t border-white/5 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent border border-amber-400/30 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-amber-300">
                  Need a Free Sample Frame or Agency Quote?
                </h4>
                <p className="text-xs text-zinc-300 mt-1">
                  Direct engineering desk: <span className="font-bold text-white">info@aitoolsprosmart.com</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenOrderModal(SHOWCASES[0].title, 'turnkey-brand')}
                className="px-4 py-2.5 rounded-xl bg-amber-400 text-black font-black text-[11px] uppercase tracking-widest hover:brightness-110 transition-all cursor-pointer"
              >
                Start Order Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================== */}
      {/* INTERAKTIVNI ORDER & BRIEF MODAL                                       */}
      {/* ====================================================================== */}
      <AnimatePresence>
        {orderModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100000] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl rounded-3xl bg-[#0C0C12] border-2 border-amber-400/60 p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.95)] my-8"
            >
              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-black uppercase tracking-widest mb-3">
                <Crown className="w-3.5 h-3.5" />
                V10 Portal Order &amp; Configuration
              </div>

              <h3 className="text-xl sm:text-2xl font-black uppercase tracking-wide text-white">
                Configure Your 60fps Website Package
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Select your target portal and licensing tier below. All packages include full commercial rights and 100% watermark-free visuals.
              </p>

              <div className="mt-6 space-y-4">
                {/* 1. Choose Portal */}
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1.5">
                    1. Select Showcase Portal
                  </label>
                  <select
                    value={selectedPortal}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedPortal(val);
                      if (val === RESTAURANT_MASTER_BUNDLE.title) {
                        setSelectedTierId('agency-master-10in1');
                      } else if (!PRICING_TIERS.some((t) => t.id === selectedTierId)) {
                        setSelectedTierId('turnkey-brand');
                      }
                    }}
                    className="w-full rounded-xl bg-black border border-white/15 px-4 py-3 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-amber-400"
                  >
                    <optgroup label="Flagship 60FPS Verticals & Collections">
                      {SHOWCASES.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title} ({s.status === 'LIVE' ? 'READY NOW' : 'PRE-ORDER / CUSTOM'})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Individual 60FPS Sunlit Restaurant Portals (01–10)">
                      {RESTAURANT_PORTALS.map((p) => (
                        <option key={p.id} value={p.title}>
                          {p.title} — Single Source ($490) / Turnkey ($990)
                        </option>
                      ))}
                    </optgroup>
                    <option value="Custom Luxury Niche (Perfumery / Automotive / Fashion)">
                      Custom Luxury Niche (Perfumery / Automotive / Fashion)
                    </option>
                  </select>
                </div>

                {/* 2. Choose Tier */}
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1.5">
                    2. Select Licensing &amp; Setup Tier
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {modalTiers.map((t) => {
                      const active = t.id === activeTier.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTierId(t.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-amber-500/20 border-amber-400 text-white shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                              : 'bg-black/60 border-white/10 text-zinc-400 hover:border-white/25'
                          }`}
                        >
                          <div className="text-base font-black text-white">{t.price}</div>
                          <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 mt-0.5">
                            {t.name}
                          </div>
                          <div className="text-[9px] text-zinc-400 mt-1">{t.delivery}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Optional Brand Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">
                      Brand / Company Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="e.g. Maison Genève / Solis Estates"
                      className="w-full rounded-xl bg-black border border-white/15 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">
                      Target Website Domain (Optional)
                    </label>
                    <input
                      type="text"
                      value={clientDomain}
                      onChange={(e) => setClientDomain(e.target.value)}
                      placeholder="e.g. www.yourbrand.com"
                      className="w-full rounded-xl bg-black border border-white/15 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">
                    Project Notes or Invoice Details (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="Tell us if you prefer instant checkout link, B2B company invoice, or custom product colors..."
                    className="w-full rounded-xl bg-black border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Summary Box */}
                <div className="rounded-2xl bg-black/80 border border-white/10 p-4">
                  <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-amber-300 mb-2">
                    <span>Included in {activeTier.name}:</span>
                    <span className="text-base text-white">{activeTier.price}</span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {activeTier.features.slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-center gap-1.5 text-[11px] text-zinc-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Admin Master Direct Download inside Order Modal */}
                {isAdmin && activeShowcaseObj?.status === 'LIVE' && (
                  <button
                    type="button"
                    disabled={adminDownloadingId === activeShowcaseObj.id}
                    onClick={() => handleAdminInstantDownload(activeShowcaseObj)}
                    className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500 border-2 border-emerald-400/70 text-emerald-300 hover:text-black font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_25px_rgba(16,185,129,0.25)] disabled:opacity-60"
                  >
                    {adminDownloadingId === activeShowcaseObj.id ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    ) : (
                      <Download className="w-4 h-4 shrink-0" />
                    )}
                    <span>ADMIN: INSTANT DOWNLOAD (.ZIP) — BYPASS PAYMENT</span>
                  </button>
                )}

                {/* Official B2B Quote PDF + Specimen IP Clearance Preview */}
                <div className="flex flex-col sm:flex-row items-center gap-2.5">
                  <V10CorporateQuoteGuideModal
                    compactButton
                    paketId={activeShowcaseObj?.deliveryVaultId || activeShowcaseObj?.id || 'v10_showcase'}
                    defaultTier={activeTier.numericPrice >= 1290 ? 'buyout' : 'enterprise'}
                    priceStandard={String(activeTier.numericPrice || 490)}
                    priceEnterprise={String(Math.max(Number(activeTier.numericPrice || 490), 990))}
                    priceBuyout={EXCLUSIVE_BUYOUT_PRICE}
                    packageTitleOverride={`${activeShowcaseObj?.title || 'V10 60FPS Luxury Showcase'} — ${activeTier.name}`}
                    previewUrl={activeShowcaseObj?.preview || '/v8-secure-blue.webp'}
                    buttonLabel="Download Official B2B Quote (PDF)"
                    className="w-full sm:flex-1 py-3"
                  />
                  <V10IPClearancePreviewModal
                    productName={`${activeShowcaseObj?.title || 'V10 60FPS Luxury Showcase'} — ${activeTier.name}`}
                    licenseTier={activeTier.numericPrice >= 1290 ? 'buyout' : 'enterprise'}
                    assetIds={[activeShowcaseObj?.deliveryVaultId || activeShowcaseObj?.id || 'v10_showcase']}
                    compact
                    className="w-full sm:w-auto justify-center py-3"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  {typeof openCheckout === 'function' && (
                    <button
                      type="button"
                      onClick={handleDirectCheckout}
                      className="w-full sm:flex-1 py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-black font-black text-xs uppercase tracking-widest hover:brightness-110 transition-all shadow-[0_0_25px_rgba(249,115,22,0.4)] cursor-pointer"
                    >
                      Proceed to Checkout ({activeTier.price})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleEmailOrder}
                    className={`w-full sm:flex-1 py-4 px-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      typeof openCheckout === 'function'
                        ? 'bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-white'
                        : 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-black hover:brightness-110 shadow-[0_0_25px_rgba(249,115,22,0.4)]'
                    }`}
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>Submit Order &amp; Request Invoice ({activeTier.price})</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LuxuryShowcasesHub;
