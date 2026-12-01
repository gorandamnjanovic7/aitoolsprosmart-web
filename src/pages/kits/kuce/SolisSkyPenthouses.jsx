// ============================================================================
// FAJL: src/pages/kits/kuce/SolisSkyPenthouses.jsx (DEO 1 OD 2)
// STANDALONE REAL ESTATE KIT 01 OF 05 — URL: /solis-sky-penthouses
// 2026 ULTRA-MODERN SPATIAL GLASS HUD + INTERACTIVE EXPANDING ACCORDION
// Strictly Unique Assets from public/vile: hero_1.webp + 1.webp .. 10.webp
// Zero Retro Serifs • Live M²/FT² & USD/EUR/AED Converters • 60/40 Yield Engine
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Download,
  FolderArchive,
  Globe,
  Layers,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  Pause,
  Phone,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

import { db, auth } from '../../../firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import V8SecureCheckout from '../../../V8SecureCheckout';
import LoginRequiredModal from '../../../LoginRequiredModal';
import { trackV8Action } from '../../../utils/analytics';

// ============================================================================
// POJEDINAČNI CONFIG SAMO ZA KIT 01 (SOLIS SKY PENTHOUSES)
// ============================================================================
export const REAL_ESTATE_KIT_CONFIG = {
  pageId: 'solis_sky_penthouses_01',
  standardZipLink: 'https://drive.google.com/your-realestate-01-standard-349-zip-link',
  buyoutZipLink: 'https://drive.google.com/your-realestate-01-exclusive-1490-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-buildings-at-night-41522-large.mp4',
  n8nWebhook:
    'https://n8n-production-720dcf20.up.railway.app/webhook/REALESTATE_Concierge_And_Calendar',
};

const CURRENCY_RATES = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  AED: { symbol: 'AED ', rate: 3.67 },
};

const REAL_ESTATE_KIT_PAGES = [
  { id: 1, code: '01', name: 'Solis Sky Penthouses', subtitle: 'Spatial Glass HUD', path: '/solis-sky-penthouses', dot: 'bg-cyan-400' },
  { id: 2, code: '02', name: 'Coastal Cliff Estates', subtitle: 'Horizontal Cinema Rail', path: '/coastal-cliff-estates', dot: 'bg-amber-400' },
  { id: 3, code: '03', name: 'Monolith Desert Villas', subtitle: 'Split-Screen Configurator', path: '/monolith-desert-villas', dot: 'bg-orange-400' },
  { id: 4, code: '04', name: 'Nordic Alpine Sanctuaries', subtitle: '150MP Zoom Inspector', path: '/nordic-alpine-sanctuaries', dot: 'bg-sky-400' },
  { id: 5, code: '05', name: 'Sovereign Island Mandates', subtitle: 'Off-Market Private Vault', path: '/sovereign-island-mandates', dot: 'bg-emerald-400' },
];

// ============================================================================
// 01. INTERACTIVE SKY-DECK EXPANDING ACCORDION (SLIKE /vile/1.webp .. 5.webp)
// ============================================================================
const EXPANDING_SKY_ZONES = [
  {
    id: 'vile-01',
    code: 'ZONE 01',
    level: 'Level 70 • West Cantilever',
    title: 'Zero-Edge Horizon Pool',
    subtitle: '32m Heated Basalt Lap Deck & Sunken Fire Lounge',
    sqm: 390,
    beds: 4,
    priceUsd: 38500000,
    src: '/vile/1.webp',
  },
  {
    id: 'vile-02',
    code: 'ZONE 02',
    level: 'Level 69 • Corner Glazing',
    title: '7.4m Starphire Glass Salon',
    subtitle: 'Double-Height Acoustic Curtain Wall & Fluted Travertine',
    sqm: 640,
    beds: 5,
    priceUsd: 42000000,
    src: '/vile/2.webp',
  },
  {
    id: 'vile-03',
    code: 'ZONE 03',
    level: 'Level 68 • East Pavilion',
    title: 'Twilight Cliffside Terrace',
    subtitle: 'Private Sunset Dining Loggia & Automated Wind Screens',
    sqm: 520,
    beds: 4,
    priceUsd: 33900000,
    src: '/vile/3.webp',
  },
  {
    id: 'vile-04',
    code: 'ZONE 04',
    level: 'Level 71 • Triplex Crown',
    title: 'Sovereign Sky Sanctuary',
    subtitle: 'Biometric Private Lift, Helipad Access & 360° Sea Exposure',
    sqm: 1180,
    beds: 6,
    priceUsd: 54000000,
    src: '/vile/4.webp',
  },
  {
    id: 'vile-05',
    code: 'ZONE 05',
    level: 'Level 67 • Wellness Wing',
    title: 'Geothermal Spa & Plunge',
    subtitle: 'Carved Obsidian Thermal Basin Overlooking Deep Cobalt Water',
    sqm: 460,
    beds: 3,
    priceUsd: 29400000,
    src: '/vile/5.webp',
  },
];

