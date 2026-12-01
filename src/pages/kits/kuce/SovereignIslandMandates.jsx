// ============================================================================
// FAJL: src/pages/kits/kuce/SovereignIslandMandates.jsx (DEO 1 OD 2)
// STANDALONE REAL ESTATE KIT 05 OF 05 — URL: /sovereign-island-mandates
// 2026 SPATIAL EMERALD GLASS + BIOLUMINESCENT ZERO-G & 3D VAULT STAGE
// Strictly Unique Assets from public/vile: hero_5.webp + 41.webp .. 50.webp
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
  Anchor,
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
// POJEDINAČNI CONFIG SAMO ZA KIT 05 (SOVEREIGN ISLAND MANDATES)
// ============================================================================
export const REAL_ESTATE_KIT_CONFIG = {
  pageId: 'sovereign_island_mandates_05',
  standardZipLink: 'https://drive.google.com/your-realestate-05-standard-349-zip-link',
  buyoutZipLink: 'https://drive.google.com/your-realestate-05-exclusive-1490-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-tropical-island-resort-41520-large.mp4',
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
// 01. OFF-MARKET PRIVATE ISLAND & PENINSULA VAULT (SLIKE /vile/41.webp .. 45.webp)
// ============================================================================
const ISLAND_VAULT_STAGES = [
  {
    id: 'vile-41',
    code: 'VAULT 41',
    berth: '65m Deep-Water Superyacht Pier • Private Atoll',
    title: 'Coral Limestone Lagoon Sanctuary',
    subtitle: '360° Private Turquoise Bay, Overwater Glass Pavilions & Helipad',
    sqm: 1680,
    beds: 8,
    priceUsd: 64000000,
    src: '/vile/41.webp',
  },
  {
    id: 'vile-42',
    code: 'VAULT 42',
    berth: '45m Protected Marina Cove • Sunset Cay',
    title: 'Emerald Peninsula Monolith',
    subtitle: 'Cantilevered Teak Roof Planes, 40m Lagoon Moat & Beach Club',
    sqm: 1340,
    beds: 7,
    priceUsd: 48500000,
    src: '/vile/42.webp',
  },
  {
    id: 'vile-43',
    code: 'VAULT 43',
    berth: 'Twin Catamaran & Seaplane Slip • Private Key',
    title: 'Biscayne Sovereign Glass Compound',
    subtitle: 'Double-Height Starphire Atrium, Palm Promenade & Sunken Fire Lounge',
    sqm: 1520,
    beds: 8,
    priceUsd: 59200000,
    src: '/vile/43.webp',
  },
  {
    id: 'vile-44',
    code: 'VAULT 44',
    berth: 'Private Seawall + Helipad • Tropical Brutalism',
    title: 'Archipelago Crown Estate',
    subtitle: '8-Acre Freehold Island Parcel with Desalination & Solar Microgrid',
    sqm: 1940,
    beds: 10,
    priceUsd: 78000000,
    src: '/vile/44.webp',
  },
  {
    id: 'vile-45',
    code: 'VAULT 45',
    berth: '38m Yacht Berth • Lagoon Point',
    title: 'Azure Reef Glass Residence',
    subtitle: 'Zero-Edge Saltwater Infinity Deck Merging Directly Into Coral Reef',
    sqm: 1120,
    beds: 6,
    priceUsd: 41800000,
    src: '/vile/45.webp',
  },
];

// ============================================================================
// 02. TROPHY WATERFRONT & ISLAND MANDATES (/vile/46.webp .. 50.webp)
// ============================================================================
const SOVEREIGN_MANDATES = [
  {
    id: 'vile-46',
    tag: 'MANDATE #46 • INDIAN CREEK',
    category: 'peninsula',
    title: 'Biscayne Point — 50m Yacht Seawall & Coral Stone Mansion',
    location: 'Indian Creek • Miami',
    sqm: 1620,
    terraceSqm: 540,
    beds: 8,
    handover: 'Turnkey Immediate',
    priceUsd: 68500000,
    layout: 'lg:col-span-7',
    aspect: 'aspect-[16/10]',
    floatDelay: 0,
    src: '/vile/46.webp',
  },
  {
    id: 'vile-47',
    tag: 'MANDATE #47 • ST. BARTHS COVE',
    category: 'island',
    title: 'Domaine Émeraude — Tropical Concrete & Mahogany Bluff',
    location: 'Gouverneur • St. Barthélemy',
    sqm: 980,
    terraceSqm: 380,
    beds: 6,
    handover: 'Turnkey 2026',
    priceUsd: 44000000,
    layout: 'lg:col-span-5',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.65,
    src: '/vile/47.webp',
  },
  {
    id: 'vile-48',
    tag: 'MANDATE #48 • EXUMA PRIVATE CAY',
    category: 'island',
    title: 'Sovereign Cay — 14-Acre Private Island & Seaplane Lagoon',
    location: 'Exuma Cays • Bahamas',
    sqm: 2180,
    terraceSqm: 790,
    beds: 11,
    handover: 'Freehold Title Ready',
    priceUsd: 86000000,
    layout: 'lg:col-span-12',
    aspect: 'aspect-[21/9]',
    floatDelay: 0.3,
    src: '/vile/48.webp',
  },
  {
    id: 'vile-49',
    tag: 'MANDATE #49 • PALM JUMEIRAH FROND',
    category: 'peninsula',
    title: 'Nura Signature — Double-Plot Private Beach Sanctuary',
    location: 'Billionaires’ Frond • Dubai',
    sqm: 1460,
    terraceSqm: 510,
    beds: 7,
    handover: 'Q4 2026',
    priceUsd: 53500000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.15,
    src: '/vile/49.webp',
  },
  {
    id: 'vile-50',
    tag: 'MANDATE #50 • SEYCHELLES GRANITE ATOLL',
    category: 'island',
    title: 'Eden Rock Sanctuary — Sculpted Boulders & Turquoise Cove',
    location: 'Félicité / Mahé Private Bay',
    sqm: 1290,
    terraceSqm: 460,
    beds: 7,
    handover: 'Immediate',
    priceUsd: 47900000,
    layout: 'lg:col-span-6',
    aspect: 'aspect-[16/10]',
    floatDelay: 0.8,
    src: '/vile/50.webp',
  },
];

const VIEWING_SLOTS = [
  '10:00 CET — Superyacht Tender & Seaplane Arrival',
  '13:30 CET — Freehold Island Escrow Briefing',
  '16:30 CET — Agency Licensing Desk',
  '20:00 CET — 1-of-1 Exclusive Buyout Call',
];

const STANDALONE_FAQS = [
  {
    q: 'What makes Kit 05 (Sovereign Island Mandates) the flagship finale of the 5-page collection?',
    a: 'Kit 05 features Bioluminescent Lagoon Zero-G particle physics with cursor ripple waves, a 3D Sovereign Off-Market Vault switcher with diagonal curtain-wipe reveals, emerald & champagne-gold spatial glass, and 11 exclusive island/peninsula scenes (hero_5 + 41..50 in WebP, 4K & 150MP).',
  },
  {
    q: 'Are all 11 island & waterfront scenes delivered in 150MP for outdoor billboards?',
    a: 'Yes. Every visual in this standalone kit is included in WebP, 4K UHD, and 150MP Ultra-Print with rectilinear tilt-shift verticals for marina hoardings, yacht-show lounges, and family-office monographs.',
  },
  {
    q: 'Can I download a free 150MP architectural sample before purchasing?',
    a: 'Yes. Click any "Free 150MP Sample + .TXT" button on this page to verify uncropped limestone, tropical timber, and turquoise lagoon clarity.',
  },
  {
    q: 'What happens upon purchasing the $1,490 1-of-1 Exclusive Buyout?',
    a: 'Sovereign Island Mandates (React JSX codebase + all 33 WebP/4K/150MP files) is permanently removed from public sale, full IP transfers exclusively to you, and we engineer 10 custom 150MP waterfront renders tailored to your development.',
  },
];

// ============================================================================
// BIOLUMINESCENT LAGOON ZERO-G CANVAS (EMERALD/GOLD ORBS + CURSOR RIPPLES)
// ============================================================================
function BioluminescentZeroGCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let pulse = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: -9999, y: -9999 };
    const ripples = [];

    const onMove = (e) => {
      const dx = e.clientX - mouse.x;
      const dy = e.clientY - mouse.y;
      if (Math.hypot(dx, dy) > 65 && ripples.length < 6) {
        ripples.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.28 });
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    const count = Math.min(80, Math.floor(window.innerWidth / 19));
    const orbs = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: -0.24 - Math.random() * 0.52, // Antigravity upward buoyancy
      r: 1.2 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      emerald: i % 3 !== 0,
      baseAlpha: 0.25 + Math.random() * 0.5,
    }));

    const render = () => {
      pulse += 0.025;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Render hydrodynamic cursor ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.r += 1.9;
        rp.alpha *= 0.96;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(52, 211, 153, ${rp.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        if (rp.alpha < 0.02) ripples.splice(r, 1);
      }

      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const dx = o.x - mouse.x;
        const dy = o.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 160 && dist > 0.1) {
          const force = (160 - dist) / 160;
          o.vx += (dx / dist) * force * 0.45;
          o.vy += (dy / dist) * force * 0.45;
        }

        o.vx *= 0.96;
        o.vy = o.vy * 0.96 + -0.34 * 0.04;
        o.x += o.vx + Math.sin(pulse + o.phase) * 0.18;
        o.y += o.vy;

        if (o.y < -15) {
          o.y = canvas.height + 15;
          o.x = Math.random() * canvas.width;
        }
        if (o.x < -15) o.x = canvas.width + 15;
        if (o.x > canvas.width + 15) o.x = -15;

        const a = o.baseAlpha * (0.75 + 0.25 * Math.sin(pulse * 1.5 + o.phase));

        for (let j = i + 1; j < orbs.length; j++) {
          const o2 = orbs[j];
          const ldx = o.x - o2.x;
          const ldy = o.y - o2.y;
          const ldist = Math.sqrt(ldx * ldx + ldy * ldy);
          if (ldist < 112) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - ldist / 112) * 0.14})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(o.x, o.y);
            ctx.lineTo(o2.x, o2.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fillStyle = o.emerald
          ? `rgba(52, 211, 153, ${a})`
          : `rgba(253, 224, 71, ${a})`;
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
// EMERALD-CHAMPAGNE ZERO-G LEVITATING 3D MAGNETIC CARD
// ============================================================================
function SovereignLagoonCard({
  children,
  className = '',
  glow = 'rgba(52,211,153,0.44)',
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
        duration: 5.5,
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
      className={`group relative rounded-[28px] p-[1.5px] bg-gradient-to-br from-emerald-400/45 via-white/12 to-amber-300/35 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.78)] ${className}`}
    >
      <motion.div
        style={{
          background: useMotionTemplate`radial-gradient(430px circle at ${mx}px ${my}px, ${glow}, transparent 75%)`,
        }}
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div className="relative h-full w-full rounded-[26.5px] bg-[#06110E]/92 backdrop-blur-3xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
        {children}
      </div>
    </motion.div>
  );
}

// ============================================================================
// FLOATING KIT 05 SWITCHER (PREV: KIT 04 <-> LOOP TO KIT 01 OR UI/UX VAULT)
// ============================================================================
function IslandFloatingSwitcher() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <button
          type="button"
          onClick={() => navigate('/nordic-alpine-sanctuaries')}
          className="group flex items-center gap-2.5 rounded-full border border-white/15 bg-[#06110E]/90 px-5 py-3 text-xs font-semibold text-white backdrop-blur-2xl shadow-2xl hover:border-emerald-400/55 transition cursor-pointer"
        >
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
          <span>Prev: Nordic Alpine Sanctuaries</span>
        </button>
      </div>

      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end gap-2.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-80 rounded-3xl border border-white/15 bg-[#06110E]/95 p-2 backdrop-blur-3xl shadow-2xl"
            >
              <div className="px-3.5 py-2.5 flex items-center justify-between text-[11px] font-medium text-white/50">
                <Link
                  to="/obsidian-crown-sovereign"
                  onClick={() => setOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  ← Diamonds
                </Link>
                <Link
                  to="/ui-ux"
                  onClick={() => setOpen(false)}
                  className="text-emerald-300 hover:text-white font-semibold"
                >
                  All UI/UX Kits →
                </Link>
              </div>

              <div className="space-y-1">
                {REAL_ESTATE_KIT_PAGES.map((item) => {
                  const isCurrent = item.id === 5;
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
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#06110E]/90 px-4 py-3 text-xs font-semibold text-white backdrop-blur-2xl hover:border-emerald-400/55 transition cursor-pointer"
          >
            <Layers size={14} className="text-emerald-400" />
            <span>Estate Kit 05 / 05</span>
            <ChevronUp size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/solis-sky-penthouses')}
            className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-[0_0_30px_rgba(52,211,153,0.38)] hover:brightness-110 transition cursor-pointer"
          >
            <span className="hidden sm:inline">Cycle: Solis Sky (Kit 01)</span>
            <span className="sm:hidden">Kit 01</span>
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}
// ============================================================================
// FAJL: src/pages/kits/kuce/SovereignIslandMandates.jsx (DEO 2 OD 2)
// ZALEPI TAČNO ISPOD PRVOG DELA
// ============================================================================

export default function SovereignIslandMandates() {
  // LIVE GLOBAL UNIT & CURRENCY CONVERTERS
  const [unitSystem, setUnitSystem] = useState('sqm'); // 'sqm' | 'sqft'
  const [currency, setCurrency] = useState('USD'); // 'USD' | 'EUR' | 'AED'

  // 3D SOVEREIGN PRIVATE VAULT & PORTFOLIO FILTER STATE
  const [activeVaultIdx, setActiveVaultIdx] = useState(0);
  const [autoVault, setAutoVault] = useState(false);
  const [mandateFilter, setMandateFilter] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // HERO 3D ZERO-G MAGNETIC TILT
  const heroTiltX = useMotionValue(0);
  const heroTiltY = useMotionValue(0);
  const smoothHeroX = useSpring(heroTiltX, { stiffness: 150, damping: 22 });
  const smoothHeroY = useSpring(heroTiltY, { stiffness: 150, damping: 22 });

  // OFF-PLAN 60/40 ESCROW & PRIVATE ISLAND CHARTER YIELD ENGINE
  const [calcValueUsd, setCalcValueUsd] = useState(54000000);
  const [calcYieldPct, setCalcYieldPct] = useState(9.2);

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
      text: 'Welcome to Sovereign Island Mandates — Private Atoll & Peninsula Desk. Ask about freehold island titles, superyacht berths, download our free 150MP sample, or license this standalone React storefront.',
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
  const activeVault = ISLAND_VAULT_STAGES[activeVaultIdx];
  const effectiveVideo = customVideoUrl.trim() || REAL_ESTATE_KIT_CONFIG.defaultDemoVideo;

  const visibleMandates =
    mandateFilter === 'all'
      ? SOVEREIGN_MANDATES
      : SOVEREIGN_MANDATES.filter((m) => m.category === mandateFilter);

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
    if (!autoVault) return undefined;
    const t = setInterval(() => {
      setActiveVaultIdx((p) => (p + 1) % ISLAND_VAULT_STAGES.length);
    }, 4500);
    return () => clearInterval(t);
  }, [autoVault]);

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
      ? ' + 30s 4K Seedance 2.5/Kling 4.0 Island Lagoon Drone Reel'
      : '';
    const productName = isBuyout
      ? `1-of-1 Exclusive Buyout: Sovereign Island Mandates Standalone React Kit (33 Files + 3 OOH PSD)${motionSuffix}`
      : `Agency License: Sovereign Island Mandates Standalone React Kit + 11 Scenes (WebP/4K/150MP) + 3 PSD${motionSuffix}`;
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
          vault: 'Sovereign Island Mandates Standalone Kit (05)',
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
    <div className="min-h-screen bg-[#030907] text-white font-['Plus_Jakarta_Sans','Inter',sans-serif] antialiased selection:bg-emerald-400 selection:text-slate-950 overflow-x-hidden relative">
      <Helmet>
        <title>Sovereign Island Mandates — Bioluminescent Zero-G Real Estate Kit (05)</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <style>{`
        @keyframes siSpinCW {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes siSpinCCW {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .si-astro-cw { animation: siSpinCW 16s linear infinite; }
        .si-astro-ccw { animation: siSpinCCW 10s linear infinite; }
      `}</style>

      {/* BIOLUMINESCENT LAGOON ZERO-G FIELD + EMERALD AURORA */}
      <BioluminescentZeroGCanvas />
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-44 left-1/3 h-[540px] w-[960px] rounded-full bg-gradient-to-r from-emerald-500/14 via-teal-400/10 to-amber-300/12 blur-[155px]" />
      </div>

      {/* =================================================================== */}
      {/* TOP SPATIAL TELEMETRY BAR (LIVE M²/FT² & USD/EUR/AED SWITCHERS)     */}
      {/* =================================================================== */}
      <div className="relative z-40 border-b border-white/[0.08] bg-[#050E0B]/90 backdrop-blur-xl px-4 sm:px-8 py-2 text-[11px] font-medium text-emerald-100/80">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
            <span>
              Freehold Island &amp; Superyacht Berth Vault • 150MP Tilt-Shift OOH Ready • Kit 05 / 05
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
                      ? 'bg-emerald-400 text-slate-950'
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
      {/* FLOATING EMERALD-GLASS NAVBAR WITH NAUTICAL ASTROLABE REACTOR       */}
      {/* =================================================================== */}
      <header className="sticky top-20 z-40 w-full border-b border-white/[0.09] bg-[#030907]/85 backdrop-blur-3xl">
        <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 text-left cursor-pointer shrink-0 group"
          >
            {/* NAUTICAL ASTROLABE ZERO-G ORB */}
            <div className="relative flex h-11 w-11 items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-400/75 si-astro-cw" />
              <span className="absolute inset-1.5 rounded-full border border-amber-300/70 si-astro-ccw" />
              <Anchor size={16} className="text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-[-0.02em] text-white">
                  SOVEREIGN ISLAND MANDATES
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34D399]" />
              </div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Off-Market Islands &amp; Berths • Kit 05
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-slate-300">
            {[
              ['Island Vault', 'island-vault'],
              ['Trophy Mandates', 'island-mandates'],
              ['60/40 Yield Engine', 'yield-engine'],
              ['16:9 Drone Reel', 'cinema-reel'],
              ['Licensing', 'licensing'],
            ].map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="hover:text-emerald-300 transition cursor-pointer"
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
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 shadow-[0_0_28px_rgba(52,211,153,0.35)] transition cursor-pointer"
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
              className="overflow-hidden border-t border-white/10 bg-[#06110E] xl:hidden"
            >
              <div className="px-6 py-5 flex flex-col gap-3">
                {[
                  ['3D Sovereign Off-Market Vault (41–45)', 'island-vault'],
                  ['Private Island & Peninsula Mandates (46–50)', 'island-mandates'],
                  ['60/40 Freehold Escrow & Yield Simulator', 'yield-engine'],
                  ['16:9 4K Lagoon Drone Reel', 'cinema-reel'],
                  ['Standalone Licensing ($349)', 'licensing'],
                ].map(([label, id]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="py-2 text-left text-sm font-semibold text-white/85 hover:text-emerald-300"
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
      {/* 01. 21:9 MAGNETIC BIOLUMINESCENT ZERO-G HERO (/vile/hero_5.webp)    */}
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
            className="relative min-h-[78vh] w-full overflow-hidden rounded-[34px] p-[2px] bg-gradient-to-br from-emerald-400/55 via-white/15 to-amber-300/45 shadow-[0_40px_130px_rgba(0,0,0,0.92)]"
          >
            <div className="relative min-h-[77.5vh] w-full overflow-hidden rounded-[32px] bg-black flex flex-col justify-between p-6 sm:p-10 lg:p-14">
              <img
                src="/vile/hero_5.webp"
                alt="Sovereign Island Mandates Flagship Hero"
                className="absolute inset-0 h-full w-full object-cover object-center scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030907]/92 via-[#030907]/55 to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030907]/95 via-transparent to-black/20" />

              {/* TOP FLOATING NAUTICAL BADGES */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4.3, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-400/45 bg-black/60 backdrop-blur-2xl px-4 py-1.5 text-xs font-semibold text-emerald-200"
                >
                  <Sparkles size={13} className="text-emerald-300" />
                  <span>Bioluminescent Zero-G Vault • PhaseOne IQ4 150MP + 32mm T/S</span>
                </motion.div>

                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      src: '/vile/hero_5.webp',
                      title: 'Sovereign Peninsula & Superyacht Berth Sanctuary',
                      tag: 'HERO_05 • 21:9 WIDESCREEN MASTER',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/60 backdrop-blur-2xl px-4 py-2 text-xs font-semibold text-white hover:bg-white hover:text-slate-950 transition cursor-pointer"
                >
                  <Maximize2 size={13} />
                  <span>Inspect Full 150MP Hero</span>
                </button>
              </div>

              {/* LEFT ASYMMETRIC COPY MATCHING HERO_5 TWILIGHT LAGOON */}
              <div className="relative z-10 max-w-2xl my-auto py-10">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-emerald-300 mb-3">
                  Indian Creek • Exuma Cays • St. Barths • Palm Jumeirah
                </span>
                <h1 className="text-4xl sm:text-6xl lg:text-[4.55rem] font-extrabold tracking-[-0.045em] leading-[0.99] text-white">
                  Private islands &amp; deep-water yacht estates.
                </h1>
                <p className="mt-5 text-sm sm:text-base text-slate-200/85 leading-relaxed max-w-xl">
                  Flagship off-market family-office portal powered by bioluminescent Zero-G ripple
                  physics, diagonal vault reveals, and 150MP coastal masters.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollTo('island-vault')}
                    className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 px-7 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 hover:brightness-110 shadow-[0_0_40px_rgba(52,211,153,0.38)] transition cursor-pointer"
                  >
                    <span>Unlock 5 Island Vaults</span>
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
                className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-emerald-400/25 bg-[#06110E]/85 backdrop-blur-2xl p-4 sm:p-5"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Private Atoll
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-white mt-0.5 block">
                    {formatArea(2180)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Entry Peninsula
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-emerald-300 mt-0.5 block">
                    {formatMoney(41800000)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Marine Berth
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-amber-200 mt-0.5 block">
                    Up to 65m Superyacht
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Kit 05 Finale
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
      {/* 02. 3D SOVEREIGN OFF-MARKET VAULT STAGE (/vile/41.webp .. 45.webp)  */}
      {/* =================================================================== */}
      <section
        id="island-vault"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">
              Confidential Off-Market Vault • Assets 41 – 45
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Freehold cays &amp; superyacht peninsulas.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAutoVault((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-5 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-400 hover:text-slate-950 transition cursor-pointer self-start"
          >
            {autoVault ? <Pause size={14} /> : <Play size={14} />}
            <span>{autoVault ? 'Auto-Vault Active' : 'Start Auto-Vault Tour'}</span>
          </button>
        </div>

        <SovereignLagoonCard enableTilt={false} className="p-[2px]">
          <div className="p-4 sm:p-6 space-y-5">
            {/* DIAGONAL PRISM CURTAIN-WIPE VIEWPORT */}
            <div
              onClick={() =>
                setLightboxItem({
                  src: activeVault.src,
                  title: activeVault.title,
                  tag: `${activeVault.code} • ${activeVault.berth}`,
                })
              }
              className="relative aspect-[16/9] min-h-[330px] w-full overflow-hidden rounded-[22px] bg-black cursor-zoom-in"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeVault.id}
                  src={activeVault.src}
                  alt={activeVault.title}
                  initial={{
                    opacity: 0,
                    scale: 1.08,
                    clipPath: 'polygon(0 0, 0 0, 0 100%, 0% 100%)',
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
                  }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.68, ease: [0.19, 1, 0.22, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030907]/95 via-transparent to-black/25" />

              <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-emerald-400/40 bg-black/65 backdrop-blur-xl px-3.5 py-1.5 text-xs font-bold text-emerald-200 flex items-center gap-1.5">
                  <Compass size={13} className="text-emerald-400" />
                  {activeVault.code} • {activeVault.berth}
                </span>
                <span className="rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-slate-950 shadow-lg">
                  {formatMoney(activeVault.priceUsd)}
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h3 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white">
                    {activeVault.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200/85 mt-1">
                    {activeVault.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
                  <span className="rounded-full border border-white/20 bg-black/65 backdrop-blur-xl px-3.5 py-1.5 text-white">
                    {formatArea(activeVault.sqm)}
                  </span>
                  <span className="rounded-full border border-amber-300/40 bg-amber-300/15 backdrop-blur-xl px-3.5 py-1.5 text-amber-200">
                    {activeVault.beds} Suites
                  </span>
                </div>
              </div>
            </div>

            {/* 5 LEVITATING ISLAND VAULT SELECTORS */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {ISLAND_VAULT_STAGES.map((v, idx) => {
                const selected = idx === activeVaultIdx;
                return (
                  <motion.button
                    key={v.id}
                    type="button"
                    whileHover={{ y: -5, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveVaultIdx(idx)}
                    className={`group relative overflow-hidden rounded-2xl p-2 text-left border transition cursor-pointer ${
                      selected
                        ? 'border-emerald-400 bg-emerald-400/15 shadow-[0_0_25px_rgba(52,211,153,0.25)]'
                        : 'border-white/10 bg-white/[0.03] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-black mb-2">
                      <img
                        src={v.src}
                        alt={v.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="px-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">
                        {v.code}
                      </span>
                      <span className="text-xs font-bold text-white truncate block">
                        {v.title}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </SovereignLagoonCard>
      </section>

      {/* =================================================================== */}
      {/* 03. LEVITATING ISLAND & PENINSULA MANDATES (/vile/46..50.webp)      */}
      {/* =================================================================== */}
      <section
        id="island-mandates"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
              3D Bioluminescent Portfolio • Assets 46 – 50
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-white mt-2">
              Billionaires’ Row peninsulas &amp; private cays.
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-1.5 self-start">
            {[
              ['all', 'All Sovereign Assets (5)'],
              ['island', 'Freehold Private Islands'],
              ['peninsula', 'Yacht Berth Peninsulas'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setMandateFilter(val)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  mandateFilter === val
                    ? 'bg-emerald-400 text-slate-950'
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
              <SovereignLagoonCard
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
                  <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/65 backdrop-blur-xl px-3.5 py-1 text-[11px] font-bold text-emerald-200">
                    {item.tag}
                  </span>
                  <span className="absolute top-4 right-4 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-lg">
                    {formatMoney(item.priceUsd)}
                  </span>
                </div>

                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <MapPin size={13} className="text-emerald-400" />
                      <span>{item.location}</span>
                      <span>•</span>
                      <span className="text-amber-200">{item.handover}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white mt-1">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
                    <span className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-white">
                      {formatArea(item.sqm)} + {formatArea(item.terraceSqm)} Seawall
                    </span>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1.5 text-emerald-200">
                      {item.beds} Beds
                    </span>
                  </div>
                </div>
              </SovereignLagoonCard>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 04. LIVE 60/40 FREEHOLD ESCROW & ISLAND CHARTER YIELD ENGINE        */}
      {/* =================================================================== */}
      <section
        id="yield-engine"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <SovereignLagoonCard enableTilt={false} glow="rgba(253,224,71,0.42)">
          <div className="p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 text-xs font-bold text-emerald-200">
                <Calculator size={13} />
                <span>Freehold Atoll 60/40 Escrow &amp; Ultra-Prime Charter ROI</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white">
                Simulate island acquisition &amp; private buyout charter yield.
              </h2>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Island / Peninsula Valuation ({currency})</span>
                  <span className="text-emerald-300 font-bold text-sm">
                    {formatFullMoney(calcValueUsd)}
                  </span>
                </div>
                <input
                  type="range"
                  min={25000000}
                  max={90000000}
                  step={500000}
                  value={calcValueUsd}
                  onChange={(e) => setCalcValueUsd(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Projected Annual Exclusive Charter Yield</span>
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
                  <span className="text-[11px] font-bold uppercase text-emerald-300">20% Escrow</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.2)}
                  </div>
                  <span className="text-[11px] text-slate-400">Title Lock</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-emerald-300">40% Marine</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-slate-400">Seawall &amp; Villas</span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="text-[11px] font-bold uppercase text-amber-300">40% Freehold</span>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {formatMoney(calcValueUsd * 0.4)}
                  </div>
                  <span className="text-[11px] text-slate-400">Sovereign Deed</span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-400/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                    Estimated Net Annual Island Charter Return
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 block">
                    {formatFullMoney((calcValueUsd * calcYieldPct) / 100)} / yr
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => scrollTo('viewing-concierge')}
                  className="rounded-full bg-white px-5 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-300 transition cursor-pointer shrink-0"
                >
                  Request Freehold Dossier
                </button>
              </div>
            </div>
          </div>
        </SovereignLagoonCard>
      </section>

      {/* =================================================================== */}
      {/* 05. 16:9 4K PRIVATE ISLAND DRONE CINEMA REEL                        */}
      {/* =================================================================== */}
      <section
        id="cinema-reel"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1520px] px-4 sm:px-8 py-16"
      >
        <SovereignLagoonCard enableTilt={false}>
          <div className="p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">
                  16:9 4K Lagoon &amp; Superyacht Motion Slot
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-white mt-1.5">
                  Preview Seedance 2.5 or Kling 4.0 island fly-overs live.
                </h2>
              </div>

              <input
                type="text"
                value={customVideoUrl}
                onChange={(e) => setCustomVideoUrl(e.target.value)}
                placeholder="Paste any .mp4 or .webm island drone URL..."
                className="w-full lg:w-96 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs text-white placeholder-slate-400 outline-none focus:border-emerald-400"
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
        </SovereignLagoonCard>
      </section>

      {/* =================================================================== */}
      {/* 06. STANDALONE B2B LICENSING ($349 / $1,490) + FREE SAMPLE + AI     */}
      {/* =================================================================== */}
      <section
        id="licensing"
        className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20"
      >
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">
            Standalone Real Estate Storefront • Kit 05 of 05
          </span>
          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.04em] text-white mt-2">
            License Sovereign Island Mandates.
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-4">
            Includes this complete Bioluminescent Zero-G React JSX codebase, 11 exclusive island
            scenes (`hero_5` + `41..50` in WebP, 4K UHD &amp; 150MP Print), and 3 OOH billboard PSDs.
          </p>
        </div>

        {/* FREE SAMPLE VAULT BANNER */}
        <div className="max-w-5xl mx-auto mb-8">
          <SovereignLagoonCard enableTilt={false} glow="rgba(52,211,153,0.55)">
            <div className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-gradient-to-r from-emerald-500/[0.1] via-transparent to-transparent">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-400/15 text-emerald-300">
                  <FolderArchive size={22} />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Free Agency &amp; Developer Sample Vault
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    Download Free 150MP Island Architectural Sample &amp; .TXT Spec
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300/80 mt-1 max-w-xl">
                    Verify coral-limestone grain, tropical timber, and turquoise lagoon clarity at
                    full 150MP before acquiring your license.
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
          </SovereignLagoonCard>
        </div>

        {/* +$199 MOTION BUMP */}
        <div className="max-w-5xl mx-auto mb-8">
          <SovereignLagoonCard
            enableTilt={false}
            onClick={() => setIncludeMotionBump(!includeMotionBump)}
            className="cursor-pointer"
          >
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    includeMotionBump ? 'bg-emerald-400 justify-end' : 'bg-white/15 justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-md block" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    Add 30s 4K/60fps Private Island &amp; Yacht Motion Pack (Seedance 2.5 &amp; Kling 4.0)
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    16:9 turquoise lagoon fly-around WebM, yacht-show LED loop &amp; 9:16 Reels cut
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-emerald-400/15 border border-emerald-400/35 px-3.5 py-1 text-xs font-bold text-emerald-200 shrink-0">
                +$199 Add-On
              </span>
            </div>
          </SovereignLagoonCard>
        </div>

        {/* TWO PRICING TIERS */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SovereignLagoonCard floatDelay={0.1}>
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-200">
                    Multi-Client Agency License
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-300">
                    Kit 05 Standalone ZIP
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
                    'Complete Sovereign Island Mandates Zero-G React + Framer Motion JSX',
                    '33 Visual Masters: hero_5 + 41..50 in WebP, 4K UHD & 150MP Print',
                    '3 Layered PSD Marina Hoarding & Yacht-Show Billboard Mockups',
                    'Unlimited Client Websites, Pitch Decks & OOH Print Campaigns',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Check size={14} className="text-emerald-400 shrink-0" />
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
                License Sovereign Island Kit — ${agencyPriceNum}
              </button>
            </div>
          </SovereignLagoonCard>

          <SovereignLagoonCard floatDelay={0.45} glow="rgba(52,211,153,0.65)">
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full bg-gradient-to-b from-emerald-400/[0.08] to-transparent">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-200">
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
                    'Permanent Store Removal of Sovereign Island Mandates (Code + 33 Files)',
                    '10 Custom 150MP Waterfront Tilt-Shift Renders Tailored to Your Brief',
                    'Private AD100 Island & Waterfront Prompt Ruleset Included',
                    'Signed Enterprise 1-of-1 IP Transfer Certificate',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Check size={14} className="text-emerald-300 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handlePurchaseTier('buyout')}
                className="mt-10 w-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-110 py-4 text-xs sm:text-[13px] font-extrabold text-slate-950 shadow-[0_0_35px_rgba(52,211,153,0.38)] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock size={14} />
                <span>Buyout Sovereign Island Kit — ${buyoutPriceNum}</span>
              </button>
            </div>
          </SovereignLagoonCard>
        </div>

        {/* AI VIEWING CONCIERGE + FAQ */}
        <div
          id="viewing-concierge"
          className="scroll-mt-28 max-w-5xl mx-auto mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <SovereignLagoonCard enableTilt={false} className="lg:col-span-7">
            <div className="p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-white">
                    24/7 AI Island Freehold &amp; Superyacht Berth Desk
                  </span>
                </div>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] text-white outline-none"
                >
                  {VIEWING_SLOTS.map((s) => (
                    <option key={s} value={s} className="bg-[#06110E]">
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
                          ? 'bg-emerald-400 text-slate-950 font-bold'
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
                  placeholder="Ask about freehold cays, yacht seawalls, 150MP prints, or buyout..."
                  className="flex-1 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs text-white placeholder-slate-400 outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          </SovereignLagoonCard>

          <SovereignLagoonCard enableTilt={false} className="lg:col-span-5">
            <div className="p-7 divide-y divide-white/10">
              <div className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Kit 05 FAQ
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
          </SovereignLagoonCard>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 07. FULL 4-COLUMN ISLAND & WATERFRONT BROKERAGE FOOTER              */}
      {/* =================================================================== */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#020605] pt-16 pb-28 text-white">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-400/10 text-emerald-300">
                  <Building2 size={18} />
                </span>
                <span className="text-base font-extrabold tracking-[-0.02em]">
                  SOVEREIGN ISLAND MANDATES
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
                Confidential private-island freeholds, deep-water superyacht peninsulas, and
                trophy waterfront compounds across Miami, Bahamas, St. Barths, and Dubai.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Real Estate Kits (5)
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-300">
                {REAL_ESTATE_KIT_PAGES.map((k) => (
                  <li key={k.id}>
                    <Link to={k.path} className="hover:text-emerald-300 transition">
                      {k.code}. {k.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3 text-xs text-slate-300">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Maritime Advisory Desks
              </h4>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Indian Creek Island Road, Miami Beach FL</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Rue de la République, Gustavia, St. Barthélemy</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-emerald-400 shrink-0" />
                <span>+1 305 555 0199 • Superyacht &amp; Seaplane Desk</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-emerald-400 shrink-0" />
                <span>Confidential Atoll Inspections by Appointment</span>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pocket Island Dossiers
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
                  className="rounded-full bg-emerald-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  Join
                </button>
              </form>
              {newsletterDone && (
                <p className="text-[11px] font-semibold text-emerald-400">
                  ✓ Registered for Confidential Island Freeholds.
                </p>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} Sovereign Island Mandates. All Rights Reserved.</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Globe size={13} className="text-emerald-400" /> {currency} • {unitSystem.toUpperCase()}
            </span>
          </div>
        </div>
      </footer>

      <IslandFloatingSwitcher />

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
              className="max-w-5xl w-full rounded-[28px] border border-white/15 bg-[#06110E] p-3 sm:p-4 shadow-2xl"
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
                  <p className="text-xs font-bold text-emerald-300">{lightboxItem.tag}</p>
                  <h4 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {lightboxItem.title}
                  </h4>
                </div>
                <a
                  href={REAL_ESTATE_KIT_CONFIG.freeSampleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110 transition"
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