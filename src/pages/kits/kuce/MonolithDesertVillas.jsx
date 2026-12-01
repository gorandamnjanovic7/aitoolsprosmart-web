// ============================================================================
// FAJL: src/pages/kits/kuce/MonolithDesertVillas.jsx (DEO 1 OD 2)
// STANDALONE REAL ESTATE KIT 03 OF 05 — URL: /monolith-desert-villas
// 2026 SPATIAL GLASS + THERMAL ZERO-G VORTEX & RADIAL IRIS SPLIT CONFIGURATOR
// Strictly Unique Assets from public/vile: hero_3.webp + 21.webp .. 30.webp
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
  useSpring,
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
  Download,
  Flame,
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
  Sun,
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
// POJEDINAČNI CONFIG SAMO ZA KIT 03 (MONOLITH DESERT VILLAS)
// ============================================================================
export const REAL_ESTATE_KIT_CONFIG = {
  pageId: 'monolith_desert_villas_03',
  standardZipLink: 'https://drive.google.com/your-realestate-03-standard-349-zip-link',
  buyoutZipLink: 'https://drive.google.com/your-realestate-03-exclusive-1490-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-desert-dunes-at-sunset-41524-large.mp4',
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
  { id: 2, code: '02', name: 'Coastal Cliff Estates', subtitle: 'Zero-G Antigravity Rail', path: '/coastal-cliff-estates', dot: 'bg-amber-400' },
  { id: 3, code: '03', name: 'Monolith Desert Villas', subtitle: 'Split-Screen Configurator', path: '/monolith-desert-villas', dot: 'bg-orange-400' },
  { id: 4, code: '04', name: 'Nordic Alpine Sanctuaries', subtitle: '150MP Zoom Inspector', path: '/nordic-alpine-sanctuaries', dot: 'bg-sky-400' },
  { id: 5, code: '05', name: 'Sovereign Island Mandates', subtitle: 'Off-Market Private Vault', path: '/sovereign-island-mandates', dot: 'bg-emerald-400' },
];

// ============================================================================
// 01. SPLIT-SCREEN MONOLITH CONFIGURATOR (SLIKE /vile/21.webp .. 25.webp)
// ============================================================================
const DESERT_PAVILION_ZONES = [
  {
    id: 'vile-21',
    code: 'WING 21',
    material: 'Rammed Earth & Corten Cantilever',
    exposure: '285° West Canyon Sunset',
    title: 'Obsidian Mirror Reflection Basin',
    subtitle: '40m Zero-Edge Desert Oasis Pool & Sunken Basalt Fire Lounge',
    sqm: 1080,
    beds: 6,
    priceUsd: 34500000,
    src: '/vile/21.webp',
  },
  {
    id: 'vile-22',
    code: 'WING 22',
    material: 'Honed Sandstone & Starphire Glass',
    exposure: '360° Red-Rock Mesa Horizon',
    title: 'Solar-Shielded Great Pavilion',
    subtitle: '6.8m Retractable Glass Walls Merging Indoor Salon & Desert Dunes',
    sqm: 940,
    beds: 5,
    priceUsd: 29800000,
    src: '/vile/22.webp',
  },
  {
    id: 'vile-23',
    code: 'WING 23',
    material: 'Board-Formed Concrete & Bronze',
    exposure: 'South-West Starlight Atrium',
    title: 'Subterranean Bedrock Wine & Art Vault',
    subtitle: 'Geothermal Climate Gallery + 3,000-Bottle Collector Tasting Room',
    sqm: 1240,
    beds: 6,
    priceUsd: 42000000,
    src: '/vile/23.webp',
  },
  {
    id: 'vile-24',
    code: 'WING 24',
    material: 'Travertine Monolith & Charred Cedar',
    exposure: 'East Sunrise Ridge + Helipad',
    title: 'Astronomical Stargazing Courtyard',
    subtitle: 'Open-Oculus Sky Sanctum with Heated Travertine Thermal Plunge',
    sqm: 860,
    beds: 5,
    priceUsd: 26900000,
    src: '/vile/24.webp',
  },
  {
    id: 'vile-25',
    code: 'WING 25',
    material: 'Anodized Copper & Low-Iron Glass',
    exposure: 'Private Canyon Promontory',
    title: '6-Car Desert Hypercar Gallery',
    subtitle: 'Turntable Collector Pavilion & Private Guest Casita Compound',
    sqm: 1490,
    beds: 7,
    priceUsd: 49500000,
    src: '/vile/25.webp',
  },
];