// ============================================================================
// 02. ARCHITECTURAL RESIDENCES & VILLAS SHOWCASE (/vile/6.webp .. 10.webp)
// ============================================================================
const SIGNATURE_MANDATES = [
  {
    id: 'vile-06',
    tag: 'MANDATE #06 • CLIFFSIDE',
    category: 'villas',
    title: 'Villa Mare — Cantilevered Coastal Concrete',
    location: 'Amalfi / Capri Horizon',
    sqm: 980,
    terraceSqm: 340,
    beds: 6,
    handover: 'Turnkey 2026',
    priceUsd: 36500000,
    layout: 'lg:col-span-7',
    aspect: 'aspect-[16/10]',
    src: '/vile/6.webp',
  },
  {
    id: 'vile-07',
    tag: 'MANDATE #07 • SUNSET DECK',
    category: 'villas',
    title: 'Aura — Low-Iron Glass & Burmese Teak Villa',
    location: 'Cala Jondal • Ibiza',
    sqm: 740,
    terraceSqm: 260,
    beds: 5,
    handover: 'Turnkey 2026',
    priceUsd: 24800000,
    layout: 'lg:col-span-5',
    aspect: 'aspect-[16/10]',
    src: '/vile/7.webp',
  },
  {
    id: 'vile-08',
    tag: 'MANDATE #08 • FLAGSHIP PENINSULA',
    category: 'penthouses',
    title: 'One Marina Sovereign — Full-Width Waterfront Crown',
    location: 'Dubai Marina / Palm West',
    sqm: 1420,
    terraceSqm: 480,
    beds: 7,
    handover: 'Q4 2027 Off-Plan',
    priceUsd: 58000000,
    layout: 'lg:col-span-12',
    aspect: 'aspect-[21/9]',
    src: '/vile/8.webp',
  },
  {
    id: 'vile-09',
    tag: 'MANDATE #09 • MODERN MONOLITH',
    category: 'villas',
    title: 'Solstice — Travertine & Infinity Lagoon Estate',
    location: 'Cap Ferrat • Côte d’Azur',
    sqm: 890,
    terraceSqm: 310,
    beds: 6,
    handover: 'Immediate',
    priceUsd: 41200000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    src: '/vile/9.webp',
  },
  {
    id: 'vile-10',
    tag: 'MANDATE #10 • PRIVATE BAY',
    category: 'penthouses',
    title: 'Vela — Superyacht Berth Glass Residence',
    location: 'Indian Creek • Miami',
    sqm: 1350,
    terraceSqm: 420,
    beds: 7,
    handover: 'Immediate',
    priceUsd: 62500000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    src: '/vile/10.webp',
  },
];

const VIEWING_SLOTS = [
  '10:00 CET — Private Helicopter Viewing',
  '13:30 CET — Developer 60/40 Off-Plan Deck',
  '16:30 CET — Agency Licensing Call',
  '19:30 CET — 1-of-1 Exclusive Buyout',
];

const STANDALONE_FAQS = [
  {
    q: 'What is included in the $349 Solis Sky Penthouses Agency License?',
    a: 'You receive the complete 2026 Spatial Glass React + Framer Motion JSX codebase (including live M²/FT² & USD/EUR/AED converters, Expanding Sky-Deck Accordion, 60/40 Off-Plan Yield Simulator, 16:9 Cinema Stage, AI Concierge, and 4-Column Footer), 33 production visual files (hero_1 + 1..10 in WebP, 4K UHD & 150MP Print), and 3 OOH construction-billboard PSD mockups.',
  },
  {
    q: 'Are the 150MP renders engineered for outdoor street hoardings and billboards?',
    a: 'Yes. Every architectural scene is rendered with rectilinear 2-point tilt-shift verticals and upscaled to 150MP with embedded sRGB ICC profiles—ready for 10-meter construction site hoardings and sales-gallery lightboxes.',
  },
  {
    q: 'Can I download a free 150MP architectural sample before purchasing?',
    a: 'Yes. Click any "Free 150MP Sample + .TXT" button on this page to inspect uncropped stone and glass sharpness and review the technical specification file.',
  },
  {
    q: 'What happens upon purchasing the $1,490 1-of-1 Exclusive Buyout?',
    a: 'This standalone Solis Sky Penthouses kit (codebase + all 33 WebP/4K/150MP visual files) is permanently removed from our public store, full IP ownership transfers exclusively to your firm, and we produce 10 custom 150MP architectural renders to your brief.',
  },
];

// ============================================================================
// PROXIMITY GLASS HUD SURFACE (2026 VISION-OS / LINEAR LASER GLOW)
// ============================================================================
function GlassHudCard({
  children,
  className = '',
  glow = 'rgba(56,189,248,0.38)',
  onClick,
}) {
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);

  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onMouseLeave={() => {
        mx.set(-500);
        my.set(-500);
      }}
      onClick={onClick}
      className={`group relative rounded-3xl p-[1px] bg-white/[0.11] overflow-hidden transition-all duration-500 ${className}`}
    >
      <motion.div
        style={{
          background: useMotionTemplate`radial-gradient(440px circle at ${mx}px ${my}px, ${glow}, transparent 75%)`,
        }}
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div className="relative h-full w-full rounded-[23px] bg-[#0B101B]/90 backdrop-blur-3xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        {children}
      </div>
    </div>
  );
}

