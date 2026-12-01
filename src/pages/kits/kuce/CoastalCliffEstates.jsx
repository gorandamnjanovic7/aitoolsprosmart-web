// ============================================================================
// FAJL: src/pages/kits/kuce/CoastalCliffEstates.jsx (DEO 1 OD 2)
// STANDALONE REAL ESTATE KIT 02 OF 05 — URL: /coastal-cliff-estates
// 2026 SPATIAL GLASS + ZERO-G ANTIGRAVITY FIELD & 3D MAGNETIC TILT ANIMATIONS
// Strictly Unique Assets from public/vile: hero_2.webp + 11.webp .. 20.webp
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
// POJEDINAČNI CONFIG SAMO ZA KIT 02 (COASTAL CLIFF ESTATES)
// ============================================================================
export const REAL_ESTATE_KIT_CONFIG = {
  pageId: 'coastal_cliff_estates_02',
  standardZipLink: 'https://drive.google.com/your-realestate-02-standard-349-zip-link',
  buyoutZipLink: 'https://drive.google.com/your-realestate-02-exclusive-1490-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-seashore-with-rocks-1090-large.mp4',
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
// 01. ZERO-G ORBITAL CLIFF DECKS (SLIKE /vile/11.webp .. 15.webp)
// ============================================================================
const ZERO_G_CLIFF_DECKS = [
  {
    id: 'vile-11',
    code: 'DECK 11',
    elevation: 'Cliff Crest +64m • Golden Sunset',
    title: 'Cantilevered Limestone Precipice',
    subtitle: '28m Glass-Bottom Sea Pool & Burmese Teak Horizon Lounge',
    sqm: 920,
    beds: 6,
    priceUsd: 39500000,
    src: '/vile/11.webp',
  },
  {
    id: 'vile-12',
    code: 'DECK 12',
    elevation: 'Cove Ledge +38m • Blue Hour',
    title: 'Suspended Granite Sea Pavilion',
    subtitle: 'Frameless Sliding Starphire Curtain Walls & Sunken Firepit',
    sqm: 780,
    beds: 5,
    priceUsd: 31800000,
    src: '/vile/12.webp',
  },
  {
    id: 'vile-13',
    code: 'DECK 13',
    elevation: 'Peninsula Point +52m • Dawn',
    title: 'Brutalist Travertine Sanctuary',
    subtitle: 'Cascading Mirror Reflection Basins & Private Riva Boat Lift',
    sqm: 1090,
    beds: 6,
    priceUsd: 46200000,
    src: '/vile/13.webp',
  },
  {
    id: 'vile-14',
    code: 'DECK 14',
    elevation: 'Upper Bluff +80m • Twilight',
    title: 'Triple-Tiered Ocean Belvedere',
    subtitle: '270° Adriatic & Mediterranean Horizon Exposure with Helipad',
    sqm: 1260,
    beds: 7,
    priceUsd: 52500000,
    src: '/vile/14.webp',
  },
  {
    id: 'vile-15',
    code: 'DECK 15',
    elevation: 'Sea Grotto +18m • Dusk',
    title: 'Waterline Basalt Spa Villa',
    subtitle: 'Direct Deep-Water Superyacht Mooring & Saltwater Thermal Cave',
    sqm: 690,
    beds: 4,
    priceUsd: 28900000,
    src: '/vile/15.webp',
  },
];

// ============================================================================
// 02. LEVITATING CLIFFSIDE PORTFOLIO (/vile/16.webp .. 20.webp)
// ============================================================================
const CLIFFSIDE_MANDATES = [
  {
    id: 'vile-16',
    tag: 'MANDATE #16 • AMALFI PRECIPICE',
    category: 'mediterranean',
    title: 'Villa Orizzonte — White Concrete & Pine Promontory',
    location: 'Ravello / Amalfi Coast',
    sqm: 1040,
    terraceSqm: 390,
    beds: 6,
    handover: 'Turnkey 2026',
    priceUsd: 41000000,
    layout: 'lg:col-span-7',
    aspect: 'aspect-[16/10]',
    floatDelay: 0,
    src: '/vile/16.webp',
  },
  {
    id: 'vile-17',
    tag: 'MANDATE #17 • BIG SUR BLUFF',
    category: 'oceanic',
    title: 'Pacific Glass Crest — Redwood & Basalt Sanctuary',
    location: 'Big Sur • California',
    sqm: 860,
    terraceSqm: 310,
    beds: 5,
    handover: 'Immediate',
    priceUsd: 37500000,
    layout: 'lg:col-span-5',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.6,
    src: '/vile/17.webp',
  },
  {
    id: 'vile-18',
    tag: 'MANDATE #18 • SOVEREIGN HEADLAND',
    category: 'mediterranean',
    title: 'Cap d’Antibes Monolith — Full-Peninsula Sea Estate',
    location: 'Côte d’Azur • France',
    sqm: 1580,
    terraceSqm: 540,
    beds: 8,
    handover: 'Q3 2027 Off-Plan',
    priceUsd: 68000000,
    layout: 'lg:col-span-12',
    aspect: 'aspect-[21/9]',
    floatDelay: 0.3,
    src: '/vile/18.webp',
  },
  {
    id: 'vile-19',
    tag: 'MANDATE #19 • AEGEAN CALDERA',
    category: 'mediterranean',
    title: 'Kyma — Sculpted Volcanic Stone & Infinity Ledge',
    location: 'Santorini / Paros Private Ridge',
    sqm: 820,
    terraceSqm: 290,
    beds: 5,
    handover: 'Turnkey 2026',
    priceUsd: 26400000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.2,
    src: '/vile/19.webp',
  },
  {
    id: 'vile-20',
    tag: 'MANDATE #20 • ATLANTIC PROMONTORY',
    category: 'oceanic',
    title: 'Mirador — Cantilevered Bronze & Starphire Cliff House',
    location: 'Cascais / Sintra Coast',
    sqm: 1120,
    terraceSqm: 410,
    beds: 6,
    handover: 'Immediate',
    priceUsd: 34900000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.8,
    src: '/vile/20.webp',
  },
];

const VIEWING_SLOTS = [
  '10:30 CET — Private Yacht & Helicopter Arrival',
  '14:00 CET — Developer 60/40 Off-Plan Briefing',
  '17:00 CET — Agency Licensing Desk',
  '20:00 CET — 1-of-1 Exclusive Buyout Call',
];

const STANDALONE_FAQS = [
  {
    q: 'What makes Kit 02 (Coastal Cliff Estates) visually distinct from Kit 01?',
    a: 'Kit 02 introduces interactive Zero-G Antigravity particle physics across the viewport, 3D spring-loaded magnetic tilt cards, a kinetic Orbital Deck Switcher with clip-path transitions, and 11 brand-new coastal cliffside scenes (hero_2 + 11..20 in WebP, 4K & 150MP).',
  },
  {
    q: 'Are all 11 coastal scenes delivered in 150MP for outdoor billboards?',
    a: 'Yes. Every scene in this standalone kit comes in WebP (instant web speed), 4K UHD (presentations), and 150MP Ultra-Print with rectilinear tilt-shift verticals for coastal development hoardings and luxury print brochures.',
  },
  {
    q: 'Can I test a free 150MP sample before purchasing?',
    a: 'Yes. Click any "Free 150MP Sample + .TXT" button on this page to inspect uncropped stone, water, and glass sharpness.',
  },
  {
    q: 'What happens if we execute the $1,490 1-of-1 Exclusive Buyout?',
    a: 'Coastal Cliff Estates (code + all 33 WebP/4K/150MP files) is permanently removed from public sale, full IP transfers to you, and we engineer 10 additional custom 150MP renders tailored to your coastline project.',
  },
];

// ============================================================================
// INTERACTIVE ZERO-G ANTIGRAVITY PARTICLE CANVAS (MOUSE REPULSION + LINKS)
// ============================================================================
function ZeroGAntigravityCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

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

    const count = Math.min(82, Math.floor(window.innerWidth / 19));
    const nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.55, // Antigravity upward drift
      r: 1.0 + Math.random() * 2.1,
      isAmber: i % 2 === 0,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 150 && dist > 0.1) {
          const force = (150 - dist) / 150;
          p.vx += (dx / dist) * force * 0.42;
          p.vy += (dy / dist) * force * 0.42;
        }

        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + -0.35 * 0.04;
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -15) {
          p.y = canvas.height + 15;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -15) p.x = canvas.width + 15;
        if (p.x > canvas.width + 15) p.x = -15;

        for (let j = i + 1; j < nodes.length; j++) {
          const p2 = nodes[j];
          const ldx = p.x - p2.x;
          const ldy = p.y - p2.y;
          const ldist = Math.sqrt(ldx * ldx + ldy * ldy);
          if (ldist < 115) {
            ctx.beginPath();
            ctx.strokeStyle = p.isAmber
              ? `rgba(251, 191, 36, ${(1 - ldist / 115) * 0.14})`
              : `rgba(45, 212, 191, ${(1 - ldist / 115) * 0.14})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.isAmber
          ? `rgba(251, 191, 36, ${p.alpha})`
          : `rgba(45, 212, 191, ${p.alpha})`;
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
// 3D MAGNETIC ZERO-G TILT + LASER SPOTLIGHT GLASS CARD
// ============================================================================
function AntigravityTiltCard({
  children,
  className = '',
  glow = 'rgba(251,191,36,0.42)',
  floatDelay = 0,
  enableTilt = true,
  onClick,
}) {
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const smoothRx = useSpring(rx, { stiffness: 170, damping: 20 });
  const smoothRy = useSpring(ry, { stiffness: 170, damping: 20 });

  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{
        duration: 5.4,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: floatDelay,
      }}
      style={
        enableTilt
          ? { rotateX: smoothRx, rotateY: smoothRy, transformPerspective: 1300 }
          : undefined
      }
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        mx.set(x);
        my.set(y);
        if (enableTilt) {
          rx.set(((y / r.height) - 0.5) * -7);
          ry.set(((x / r.width) - 0.5) * 7);
        }
      }}
      onMouseLeave={() => {
        mx.set(-500);
        my.set(-500);
        rx.set(0);
        ry.set(0);
      }}
      onClick={onClick}
      className={`group relative rounded-[28px] p-[1.5px] bg-gradient-to-br from-amber-300/35 via-white/10 to-teal-300/35 overflow-hidden shadow-[0_22px_65px_rgba(0,0,0,0.7)] ${className}`}
    >
      <motion.div
        style={{
          background: useMotionTemplate`radial-gradient(430px circle at ${mx}px ${my}px, ${glow}, transparent 75%)`,
        }}
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div className="relative h-full w-full rounded-[26.5px] bg-[#090F1A]/92 backdrop-blur-3xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        {children}
      </div>
    </motion.div>
  );
}

// ============================================================================
// FLOATING KIT 02 SWITCHER (PREV: KIT 01 <-> NEXT: KIT 03)
// ============================================================================
function CliffFloatingSwitcher() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <button
          type="button"
          onClick={() => navigate('/solis-sky-penthouses')}
          className="group flex items-center gap-2.5 rounded-full border border-white/15 bg-[#090F1A]/90 px-5 py-3 text-xs font-semibold text-white backdrop-blur-2xl shadow-2xl hover:border-amber-300/55 transition cursor-pointer"
        >
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
          <span>Prev: Solis Sky Penthouses</span>
        </button>
      </div>

      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end gap-2.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-80 rounded-3xl border border-white/15 bg-[#090F1A]/95 p-2 backdrop-blur-3xl shadow-2xl"
            >
              <div className="px-3.5 py-2.5 flex items-center justify-between text-[11px] font-medium text-white/50">
                <Link
                  to="/obsidian-crown-sovereign"
                  onClick={() => setOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  ← Diamonds
                </Link>
                <span className="text-amber-300 font-semibold">Real Estate Vault (5)</span>
              </div>

              <div className="space-y-1">
                {REAL_ESTATE_KIT_PAGES.map((item) => {
                  const isCurrent = item.id === 2;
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
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#090F1A]/90 px-4 py-3 text-xs font-semibold text-white backdrop-blur-2xl hover:border-amber-300/55 transition cursor-pointer"
          >
            <Layers size={14} className="text-amber-300" />
            <span>Estate Kit 02 / 05</span>
            <ChevronUp size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/monolith-desert-villas')}
            className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-[0_0_30px_rgba(251,191,36,0.35)] hover:brightness-110 transition cursor-pointer"
          >
            <span className="hidden sm:inline">Next: Monolith Desert Villas</span>
            <span className="sm:hidden">Kit 03</span>
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}
// ============================================================================
// FAJL: src/pages/kits/kuce/CoastalCliffEstates.jsx (DEO 2 OD 2)
// ZALEPI TAČNO ISPOD PRVOG DELA
// ============================================================================

export default function CoastalCliffEstates() {
  // LIVE GLOBAL UNIT & CURRENCY CONVERTERS
  const [unitSystem, setUnitSystem] = useState('sqm'); // 'sqm' | 'sqft'
  const [currency, setCurrency] = useState('USD'); // 'USD' | 'EUR' | 'AED'

  // ZERO-G ORBITAL DECK SWITCHER & PORTFOLIO FILTER STATE
  const [activeDeckIdx, setActiveDeckIdx] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [mandateFilter, setMandateFilter] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // HERO 3D ZERO-G MAGNETIC TILT
  const heroTiltX = useMotionValue(0);
  const heroTiltY = useMotionValue(0);
  const smoothHeroX = useSpring(heroTiltX, { stiffness: 150, damping: 22 });
  const smoothHeroY = useSpring(heroTiltY, { stiffness: 150, damping: 22 });

  // OFF-PLAN 60/40 ESCROW & COASTAL CHARTER YIELD ENGINE
  const [calcValueUsd, setCalcValueUsd] = useState(36000000);
  const [calcYieldPct, setCalcYieldPct] = useState(8.6);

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
      text: 'Welcome to Coastal Cliff Estates — Zero-G Architectural Desk. Ask about private sea-jetty mandates, test our 60/40 escrow schedule, download the free 150MP sample, or license this standalone React storefront.',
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
  const activeDeck = ZERO_G_CLIFF_DECKS[activeDeckIdx];
  const effectiveVideo = customVideoUrl.trim() || REAL_ESTATE_KIT_CONFIG.defaultDemoVideo;

  const visibleMandates =
    mandateFilter === 'all'
      ? CLIFFSIDE_MANDATES
      : CLIFFSIDE_MANDATES.filter((m) => m.category === mandateFilter);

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
    if (!autoOrbit) return undefined;
    const t = setInterval(() => {
      setActiveDeckIdx((p) => (p + 1) % ZERO_G_CLIFF_DECKS.length);
    }, 4400);
    return () => clearInterval(t);
  }, [autoOrbit]);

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
      ? ' + 30s 4K Seedance 2.5/Kling 4.0 Coastal Drone Reel'
      : '';
    const productName = isBuyout
      ? `1-of-1 Exclusive Buyout: Coastal Cliff Estates Standalone React Kit (33 Files + 3 OOH PSD)${motionSuffix}`
      : `Agency License: Coastal Cliff Estates Standalone React Kit + 11 Scenes (WebP/4K/150MP) + 3 PSD${motionSuffix}`;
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
          vault: 'Coastal Cliff Estates Standalone Kit (02)',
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
    <div className="min-h-screen bg-[#04070D] text-white font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-amber-300 selection:text-slate-950 overflow-x-hidden relative">
      <Helmet>
        <title>Coastal Cliff Estates — Zero-G Antigravity Real Estate Kit (02)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <style>{`
        @keyframes ccSpinCW {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes ccSpinCCW {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .cc-gyro-cw { animation: ccSpinCW 15s linear infinite; }
        .cc-gyro-ccw { animation: ccSpinCCW 9s linear infinite; }
      `}</style>

      {/* LIVE ZERO-G ANTIGRAVITY PARTICLE CANVAS + AURORA GLOW */}
      <ZeroGAntigravityCanvas />
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-44 left-1/4 h-[520px] w-[900px] rounded-full bg-gradient-to-r from-amber-400/12 via-teal-400/10 to-sky-500/12 blur-[155px]" />
      </div>

      {/* =================================================================== */}
      {/* TOP SPATIAL TELEMETRY BAR (LIVE M²/FT² & USD/EUR/AED SWITCHERS)     */}
      {/* =================================================================== */}
      <div className="relative z-40 border-b border-white/[0.08] bg-[#060A13]/90 backdrop-blur-xl px-4 sm:px-8 py-2 text-[11px] font-medium text-slate-300">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={13} className="text-amber-300 shrink-0" />
            <span>
              Zero-G Antigravity Architecture • 150MP Tilt-Shift OOH Print Ready • Kit 02 / 05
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
                      ? 'bg-amber-300 text-slate-950'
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
      {/* FLOATING GLASS BROKERAGE NAVBAR WITH LEVITATING GYRO REACTOR        */}
      {/* =================================================================== */}
      <header className="sticky top-20 z-40 w-full border-b border-white/[0.09] bg-[#04070D]/85 backdrop-blur-3xl">
        <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 text-left cursor-pointer shrink-0 group"
          >
            {/* ZERO-G SPINNING GYRO BADGE */}
            <div className="relative flex h-11 w-11 items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-dashed border-amber-300/70 cc-gyro-cw" />
              <span className="absolute inset-1.5 rounded-full border border-teal-300/70 cc-gyro-ccw" />
              <Compass size={16} className="text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-[-0.02em] text-white">
                  COASTAL CLIFF ESTATES
                </span>
                <span className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_12px_#FCD34D]" />
              </div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Zero-G Oceanfront Realty • Kit 02
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-slate-300">
            {[
              ['Orbital Decks', 'orbital-decks'],
              ['Cliff Mandates', 'cliff-mandates'],
              ['60/40 Yield Engine', 'yield-engine'],
              ['16:9 Drone Reel', 'cinema-reel'],
              ['Licensing', 'licensing'],
            ].map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="hover:text-amber-300 transition cursor-pointer"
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
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 shadow-[0_0_28px_rgba(251,191,36,0.3)] transition cursor-pointer"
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
              className="overflow-hidden border-t border-white/10 bg-[#070C17] xl:hidden"
            >
              <div className="px-6 py-5 flex flex-col gap-3">
                {[
                  ['Zero-G Orbital Cliff Decks (11–15)', 'orbital-decks'],
                  ['Levitating Villa Portfolio (16–20)', 'cliff-mandates'],
                  ['60/40 Off-Plan & Yield Simulator', 'yield-engine'],
                  ['16:9 4K Coastal Drone Reel', 'cinema-reel'],
                  ['Standalone Licensing ($349)', 'licensing'],
                ].map(([label, id]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="py-2 text-left text-sm font-semibold text-white/85 hover:text-amber-300"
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
      {/* 01. 21:9 MAGNETIC ZERO-G 3D TILT HERO (/vile/hero_2.webp)           */}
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
            className="relative min-h-[78vh] w-full overflow-hidden rounded-[34px] p-[2px] bg-gradient-to-br from-amber-300/50 via-white/15 to-teal-300/50 shadow-[0_40px_130px_rgba(0,0,0,0.92)]"
          >
            <div className="relative min-h-[77.5vh] w-full overflow-hidden rounded-[32px] bg-black flex flex-col justify-between p-6 sm:p-10 lg:p-14">
              <img
                src="/vile/hero_2.webp"
                alt="Coastal Cliff Estates Flagship Hero"
                className="absolute inset-0 h-full w-full object-cover object-center scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#04070D]/92 via-[#04070D]/50 to-[#04070D]/25" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04070D]/95 via-transparent to-black/20" />

              {/* TOP FLOATING ZERO-G PILLS */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-black/60 backdrop-blur-2xl px-4 py-1.5 text-xs font-semibold text-amber-200"
                >
                  <Sparkles size={13} className="text-amber-300" />
                  <span>Zero-G Antigravity Stage • Hasselblad H6D-100c Tilt-Shift</span>
                </motion.div>

                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      src: '/vile/hero_2.webp',
                      title: 'Amalfi & Côte d’Azur Cliffside Promontory',
                      tag: 'HERO_02 • 21:9 WIDESCREEN MASTER',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/60 backdrop-blur-2xl px-4 py-2 text-xs font-semibold text-white hover:bg-white hover:text-slate-950 transition cursor-pointer"
                >
                  <Maximize2 size={13} />
                  <span>Inspect Full 150MP Hero</span>
                </button>
              </div>

              {/* RIGHT-ALIGNED ASYMMETRIC COPY (MATCHING HERO_2 NEGATIVE SPACE) */}
              <div className="relative z-10 max-w-2xl lg:ml-auto lg:text-right my-auto py-10">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-amber-300 mb-3">
                  Amalfi Coast • Cap d’Antibes • Big Sur
                </span>
                <h1 className="text-4xl sm:text-6xl lg:text-[4.5rem] font-extrabold tracking-[-0.045em] leading-[0.99] text-white">
                  Weightless cliff villas suspended over open sea.
                </h1>
                <p className="mt-5 text-sm sm:text-base text-slate-200/85 leading-relaxed max-w-xl lg:ml-auto">
                  Engineered with interactive Zero-G particle physics, 3D magnetic spring cards,
                  orbital clip-path transitions, and 150MP coastal visual masters.
                </p>

                <div className="mt-8 flex flex-wrap items-center lg:justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => scrollTo('orbital-decks')}
                    className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 px-7 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 hover:brightness-110 shadow-[0_0_40px_rgba(251,191,36,0.35)] transition cursor-pointer"
                  >
                    <span>Launch Orbital Tour</span>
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

              {/* FLOATING ZERO-G TELEMETRY CAPSULES */}
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-amber-300/25 bg-[#070C17]/80 backdrop-blur-2xl p-4 sm:p-5"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Cliff Headland
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-white mt-0.5 block">
                    {formatArea(1580)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Starting Mandate
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-amber-300 mt-0.5 block">
                    {formatMoney(26400000)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Sea Mooring
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-teal-300 mt-0.5 block">
                    Private Riva Jetty
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Kit 02 Assets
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
      {/* 02. KINETIC CLIP-PATH ORBITAL DECK RAIL (/vile/11.webp .. 15.webp)  */}
      {/* =================================================================== */}
      <section
        id="orbital-decks"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
              Zero-G Clip-Path Stage • Assets 11 – 15
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Orbital sea-cliff elevation decks.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAutoOrbit((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-5 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-300 hover:text-slate-950 transition cursor-pointer self-start"
          >
            {autoOrbit ? <Pause size={14} /> : <Play size={14} />}
            <span>{autoOrbit ? 'Zero-G Auto-Orbit Active' : 'Start Zero-G Auto-Orbit'}</span>
          </button>
        </div>

        <AntigravityTiltCard enableTilt={false} className="p-[2px]">
          <div className="p-4 sm:p-6 space-y-5">
            {/* KINETIC CLIP-PATH WIPE VIEWPORT */}
            <div
              onClick={() =>
                setLightboxItem({
                  src: activeDeck.src,
                  title: activeDeck.title,
                  tag: `${activeDeck.code} • ${activeDeck.elevation}`,
                })
              }
              className="relative aspect-[16/9] min-h-[320px] w-full overflow-hidden rounded-[22px] bg-black cursor-zoom-in"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeDeck.id}
                  src={activeDeck.src}
                  alt={activeDeck.title}
                  initial={{ opacity: 0, scale: 1.08, clipPath: 'inset(0 0 0 100%)' }}
                  animate={{ opacity: 1, scale: 1, clipPath: 'inset(0 0 0 0%)' }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.65, ease: [0.19, 1, 0.22, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04070D]/95 via-transparent to-black/25" />

              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="rounded-full border border-amber-300/40 bg-black/65 backdrop-blur-xl px-3.5 py-1.5 text-xs font-bold text-amber-200">
                  {activeDeck.code} • {activeDeck.elevation}
                </span>
                <span className="rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-slate-950 shadow-lg">
                  {formatMoney(activeDeck.priceUsd)}
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h3 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white">
                    {activeDeck.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200/85 mt-1">
                    {activeDeck.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
                  <span className="rounded-full border border-white/20 bg-black/65 backdrop-blur-xl px-3.5 py-1.5 text-white">
                    {formatArea(activeDeck.sqm)}
                  </span>
                  <span className="rounded-full border border-teal-300/40 bg-teal-400/15 backdrop-blur-xl px-3.5 py-1.5 text-teal-200">
                    {activeDeck.beds} Suites
                  </span>
                </div>
              </div>
            </div>

            {/* 5 LEVITATING ORBITAL CAPSULE SELECTORS */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {ZERO_G_CLIFF_DECKS.map((deck, idx) => {
                const isSelected = idx === activeDeckIdx;
                return (
                  <motion.button
                    key={deck.id}
                    type="button"
                    whileHover={{ y: -5, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveDeckIdx(idx)}
                    className={`group relative overflow-hidden rounded-2xl p-2 text-left border transition cursor-pointer ${
                      isSelected
                        ? 'border-amber-300 bg-amber-300/15 shadow-[0_0_25px_rgba(251,191,36,0.25)]'
                        : 'border-white/10 bg-white/[0.03] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-black mb-2">
                      <img
                        src={deck.src}
                        alt={deck.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="px-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block">
                        {deck.code}
                      </span>
                      <span className="text-xs font-bold text-white truncate block">
                        {deck.title}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </AntigravityTiltCard>
      </section>

      {/* =================================================================== */}
      {/* 03. LEVITATING 3D MAGNETIC CLIFFSIDE MANDATES (/vile/16..20.webp)   */}
      {/* =================================================================== */}
      <section
        id="cliff-mandates"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">
              3D Levitating Portfolio • Assets 16 – 20
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Promontory villas &amp; ocean headlands.
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-1.5 self-start">
            {[
              ['all', 'All Cliff Estates (5)'],
              ['mediterranean', 'Mediterranean Cliffs'],
              ['oceanic', 'Atlantic & Pacific Bluffs'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setMandateFilter(val)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  mandateFilter === val
                    ? 'bg-amber-300 text-slate-950'
                    : 'text-slate-300 hover:text-white'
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
              <AntigravityTiltCard
                floatDelay={item.floatDelay}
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
                  <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/65 backdrop-blur-xl px-3.5 py-1 text-[11px] font-bold text-amber-200">
                    {item.tag}
                  </span>
                  <span className="absolute top-4 right-4 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-lg">
                    {formatMoney(item.priceUsd)}
                  </span>
                </div>

                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <MapPin size={13} className="text-amber-300" />
                      <span>{item.location}</span>
                      <span>•</span>
                      <span className="text-teal-300">{item.handover}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white mt-1">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
                    <span className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-white">
                      {formatArea(item.sqm)} + {formatArea(item.terraceSqm)} Deck
                    </span>
                    <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3.5 py-1.5 text-amber-200">
                      {item.beds} Beds
                    </span>
                  </div>
                </div>
              </AntigravityTiltCard>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 04. LIVE 60/40 OFF-PLAN ESCROW & COASTAL CHARTER YIELD ENGINE       */}
      {/* =================================================================== */}
      <section
        id="yield-engine"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <AntigravityTiltCard enableTilt={false} glow="rgba(45,212,191,0.4)">
          <div className="p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/35 bg-teal-300/10 px-3.5 py-1 text-xs font-bold text-teal-200">
                <Calculator size={13} />
                <span>Coastal Villa 60/40 Escrow &amp; Summer Charter ROI</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white">
                Calculate coastal acquisition &amp; seasonal charter yield.
              </h2>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Cliff Estate Valuation ({currency})</span>
                  <span className="text-amber-300 font-bold text-sm">
                    {formatFullMoney(calcValueUsd)}
                  </span>
                </div>
                <input
                  type="range"
                  min={15000000}
                  max={70000000}
                  step={500000}
                  value={calcValueUsd}
                  onChange={(e) => setCalcValueUsd(Number(e.target.value))}
                  className="w-full accent-amber-300 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Projected Annual Charter Yield</span>
                  <span className="text-teal-300 font-bold text-sm">
                    {calcYieldPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={5.0}
                  max={12.5}
                  step={0.1}
                  value={calcYieldPct}
                  onChange={(e) => setCalcYieldPct(Number(e.target.value))}
                  className="w-full accent-teal-300 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-amber-300">20% Deposit</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.2)}
                  </div>
                  <span className="text-[11px] text-slate-400">Notary Escrow</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-amber-300">40% Structure</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-slate-400">Cliff Engineering</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-teal-300">40% Completion</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-slate-400">Turnkey Handover</span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                    Estimated Net Annual Charter Income
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 block">
                    {formatFullMoney((calcValueUsd * calcYieldPct) / 100)} / yr
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => scrollTo('viewing-concierge')}
                  className="rounded-full bg-white px-5 py-3 text-xs font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer shrink-0"
                >
                  Request Sea Dossier
                </button>
              </div>
            </div>
          </div>
        </AntigravityTiltCard>
      </section>

      {/* =================================================================== */}
      {/* 05. 16:9 4K COASTAL DRONE CINEMA REEL                               */}
      {/* =================================================================== */}
      <section
        id="cinema-reel"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <AntigravityTiltCard enableTilt={false}>
          <div className="p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
                  16:9 4K Oceanfront Motion Slot
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white mt-1.5">
                  Preview Seedance 2.5 or Kling 4.0 cliff fly-arounds live.
                </h2>
              </div>

              <input
                type="text"
                value={customVideoUrl}
                onChange={(e) => setCustomVideoUrl(e.target.value)}
                placeholder="Paste any .mp4 or .webm coastal drone URL..."
                className="w-full lg:w-96 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-300"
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
        </AntigravityTiltCard>
      </section>

      {/* =================================================================== */}
      {/* 06. STANDALONE B2B LICENSING ($349 / $1,490) + FREE SAMPLE + AI     */}
      {/* =================================================================== */}
      <section
        id="licensing"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20"
      >
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
            Standalone Real Estate Storefront • Kit 02 of 05
          </span>
          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.04em] text-white mt-2">
            License Coastal Cliff Estates.
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-4">
            Includes this complete Zero-G Antigravity React JSX codebase, 11 exclusive coastal
            scenes (`hero_2` + `11..20` in WebP, 4K UHD &amp; 150MP Print), and 3 OOH billboard PSDs.
          </p>
        </div>

        {/* FREE SAMPLE VAULT BANNER */}
        <div className="max-w-5xl mx-auto mb-8">
          <AntigravityTiltCard enableTilt={false} glow="rgba(52,211,153,0.5)">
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
                    Download Free 150MP Coastal Architectural Sample &amp; .TXT Spec
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300/80 mt-1 max-w-xl">
                    Inspect uncropped 150MP granite, teak, and ocean reflection sharpness before
                    acquiring your license.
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
          </AntigravityTiltCard>
        </div>

        {/* +$199 MOTION BUMP */}
        <div className="max-w-5xl mx-auto mb-8">
          <AntigravityTiltCard
            enableTilt={false}
            onClick={() => setIncludeMotionBump(!includeMotionBump)}
            className="cursor-pointer"
          >
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    includeMotionBump ? 'bg-amber-300 justify-end' : 'bg-white/15 justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-md block" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    Add 30s 4K/60fps Coastal Cliff Drone Motion Pack (Seedance 2.5 &amp; Kling 4.0)
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    16:9 golden-hour cliff fly-around WebM, sales-gallery loop &amp; 9:16 Reels cut
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-amber-300/15 border border-amber-300/35 px-3.5 py-1 text-xs font-bold text-amber-200 shrink-0">
                +$199 Add-On
              </span>
            </div>
          </AntigravityTiltCard>
        </div>

        {/* TWO PRICING TIERS */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AntigravityTiltCard floatDelay={0.1}>
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-200">
                    Multi-Client Agency License
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-300">
                    Kit 02 Standalone ZIP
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
                    'Complete Coastal Cliff Estates Zero-G React + Framer Motion JSX',
                    '33 Visual Masters: hero_2 + 11..20 in WebP, 4K UHD & 150MP Print',
                    '3 Layered PSD Coastal Development Hoarding & Billboard Mockups',
                    'Unlimited Client Websites, Pitch Decks & OOH Print Campaigns',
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
                onClick={() => handlePurchaseTier('standard')}
                className="mt-10 w-full rounded-full border border-white/20 bg-white/[0.07] hover:bg-white hover:text-slate-950 py-4 text-xs sm:text-[13px] font-bold text-white transition cursor-pointer"
              >
                License Coastal Cliff Kit — ${agencyPriceNum}
              </button>
            </div>
          </AntigravityTiltCard>

          <AntigravityTiltCard floatDelay={0.4} glow="rgba(251,191,36,0.6)">
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full bg-gradient-to-b from-amber-400/[0.07] to-transparent">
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
                    'Permanent Store Removal of Coastal Cliff Estates (Code + 33 Files)',
                    '10 Custom 150MP Coastal Tilt-Shift Renders Tailored to Your Brief',
                    'Private AD100 Coastal Optical Prompt Ruleset Included',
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
                className="mt-10 w-full rounded-full bg-gradient-to-r from-amber-300 to-amber-400 hover:brightness-110 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 shadow-[0_0_35px_rgba(251,191,36,0.3)] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock size={14} />
                <span>Buyout Coastal Cliff Kit — ${buyoutPriceNum}</span>
              </button>
            </div>
          </AntigravityTiltCard>
        </div>

        {/* AI VIEWING CONCIERGE + FAQ */}
        <div
          id="viewing-concierge"
          className="scroll-mt-28 max-w-5xl mx-auto mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <AntigravityTiltCard enableTilt={false} className="lg:col-span-7">
            <div className="p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-white">
                    24/7 AI Coastal Mandate &amp; Yacht Arrival Desk
                  </span>
                </div>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] text-white outline-none"
                >
                  {VIEWING_SLOTS.map((s) => (
                    <option key={s} value={s} className="bg-[#090F1A]">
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
                          ? 'bg-amber-300 text-slate-950 font-bold'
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
                  placeholder="Ask about sea-jetty access, 150MP prints, or agency buyout..."
                  className="flex-1 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-300"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-full bg-amber-300 px-5 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          </AntigravityTiltCard>

          <AntigravityTiltCard enableTilt={false} className="lg:col-span-5">
            <div className="p-7 divide-y divide-white/10">
              <div className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Kit 02 FAQ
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
          </AntigravityTiltCard>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 07. FULL 4-COLUMN COASTAL BROKERAGE FOOTER                          */}
      {/* =================================================================== */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#03050A] pt-16 pb-28 text-white">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-300/35 bg-amber-300/10 text-amber-300">
                  <Building2 size={18} />
                </span>
                <span className="text-base font-extrabold tracking-[-0.02em]">
                  COASTAL CLIFF ESTATES
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
                Private peninsula estates, cantilevered cliffside villas, and deep-water yacht
                residences across Amalfi, Cap d’Antibes, Ibiza, and Big Sur.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Real Estate Kits (5)
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-300">
                {REAL_ESTATE_KIT_PAGES.map((k) => (
                  <li key={k.id}>
                    <Link to={k.path} className="hover:text-amber-300 transition">
                      {k.code}. {k.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3 text-xs text-slate-300">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Coastal Advisory Desks
              </h4>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-amber-300 shrink-0 mt-0.5" />
                <span>Via Cristoforo Colombo 42, Positano / Amalfi</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-amber-300 shrink-0 mt-0.5" />
                <span>Boulevard Edouard Baudoin, Cap d’Antibes</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-amber-300 shrink-0" />
                <span>+33 4 93 61 88 00 • Yacht &amp; Heli Desk</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-amber-300 shrink-0" />
                <span>Private Tender Transfers Daily</span>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pocket Headland Listings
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
                    placeholder="Family office email..."
                    className="w-full rounded-full border border-white/15 bg-white/[0.05] pl-9 pr-3 py-2.5 text-xs text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-amber-300 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  Join
                </button>
              </form>
              {newsletterDone && (
                <p className="text-[11px] font-semibold text-emerald-400">
                  ✓ Registered for Off-Market Coastal Mandates.
                </p>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} Coastal Cliff Estates. All Rights Reserved.</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Globe size={13} className="text-amber-300" /> {currency} • {unitSystem.toUpperCase()}
            </span>
          </div>
        </div>
      </footer>

      <CliffFloatingSwitcher />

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
              className="max-w-5xl w-full rounded-[28px] border border-white/15 bg-[#090F1A] p-3 sm:p-4 shadow-2xl"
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
                  <p className="text-xs font-bold text-amber-300">{lightboxItem.tag}</p>
                  <h4 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {lightboxItem.title}
                  </h4>
                </div>
                <a
                  href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110 transition"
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