// ============================================================================
// 02. ARID MODERNISM PORTFOLIO (/vile/26.webp .. 30.webp)
// ============================================================================
const DESERT_MANDATES = [
  {
    id: 'vile-26',
    tag: 'MANDATE #26 • ALULA CANYON',
    category: 'canyon',
    title: 'Mirage Sovereign — Carved Sandstone Sanctuary',
    location: 'AlUla / Red Sea Reserve',
    sqm: 1320,
    terraceSqm: 490,
    beds: 7,
    handover: 'Q4 2026 Turnkey',
    priceUsd: 46000000,
    layout: 'lg:col-span-7',
    aspect: 'aspect-[16/10]',
    floatPhase: 0,
    src: '/vile/26.webp',
  },
  {
    id: 'vile-27',
    tag: 'MANDATE #27 • TROON BOULDERS',
    category: 'oasis',
    title: 'Solana Crest — Corten & Glass Desert Oasis',
    location: 'Scottsdale • Arizona',
    sqm: 890,
    terraceSqm: 320,
    beds: 5,
    handover: 'Immediate',
    priceUsd: 24500000,
    layout: 'lg:col-span-5',
    aspect: 'aspect-[16/10]',
    floatPhase: 0.7,
    src: '/vile/27.webp',
  },
  {
    id: 'vile-28',
    tag: 'MANDATE #28 • PALM SPRINGS CROWN',
    category: 'oasis',
    title: 'Coachella Horizon — Full-Ridge Mid-Century 2026 Compound',
    location: 'Bighorn / Palm Desert',
    sqm: 1640,
    terraceSqm: 610,
    beds: 8,
    handover: 'Immediate',
    priceUsd: 59000000,
    layout: 'lg:col-span-12',
    aspect: 'aspect-[21/9]',
    floatPhase: 0.35,
    src: '/vile/28.webp',
  },
  {
    id: 'vile-29',
    tag: 'MANDATE #29 • RED ROCK MESA',
    category: 'canyon',
    title: 'Kiva — Rammed-Earth Escarpment Compound',
    location: 'Sedona / Amangiri Corridor',
    sqm: 970,
    terraceSqm: 360,
    beds: 6,
    handover: 'Q2 2027 Off-Plan',
    priceUsd: 35800000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    floatPhase: 0.15,
    src: '/vile/29.webp',
  },
  {
    id: 'vile-30',
    tag: 'MANDATE #30 • DUBAI DESERT RESERVE',
    category: 'oasis',
    title: 'Dune One — Private Lagoon & Equestrian Sanctuary',
    location: 'Al Barari / Dubai Dunes',
    sqm: 1410,
    terraceSqm: 520,
    beds: 7,
    handover: 'Turnkey 2026',
    priceUsd: 44200000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    floatPhase: 0.9,
    src: '/vile/30.webp',
  },
];

const VIEWING_SLOTS = [
  '09:30 CET — Private Helicopter Mesa Landing',
  '13:00 CET — 60/40 Desert Reserve Briefing',
  '16:30 CET — Agency Licensing Desk',
  '20:00 CET — 1-of-1 Exclusive Buyout Call',
];

const STANDALONE_FAQS = [
  {
    q: 'How does Kit 03 (Monolith Desert Villas) stand out from Kits 01 & 02?',
    a: 'Kit 03 features Thermal Zero-G Vortex ember physics, a Split-Screen Architectural Configurator with circular radial iris reveal transitions, copper/terracotta spatial glass accents, and 11 exclusive desert-modernism scenes (hero_3 + 21..30 in WebP, 4K & 150MP).',
  },
  {
    q: 'Are all 11 desert architectural scenes ready for 150MP OOH print hoardings?',
    a: 'Yes. Every scene includes WebP, 4K UHD, and 150MP Ultra-Print masters with rectilinear tilt-shift verticals engineered for large-format development hoardings and investor monographs.',
  },
  {
    q: 'Can I inspect a free 150MP sample before licensing?',
    a: 'Yes. Click any "Free 150MP Sample + .TXT" button on this page to verify rammed-earth, corten steel, and Starphire glass micro-texture.',
  },
  {
    q: 'What happens upon purchasing the $1,490 1-of-1 Exclusive Buyout?',
    a: 'Monolith Desert Villas (React codebase + all 33 WebP/4K/150MP files) is permanently removed from our store, full IP transfers exclusively to you, and we produce 10 bespoke 150MP desert renders tailored to your development.',
  },
];