// ============================================================================
// FLOATING KIT 01 -> KIT 02 SWITCHER (INTEGRATED WITH ALL 5 VILLA PAGES)
// ============================================================================
function SolisFloatingSwitcher() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <button
          type="button"
          onClick={() => navigate('/obsidian-crown-sovereign')}
          className="group flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0B101B]/90 px-5 py-3 text-xs font-semibold text-white backdrop-blur-2xl shadow-2xl hover:border-cyan-400/50 transition cursor-pointer"
        >
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
          <span>Prev Niche: High Jewelry</span>
        </button>
      </div>

      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end gap-2.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-80 rounded-3xl border border-white/15 bg-[#0B101B]/95 p-2 backdrop-blur-3xl shadow-2xl"
            >
              <div className="px-3.5 py-2.5 flex items-center justify-between text-[11px] font-medium text-white/50">
                <Link
                  to="/obsidian-crown-sovereign"
                  onClick={() => setOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  ← Diamonds
                </Link>
                <span className="text-cyan-300 font-semibold">Real Estate Vault (5)</span>
              </div>

              <div className="space-y-1">
                {REAL_ESTATE_KIT_PAGES.map((item) => {
                  const isCurrent = item.id === 1;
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
                      <span className="text-[11px] font-semibold opacity-70 shrink-0">$349</span>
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
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0B101B]/90 px-4 py-3 text-xs font-semibold text-white backdrop-blur-2xl hover:border-cyan-400/50 transition cursor-pointer"
          >
            <Layers size={14} className="text-cyan-300" />
            <span>Estate Kit 01 / 05</span>
            <ChevronUp size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/coastal-cliff-estates')}
            className="group flex items-center gap-2.5 rounded-full bg-white px-5 py-3 text-xs font-bold text-[#05080F] shadow-[0_0_30px_rgba(56,189,248,0.3)] hover:bg-cyan-300 transition cursor-pointer"
          >
            <span className="hidden sm:inline">Next: Coastal Cliff Estates</span>
            <span className="sm:hidden">Kit 02</span>
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}
// ============================================================================
// FAJL: src/pages/kits/kuce/SolisSkyPenthouses.jsx (DEO 2 OD 2)
// ZALEPI TAČNO ISPOD PRVOG DELA
// ============================================================================

export default function SolisSkyPenthouses() {
  const navigate = useNavigate();

  // LIVE GLOBAL UNIT & CURRENCY CONVERTERS
  const [unitSystem, setUnitSystem] = useState('sqm'); // 'sqm' | 'sqft'
  const [currency, setCurrency] = useState('USD'); // 'USD' | 'EUR' | 'AED'

  // EXPANDING ACCORDION & PORTFOLIO FILTER STATE
  const [activeAccordionIdx, setActiveAccordionIdx] = useState(0);
  const [mandateFilter, setMandateFilter] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // OFF-PLAN 60/40 PAYMENT PLAN & RENTAL YIELD ENGINE
  const [calcValueUsd, setCalcValueUsd] = useState(32000000);
  const [calcYieldPct, setCalcYieldPct] = useState(8.2);

  // 16:9 CINEMA DRONE STREAM STATE
  const [customVideoUrl, setCustomVideoUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef(null);

  // B2B COMMERCIAL SUITE & AI CONCIERGE STATE
  const [includeMotionBump, setIncludeMotionBump] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);
  const [vipName, setVipName] = useState('');
  const [vipEmail, setVipEmail] = useState('');
  const [bookingSlot, setBookingSlot] = useState(VIEWING_SLOTS[0]);
  const [chatInput, setChatInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      text: 'Welcome to Solis Spatial Realty — Private Penthouse Desk. Ask about sky-residence availability, test our live 60/40 escrow schedule, download the free 150MP sample, or license this standalone React storefront.',
    },
  ]);
  const chatScrollRef = useRef(null);

  const [checkoutData, setCheckoutData] = useState({
    isOpen: false,
    name: '',
    price: '0.00',
    zipLink: '',
  });
  const [loginModal, setLoginModal] = useState({
    isOpen: false,
    tierName: '',
    price: '0.00',
    zipLink: '',
  });

  const agencyPriceNum = includeMotionBump ? 548 : 349;
  const buyoutPriceNum = includeMotionBump ? 1689 : 1490;
  const effectiveVideo = customVideoUrl.trim() || REAL_ESTATE_KIT_CONFIG.defaultDemoVideo;

  const visibleMandates =
    mandateFilter === 'all'
      ? SIGNATURE_MANDATES
      : SIGNATURE_MANDATES.filter((m) => m.category === mandateFilter);

  const formatArea = (sqm) => {
    if (unitSystem === 'sqft') {
      return `${Math.round(sqm * 10.7639).toLocaleString('en-US')} sq.ft`;
    }
    return `${sqm.toLocaleString('en-US')} m²`;
  };

  const formatMoney = (usd) => {
    const c = CURRENCY_RATES[currency];
    const v = Math.round(usd * c.rate);
    if (v >= 1000000) return `${c.symbol}${(v / 1000000).toFixed(1)}M`;
    return `${c.symbol}${v.toLocaleString('en-US')}`;
  };

  const formatFullMoney = (usd) => {
    const c = CURRENCY_RATES[currency];
    return `${c.symbol}${Math.round(usd * c.rate).toLocaleString('en-US')}`;
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setCurrentUser(u || null);
      if (u?.displayName) setVipName((p) => p || u.displayName);
      if (u?.email) setVipEmail((p) => p || u.email);
    });
    trackV8Action('page_view', {
      event_category: 'High_Ticket_Kit',
      event_label: REAL_ESTATE_KIT_CONFIG.pageId,
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isAiThinking]);

  useEffect(() => {
    document.body.style.overflow = lightboxItem ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightboxItem]);

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const recordOrderIntent = async (user, productName, price) => {
    try {
      await addDoc(collection(db, 'v8_payoneer_requests'), {
        ime: user.displayName || 'B2B Real Estate Agency',
        email: user.email,
        uid: user.uid,
        zeliPaket: productName,
        paketId:
          Number(price) >= 1490
            ? `${REAL_ESTATE_KIT_CONFIG.pageId}_buyout_1490`
            : `${REAL_ESTATE_KIT_CONFIG.pageId}_agency_349`,
        cenaPaketa: price,
        vreme: serverTimestamp(),
        isPaid: false,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handlePurchaseTier = async (tier) => {
    const isBuyout = tier === 'buyout';
    const baseNum = isBuyout ? buyoutPriceNum : agencyPriceNum;
    const price = `${baseNum}.00`;
    const motionSuffix = includeMotionBump
      ? ' + 30s 4K Seedance 2.5/Kling 4.0 Drone Reel'
      : '';
    const productName = isBuyout
      ? `1-of-1 Exclusive Buyout: Solis Sky Penthouses Standalone React Kit (33 Files + 3 OOH PSD)${motionSuffix}`
      : `Agency License: Solis Sky Penthouses Standalone React Kit + 11 Scenes (WebP/4K/150MP) + 3 PSD${motionSuffix}`;
    const zipLink = isBuyout
      ? REAL_ESTATE_KIT_CONFIG.buyoutZipLink
      : REAL_ESTATE_KIT_CONFIG.standardZipLink;

    trackV8Action('high_ticket_checkout_click', {
      item_name: productName,
      value: baseNum,
      currency: 'USD',
    });

    const activeUser = currentUser || auth.currentUser;
    if (activeUser) {
      await recordOrderIntent(activeUser, productName, price);
      setCheckoutData({ isOpen: true, name: productName, price, zipLink });
    } else {
      setLoginModal({ isOpen: true, tierName: productName, price, zipLink });
    }
  };

  const handleSendConcierge = async (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isAiThinking) return;

    setChatMessages((p) => [...p, { role: 'user', text: trimmed }]);
    setChatInput('');
    setIsAiThinking(true);

    try {
      const res = await fetch(REAL_ESTATE_KIT_CONFIG.n8nWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: vipName || 'Private Investor',
          clientEmail: vipEmail || 'investor@familyoffice.io',
          bookingDate: '2026-12-10',
          bookingSlot,
          vault: 'Solis Sky Penthouses Standalone Kit (01)',
          message: trimmed,
        }),
      });
      const data = await res.json().catch(() => null);
      const reply = data?.reply || data?.output || data?.text;
      if (res.ok && reply) {
        setChatMessages((p) => [...p, { role: 'assistant', text: String(reply) }]);
      } else {
        throw new Error('Fallback');
      }
    } catch {
      setChatMessages((p) => [
        ...p,
        {
          role: 'assistant',
          text: `Logged for ${vipName || 'Private Client'} (${bookingSlot}). Download the Free 150MP Architectural Sample + .TXT above or license this standalone storefront at $${agencyPriceNum} (Agency) / $${buyoutPriceNum} (1-of-1 Buyout).`,
        },
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05080F] text-white font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-cyan-400 selection:text-slate-950 overflow-x-hidden">
      <Helmet>
        <title>Solis Sky Penthouses — 2026 Spatial Real Estate Standalone Kit (01)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      {/* AMBIENT AURORA GLOW */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-44 left-1/3 h-[540px] w-[960px] rounded-full bg-gradient-to-r from-cyan-500/14 via-sky-500/10 to-amber-400/12 blur-[155px]" />
      </div>

      {/* =================================================================== */}
      {/* TOP SPATIAL TELEMETRY BAR (LIVE M²/FT² & USD/EUR/AED SWITCHERS)     */}
      {/* =================================================================== */}
      <div className="relative z-40 border-b border-white/[0.08] bg-[#070B14]/95 px-4 sm:px-8 py-2 text-[11px] font-medium text-slate-300">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={13} className="text-cyan-400 shrink-0" />
            <span>
              RERA Escrow Verified • 150MP Tilt-Shift OOH Billboard Ready • Kit 01 / 05
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-0.5">
              {['sqm', 'sqft'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnitSystem(u)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                    unitSystem === u
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {u === 'sqm' ? 'M²' : 'FT²'}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-0.5">
              {Object.keys(CURRENCY_RATES).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                    currency === cur
                      ? 'bg-white text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* FLOATING GLASS HUD BROKERAGE NAVBAR                                 */}
      {/* =================================================================== */}
      <header className="sticky top-20 z-40 w-full border-b border-white/[0.09] bg-[#05080F]/85 backdrop-blur-3xl">
        <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 text-left cursor-pointer shrink-0 group"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-400/10 text-cyan-300 transition-transform group-hover:scale-105">
              <Building2 size={18} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-[-0.02em] text-white">
                  SOLIS SKY PENTHOUSES
                </span>
                <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22D3EE]" />
              </div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                2026 Spatial Realty • Kit 01
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-slate-300">
            {[
              ['Sky Accordion', 'sky-accordion'],
              ['Trophy Mandates', 'trophy-mandates'],
              ['60/40 Yield Engine', 'yield-engine'],
              ['16:9 Drone Reel', 'cinema-reel'],
              ['Licensing', 'licensing'],
            ].map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="hover:text-cyan-300 transition cursor-pointer"
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <a
              href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 hover:bg-emerald-400 hover:text-slate-950 px-4 py-2.5 text-xs font-bold text-emerald-300 transition"
            >
              <Download size={13} />
              <span>Free Sample</span>
            </a>

            <button
              type="button"
              onClick={() => scrollTo('licensing')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 shadow-[0_0_28px_rgba(255,255,255,0.2)] transition cursor-pointer"
            >
              <span>License Kit • ${agencyPriceNum}</span>
              <ArrowUpRight size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white xl:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/10 bg-[#080D18] xl:hidden"
            >
              <div className="px-6 py-5 flex flex-col gap-3">
                {[
                  ['Interactive Sky Accordion (01–05)', 'sky-accordion'],
                  ['Trophy Villas & Penthouses (06–10)', 'trophy-mandates'],
                  ['60/40 Off-Plan & Yield Simulator', 'yield-engine'],
                  ['16:9 4K Drone Cinema', 'cinema-reel'],
                  ['Standalone Licensing ($349)', 'licensing'],
                ].map(([label, id]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="py-2 text-left text-sm font-semibold text-white/85 hover:text-cyan-300"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* =================================================================== */}
      {/* 01. 21:9 ULTRA-WIDE FULL-BLEED CINEMATIC HERO (/vile/hero_1.webp)   */}
      {/* =================================================================== */}
      <section className="relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 pt-6 pb-16">
        <div className="relative min-h-[78vh] w-full overflow-hidden rounded-[32px] border border-white/15 bg-black shadow-[0_40px_130px_rgba(0,0,0,0.9)] flex flex-col justify-between p-6 sm:p-10 lg:p-14">
          <img
            src="/vile/hero_1.webp"
            alt="Solis Sky Penthouses Flagship Hero"
            className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05080F]/92 via-[#05080F]/55 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080F]/95 via-transparent to-[#05080F]/20" />

          {/* TOP FLOATING TELEMETRY PILLS */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-black/55 backdrop-blur-2xl px-4 py-1.5 text-xs font-semibold text-cyan-200">
              <Sparkles size={13} className="text-cyan-400" />
              <span>21:9 Master Hero • ALPA 12 MAX + PhaseOne 150MP</span>
            </div>

            <button
              type="button"
              onClick={() =>
                setLightboxItem({
                  src: '/vile/hero_1.webp',
                  title: 'Solis Sovereign Sky-Tower Crown',
                  tag: 'HERO_01 • 21:9 WIDESCREEN MASTER',
                })
              }
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 backdrop-blur-2xl px-4 py-2 text-xs font-semibold text-white hover:bg-white hover:text-slate-950 transition cursor-pointer"
            >
              <Maximize2 size={13} />
              <span>Inspect Full 150MP Hero</span>
            </button>
          </div>

          {/* LEFT ASYMMETRIC MODERN SANS HERO COPY */}
          <div className="relative z-10 max-w-2xl my-auto py-10">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-cyan-300 mb-3">
              Dubai Marina • Monaco • Indian Creek
            </span>
            <h1 className="text-4xl sm:text-6xl lg:text-[4.6rem] font-extrabold tracking-[-0.045em] leading-[0.99] text-white">
              Cantilevered sky residences above the horizon.
            </h1>
            <p className="mt-5 text-sm sm:text-base text-slate-200/80 leading-relaxed max-w-xl">
              Next-generation 2026 architectural portal with live area &amp; currency telemetry,
              expanding spatial zone accordions, and 150MP OOH billboard visual masters.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo('sky-accordion')}
                className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-xs sm:text-[13px] font-bold text-slate-950 hover:bg-cyan-300 shadow-[0_0_40px_rgba(255,255,255,0.28)] transition cursor-pointer"
              >
                <span>Explore 5 Sky Zones</span>
                <ArrowRight size={15} />
              </button>

              <a
                href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-black/55 hover:bg-white/15 backdrop-blur-2xl px-6 py-4 text-xs sm:text-[13px] font-semibold text-white transition"
              >
                <Download size={14} className="text-emerald-300" />
                <span>Free 150MP Sample + .TXT</span>
              </a>
            </div>
          </div>

          {/* BOTTOM GLASS TELEMETRY DOCK */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-white/15 bg-[#080D18]/80 backdrop-blur-2xl p-4 sm:p-5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                Flagship Triplex
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-white mt-0.5 block">
                {formatArea(1420)}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                Entry Residence
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-cyan-300 mt-0.5 block">
                {formatMoney(24800000)}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                Curtain Glazing
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-white mt-0.5 block">
                7.4m Starphire
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                Kit Visuals
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-amber-300 mt-0.5 block">
                33 Files • 150MP
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 02. INTERACTIVE HORIZONTAL EXPANDING ACCORDION (/vile/1..5.webp)    */}
      {/* =================================================================== */}
      <section
        id="sky-accordion"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">
              Interactive Spatial Accordion • Assets 01 – 05
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Hover or tap to expand each sky deck.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Dynamic kinetic panels showcase five distinct architectural zones without repetitive
            grid boxes. Click any expanded zone for 150MP full-screen inspection.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-3.5 h-auto lg:h-[540px]">
          {EXPANDING_SKY_ZONES.map((zone, idx) => {
            const isExpanded = idx === activeAccordionIdx;
            return (
              <div
                key={zone.id}
                onMouseEnter={() => setActiveAccordionIdx(idx)}
                onClick={() => {
                  if (isExpanded) {
                    setLightboxItem({
                      src: zone.src,
                      title: zone.title,
                      tag: `${zone.code} • ${zone.level}`,
                    });
                  } else {
                    setActiveAccordionIdx(idx);
                  }
                }}
                className={`relative overflow-hidden rounded-[26px] border transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                  isExpanded
                    ? 'lg:flex-[3.8] min-h-[340px] border-cyan-400/60 shadow-[0_25px_70px_rgba(34,211,238,0.18)]'
                    : 'lg:flex-[0.85] min-h-[110px] border-white/12 opacity-75 hover:opacity-95'
                }`}
              >
                <img
                  src={zone.src}
                  alt={zone.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080F]/95 via-[#05080F]/35 to-black/20" />

                <div className="relative z-10 h-full p-5 sm:p-7 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/20 bg-black/60 backdrop-blur-xl px-3 py-1 text-[11px] font-bold text-cyan-300">
                      {zone.code}
                    </span>
                    {isExpanded && (
                      <span className="rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-950">
                        {formatMoney(zone.priceUsd)}
                      </span>
                    )}
                  </div>

                  {isExpanded ? (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-cyan-200">{zone.level}</div>
                      <h3 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-white">
                        {zone.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 max-w-lg">{zone.subtitle}</p>
                      <div className="pt-2 flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                        <span className="rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3.5 py-1 text-white">
                          {formatArea(zone.sqm)}
                        </span>
                        <span className="rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3.5 py-1 text-white">
                          {zone.beds} Bedrooms
                        </span>
                        <span className="inline-flex items-center gap-1 text-cyan-300 ml-auto">
                          <Maximize2 size={13} /> Click to Zoom 150MP
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="lg:[writing-mode:vertical-rl] lg:rotate-180">
                      <span className="text-sm font-bold tracking-wide text-white whitespace-nowrap">
                        {zone.title}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 03. ASYMMETRIC ARCHITECTURAL MANDATES (/vile/6.webp .. 10.webp)     */}
      {/* =================================================================== */}
      <section
        id="trophy-mandates"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
              Global Trophy Portfolio • Assets 06 – 10
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Cliffside villas &amp; waterfront crowns.
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-1.5 self-start">
            {[
              ['all', 'All Mandates (5)'],
              ['villas', 'Cliffside Villas'],
              ['penthouses', 'Waterfront Crowns'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setMandateFilter(val)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  mandateFilter === val
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {visibleMandates.map((item) => (
            <div key={item.id} className={item.layout}>
              <GlassHudCard
                onClick={() => setLightboxItem(item)}
                className="h-full cursor-pointer"
              >
                <div className={`${item.aspect} w-full overflow-hidden bg-black relative`}>
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/65 backdrop-blur-xl px-3.5 py-1 text-[11px] font-bold text-cyan-200">
                    {item.tag}
                  </span>
                  <span className="absolute top-4 right-4 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-lg">
                    {formatMoney(item.priceUsd)}
                  </span>
                </div>

                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <MapPin size={13} className="text-cyan-400" />
                      <span>{item.location}</span>
                      <span>•</span>
                      <span className="text-emerald-300">{item.handover}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white mt-1">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
                    <span className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-white">
                      {formatArea(item.sqm)} + {formatArea(item.terraceSqm)} Deck
                    </span>
                    <span className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-cyan-300">
                      {item.beds} Beds
                    </span>
                  </div>
                </div>
              </GlassHudCard>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 04. LIVE 60/40 OFF-PLAN ESCROW & RENTAL YIELD ENGINE                */}
      {/* =================================================================== */}
      <section
        id="yield-engine"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <GlassHudCard glow="rgba(251,191,36,0.4)">
          <div className="p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-300/10 px-3.5 py-1 text-xs font-bold text-amber-200">
                <Calculator size={13} />
                <span>Interactive 60/40 Escrow &amp; Family Office ROI</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white">
                Simulate developer milestones &amp; annual yield live.
              </h2>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Residence Acquisition Value ({currency})</span>
                  <span className="text-cyan-300 font-bold text-sm">
                    {formatFullMoney(calcValueUsd)}
                  </span>
                </div>
                <input
                  type="range"
                  min={12000000}
                  max={65000000}
                  step={500000}
                  value={calcValueUsd}
                  onChange={(e) => setCalcValueUsd(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Projected Net Annual Yield</span>
                  <span className="text-amber-300 font-bold text-sm">
                    {calcYieldPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={5.0}
                  max={12.0}
                  step={0.1}
                  value={calcYieldPct}
                  onChange={(e) => setCalcYieldPct(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-cyan-300">20% Booking</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.2)}
                  </div>
                  <span className="text-[11px] text-slate-400">SPA Execution</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-cyan-300">40% Build</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-slate-400">Escrow Milestones</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-amber-300">40% Handover</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-slate-400">Key &amp; Title Deed</span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                    Estimated Net Annual Rental Return
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 block">
                    {formatFullMoney((calcValueUsd * calcYieldPct) / 100)} / yr
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => scrollTo('viewing-concierge')}
                  className="rounded-full bg-white px-5 py-3 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition cursor-pointer shrink-0"
                >
                  Request Full Dossier
                </button>
              </div>
            </div>
          </div>
        </GlassHudCard>
      </section>

      {/* =================================================================== */}
      {/* 05. 16:9 4K DRONE & INTERIOR CINEMA REEL                            */}
      {/* =================================================================== */}
      <section
        id="cinema-reel"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <GlassHudCard>
          <div className="p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">
                  16:9 4K Architectural Motion Engine
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white mt-1.5">
                  Preview Seedance 2.5 or Kling 4.0 drone tours live.
                </h2>
              </div>

              <input
                type="text"
                value={customVideoUrl}
                onChange={(e) => setCustomVideoUrl(e.target.value)}
                placeholder="Paste any .mp4 or .webm drone tour URL to test live..."
                className="w-full lg:w-96 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs text-white placeholder-slate-400 outline-none focus:border-cyan-400"
              />
            </div>

            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black border border-white/10">
              <video
                ref={videoRef}
                key={effectiveVideo}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                className="h-full w-full object-cover"
              >
                <source src={effectiveVideo} type="video/mp4" />
                <source src={effectiveVideo} type="video/webm" />
              </video>

              <div className="absolute bottom-4 left-4 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!videoRef.current) return;
                    if (videoRef.current.paused) {
                      videoRef.current.play();
                      setIsPlaying(true);
                    } else {
                      videoRef.current.pause();
                      setIsPlaying(false);
                    }
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/65 backdrop-blur-2xl text-white hover:bg-white hover:text-slate-950 transition cursor-pointer"
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!videoRef.current) return;
                    videoRef.current.muted = !videoRef.current.muted;
                    setIsMuted(videoRef.current.muted);
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/65 backdrop-blur-2xl text-white hover:bg-white hover:text-slate-950 transition cursor-pointer"
                >
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
              </div>
            </div>
          </div>
        </GlassHudCard>
      </section>

      {/* =================================================================== */}
      {/* 06. STANDALONE B2B LICENSING ($349 / $1,490) + FREE SAMPLE + AI     */}
      {/* =================================================================== */}
      <section
        id="licensing"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20"
      >
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">
            Standalone Real Estate Storefront • Kit 01 of 05
          </span>
          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.04em] text-white mt-2">
            License Solis Sky Penthouses.
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-4">
            Includes this complete 2026 Spatial Glass React JSX source code, 11 exclusive scenes
            (`hero_1` + `1..10` in WebP, 4K UHD &amp; 150MP Print), and 3 OOH billboard PSD mockups.
          </p>
        </div>

        {/* FREE SAMPLE VAULT BANNER */}
        <div className="max-w-5xl mx-auto mb-8">
          <GlassHudCard glow="rgba(52,211,153,0.5)">
            <div className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-gradient-to-r from-emerald-500/[0.09] via-transparent to-transparent">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-400/15 text-emerald-300">
                  <FolderArchive size={22} />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Free Agency &amp; Developer Sample Vault
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    Download Free 150MP Architectural Sample &amp; Spec Sheet (.TXT)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300/80 mt-1 max-w-xl">
                    Verify rectilinear tilt-shift verticals, travertine &amp; Starphire glass detail
                    at 150MP, and review commercial licensing before checkout.
                  </p>
                </div>
              </div>

              <a
                href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-xs font-bold text-slate-950 hover:bg-emerald-300 transition shrink-0 w-full md:w-auto"
              >
                <Download size={14} />
                <span>Download Free Sample + .TXT</span>
              </a>
            </div>
          </GlassHudCard>
        </div>

        {/* +$199 MOTION BUMP */}
        <div className="max-w-5xl mx-auto mb-8">
          <GlassHudCard
            onClick={() => setIncludeMotionBump(!includeMotionBump)}
            className="cursor-pointer"
          >
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    includeMotionBump ? 'bg-cyan-400 justify-end' : 'bg-white/15 justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-md block" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    Add 30s 4K/60fps Architectural Drone Motion Pack (Seedance 2.5 &amp; Kling 4.0)
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    16:9 twilight penthouse fly-around WebM, sales-gallery LED loop &amp; 9:16 Reels cut
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-cyan-400/15 border border-cyan-400/35 px-3.5 py-1 text-xs font-bold text-cyan-200 shrink-0">
                +$199 Add-On
              </span>
            </div>
          </GlassHudCard>
        </div>

        {/* TWO PRICING TIERS */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassHudCard>
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-200">
                    Multi-Client Agency License
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-300">
                    Kit 01 Standalone ZIP
                  </span>
                </div>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-5xl sm:text-6xl font-extrabold tracking-[-0.04em] text-white">
                    ${agencyPriceNum}
                  </span>
                  <span className="text-xs text-slate-400">one-time license</span>
                </div>
                <ul className="mt-8 space-y-3.5 pt-6 border-t border-white/10 text-xs sm:text-sm text-slate-200">
                  {[
                    'Complete Solis Sky Penthouses 2026 React + Framer Motion JSX',
                    '33 Visual Masters: hero_1 + 1..10 in WebP, 4K UHD & 150MP Print',
                    '3 Layered PSD Construction-Site Hoarding & Billboard Mockups',
                    'Unlimited Client Websites, Pitch Decks & OOH Print Campaigns',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Check size={14} className="text-cyan-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handlePurchaseTier('standard')}
                className="mt-10 w-full rounded-full border border-white/20 bg-white/[0.07] hover:bg-white hover:text-slate-950 py-4 text-xs sm:text-[13px] font-bold text-white transition cursor-pointer"
              >
                License Solis Sky Kit — ${agencyPriceNum}
              </button>
            </div>
          </GlassHudCard>

          <GlassHudCard glow="rgba(251,191,36,0.55)">
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full bg-gradient-to-b from-amber-400/[0.06] to-transparent">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-amber-200">
                    1-of-1 Exclusive Buyout
                  </span>
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-slate-950">
                    Single Developer / Buyer
                  </span>
                </div>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-5xl sm:text-6xl font-extrabold tracking-[-0.04em] text-white">
                    ${buyoutPriceNum}
                  </span>
                  <span className="text-xs text-slate-400">full IP transfer</span>
                </div>
                <ul className="mt-8 space-y-3.5 pt-6 border-t border-white/10 text-xs sm:text-sm text-white">
                  {[
                    'Permanent Store Removal of Solis Sky Penthouses (Code + 33 Files)',
                    '10 Custom 150MP Tilt-Shift Renders Tailored to Your Project',
                    'Private AD100 Tilt-Shift Optical Prompt Ruleset Included',
                    'Signed Enterprise 1-of-1 IP Transfer Certificate',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Check size={14} className="text-amber-300 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handlePurchaseTier('buyout')}
                className="mt-10 w-full rounded-full bg-white hover:bg-amber-300 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 shadow-[0_0_35px_rgba(255,255,255,0.22)] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock size={14} />
                <span>Buyout Solis Sky Kit — ${buyoutPriceNum}</span>
              </button>
            </div>
          </GlassHudCard>
        </div>

        {/* AI VIEWING CONCIERGE + FAQ */}
        <div
          id="viewing-concierge"
          className="scroll-mt-28 max-w-5xl mx-auto mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <GlassHudCard className="lg:col-span-7">
            <div className="p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-white">
                    24/7 AI Private Viewing &amp; Licensing Desk
                  </span>
                </div>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] text-white outline-none"
                >
                  {VIEWING_SLOTS.map((s) => (
                    <option key={s} value={s} className="bg-[#0B101B]">
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div
                ref={chatScrollRef}
                className="h-40 overflow-y-auto space-y-2.5 rounded-2xl bg-black/45 p-4 border border-white/[0.06] mb-3"
              >
                {chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-cyan-400 text-slate-950 font-bold'
                          : 'bg-white/[0.07] text-slate-200'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendConcierge} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about floorplans, 150MP billboard specs, or buyout..."
                  className="flex-1 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs text-white placeholder-slate-400 outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition cursor-pointer"
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          </GlassHudCard>

          <GlassHudCard className="lg:col-span-5">
            <div className="p-7 divide-y divide-white/10">
              <div className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Kit 01 FAQ
              </div>
              {STANDALONE_FAQS.map((item, idx) => (
                <div key={item.q} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-semibold text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={15}
                      className={`shrink-0 text-slate-400 transition ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="pt-2 text-xs text-slate-400 leading-relaxed">{item.a}</p>
                  )}
                </div>
              ))}
            </div>
          </GlassHudCard>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 07. FULL 4-COLUMN MODERN BROKERAGE FOOTER                           */}
      {/* =================================================================== */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#04060C] pt-16 pb-28 text-white">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-400/10 text-cyan-300">
                  <Building2 size={18} />
                </span>
                <span className="text-base font-extrabold tracking-[-0.02em]">
                  SOLIS INTERNATIONAL REALTY
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
                Ultra-prime sky penthouses, cantilevered cliffside villas, and off-plan trophy
                developments across Dubai, Monaco, Miami, and St. Moritz.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Real Estate Kits (5)
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-300">
                {REAL_ESTATE_KIT_PAGES.map((k) => (
                  <li key={k.id}>
                    <Link to={k.path} className="hover:text-cyan-300 transition">
                      {k.code}. {k.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3 text-xs text-slate-300">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Private Advisory Desks
              </h4>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                <span>Marina Gate Penthouse Suite 71, Dubai UAE</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                <span>Place du Casino, 98000 Monte-Carlo</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-cyan-400 shrink-0" />
                <span>+971 4 550 8900 • 24/7 Family Office</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-cyan-400 shrink-0" />
                <span>Private Viewings Daily by Appointment</span>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Off-Market Pocket Dossiers
              </h4>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) {
                    setNewsletterDone(true);
                    setNewsletterEmail('');
                  }
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Investor email..."
                    className="w-full rounded-full border border-white/15 bg-white/[0.05] pl-9 pr-3 py-2.5 text-xs text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-white px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition cursor-pointer"
                >
                  Join
                </button>
              </form>
              {newsletterDone && (
                <p className="text-[11px] font-semibold text-emerald-400">
                  ✓ Registered for Confidential Off-Market Releases.
                </p>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} Solis Sky Penthouses. All Rights Reserved.</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Globe size={13} className="text-cyan-400" /> {currency} • {unitSystem.toUpperCase()}
            </span>
          </div>
        </div>
      </footer>

      <SolisFloatingSwitcher />

      {/* 150MP LIGHTBOX MODAL */}
      {lightboxItem &&
        createPortal(
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/92 p-4 sm:p-6 backdrop-blur-3xl font-['Plus_Jakarta_Sans','Inter',sans-serif]"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white hover:text-slate-950 transition cursor-pointer"
            >
              <X size={18} />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full rounded-[28px] border border-white/15 bg-[#0B101B] p-3 sm:p-4 shadow-2xl"
            >
              <div className="overflow-hidden rounded-[20px] bg-black">
                <img
                  src={lightboxItem.src}
                  alt={lightboxItem.title}
                  className="max-h-[75vh] w-full object-contain"
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-3 pt-4 pb-2">
                <div>
                  <p className="text-xs font-bold text-cyan-300">{lightboxItem.tag}</p>
                  <h4 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {lightboxItem.title}
                  </h4>
                </div>
                <a
                  href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition"
                >
                  <Download size={12} /> Free 150MP Sample
                </a>
              </div>
            </div>
          </motion.div>,
          document.body
        )}

      <LoginRequiredModal
        isOpen={loginModal.isOpen}
        onClose={() =>
          setLoginModal({ isOpen: false, tierName: '', price: '0.00', zipLink: '' })
        }
        packageName={loginModal.tierName}
        price={loginModal.price}
        onLoginSuccess={async (user) => {
          await recordOrderIntent(user, loginModal.tierName, loginModal.price);
          setCheckoutData({
            isOpen: true,
            name: loginModal.tierName,
            price: loginModal.price,
            zipLink: loginModal.zipLink,
          });
          setLoginModal({ isOpen: false, tierName: '', price: '0.00', zipLink: '' });
        }}
      />

      <AnimatePresence>
        {checkoutData.isOpen && (
          <V8SecureCheckout
            isOpen={checkoutData.isOpen}
            productName={checkoutData.name}
            price={checkoutData.price}
            zipLink={checkoutData.zipLink}
            onClose={() =>
              setCheckoutData({ isOpen: false, name: '', price: '0.00', zipLink: '' })
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
}