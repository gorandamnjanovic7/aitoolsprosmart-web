// ============================================================================
// FAJL: src/pages/kits/kuce/NordicAlpineSanctuaries.jsx (DEO 1 OD 2)
// STANDALONE REAL ESTATE KIT 04 OF 05 — URL: /nordic-alpine-sanctuaries
// 2026 SPATIAL FROST GLASS + CRYO ZERO-G CRYSTALS & LIVE 150MP ZOOM SCRUBBER
// Strictly Unique Assets from public/vile: hero_4.webp + 31.webp .. 40.webp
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
  Sliders,
  Snowflake,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from 'lucide-react';

import { db, auth } from '../../../firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import V8SecureCheckout from '../../../V8SecureCheckout';
import LoginRequiredModal from '../../../LoginRequiredModal';
import { trackV8Action } from '../../../utils/analytics';

// ============================================================================
// POJEDINAČNI CONFIG SAMO ZA KIT 04 (NORDIC ALPINE SANCTUARIES)
// ============================================================================
export const REAL_ESTATE_KIT_CONFIG = {
  pageId: 'nordic_alpine_sanctuaries_04',
  standardZipLink: 'https://drive.google.com/your-realestate-04-standard-349-zip-link',
  buyoutZipLink: 'https://drive.google.com/your-realestate-04-exclusive-1490-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-snowy-mountains-and-forest-42654-large.mp4',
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
// 01. LIVE 150MP ZOOM SCRUBBER + DOCK PLATES (SLIKE /vile/31.webp .. 35.webp)
// ============================================================================
const ALPINE_OPTICAL_PLATES = [
  {
    id: 'vile-31',
    code: 'PLATE 31',
    elevation: 'Altitude 1,920m • Vals Quartzite & Shou Sugi Ban',
    title: 'Geothermal Fjord Infinity Sanctuary',
    subtitle: '42°C Steaming Black-Basalt Pool Overlooking Mirror Glacier Water',
    sqm: 1140,
    beds: 6,
    priceUsd: 39800000,
    src: '/vile/31.webp',
  },
  {
    id: 'vile-32',
    code: 'PLATE 32',
    elevation: 'Altitude 2,150m • Triple-Glazed Acoustic Crown',
    title: 'Engadin Cantilevered Ridge Chalet',
    subtitle: 'Private Ski-In Funicular, Cedar Sauna & 6.5m Fireplace Salon',
    sqm: 1320,
    beds: 7,
    priceUsd: 47500000,
    src: '/vile/32.webp',
  },
  {
    id: 'vile-33',
    code: 'PLATE 33',
    elevation: 'Fjord Promontory +45m • Polar Twilight',
    title: 'Lofoten Arctic Glass Monolith',
    subtitle: 'Aurora Borealis Sky-Roof Suites & Deep-Water Explorer Yacht Pier',
    sqm: 880,
    beds: 5,
    priceUsd: 28400000,
    src: '/vile/33.webp',
  },
  {
    id: 'vile-34',
    code: 'PLATE 34',
    elevation: 'Altitude 1,840m • Charred Larch & Bronze',
    title: 'Zermatt Matterhorn View Belvedere',
    subtitle: 'Subterranean Cryo-Spa, Wine Vault & Heated Helipad Apron',
    sqm: 1460,
    beds: 8,
    priceUsd: 56000000,
    src: '/vile/34.webp',
  },
  {
    id: 'vile-35',
    code: 'PLATE 35',
    elevation: 'Glacial Lakefront • Honed Granite',
    title: 'Nordic Pine & Starphire Pavilion',
    subtitle: 'Zero-Threshold Heated Stone Terraces Merging Into Alpine Lake',
    sqm: 960,
    beds: 5,
    priceUsd: 32900000,
    src: '/vile/35.webp',
  },
];

// ============================================================================
// 02. LEVITATING NORDIC & ALPINE MANDATES (/vile/36.webp .. 40.webp)
// ============================================================================
const ALPINE_MANDATES = [
  {
    id: 'vile-36',
    tag: 'MANDATE #36 • ST. MORITZ SUVRETTA',
    category: 'alpine',
    title: 'Chalet Sovereign — Vals Stone & Heated Thermal Terrace',
    location: 'St. Moritz • Engadin',
    sqm: 1280,
    terraceSqm: 410,
    beds: 7,
    handover: 'Turnkey Winter 2026',
    priceUsd: 49200000,
    layout: 'lg:col-span-7',
    aspect: 'aspect-[16/10]',
    floatDelay: 0,
    src: '/vile/36.webp',
  },
  {
    id: 'vile-37',
    tag: 'MANDATE #37 • NORWEGIAN FJORD',
    category: 'nordic',
    title: 'Valkyrie Point — Black Timber & Fjord Glass Bluff',
    location: 'Geiranger / Ålesund Fjord',
    sqm: 840,
    terraceSqm: 280,
    beds: 5,
    handover: 'Immediate',
    priceUsd: 25900000,
    layout: 'lg:col-span-5',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.65,
    src: '/vile/37.webp',
  },
  {
    id: 'vile-38',
    tag: 'MANDATE #38 • COURCHEVEL 1850 CROWN',
    category: 'alpine',
    title: 'Sommet Blanc — Full-Slope Ski-In / Ski-Out Trophy Compound',
    location: 'Bellecôte • Courchevel 1850',
    sqm: 1720,
    terraceSqm: 560,
    beds: 9,
    handover: 'Immediate',
    priceUsd: 69500000,
    layout: 'lg:col-span-12',
    aspect: 'aspect-[21/9]',
    floatDelay: 0.3,
    src: '/vile/38.webp',
  },
  {
    id: 'vile-39',
    tag: 'MANDATE #39 • ICELANDIC GEOTHERMAL',
    category: 'nordic',
    title: 'Borealis — Basalt Lava-Field & Blue Lagoon Sanctuary',
    location: 'Reykjanes / Private Peninsula',
    sqm: 990,
    terraceSqm: 350,
    beds: 6,
    handover: 'Q3 2027 Off-Plan',
    priceUsd: 33400000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.2,
    src: '/vile/39.webp',
  },
  {
    id: 'vile-40',
    tag: 'MANDATE #40 • GSTAAD OBERLAND',
    category: 'alpine',
    title: 'Krono — Brushed Bronze, Smoked Larch & Glacier Spa',
    location: 'Oberbort • Gstaad',
    sqm: 1390,
    terraceSqm: 440,
    beds: 7,
    handover: 'Turnkey 2026',
    priceUsd: 54800000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.85,
    src: '/vile/40.webp',
  },
];

const VIEWING_SLOTS = [
  '10:00 CET — Private Helicopter Glacier Landing',
  '13:30 CET — 60/40 Alpine Escrow Briefing',
  '16:30 CET — Agency Licensing Desk',
  '19:30 CET — 1-of-1 Exclusive Buyout Call',
];

const STANDALONE_FAQS = [
  {
    q: 'What makes Kit 04 (Nordic Alpine Sanctuaries) unique in the 5-page series?',
    a: 'Kit 04 introduces Cryo-Crystal Zero-G hexagonal particle physics, a live 1.0x–2.8x 150MP Optical Zoom Scrubber with cursor pan tracking, diamond-polygon clip-path transitions, and 11 exclusive Nordic & Swiss-Alpine scenes (hero_4 + 31..40 in WebP, 4K & 150MP).',
  },
  {
    q: 'Are the 150MP alpine architectural masters ready for outdoor billboards?',
    a: 'Yes. Every plate is engineered with rectilinear tilt-shift verticals and upscaled to 150MP with embedded sRGB ICC profiles for ski-resort hoardings, private aviation lounges, and print monographs.',
  },
  {
    q: 'Can I download a free 150MP sample before purchasing?',
    a: 'Yes. Click any "Free 150MP Sample + .TXT" button on this page to verify uncropped stone, charred timber, and snow/water crystal sharpness.',
  },
  {
    q: 'What happens if we purchase the $1,490 1-of-1 Exclusive Buyout?',
    a: 'Nordic Alpine Sanctuaries (React JSX codebase + all 33 WebP/4K/150MP files) is permanently removed from public sale, full IP transfers exclusively to you, and we produce 10 custom 150MP alpine renders tailored to your project.',
  },
];

// ============================================================================
// CRYO-CRYSTAL ZERO-G ANTIGRAVITY CANVAS (FLOATING HEXAGONS + FROST LINKS)
// ============================================================================
function CryoCrystalAntigravityCanvas() {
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

    const count = Math.min(78, Math.floor(window.innerWidth / 20));
    const crystals = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.22 - Math.random() * 0.5, // Antigravity upward levitation
      size: 2.0 + Math.random() * 3.4,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.018,
      iceBlue: i % 2 === 0,
      alpha: 0.24 + Math.random() * 0.5,
    }));

    const drawHex = (x, y, r, rot) => {
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const a = rot + (s * Math.PI) / 3;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < crystals.length; i++) {
        const c = crystals[i];
        const dx = c.x - mouse.x;
        const dy = c.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 155 && dist > 0.1) {
          const force = (155 - dist) / 155;
          c.vx += (dx / dist) * force * 0.44;
          c.vy += (dy / dist) * force * 0.44;
        }

        c.vx *= 0.96;
        c.vy = c.vy * 0.96 + -0.32 * 0.04;
        c.x += c.vx;
        c.y += c.vy;
        c.angle += c.spin;

        if (c.y < -18) {
          c.y = canvas.height + 18;
          c.x = Math.random() * canvas.width;
        }
        if (c.x < -18) c.x = canvas.width + 18;
        if (c.x > canvas.width + 18) c.x = -18;

        for (let j = i + 1; j < crystals.length; j++) {
          const c2 = crystals[j];
          const ldx = c.x - c2.x;
          const ldy = c.y - c2.y;
          const ldist = Math.sqrt(ldx * ldx + ldy * ldy);
          if (ldist < 110) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - ldist / 110) * 0.14})`;
            ctx.lineWidth = 0.65;
            ctx.moveTo(c.x, c.y);
            ctx.lineTo(c2.x, c2.y);
            ctx.stroke();
          }
        }

        drawHex(c.x, c.y, c.size, c.angle);
        ctx.strokeStyle = c.iceBlue
          ? `rgba(56, 189, 248, ${c.alpha})`
          : `rgba(226, 232, 240, ${c.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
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
// FROST-OBSIDIAN ZERO-G LEVITATING 3D TILT CARD
// ============================================================================
function FrostLevitationCard({
  children,
  className = '',
  glow = 'rgba(56,189,248,0.44)',
  floatDelay = 0,
  enableTilt = true,
  onClick,
}) {
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sRx = useSpring(rx, { stiffness: 170, damping: 21 });
  const sRy = useSpring(ry, { stiffness: 170, damping: 21 });

  return (
    <motion.div
      animate={{ y: [0, -6.5, 0] }}
      transition={{
        duration: 5.6,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: floatDelay,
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
      className={`group relative rounded-[28px] p-[1.5px] bg-gradient-to-br from-sky-300/45 via-white/12 to-indigo-300/35 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.78)] ${className}`}
    >
      <motion.div
        style={{
          background: useMotionTemplate`radial-gradient(430px circle at ${mx}px ${my}px, ${glow}, transparent 75%)`,
        }}
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div className="relative h-full w-full rounded-[26.5px] bg-[#070D17]/92 backdrop-blur-3xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
        {children}
      </div>
    </motion.div>
  );
}

// ============================================================================
// FLOATING KIT 04 SWITCHER (PREV: KIT 03 <-> NEXT: KIT 05)
// ============================================================================
function AlpineFloatingSwitcher() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <button
          type="button"
          onClick={() => navigate('/monolith-desert-villas')}
          className="group flex items-center gap-2.5 rounded-full border border-white/15 bg-[#070D17]/90 px-5 py-3 text-xs font-semibold text-white backdrop-blur-2xl shadow-2xl hover:border-sky-300/55 transition cursor-pointer"
        >
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
          <span>Prev: Monolith Desert Villas</span>
        </button>
      </div>

      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end gap-2.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-80 rounded-3xl border border-white/15 bg-[#070D17]/95 p-2 backdrop-blur-3xl shadow-2xl"
            >
              <div className="px-3.5 py-2.5 flex items-center justify-between text-[11px] font-medium text-white/50">
                <Link
                  to="/obsidian-crown-sovereign"
                  onClick={() => setOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  ← Diamonds
                </Link>
                <span className="text-sky-300 font-semibold">Real Estate Vault (5)</span>
              </div>

              <div className="space-y-1">
                {REAL_ESTATE_KIT_PAGES.map((item) => {
                  const isCurrent = item.id === 4;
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
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#070D17]/90 px-4 py-3 text-xs font-semibold text-white backdrop-blur-2xl hover:border-sky-300/55 transition cursor-pointer"
          >
            <Layers size={14} className="text-sky-300" />
            <span>Estate Kit 04 / 05</span>
            <ChevronUp size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/sovereign-island-mandates')}
            className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-sky-300 to-cyan-200 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-[0_0_30px_rgba(56,189,248,0.38)] hover:brightness-110 transition cursor-pointer"
          >
            <span className="hidden sm:inline">Next: Sovereign Island Mandates</span>
            <span className="sm:hidden">Kit 05</span>
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}
// ============================================================================
// FAJL: src/pages/kits/kuce/NordicAlpineSanctuaries.jsx (DEO 2 OD 2)
// ZALEPI TAČNO ISPOD PRVOG DELA
// ============================================================================

export default function NordicAlpineSanctuaries() {
  // LIVE GLOBAL UNIT & CURRENCY CONVERTERS
  const [unitSystem, setUnitSystem] = useState('sqm'); // 'sqm' | 'sqft'
  const [currency, setCurrency] = useState('USD'); // 'USD' | 'EUR' | 'AED'

  // LIVE 150MP ZOOM SCRUBBER + DOCK & PORTFOLIO FILTER STATE
  const [activePlateIdx, setActivePlateIdx] = useState(0);
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 50, y: 50 });
  const [mandateFilter, setMandateFilter] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // HERO 3D ZERO-G MAGNETIC TILT
  const heroTiltX = useMotionValue(0);
  const heroTiltY = useMotionValue(0);
  const smoothHeroX = useSpring(heroTiltX, { stiffness: 150, damping: 22 });
  const smoothHeroY = useSpring(heroTiltY, { stiffness: 150, damping: 22 });

  // OFF-PLAN 60/40 ESCROW & ALPINE WINTER CHALET YIELD ENGINE
  const [calcValueUsd, setCalcValueUsd] = useState(42000000);
  const [calcYieldPct, setCalcYieldPct] = useState(8.4);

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
      text: 'Welcome to Nordic Alpine Sanctuaries — Cryo-Spatial Advisory Desk. Ask about ski-in Engadin chalets, test our live 150MP optical zoom scrubber, download the free sample, or license this standalone React storefront.',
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
  const activePlate = ALPINE_OPTICAL_PLATES[activePlateIdx];
  const effectiveVideo = customVideoUrl.trim() || REAL_ESTATE_KIT_CONFIG.defaultDemoVideo;

  const visibleMandates =
    mandateFilter === 'all'
      ? ALPINE_MANDATES
      : ALPINE_MANDATES.filter((m) => m.category === mandateFilter);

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
      ? ' + 30s 4K Seedance 2.5/Kling 4.0 Alpine Drone Reel'
      : '';
    const productName = isBuyout
      ? `1-of-1 Exclusive Buyout: Nordic Alpine Sanctuaries Standalone React Kit (33 Files + 3 OOH PSD)${motionSuffix}`
      : `Agency License: Nordic Alpine Sanctuaries Standalone React Kit + 11 Scenes (WebP/4K/150MP) + 3 PSD${motionSuffix}`;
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
          vault: 'Nordic Alpine Sanctuaries Standalone Kit (04)',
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
    <div className="min-h-screen bg-[#040811] text-white font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-sky-300 selection:text-slate-950 overflow-x-hidden relative">
      <Helmet>
        <title>Nordic Alpine Sanctuaries — Cryo Zero-G Real Estate Kit (04)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <style>{`
        @keyframes naSpinCW {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes naSpinCCW {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .na-cryo-cw { animation: naSpinCW 17s linear infinite; }
        .na-cryo-ccw { animation: naSpinCCW 11s linear infinite; }
      `}</style>

      {/* CRYO-CRYSTAL ANTIGRAVITY FIELD + POLAR AURORA */}
      <CryoCrystalAntigravityCanvas />
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-44 left-1/4 h-[540px] w-[960px] rounded-full bg-gradient-to-r from-sky-400/14 via-indigo-400/10 to-cyan-300/12 blur-[155px]" />
      </div>

      {/* =================================================================== */}
      {/* TOP SPATIAL TELEMETRY BAR (LIVE M²/FT² & USD/EUR/AED SWITCHERS)     */}
      {/* =================================================================== */}
      <div className="relative z-40 border-b border-white/[0.08] bg-[#060C18]/90 backdrop-blur-xl px-4 sm:px-8 py-2 text-[11px] font-medium text-slate-300">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={13} className="text-sky-300 shrink-0" />
            <span>
              Cryo-Spatial Nordic &amp; Swiss Architecture • 150MP Tilt-Shift OOH Ready • Kit 04 / 05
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
                      ? 'bg-sky-300 text-slate-950'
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
      {/* FLOATING FROST-GLASS BROKERAGE NAVBAR WITH CRYO GYRO REACTOR        */}
      {/* =================================================================== */}
      <header className="sticky top-20 z-40 w-full border-b border-white/[0.09] bg-[#040811]/85 backdrop-blur-3xl">
        <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 text-left cursor-pointer shrink-0 group"
          >
            {/* CRYO HEXAGON GYRO ORB */}
            <div className="relative flex h-11 w-11 items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-dashed border-sky-300/75 na-cryo-cw" />
              <span className="absolute inset-1.5 rounded-full border border-indigo-300/70 na-cryo-ccw" />
              <Snowflake size={16} className="text-sky-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-[-0.02em] text-white">
                  NORDIC ALPINE SANCTUARIES
                </span>
                <span className="h-2 w-2 rounded-full bg-sky-300 shadow-[0_0_12px_#7DD3FC]" />
              </div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                St. Moritz • Courchevel • Fjord Realty • Kit 04
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-slate-300">
            {[
              ['150MP Zoom Scrubber', 'zoom-scrubber'],
              ['Alpine Mandates', 'alpine-mandates'],
              ['60/40 Yield Engine', 'yield-engine'],
              ['16:9 Drone Reel', 'cinema-reel'],
              ['Licensing', 'licensing'],
            ].map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="hover:text-sky-300 transition cursor-pointer"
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
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-300 to-cyan-200 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 shadow-[0_0_28px_rgba(56,189,248,0.35)] transition cursor-pointer"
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
              className="overflow-hidden border-t border-white/10 bg-[#070D17] xl:hidden"
            >
              <div className="px-6 py-5 flex flex-col gap-3">
                {[
                  ['Live 150MP Optical Zoom Scrubber (31–35)', 'zoom-scrubber'],
                  ['Nordic & Swiss-Alpine Mandates (36–40)', 'alpine-mandates'],
                  ['60/40 Off-Plan & Winter Yield Engine', 'yield-engine'],
                  ['16:9 4K Glacier Drone Reel', 'cinema-reel'],
                  ['Standalone Licensing ($349)', 'licensing'],
                ].map(([label, id]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="py-2 text-left text-sm font-semibold text-white/85 hover:text-sky-300"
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
      {/* 01. 21:9 MAGNETIC CRYO ZERO-G HERO (/vile/hero_4.webp)              */}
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
            className="relative min-h-[78vh] w-full overflow-hidden rounded-[34px] p-[2px] bg-gradient-to-br from-sky-300/55 via-white/15 to-indigo-300/45 shadow-[0_40px_130px_rgba(0,0,0,0.92)]"
          >
            <div className="relative min-h-[77.5vh] w-full overflow-hidden rounded-[32px] bg-black flex flex-col justify-between p-6 sm:p-10 lg:p-14">
              <img
                src="/vile/hero_4.webp"
                alt="Nordic Alpine Sanctuaries Flagship Hero"
                className="absolute inset-0 h-full w-full object-cover object-center scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#040811]/92 via-[#040811]/55 to-[#040811]/25" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040811]/95 via-transparent to-black/20" />

              {/* TOP FLOATING CRYO BADGES */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex items-center gap-2 rounded-full border border-sky-300/45 bg-black/60 backdrop-blur-2xl px-4 py-1.5 text-xs font-semibold text-sky-200"
                >
                  <Sparkles size={13} className="text-sky-300" />
                  <span>Cryo Zero-G Sanctuary • Fujifilm GFX 100 II + 30mm T/S</span>
                </motion.div>

                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      src: '/vile/hero_4.webp',
                      title: 'Vals Quartzite & Shou Sugi Ban Fjord Sanctuary',
                      tag: 'HERO_04 • 21:9 WIDESCREEN MASTER',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/60 backdrop-blur-2xl px-4 py-2 text-xs font-semibold text-white hover:bg-white hover:text-slate-950 transition cursor-pointer"
                >
                  <Maximize2 size={13} />
                  <span>Inspect Full 150MP Hero</span>
                </button>
              </div>

              {/* RIGHT-ALIGNED ASYMMETRIC COPY MATCHING HERO_4 FJORD HORIZON */}
              <div className="relative z-10 max-w-2xl lg:ml-auto lg:text-right my-auto py-10">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-sky-300 mb-3">
                  St. Moritz • Courchevel 1850 • Lofoten • Gstaad
                </span>
                <h1 className="text-4xl sm:text-6xl lg:text-[4.5rem] font-extrabold tracking-[-0.045em] leading-[0.99] text-white">
                  Charred timber &amp; quartzite above glacial water.
                </h1>
                <p className="mt-5 text-sm sm:text-base text-slate-200/85 leading-relaxed max-w-xl lg:ml-auto">
                  Equipped with Cryo-Crystal Zero-G particle levitation, live 1.0×–2.8× 150MP
                  optical zoom scrubbing, and 33 alpine architectural masters.
                </p>

                <div className="mt-8 flex flex-wrap items-center lg:justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => scrollTo('zoom-scrubber')}
                    className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-sky-300 to-cyan-200 px-7 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 hover:brightness-110 shadow-[0_0_40px_rgba(56,189,248,0.38)] transition cursor-pointer"
                  >
                    <Sliders size={15} />
                    <span>Test 150MP Zoom Scrubber</span>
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

              {/* FLOATING CRYO TELEMETRY CAPSULES */}
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-sky-300/25 bg-[#070D17]/85 backdrop-blur-2xl p-4 sm:p-5"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Flagship Chalet
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-white mt-0.5 block">
                    {formatArea(1720)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Entry Sanctuary
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-sky-300 mt-0.5 block">
                    {formatMoney(25900000)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Thermal Spec
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-cyan-200 mt-0.5 block">
                    42°C Geothermal Spa
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Kit 04 Masters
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
      {/* 02. LIVE 150MP OPTICAL ZOOM SCRUBBER + DOCK (/vile/31..35.webp)     */}
      {/* =================================================================== */}
      <section
        id="zoom-scrubber"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
              Live 150MP Material Inspector • Assets 31 – 35
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Scrub into Vals stone &amp; triple-glazed grain.
            </h2>
          </div>

          {/* LIVE ZOOM RANGE CONTROL */}
          <div className="flex items-center gap-4 rounded-full border border-sky-300/35 bg-[#070D17]/90 backdrop-blur-2xl px-5 py-2.5 self-start">
            <ZoomIn size={16} className="text-sky-300 shrink-0" />
            <span className="text-xs font-bold text-white whitespace-nowrap">
              Optical {zoomScale.toFixed(1)}×
            </span>
            <input
              type="range"
              min="1"
              max="2.8"
              step="0.1"
              value={zoomScale}
              onChange={(e) => setZoomScale(parseFloat(e.target.value))}
              className="w-28 sm:w-36 accent-sky-300 cursor-pointer"
            />
          </div>
        </div>

        <FrostLevitationCard enableTilt={false} className="p-[2px]">
          <div className="p-3 sm:p-5">
            <div
              onMouseMove={(e) => {
                if (zoomScale <= 1) return;
                const r = e.currentTarget.getBoundingClientRect();
                setPanOffset({
                  x: ((e.clientX - r.left) / r.width) * 100,
                  y: ((e.clientY - r.top) / r.height) * 100,
                });
              }}
              onClick={() =>
                setLightboxItem({
                  src: activePlate.src,
                  title: activePlate.title,
                  tag: `${activePlate.code} • ${activePlate.elevation}`,
                })
              }
              className="relative aspect-[16/9] min-h-[340px] w-full overflow-hidden rounded-[22px] bg-black cursor-crosshair"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activePlate.id}
                  src={activePlate.src}
                  alt={activePlate.title}
                  initial={{
                    opacity: 0,
                    clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                  }}
                  animate={{
                    opacity: 1,
                    scale: zoomScale,
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: `${panOffset.x}% ${panOffset.y}%` }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040811]/90 via-transparent to-black/25" />

              {/* TOP TELEMETRY OVERLAY */}
              <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <div className="rounded-2xl border border-white/15 bg-black/65 backdrop-blur-2xl px-4 py-2.5">
                  <div className="text-[11px] font-bold text-sky-300">
                    {activePlate.code} • {activePlate.elevation}
                  </div>
                  <div className="text-base sm:text-xl font-extrabold text-white mt-0.5">
                    {activePlate.title}
                  </div>
                </div>

                <div className="rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-slate-950 shadow-lg">
                  {formatMoney(activePlate.priceUsd)} • {formatArea(activePlate.sqm)}
                </div>
              </div>

              {/* FLOATING VISION-OS THUMBNAIL DOCK */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[94%] overflow-x-auto rounded-2xl border border-white/20 bg-[#070D17]/80 backdrop-blur-3xl p-2 flex items-center gap-2.5 shadow-2xl"
              >
                {ALPINE_OPTICAL_PLATES.map((plate, idx) => {
                  const active = idx === activePlateIdx;
                  return (
                    <button
                      key={plate.id}
                      type="button"
                      onClick={() => {
                        setActivePlateIdx(idx);
                        setZoomScale(1);
                      }}
                      className={`relative h-12 w-20 sm:h-14 sm:w-24 shrink-0 overflow-hidden rounded-xl transition cursor-pointer ${
                        active
                          ? 'ring-2 ring-sky-300 scale-105'
                          : 'opacity-55 hover:opacity-95'
                      }`}
                    >
                      <img
                        src={plate.src}
                        alt={plate.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        {plate.code.replace('PLATE ', '#')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </FrostLevitationCard>
      </section>

      {/* =================================================================== */}
      {/* 03. LEVITATING NORDIC & ALPINE MANDATES (/vile/36..40.webp)         */}
      {/* =================================================================== */}
      <section
        id="alpine-mandates"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
              3D Cryo-Levitating Portfolio • Assets 36 – 40
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Ski-in alpine chalets &amp; fjord promontories.
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-1.5 self-start">
            {[
              ['all', 'All Sanctuaries (5)'],
              ['alpine', 'Swiss & French Alps'],
              ['nordic', 'Nordic Fjords & Geothermal'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setMandateFilter(val)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  mandateFilter === val
                    ? 'bg-sky-300 text-slate-950'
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
              <FrostLevitationCard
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
                  <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/65 backdrop-blur-xl px-3.5 py-1 text-[11px] font-bold text-sky-200">
                    {item.tag}
                  </span>
                  <span className="absolute top-4 right-4 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-lg">
                    {formatMoney(item.priceUsd)}
                  </span>
                </div>

                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <MapPin size={13} className="text-sky-300" />
                      <span>{item.location}</span>
                      <span>•</span>
                      <span className="text-cyan-200">{item.handover}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white mt-1">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
                    <span className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-white">
                      {formatArea(item.sqm)} + {formatArea(item.terraceSqm)} Heated Deck
                    </span>
                    <span className="rounded-full border border-sky-300/30 bg-sky-300/10 px-3.5 py-1.5 text-sky-200">
                      {item.beds} Beds
                    </span>
                  </div>
                </div>
              </FrostLevitationCard>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 04. LIVE 60/40 OFF-PLAN ESCROW & WINTER CHALET YIELD ENGINE         */}
      {/* =================================================================== */}
      <section
        id="yield-engine"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <FrostLevitationCard enableTilt={false} glow="rgba(125,211,252,0.42)">
          <div className="p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/35 bg-sky-300/10 px-3.5 py-1 text-xs font-bold text-sky-200">
                <Calculator size={13} />
                <span>Swiss Escrow 60/40 &amp; Winter Ski-Season ROI</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white">
                Simulate alpine chalet milestones &amp; winter rental yield.
              </h2>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Alpine Sanctuary Valuation ({currency})</span>
                  <span className="text-sky-300 font-bold text-sm">
                    {formatFullMoney(calcValueUsd)}
                  </span>
                </div>
                <input
                  type="range"
                  min={18000000}
                  max={72000000}
                  step={500000}
                  value={calcValueUsd}
                  onChange={(e) => setCalcValueUsd(Number(e.target.value))}
                  className="w-full accent-sky-300 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Projected Annual Winter/Summer Yield</span>
                  <span className="text-cyan-200 font-bold text-sm">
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
                  className="w-full accent-cyan-300 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-sky-300">20% Reservation</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.2)}
                  </div>
                  <span className="text-[11px] text-slate-400">Swiss Notary</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-sky-300">40% Timber/Stone</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-slate-400">Thermal Shell</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-cyan-200">40% Key Handover</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-slate-400">Turnkey Season</span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                    Estimated Net Annual Chalet Return
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 block">
                    {formatFullMoney((calcValueUsd * calcYieldPct) / 100)} / yr
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => scrollTo('viewing-concierge')}
                  className="rounded-full bg-white px-5 py-3 text-xs font-bold text-slate-950 hover:bg-sky-300 transition cursor-pointer shrink-0"
                >
                  Request Alpine Dossier
                </button>
              </div>
            </div>
          </div>
        </FrostLevitationCard>
      </section>

      {/* =================================================================== */}
      {/* 05. 16:9 4K ALPINE & FJORD DRONE CINEMA REEL                        */}
      {/* =================================================================== */}
      <section
        id="cinema-reel"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <FrostLevitationCard enableTilt={false}>
          <div className="p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
                  16:9 4K Glacier &amp; Fjord Motion Slot
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white mt-1.5">
                  Preview Seedance 2.5 or Kling 4.0 alpine fly-throughs live.
                </h2>
              </div>

              <input
                type="text"
                value={customVideoUrl}
                onChange={(e) => setCustomVideoUrl(e.target.value)}
                placeholder="Paste any .mp4 or .webm alpine drone URL..."
                className="w-full lg:w-96 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs text-white placeholder-slate-400 outline-none focus:border-sky-300"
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
        </FrostLevitationCard>
      </section>

      {/* =================================================================== */}
      {/* 06. STANDALONE B2B LICENSING ($349 / $1,490) + FREE SAMPLE + AI     */}
      {/* =================================================================== */}
      <section
        id="licensing"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20"
      >
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
            Standalone Real Estate Storefront • Kit 04 of 05
          </span>
          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.04em] text-white mt-2">
            License Nordic Alpine Sanctuaries.
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-4">
            Includes this complete Cryo Zero-G React JSX codebase, 11 exclusive Nordic &amp; Swiss
            scenes (`hero_4` + `31..40` in WebP, 4K UHD &amp; 150MP Print), and 3 OOH billboard PSDs.
          </p>
        </div>

        {/* FREE SAMPLE VAULT BANNER */}
        <div className="max-w-5xl mx-auto mb-8">
          <FrostLevitationCard enableTilt={false} glow="rgba(52,211,153,0.5)">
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
                    Download Free 150MP Alpine Architectural Sample &amp; .TXT Spec
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300/80 mt-1 max-w-xl">
                    Verify Vals quartzite grain, charred Shou Sugi Ban wood pores, and crystal-clear
                    glazing at 150MP before licensing.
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
          </FrostLevitationCard>
        </div>

        {/* +$199 MOTION BUMP */}
        <div className="max-w-5xl mx-auto mb-8">
          <FrostLevitationCard
            enableTilt={false}
            onClick={() => setIncludeMotionBump(!includeMotionBump)}
            className="cursor-pointer"
          >
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    includeMotionBump ? 'bg-sky-300 justify-end' : 'bg-white/15 justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-md block" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    Add 30s 4K/60fps Alpine &amp; Fjord Drone Motion Pack (Seedance 2.5 &amp; Kling 4.0)
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    16:9 steaming geothermal chalet fly-around WebM, gallery loop &amp; 9:16 Reels cut
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-sky-300/15 border border-sky-300/35 px-3.5 py-1 text-xs font-bold text-sky-200 shrink-0">
                +$199 Add-On
              </span>
            </div>
          </FrostLevitationCard>
        </div>

        {/* TWO PRICING TIERS */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FrostLevitationCard floatDelay={0.1}>
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-200">
                    Multi-Client Agency License
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-300">
                    Kit 04 Standalone ZIP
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
                    'Complete Nordic Alpine Sanctuaries Zero-G React + Framer Motion JSX',
                    '33 Visual Masters: hero_4 + 31..40 in WebP, 4K UHD & 150MP Print',
                    '3 Layered PSD Ski-Resort Hoarding & Aviation Lounge Mockups',
                    'Unlimited Client Websites, Pitch Decks & OOH Print Campaigns',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Check size={14} className="text-sky-300 shrink-0" />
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
                License Nordic Alpine Kit — ${agencyPriceNum}
              </button>
            </div>
          </FrostLevitationCard>

          <FrostLevitationCard floatDelay={0.45} glow="rgba(56,189,248,0.6)">
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full bg-gradient-to-b from-sky-400/[0.08] to-transparent">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-sky-200">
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
                    'Permanent Store Removal of Nordic Alpine Sanctuaries (Code + 33 Files)',
                    '10 Custom 150MP Alpine Tilt-Shift Renders Tailored to Your Brief',
                    'Private AD100 Nordic/Alpine Optical Prompt Ruleset Included',
                    'Signed Enterprise 1-of-1 IP Transfer Certificate',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Check size={14} className="text-sky-300 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handlePurchaseTier('buyout')}
                className="mt-10 w-full rounded-full bg-gradient-to-r from-sky-300 to-cyan-200 hover:brightness-110 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 shadow-[0_0_35px_rgba(56,189,248,0.35)] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock size={14} />
                <span>Buyout Nordic Alpine Kit — ${buyoutPriceNum}</span>
              </button>
            </div>
          </FrostLevitationCard>
        </div>

        {/* AI VIEWING CONCIERGE + FAQ */}
        <div
          id="viewing-concierge"
          className="scroll-mt-28 max-w-5xl mx-auto mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <FrostLevitationCard enableTilt={false} className="lg:col-span-7">
            <div className="p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-white">
                    24/7 AI Alpine Mandate &amp; Heli-Pad Desk
                  </span>
                </div>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] text-white outline-none"
                >
                  {VIEWING_SLOTS.map((s) => (
                    <option key={s} value={s} className="bg-[#070D17]">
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
                          ? 'bg-sky-300 text-slate-950 font-bold'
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
                  placeholder="Ask about ski-in chalets, geothermal spas, 150MP prints, or buyout..."
                  className="flex-1 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs text-white placeholder-slate-400 outline-none focus:border-sky-300"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-full bg-sky-300 px-5 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          </FrostLevitationCard>

          <FrostLevitationCard enableTilt={false} className="lg:col-span-5">
            <div className="p-7 divide-y divide-white/10">
              <div className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Kit 04 FAQ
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
          </FrostLevitationCard>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 07. FULL 4-COLUMN NORDIC & ALPINE BROKERAGE FOOTER                  */}
      {/* =================================================================== */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#03050B] pt-16 pb-28 text-white">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-300/35 bg-sky-300/10 text-sky-200">
                  <Building2 size={18} />
                </span>
                <span className="text-base font-extrabold tracking-[-0.02em]">
                  NORDIC ALPINE SANCTUARIES
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
                Trophy ski-in chalets, fjord-cliff sanctuaries, and geothermal retreats across St.
                Moritz, Courchevel 1850, Gstaad, and Norway.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Real Estate Kits (5)
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-300">
                {REAL_ESTATE_KIT_PAGES.map((k) => (
                  <li key={k.id}>
                    <Link to={k.path} className="hover:text-sky-300 transition">
                      {k.code}. {k.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3 text-xs text-slate-300">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Alpine Advisory Desks
              </h4>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-sky-300 shrink-0 mt-0.5" />
                <span>Via Serlas 28, 7500 St. Moritz, Switzerland</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-sky-300 shrink-0 mt-0.5" />
                <span>Route de Bellecôte, 73120 Courchevel 1850</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-sky-300 shrink-0" />
                <span>+41 81 836 90 00 • Samedan Jet &amp; Heli Desk</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-sky-300 shrink-0" />
                <span>Private Glacier Transfers Daily</span>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Off-Market Chalet Dossiers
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
                  className="rounded-full bg-sky-300 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  Join
                </button>
              </form>
              {newsletterDone && (
                <p className="text-[11px] font-semibold text-emerald-400">
                  ✓ Registered for Confidential Alpine Releases.
                </p>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} Nordic Alpine Sanctuaries. All Rights Reserved.</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Globe size={13} className="text-sky-300" /> {currency} • {unitSystem.toUpperCase()}
            </span>
          </div>
        </div>
      </footer>

      <AlpineFloatingSwitcher />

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
              className="max-w-5xl w-full rounded-[28px] border border-white/15 bg-[#070D17] p-3 sm:p-4 shadow-2xl"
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
                  <p className="text-xs font-bold text-sky-300">{lightboxItem.tag}</p>
                  <h4 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {lightboxItem.title}
                  </h4>
                </div>
                <a
                  href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-300 px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110 transition"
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