// ============================================================================
// THERMAL ZERO-G ANTIGRAVITY VORTEX CANVAS (SINUSOIDAL UPWARD EMBERS + SWIRL)
// ============================================================================
function ThermalAntigravityCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let tick = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: -9999, y: -9999 };
    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    const count = Math.min(85, Math.floor(window.innerWidth / 18));
    const embers = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: 0,
      vy: -0.32 - Math.random() * 0.65,
      r: 1.1 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      warm: i % 3 !== 0,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const render = () => {
      tick += 0.018;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        const waveX = Math.sin(tick + e.phase) * 0.35;

        const dx = e.x - mouse.x;
        const dy = e.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Antigravity tangential vortex + repulsion near cursor
        if (dist < 165 && dist > 0.1) {
          const force = (165 - dist) / 165;
          e.vx += ((dx / dist) * 0.35 - (dy / dist) * 0.28) * force;
          e.vy += ((dy / dist) * 0.35 + (dx / dist) * 0.28) * force;
        }

        e.vx = e.vx * 0.94 + waveX * 0.06;
        e.vy = e.vy * 0.95 + -0.42 * 0.05;
        e.x += e.vx;
        e.y += e.vy;

        if (e.y < -20) {
          e.y = canvas.height + 20;
          e.x = Math.random() * canvas.width;
        }
        if (e.x < -20) e.x = canvas.width + 20;
        if (e.x > canvas.width + 20) e.x = -20;

        // Subtle antigravity tail streak
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x - e.vx * 4, e.y - e.vy * 6);
        ctx.strokeStyle = e.warm
          ? `rgba(251, 146, 60, ${e.alpha * 0.38})`
          : `rgba(253, 224, 71, ${e.alpha * 0.32})`;
        ctx.lineWidth = e.r * 0.7;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = e.warm
          ? `rgba(251, 146, 60, ${e.alpha})`
          : `rgba(253, 224, 71, ${e.alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 opacity-85" />;
}

// ============================================================================
// CORTEN-COPPER ZERO-G LEVITATING GLASS CARD WITH 3D PERSPECTIVE GLIDE
// ============================================================================
function MonolithFloatCard({
  children,
  className = '',
  glow = 'rgba(251,146,60,0.44)',
  floatPhase = 0,
  enableTilt = true,
  onClick,
}) {
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sRx = useSpring(rx, { stiffness: 165, damping: 21 });
  const sRy = useSpring(ry, { stiffness: 165, damping: 21 });

  return (
    <motion.div
      animate={{ y: [0, -7, 0] }}
      transition={{
        duration: 5.8,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: floatPhase,
      }}
      style={
        enableTilt
          ? { rotateX: sRx, rotateY: sRy, transformPerspective: 1350 }
          : undefined
      }
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        mx.set(x);
        my.set(y);
        if (enableTilt) {
          rx.set(((y / r.height) - 0.5) * -6.5);
          ry.set(((x / r.width) - 0.5) * 6.5);
        }
      }}
      onMouseLeave={() => {
        mx.set(-500);
        my.set(-500);
        rx.set(0);
        ry.set(0);
      }}
      onClick={onClick}
      className={`group relative rounded-[28px] p-[1.5px] bg-gradient-to-br from-orange-400/40 via-white/10 to-amber-300/35 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.75)] ${className}`}
    >
      <motion.div
        style={{
          background: useMotionTemplate`radial-gradient(430px circle at ${mx}px ${my}px, ${glow}, transparent 75%)`,
        }}
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div className="relative h-full w-full rounded-[26.5px] bg-[#100C0A]/92 backdrop-blur-3xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.13)]">
        {children}
      </div>
    </motion.div>
  );
}

// ============================================================================
// FLOATING KIT 03 SWITCHER (PREV: KIT 02 <-> NEXT: KIT 04)
// ============================================================================
function DesertFloatingSwitcher() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <button
          type="button"
          onClick={() => navigate('/coastal-cliff-estates')}
          className="group flex items-center gap-2.5 rounded-full border border-white/15 bg-[#100C0A]/90 px-5 py-3 text-xs font-semibold text-white backdrop-blur-2xl shadow-2xl hover:border-orange-400/55 transition cursor-pointer"
        >
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
          <span>Prev: Coastal Cliff Estates</span>
        </button>
      </div>

      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end gap-2.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-80 rounded-3xl border border-white/15 bg-[#100C0A]/95 p-2 backdrop-blur-3xl shadow-2xl"
            >
              <div className="px-3.5 py-2.5 flex items-center justify-between text-[11px] font-medium text-white/50">
                <Link
                  to="/obsidian-crown-sovereign"
                  onClick={() => setOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  ← Diamonds
                </Link>
                <span className="text-orange-300 font-semibold">Real Estate Vault (5)</span>
              </div>

              <div className="space-y-1">
                {REAL_ESTATE_KIT_PAGES.map((item) => {
                  const isCurrent = item.id === 3;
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
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#100C0A]/90 px-4 py-3 text-xs font-semibold text-white backdrop-blur-2xl hover:border-orange-400/55 transition cursor-pointer"
          >
            <Layers size={14} className="text-orange-400" />
            <span>Estate Kit 03 / 05</span>
            <ChevronUp size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/nordic-alpine-sanctuaries')}
            className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-orange-400 to-amber-300 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-[0_0_30px_rgba(251,146,60,0.38)] hover:brightness-110 transition cursor-pointer"
          >
            <span className="hidden sm:inline">Next: Nordic Alpine Sanctuaries</span>
            <span className="sm:hidden">Kit 04</span>
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}
// ============================================================================
// FAJL: src/pages/kits/kuce/MonolithDesertVillas.jsx (DEO 2 OD 2)
// ZALEPI TAČNO ISPOD PRVOG DELA
// ============================================================================

export default function MonolithDesertVillas() {
  // LIVE GLOBAL UNIT & CURRENCY CONVERTERS
  const [unitSystem, setUnitSystem] = useState('sqm'); // 'sqm' | 'sqft'
  const [currency, setCurrency] = useState('USD'); // 'USD' | 'EUR' | 'AED'

  // SPLIT-SCREEN CONFIGURATOR & PORTFOLIO FILTER STATE
  const [activeWingIdx, setActiveWingIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(false);
  const [mandateFilter, setMandateFilter] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // HERO 3D ZERO-G MAGNETIC TILT
  const heroTiltX = useMotionValue(0);
  const heroTiltY = useMotionValue(0);
  const smoothHeroX = useSpring(heroTiltX, { stiffness: 150, damping: 22 });
  const smoothHeroY = useSpring(heroTiltY, { stiffness: 150, damping: 22 });

  // OFF-PLAN 60/40 ESCROW & DESERT SANCTUARY YIELD ENGINE
  const [calcValueUsd, setCalcValueUsd] = useState(38000000);
  const [calcYieldPct, setCalcYieldPct] = useState(8.9);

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
      text: 'Welcome to Monolith Desert Villas — Arid Architecture Desk. Ask about private canyon reserves, test our 60/40 escrow schedule, download the free 150MP sample, or license this standalone React storefront.',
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
  const activeWing = DESERT_PAVILION_ZONES[activeWingIdx];
  const effectiveVideo = customVideoUrl.trim() || REAL_ESTATE_KIT_CONFIG.defaultDemoVideo;

  const visibleMandates =
    mandateFilter === 'all'
      ? DESERT_MANDATES
      : DESERT_MANDATES.filter((m) => m.category === mandateFilter);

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
    if (!autoCycle) return undefined;
    const t = setInterval(() => {
      setActiveWingIdx((p) => (p + 1) % DESERT_PAVILION_ZONES.length);
    }, 4500);
    return () => clearInterval(t);
  }, [autoCycle]);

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
      ? ' + 30s 4K Seedance 2.5/Kling 4.0 Desert Drone Reel'
      : '';
    const productName = isBuyout
      ? `1-of-1 Exclusive Buyout: Monolith Desert Villas Standalone React Kit (33 Files + 3 OOH PSD)${motionSuffix}`
      : `Agency License: Monolith Desert Villas Standalone React Kit + 11 Scenes (WebP/4K/150MP) + 3 PSD${motionSuffix}`;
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
          vault: 'Monolith Desert Villas Standalone Kit (03)',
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
    <div className="min-h-screen bg-[#090605] text-white font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-orange-400 selection:text-slate-950 overflow-x-hidden relative">
      <Helmet>
        <title>Monolith Desert Villas — Thermal Zero-G Real Estate Kit (03)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <style>{`
        @keyframes mdSpinCW {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes mdSpinCCW {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .md-solar-cw { animation: mdSpinCW 16s linear infinite; }
        .md-solar-ccw { animation: mdSpinCCW 10s linear infinite; }
      `}</style>

      {/* THERMAL ANTIGRAVITY VORTEX EMBERS + DESERT DUSK AMBIENCE */}
      <ThermalAntigravityCanvas />
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-44 left-1/3 h-[540px] w-[960px] rounded-full bg-gradient-to-r from-orange-500/14 via-amber-500/10 to-rose-500/10 blur-[155px]" />
      </div>

      {/* =================================================================== */}
      {/* TOP SPATIAL TELEMETRY BAR (LIVE M²/FT² & USD/EUR/AED SWITCHERS)     */}
      {/* =================================================================== */}
      <div className="relative z-40 border-b border-white/[0.08] bg-[#0D0907]/90 backdrop-blur-xl px-4 sm:px-8 py-2 text-[11px] font-medium text-stone-300">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={13} className="text-orange-400 shrink-0" />
            <span>
              Thermal Zero-G Desert Modernism • 150MP Tilt-Shift OOH Print Ready • Kit 03 / 05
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
                      ? 'bg-orange-400 text-slate-950'
                      : 'text-stone-400 hover:text-white'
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
                      : 'text-stone-400 hover:text-white'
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
      {/* FLOATING GLASS BROKERAGE NAVBAR WITH SOLAR GYRO REACTOR             */}
      {/* =================================================================== */}
      <header className="sticky top-20 z-40 w-full border-b border-white/[0.09] bg-[#090605]/85 backdrop-blur-3xl">
        <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 text-left cursor-pointer shrink-0 group"
          >
            {/* SOLAR THERMAL ZERO-G ORB */}
            <div className="relative flex h-11 w-11 items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-dashed border-orange-400/75 md-solar-cw" />
              <span className="absolute inset-1.5 rounded-full border border-amber-300/65 md-solar-ccw" />
              <Sun size={16} className="text-orange-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-[-0.02em] text-white">
                  MONOLITH DESERT VILLAS
                </span>
                <span className="h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_12px_#FB923C]" />
              </div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                Arid Canyon &amp; Oasis Realty • Kit 03
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-stone-300">
            {[
              ['Split Configurator', 'split-configurator'],
              ['Desert Mandates', 'desert-mandates'],
              ['60/40 Yield Engine', 'yield-engine'],
              ['16:9 Drone Reel', 'cinema-reel'],
              ['Licensing', 'licensing'],
            ].map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="hover:text-orange-300 transition cursor-pointer"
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
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-400 to-amber-300 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 shadow-[0_0_28px_rgba(251,146,60,0.35)] transition cursor-pointer"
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
              className="overflow-hidden border-t border-white/10 bg-[#120D0B] xl:hidden"
            >
              <div className="px-6 py-5 flex flex-col gap-3">
                {[
                  ['Split-Screen Pavilion Configurator (21–25)', 'split-configurator'],
                  ['Desert Canyon & Oasis Mandates (26–30)', 'desert-mandates'],
                  ['60/40 Off-Plan & Yield Simulator', 'yield-engine'],
                  ['16:9 4K Desert Drone Reel', 'cinema-reel'],
                  ['Standalone Licensing ($349)', 'licensing'],
                ].map(([label, id]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="py-2 text-left text-sm font-semibold text-white/85 hover:text-orange-300"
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
      {/* 01. 21:9 MAGNETIC ZERO-G DESERT HERO (/vile/hero_3.webp)            */}
      {/* =================================================================== */}
      <section className="relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 pt-6 pb-16">
        <div
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            heroTiltX.set((((e.clientY - r.top) / r.height) - 0.5) * -6);
            heroTiltY.set((((e.clientX - r.left) / r.width) - 0.5) * 6);
          }}
          onMouseLeave={() => {
            heroTiltX.set(0);
            heroTiltY.set(0);
          }}
          style={{ perspective: 1700 }}
        >
          <motion.div
            style={{ rotateX: smoothHeroX, rotateY: smoothHeroY }}
            className="relative min-h-[78vh] w-full overflow-hidden rounded-[34px] p-[2px] bg-gradient-to-br from-orange-400/55 via-white/15 to-amber-300/45 shadow-[0_40px_130px_rgba(0,0,0,0.92)]"
          >
            <div className="relative min-h-[77.5vh] w-full overflow-hidden rounded-[32px] bg-black flex flex-col justify-between p-6 sm:p-10 lg:p-14">
              <img
                src="/vile/hero_3.webp"
                alt="Monolith Desert Villas Flagship Hero"
                className="absolute inset-0 h-full w-full object-cover object-center scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090605]/92 via-[#090605]/55 to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090605]/95 via-transparent to-black/20" />

              {/* TOP FLOATING THERMAL BADGES */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex items-center gap-2 rounded-full border border-orange-400/45 bg-black/60 backdrop-blur-2xl px-4 py-1.5 text-xs font-semibold text-orange-200"
                >
                  <Flame size={13} className="text-orange-400" />
                  <span>Thermal Zero-G Sanctuary • Cambo WRS + PhaseOne 150MP</span>
                </motion.div>

                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      src: '/vile/hero_3.webp',
                      title: 'Rammed-Earth & Corten Desert Pavilion',
                      tag: 'HERO_03 • 21:9 WIDESCREEN MASTER',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/60 backdrop-blur-2xl px-4 py-2 text-xs font-semibold text-white hover:bg-white hover:text-slate-950 transition cursor-pointer"
                >
                  <Maximize2 size={13} />
                  <span>Inspect Full 150MP Hero</span>
                </button>
              </div>

              {/* LEFT ASYMMETRIC COPY MATCHING HERO_3 REFLECTION BASIN */}
              <div className="relative z-10 max-w-2xl my-auto py-10">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-orange-300 mb-3">
                  AlUla Reserve • Scottsdale • Palm Desert • Al Barari
                </span>
                <h1 className="text-4xl sm:text-6xl lg:text-[4.55rem] font-extrabold tracking-[-0.045em] leading-[0.99] text-white">
                  Sculpted rammed-earth monoliths in pure silence.
                </h1>
                <p className="mt-5 text-sm sm:text-base text-stone-200/85 leading-relaxed max-w-xl">
                  Interactive split-screen pavilion configurator with radial iris transitions,
                  thermal Zero-G ember physics, and 150MP tilt-shift desert visual masters.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollTo('split-configurator')}
                    className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-orange-400 to-amber-300 px-7 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 hover:brightness-110 shadow-[0_0_40px_rgba(251,146,60,0.38)] transition cursor-pointer"
                  >
                    <span>Configure 5 Desert Wings</span>
                    <ArrowRight size={15} />
                  </button>

                  <a
                    href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-black/60 hover:bg-white/15 backdrop-blur-2xl px-6 py-4 text-xs sm:text-[13px] font-semibold text-white transition"
                  >
                    <Download size={14} className="text-emerald-300" />
                    <span>Free 150MP Sample + .TXT</span>
                  </a>
                </div>
              </div>

              {/* FLOATING ZERO-G TELEMETRY BAR */}
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-orange-400/25 bg-[#120D0B]/85 backdrop-blur-2xl p-4 sm:p-5"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400 block">
                    Compound Span
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-white mt-0.5 block">
                    {formatArea(1640)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400 block">
                    Starting Reserve
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-orange-300 mt-0.5 block">
                    {formatMoney(24500000)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400 block">
                    Thermal Envelope
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-amber-200 mt-0.5 block">
                    Rammed Earth + Corten
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400 block">
                    Kit 03 Assets
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-white mt-0.5 block">
                    11 Scenes • 150MP
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 02. SPLIT-SCREEN RADIAL IRIS CONFIGURATOR (/vile/21.webp .. 25.webp)*/}
      {/* =================================================================== */}
      <section
        id="split-configurator"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
              Interactive Split-Screen Configurator • Assets 21 – 25
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Select a desert pavilion wing to iris-reveal.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAutoCycle((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-orange-400/40 bg-orange-400/10 px-5 py-2.5 text-xs font-bold text-orange-200 hover:bg-orange-400 hover:text-slate-950 transition cursor-pointer self-start"
          >
            {autoCycle ? <Pause size={14} /> : <Play size={14} />}
            <span>{autoCycle ? 'Auto-Iris Active' : 'Start Auto-Iris Tour'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT 5 LEVITATING PAVILION SELECTOR PADS */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            {DESERT_PAVILION_ZONES.map((wing, idx) => {
              const isSelected = idx === activeWingIdx;
              return (
                <motion.button
                  key={wing.id}
                  type="button"
                  whileHover={{ x: 6 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setActiveWingIdx(idx)}
                  className={`w-full text-left rounded-[22px] p-4 sm:p-5 border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-orange-400 bg-gradient-to-r from-orange-500/20 via-[#18110E] to-[#120D0A] shadow-[0_12px_40px_rgba(251,146,60,0.22)]'
                      : 'border-white/10 bg-[#100C0A]/85 hover:border-white/25 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black">
                      <img
                        src={wing.src}
                        alt={wing.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-orange-300 block">
                        {wing.code} • {formatArea(wing.sqm)}
                      </span>
                      <span className="text-sm sm:text-base font-extrabold text-white truncate block mt-0.5">
                        {wing.title}
                      </span>
                      <span className="text-[11px] text-stone-400 truncate block">
                        {wing.material}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-extrabold text-amber-200 block">
                      {formatMoney(wing.priceUsd)}
                    </span>
                    <span className="text-[10px] text-stone-400">{wing.beds} Suites</span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* RIGHT RADIAL IRIS REVEAL STAGE */}
          <div className="lg:col-span-7">
            <MonolithFloatCard enableTilt={false} className="h-full">
              <div className="p-4 sm:p-6 h-full flex flex-col justify-between gap-5">
                <div
                  onClick={() =>
                    setLightboxItem({
                      src: activeWing.src,
                      title: activeWing.title,
                      tag: `${activeWing.code} • ${activeWing.material}`,
                    })
                  }
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-black cursor-zoom-in"
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeWing.id}
                      src={activeWing.src}
                      alt={activeWing.title}
                      initial={{ opacity: 0, scale: 1.07, clipPath: 'circle(10% at 50% 50%)' }}
                      animate={{ opacity: 1, scale: 1, clipPath: 'circle(145% at 50% 50%)' }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090605]/90 via-transparent to-black/20" />

                  <div className="absolute top-4 left-4 rounded-full border border-orange-400/40 bg-black/65 backdrop-blur-xl px-3.5 py-1.5 text-xs font-bold text-orange-200">
                    {activeWing.exposure}
                  </div>
                  <div className="absolute bottom-4 right-4 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-slate-950 flex items-center gap-1.5">
                    <Maximize2 size={12} /> 150MP Zoom
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-1">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-orange-300">
                      {activeWing.material}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-white mt-1">
                      {activeWing.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-300 mt-1">
                      {activeWing.subtitle}
                    </p>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <div className="text-2xl font-extrabold text-orange-300">
                      {formatFullMoney(activeWing.priceUsd)}
                    </div>
                    <div className="text-xs text-stone-400 mt-0.5">
                      {formatArea(activeWing.sqm)} • {activeWing.beds} Bedrooms
                    </div>
                  </div>
                </div>
              </div>
            </MonolithFloatCard>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 03. LEVITATING DESERT MANDATES (/vile/26.webp .. 30.webp)           */}
      {/* =================================================================== */}
      <section
        id="desert-mandates"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
              3D Zero-G Desert Portfolio • Assets 26 – 30
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Red-rock canyons &amp; private dune compounds.
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-1.5 self-start">
            {[
              ['all', 'All Desert Estates (5)'],
              ['canyon', 'Canyon & Mesa'],
              ['oasis', 'Dune & Oasis Compounds'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setMandateFilter(val)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  mandateFilter === val
                    ? 'bg-orange-400 text-slate-950'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {visibleMandates.map((item) => (
            <div key={item.id} className={item.layout}>
              <MonolithFloatCard
                floatPhase={item.floatPhase}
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
                  <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/65 backdrop-blur-xl px-3.5 py-1 text-[11px] font-bold text-orange-200">
                    {item.tag}
                  </span>
                  <span className="absolute top-4 right-4 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-lg">
                    {formatMoney(item.priceUsd)}
                  </span>
                </div>

                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-stone-400">
                      <MapPin size={13} className="text-orange-400" />
                      <span>{item.location}</span>
                      <span>•</span>
                      <span className="text-amber-300">{item.handover}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white mt-1">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
                    <span className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-white">
                      {formatArea(item.sqm)} + {formatArea(item.terraceSqm)} Patio
                    </span>
                    <span className="rounded-full border border-orange-400/30 bg-orange-400/10 px-3.5 py-1.5 text-orange-200">
                      {item.beds} Beds
                    </span>
                  </div>
                </div>
              </MonolithFloatCard>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 04. LIVE 60/40 OFF-PLAN ESCROW & DESERT SANCTUARY YIELD ENGINE      */}
      {/* =================================================================== */}
      <section
        id="yield-engine"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <MonolithFloatCard enableTilt={false} glow="rgba(251,191,36,0.42)">
          <div className="p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/35 bg-orange-400/10 px-3.5 py-1 text-xs font-bold text-orange-200">
                <Calculator size={13} />
                <span>Desert Reserve 60/40 Escrow &amp; Hospitality Yield</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white">
                Simulate desert compound milestones &amp; winter retreat ROI.
              </h2>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-stone-300">
                  <span>Desert Compound Valuation ({currency})</span>
                  <span className="text-orange-300 font-bold text-sm">
                    {formatFullMoney(calcValueUsd)}
                  </span>
                </div>
                <input
                  type="range"
                  min={15000000}
                  max={65000000}
                  step={500000}
                  value={calcValueUsd}
                  onChange={(e) => setCalcValueUsd(Number(e.target.value))}
                  className="w-full accent-orange-400 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-stone-300">
                  <span>Projected Annual Retreat Yield</span>
                  <span className="text-amber-300 font-bold text-sm">
                    {calcYieldPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={5.5}
                  max={13.0}
                  step={0.1}
                  value={calcYieldPct}
                  onChange={(e) => setCalcYieldPct(Number(e.target.value))}
                  className="w-full accent-amber-300 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-orange-300">20% Booking</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.2)}
                  </div>
                  <span className="text-[11px] text-stone-400">Land &amp; Escrow</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-orange-300">40% Monolith</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-stone-400">Earth &amp; Glazing</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-amber-300">40% Handover</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-stone-400">Sovereign Title</span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                    Estimated Net Annual Retreat Return
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 block">
                    {formatFullMoney((calcValueUsd * calcYieldPct) / 100)} / yr
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => scrollTo('viewing-concierge')}
                  className="rounded-full bg-white px-5 py-3 text-xs font-bold text-slate-950 hover:bg-orange-300 transition cursor-pointer shrink-0"
                >
                  Request Canyon Dossier
                </button>
              </div>
            </div>
          </div>
        </MonolithFloatCard>
      </section>

      {/* =================================================================== */}
      {/* 05. 16:9 4K DESERT DRONE CINEMA REEL                                */}
      {/* =================================================================== */}
      <section
        id="cinema-reel"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <MonolithFloatCard enableTilt={false}>
          <div className="p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
                  16:9 4K Canyon &amp; Dune Motion Slot
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white mt-1.5">
                  Preview Seedance 2.5 or Kling 4.0 desert fly-throughs live.
                </h2>
              </div>

              <input
                type="text"
                value={customVideoUrl}
                onChange={(e) => setCustomVideoUrl(e.target.value)}
                placeholder="Paste any .mp4 or .webm desert drone URL..."
                className="w-full lg:w-96 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs text-white placeholder-stone-400 outline-none focus:border-orange-400"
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
        </MonolithFloatCard>
      </section>

      {/* =================================================================== */}
      {/* 06. STANDALONE B2B LICENSING ($349 / $1,490) + FREE SAMPLE + AI     */}
      {/* =================================================================== */}
      <section
        id="licensing"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20"
      >
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
            Standalone Real Estate Storefront • Kit 03 of 05
          </span>
          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.04em] text-white mt-2">
            License Monolith Desert Villas.
          </h2>
          <p className="text-sm sm:text-base text-stone-400 mt-4">
            Includes this complete Thermal Zero-G React JSX codebase, 11 exclusive desert-modernism
            scenes (`hero_3` + `21..30` in WebP, 4K UHD &amp; 150MP Print), and 3 OOH billboard PSDs.
          </p>
        </div>

        {/* FREE SAMPLE VAULT BANNER */}
        <div className="max-w-5xl mx-auto mb-8">
          <MonolithFloatCard enableTilt={false} glow="rgba(52,211,153,0.5)">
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
                    Download Free 150MP Desert Architectural Sample &amp; .TXT Spec
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-300/80 mt-1 max-w-xl">
                    Verify rammed-earth grain, corten-steel patina, and Starphire glass reflections
                    at full 150MP before licensing.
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
          </MonolithFloatCard>
        </div>

        {/* +$199 MOTION BUMP */}
        <div className="max-w-5xl mx-auto mb-8">
          <MonolithFloatCard
            enableTilt={false}
            onClick={() => setIncludeMotionBump(!includeMotionBump)}
            className="cursor-pointer"
          >
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    includeMotionBump ? 'bg-orange-400 justify-end' : 'bg-white/15 justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-md block" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    Add 30s 4K/60fps Desert Canyon Drone Motion Pack (Seedance 2.5 &amp; Kling 4.0)
                  </div>
                  <div className="text-xs text-stone-400 mt-0.5">
                    16:9 twilight desert pavilion fly-around WebM, gallery loop &amp; 9:16 Reels cut
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-orange-400/15 border border-orange-400/35 px-3.5 py-1 text-xs font-bold text-orange-200 shrink-0">
                +$199 Add-On
              </span>
            </div>
          </MonolithFloatCard>
        </div>

        {/* TWO PRICING TIERS */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MonolithFloatCard floatPhase={0.1}>
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-stone-200">
                    Multi-Client Agency License
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-stone-300">
                    Kit 03 Standalone ZIP
                  </span>
                </div>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-5xl sm:text-6xl font-extrabold tracking-[-0.04em] text-white">
                    ${agencyPriceNum}
                  </span>
                  <span className="text-xs text-stone-400">one-time license</span>
                </div>
                <ul className="mt-8 space-y-3.5 pt-6 border-t border-white/10 text-xs sm:text-sm text-stone-200">
                  {[
                    'Complete Monolith Desert Villas Zero-G React + Framer Motion JSX',
                    '33 Visual Masters: hero_3 + 21..30 in WebP, 4K UHD & 150MP Print',
                    '3 Layered PSD Desert Development Hoarding & Billboard Mockups',
                    'Unlimited Client Websites, Pitch Decks & OOH Print Campaigns',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Check size={14} className="text-orange-400 shrink-0" />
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
                License Monolith Desert Kit — ${agencyPriceNum}
              </button>
            </div>
          </MonolithFloatCard>

          <MonolithFloatCard floatPhase={0.45} glow="rgba(251,146,60,0.6)">
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full bg-gradient-to-b from-orange-400/[0.08] to-transparent">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-orange-200">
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
                  <span className="text-xs text-stone-400">full IP transfer</span>
                </div>
                <ul className="mt-8 space-y-3.5 pt-6 border-t border-white/10 text-xs sm:text-sm text-white">
                  {[
                    'Permanent Store Removal of Monolith Desert Villas (Code + 33 Files)',
                    '10 Custom 150MP Desert Tilt-Shift Renders Tailored to Your Brief',
                    'Private AD100 Desert Modernism Prompt Ruleset Included',
                    'Signed Enterprise 1-of-1 IP Transfer Certificate',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Check size={14} className="text-orange-300 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handlePurchaseTier('buyout')}
                className="mt-10 w-full rounded-full bg-gradient-to-r from-orange-400 to-amber-300 hover:brightness-110 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 shadow-[0_0_35px_rgba(251,146,60,0.35)] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock size={14} />
                <span>Buyout Monolith Desert Kit — ${buyoutPriceNum}</span>
              </button>
            </div>
          </MonolithFloatCard>
        </div>

        {/* AI VIEWING CONCIERGE + FAQ */}
        <div
          id="viewing-concierge"
          className="scroll-mt-28 max-w-5xl mx-auto mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <MonolithFloatCard enableTilt={false} className="lg:col-span-7">
            <div className="p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-white">
                    24/7 AI Canyon Mandate &amp; Helipad Desk
                  </span>
                </div>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] text-white outline-none"
                >
                  {VIEWING_SLOTS.map((s) => (
                    <option key={s} value={s} className="bg-[#100C0A]">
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
                          ? 'bg-orange-400 text-slate-950 font-bold'
                          : 'bg-white/[0.07] text-stone-200'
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
                  placeholder="Ask about desert plots, solar autonomy, 150MP prints, or buyout..."
                  className="flex-1 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs text-white placeholder-stone-400 outline-none focus:border-orange-400"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-full bg-orange-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          </MonolithFloatCard>

          <MonolithFloatCard enableTilt={false} className="lg:col-span-5">
            <div className="p-7 divide-y divide-white/10">
              <div className="pb-3 text-xs font-bold uppercase tracking-wider text-stone-400">
                Kit 03 FAQ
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
                      className={`shrink-0 text-stone-400 transition ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="pt-2 text-xs text-stone-400 leading-relaxed">{item.a}</p>
                  )}
                </div>
              ))}
            </div>
          </MonolithFloatCard>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 07. FULL 4-COLUMN DESERT MODERNISM FOOTER                           */}
      {/* =================================================================== */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#060403] pt-16 pb-28 text-white">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-orange-400/35 bg-orange-400/10 text-orange-300">
                  <Building2 size={18} />
                </span>
                <span className="text-base font-extrabold tracking-[-0.02em]">
                  MONOLITH DESERT VILLAS
                </span>
              </div>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed max-w-sm">
                Sculptural rammed-earth compounds, red-rock canyon reserves, and private desert
                oasis estates across AlUla, Scottsdale, Palm Desert, and Dubai.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                Real Estate Kits (5)
              </h4>
              <ul className="space-y-2 text-xs font-medium text-stone-300">
                {REAL_ESTATE_KIT_PAGES.map((k) => (
                  <li key={k.id}>
                    <Link to={k.path} className="hover:text-orange-300 transition">
                      {k.code}. {k.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3 text-xs text-stone-300">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                Arid Advisory Desks
              </h4>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-orange-400 shrink-0 mt-0.5" />
                <span>Ashar Valley Sanctuary Pavilion 04, AlUla</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-orange-400 shrink-0 mt-0.5" />
                <span>North Troon Canyon Ridge, Scottsdale AZ</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-orange-400 shrink-0" />
                <span>+1 480 555 0194 • Private Aviation Desk</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-orange-400 shrink-0" />
                <span>Private Mesa Landings Daily at Dusk</span>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                Off-Market Canyon Dossiers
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
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Family office email..."
                    className="w-full rounded-full border border-white/15 bg-white/[0.05] pl-9 pr-3 py-2.5 text-xs text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-orange-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  Join
                </button>
              </form>
              {newsletterDone && (
                <p className="text-[11px] font-semibold text-emerald-400">
                  ✓ Registered for Confidential Desert Releases.
                </p>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
            <span>© {new Date().getFullYear()} Monolith Desert Villas. All Rights Reserved.</span>
            <span className="inline-flex items-center gap-1.5 text-stone-300">
              <Globe size={13} className="text-orange-400" /> {currency} • {unitSystem.toUpperCase()}
            </span>
          </div>
        </div>
      </footer>

      <DesertFloatingSwitcher />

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
              className="max-w-5xl w-full rounded-[28px] border border-white/15 bg-[#100C0A] p-3 sm:p-4 shadow-2xl"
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
                  <p className="text-xs font-bold text-orange-300">{lightboxItem.tag}</p>
                  <h4 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {lightboxItem.title}
                  </h4>
                </div>
                <a
                  href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-orange-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110 transition"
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