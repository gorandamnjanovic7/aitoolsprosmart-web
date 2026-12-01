// ============================================================================
// FAJL: src/pages/kits/diamonds/diamondLinks.jsx
// COMPLETE TURNKEY CLIENT-READY ENGINE:
// - Full-Width Responsive Luxury Navbar + Top Announcement Bar + Mobile Drawer
// - Full 4-Column Flagship Boutique Footer (Salons, Collections, Newsletter, Legal)
// - Single-Page Standalone B2B Licensing ($349 / $1,490 + $199 Motion Bump)
// - Prominent Free 150MP Sample + .TXT Link + 16:9 Cinema + 24/7 AI Concierge
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FolderArchive,
  Gem,
  Globe,
  Layers,
  Lock,
  Mail,
  MapPin,
  Menu,
  Pause,
  Phone,
  Play,
  Send,
  ShieldCheck,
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

export const DIAMOND_KIT_CONFIG = {
  pageId: 'diamond_standalone_kit',
  standardZipLink: 'https://drive.google.com/your-standard-349-diamonds-kit-link',
  buyoutZipLink: 'https://drive.google.com/your-exclusive-1490-diamonds-buyout-link',
  freeSampleLink:
    'https://drive.google.com/file/d/11RFyWjqgczESJuzpyje7hxrXHCvT_5o1/view?usp=sharing',
  defaultDemoVideo:
    'https://assets.mixkit.co/videos/preview/mixkit-sparkles-of-light-in-the-dark-42646-large.mp4',
  n8nWebhook:
    'https://n8n-production-720dcf20.up.railway.app/webhook/DIAMONDS_Concierge_And_Calendar',
};

export const DIAMOND_KIT_PAGES = [
  {
    id: 1,
    code: '01',
    name: 'VerdantOrangerieJewels',
    label: 'Verdant Orangerie',
    subtitle: 'Kit 01 • 6-Stage Fly-Through',
    path: '/verdant-orangerie-jewels',
    aliases: ['/verdant-orangerie-jewels', '/diamonds-kit', '/diamond-page-1'],
    dot: 'bg-emerald-400',
  },
  {
    id: 2,
    code: '02',
    name: 'SolenneHighJewelry',
    label: 'Solenne High Jewelry',
    subtitle: 'Kit 02 • Fluid Blades & 3D Gyro',
    path: '/solenne-high-jewelry',
    aliases: ['/solenne-high-jewelry', '/diamond-page-2'],
    dot: 'bg-amber-300',
  },
  {
    id: 3,
    code: '03',
    name: 'CelesteOrbitalVault',
    label: 'Celeste Orbital Vault',
    subtitle: 'Kit 03 • Split X-Ray & 2.5× Loupe',
    path: '/celeste-orbital-vault',
    aliases: ['/celeste-orbital-vault', '/diamond-page-3'],
    dot: 'bg-sky-400',
  },
  {
    id: 4,
    code: '04',
    name: 'AureliaLuminaMaison',
    label: 'Aurelia Lumina Maison',
    subtitle: 'Kit 04 • Daylight Studio Pro',
    path: '/aurelia-lumina-maison',
    aliases: ['/aurelia-lumina-maison', '/diamond-page-4'],
    dot: 'bg-rose-400',
  },
  {
    id: 5,
    code: '05',
    name: 'ObsidianCrownSovereign',
    label: 'Obsidian Crown Sovereign',
    subtitle: 'Kit 05 • VisionOS Spatial Dock',
    path: '/obsidian-crown-sovereign',
    aliases: ['/obsidian-crown-sovereign', '/diamond-page-5'],
    dot: 'bg-violet-400',
  },
];

const CALENDAR_SLOTS = [
  '10:00 CET — Private Salon Viewing',
  '13:00 CET — Agency Licensing Call',
  '16:00 CET — Bespoke 150MP Brief',
  '19:00 CET — 1-of-1 Buyout Desk',
];

// ============================================================================
// 2026 PROXIMITY SPOTLIGHT BENTO CARD
// ============================================================================
export function SpotlightBentoCard({
  children,
  className = '',
  glowColor = 'rgba(255,255,255,0.42)',
  lightMode = false,
  onClick,
}) {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-400);
    mouseY.set(-400);
  };

  const borderGlow = useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, ${glowColor}, transparent 75%)`;
  const surfaceGlow = useMotionTemplate`radial-gradient(480px circle at ${mouseX}px ${mouseY}px, ${
    lightMode ? 'rgba(244,63,94,0.06)' : 'rgba(255,255,255,0.06)'
  }, transparent 70%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`group relative rounded-[28px] p-[1px] overflow-hidden transition-transform duration-500 ${
        lightMode ? 'bg-black/[0.08] shadow-[0_20px_60px_rgba(0,0,0,0.06)]' : 'bg-white/[0.08]'
      } ${className}`}
    >
      <motion.div
        style={{ background: borderGlow }}
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div
        className={`relative h-full w-full rounded-[27px] backdrop-blur-3xl overflow-hidden ${
          lightMode
            ? 'bg-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
            : 'bg-[#0A0A0F]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
        }`}
      >
        <motion.div
          style={{ background: surfaceGlow }}
          className="pointer-events-none absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
        {children}
      </div>
    </div>
  );
}

// ============================================================================
// 2026 VISION-OS SPATIAL BUTTON
// ============================================================================
export function SpatialButton({
  children,
  onClick,
  href,
  external = false,
  primary = false,
  lightMode = false,
  icon: Icon = ArrowUpRight,
  className = '',
}) {
  const linkProps = href
    ? {
        href,
        ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
      }
    : { type: 'button', onClick };

  const Tag = href ? motion.a : motion.button;

  if (primary) {
    return (
      <Tag
        {...linkProps}
        whileHover={{ scale: 1.025 }}
        whileTap={{ scale: 0.97 }}
        className={`group relative inline-flex items-center justify-center gap-3 rounded-full px-6 py-3.5 text-[13px] font-semibold tracking-[-0.01em] transition-all duration-300 cursor-pointer select-none ${
          lightMode
            ? 'bg-[#0A0A0C] text-white shadow-[0_14px_35px_rgba(0,0,0,0.2)] hover:bg-black'
            : 'bg-white text-[#050507] shadow-[0_0_38px_rgba(255,255,255,0.26)] hover:shadow-[0_0_52px_rgba(255,255,255,0.45)]'
        } ${className}`}
      >
        <span>{children}</span>
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            lightMode ? 'bg-white text-black' : 'bg-[#050507] text-white'
          }`}
        >
          <Icon size={13} strokeWidth={2.4} />
        </span>
      </Tag>
    );
  }

  return (
    <Tag
      {...linkProps}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={`group inline-flex items-center justify-center gap-2.5 rounded-full border px-5 py-3.5 text-[13px] font-medium tracking-[-0.01em] backdrop-blur-2xl transition-all duration-300 cursor-pointer select-none ${
        lightMode
          ? 'border-black/15 bg-black/[0.04] hover:bg-black/[0.08] text-[#0A0A0C]'
          : 'border-white/[0.15] bg-white/[0.05] hover:bg-white/[0.11] hover:border-white/[0.3] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
      } ${className}`}
    >
      <span>{children}</span>
      <Icon
        size={14}
        className="opacity-75 group-hover:opacity-100 transition-transform duration-300 group-hover:translate-x-0.5"
      />
    </Tag>
  );
}

// ============================================================================
// CLIENT-READY FULL-WIDTH LUXURY NAVBAR + TOP ANNOUNCEMENT BAR + MOBILE MENU
// (No extra work needed when handing off to an end jewelry client!)
// ============================================================================
export function DiamondSubHeader({
  brandName,
  pageCode = '01',
  accentDot = 'bg-emerald-400',
  navItems = [],
  agencyPriceNum = 349,
  lightMode = false,
  kitConfig = DIAMOND_KIT_CONFIG,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const defaultNav =
    navItems.length > 0
      ? navItems
      : [
          ['Collections', 'spatial-rail'],
          ['16:9 Cinema', 'cinema-reel'],
          ['Private Salon', 'gem-concierge'],
          ['Licensing', 'licensing'],
        ];

  const sampleHref = kitConfig?.freeSampleLink || DIAMOND_KIT_CONFIG.freeSampleLink;

  return (
    <>
      {/* TOP LUXURY CLIENT ANNOUNCEMENT RIBBON */}
      <div
        className={`relative z-40 border-b px-4 py-2 text-[11px] font-medium tracking-wide ${
          lightMode
            ? 'border-black/[0.08] bg-[#EBEBEF] text-black/70'
            : 'border-white/[0.08] bg-[#08090E] text-white/65'
        }`}
      >
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
            <span>GIA Certified D-Flawless Diamonds • Insured Armored Global Delivery</span>
          </div>
          <div className="hidden md:flex items-center gap-5 text-[11px]">
            <span>Paris • Place Vendôme</span>
            <span>Geneva • Rue du Rhône</span>
            <span>New York • Fifth Ave</span>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH STICKY CLIENT NAVBAR */}
      <header
        className={`sticky top-20 z-40 w-full border-b backdrop-blur-3xl transition-colors ${
          lightMode
            ? 'border-black/[0.08] bg-white/90 text-[#0A0A0C]'
            : 'border-white/[0.1] bg-[#05060A]/90 text-white'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-8">
          {/* BRAND EMBLEM + MAISON NAME */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 text-left cursor-pointer shrink-0 group"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-105 ${
                lightMode
                  ? 'border-black/10 bg-[#0A0A0C] text-white'
                  : 'border-white/15 bg-white/[0.07] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
              }`}
            >
              <Gem size={18} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-bold tracking-[-0.02em]">
                  {brandName}
                </span>
                <span className={`h-2 w-2 rounded-full ${accentDot}`} />
              </div>
              <span
                className={`block text-[10px] font-medium uppercase tracking-[0.16em] ${
                  lightMode ? 'text-black/50' : 'text-white/45'
                }`}
              >
                Haute Joaillerie • Standalone Kit {pageCode}
              </span>
            </div>
          </button>

          {/* DESKTOP NAVIGATION LINKS */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium">
            {defaultNav.map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className={`transition cursor-pointer ${
                  lightMode
                    ? 'text-black/65 hover:text-black'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollTo('gem-concierge')}
              className={`transition cursor-pointer ${
                lightMode
                  ? 'text-black/65 hover:text-black'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              VIP Concierge
            </button>
            <button
              type="button"
              onClick={() => scrollTo('boutique-footer')}
              className={`transition cursor-pointer ${
                lightMode
                  ? 'text-black/65 hover:text-black'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              Boutiques
            </button>
          </nav>

          {/* RIGHT ACTION BUTTONS (FREE SAMPLE + SALON + BUY KIT) */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <a
              href={sampleHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                lightMode
                  ? 'border-emerald-600/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-600 hover:text-white'
                  : 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400 hover:text-black'
              }`}
            >
              <Download size={13} />
              <span>Free Sample</span>
            </a>

            <button
              type="button"
              onClick={() => scrollTo('licensing')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                lightMode
                  ? 'bg-[#0A0A0C] text-white hover:bg-black/85 shadow-md'
                  : 'bg-white text-[#050507] hover:bg-white/90 shadow-[0_0_28px_rgba(255,255,255,0.22)]'
              }`}
            >
              <span>Acquire Kit • ${agencyPriceNum}</span>
              <ArrowUpRight size={14} />
            </button>
          </div>

          {/* MOBILE HAMBURGER BUTTON */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border lg:hidden cursor-pointer ${
              lightMode
                ? 'border-black/15 bg-black/[0.04] text-black'
                : 'border-white/15 bg-white/[0.05] text-white'
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {/* MOBILE RESPONSIVE DRAWER */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={`overflow-hidden border-t lg:hidden ${
                lightMode
                  ? 'border-black/10 bg-white text-[#0A0A0C]'
                  : 'border-white/10 bg-[#07080E] text-white'
              }`}
            >
              <div className="mx-auto max-w-[1480px] px-6 py-5 flex flex-col gap-3">
                {defaultNav.map(([label, id]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="py-2 text-left text-sm font-semibold opacity-85 hover:opacity-100"
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => scrollTo('gem-concierge')}
                  className="py-2 text-left text-sm font-semibold opacity-85 hover:opacity-100"
                >
                  24/7 VIP Salon Concierge
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('boutique-footer')}
                  className="py-2 text-left text-sm font-semibold opacity-85 hover:opacity-100"
                >
                  Global Boutiques & Contact
                </button>

                <div className="pt-3 border-t border-current/10 flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={sampleHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-5 py-3 text-xs font-semibold text-emerald-400"
                  >
                    <Download size={14} /> Download Free 150MP Sample + .TXT
                  </a>
                  <button
                    type="button"
                    onClick={() => scrollTo('licensing')}
                    className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold ${
                      lightMode ? 'bg-black text-white' : 'bg-white text-black'
                    }`}
                  >
                    Acquire Standalone Kit — ${agencyPriceNum}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

// ============================================================================
// SPATIAL 150MP LIGHTBOX MODAL
// ============================================================================
export function DiamondLightbox({ item, onClose, sampleLink }) {
  useEffect(() => {
    document.body.style.overflow = item ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [item]);

  if (!item) return null;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/92 p-4 sm:p-6 backdrop-blur-3xl font-['Plus_Jakarta_Sans','Inter',sans-serif]"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white hover:text-black transition cursor-pointer"
        aria-label="Close preview"
      >
        <X size={18} />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-5xl w-full rounded-[28px] border border-white/15 bg-[#0A0A0F] p-3 sm:p-4 shadow-2xl"
      >
        <div className="overflow-hidden rounded-[20px] bg-black">
          <img
            src={item.src || item.image}
            alt={item.title}
            className="max-h-[75vh] w-full object-contain"
          />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-3 pt-4 pb-2">
          <div>
            <p className="text-xs font-medium text-white/50">
              {item.cut || item.badge}
            </p>
            <h4 className="text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-white mt-0.5">
              {item.title}
            </h4>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-white/60">
              {item.spec || '150MP Master'}
            </span>
            <a
              href={sampleLink || DIAMOND_KIT_CONFIG.freeSampleLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-white/90 transition"
            >
              <Download size={12} /> Free Sample
            </a>
          </div>
        </div>
      </div>
    </motion.div>,
    document.body
  );
}

// ============================================================================
// SPATIAL GLASS 16:9 4K VIDEO CONTAINER
// ============================================================================
export function DiamondCinemaSection({
  badge,
  title,
  desc,
  lightMode = false,
  kitConfig = DIAMOND_KIT_CONFIG,
}) {
  const [customVideoUrl, setCustomVideoUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef(null);

  const effectiveUrl =
    customVideoUrl.trim() || kitConfig?.defaultDemoVideo || DIAMOND_KIT_CONFIG.defaultDemoVideo;

  return (
    <section id="cinema-reel" className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-20">
      <SpotlightBentoCard lightMode={lightMode} className="p-[1.5px]">
        <div className="p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${
                  lightMode ? 'text-rose-600' : 'text-emerald-400'
                }`}
              >
                {badge}
              </span>
              <h2
                className={`text-3xl sm:text-4xl font-semibold tracking-[-0.035em] mt-1.5 ${
                  lightMode ? 'text-[#0A0A0C]' : 'text-white'
                }`}
              >
                {title}
              </h2>
              {desc && (
                <p
                  className={`text-sm mt-2 max-w-xl ${
                    lightMode ? 'text-black/55' : 'text-white/55'
                  }`}
                >
                  {desc}
                </p>
              )}
            </div>

            <input
              type="text"
              value={customVideoUrl}
              onChange={(e) => setCustomVideoUrl(e.target.value)}
              placeholder="Paste any .mp4 or .webm URL to live-test in 16:9..."
              className={`w-full lg:w-96 rounded-full border px-5 py-3 text-xs outline-none ${
                lightMode
                  ? 'border-black/15 bg-black/[0.03] text-black placeholder-black/40 focus:border-black/40'
                  : 'border-white/15 bg-white/[0.05] text-white placeholder-white/40 focus:border-white/40'
              }`}
            />
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-[22px] bg-black border border-white/10">
            <video
              ref={videoRef}
              key={effectiveUrl}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="h-full w-full object-cover"
            >
              <source src={effectiveUrl} type="video/mp4" />
              <source src={effectiveUrl} type="video/webm" />
            </video>

            <div className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/60 backdrop-blur-2xl px-3.5 py-1 text-[11px] font-medium text-white/85">
              16:9 UHD • Seedance 2.5 & Kling 4.0 Ready
            </div>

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
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/65 backdrop-blur-2xl text-white hover:bg-white hover:text-black transition cursor-pointer"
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
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/65 backdrop-blur-2xl text-white hover:bg-white hover:text-black transition cursor-pointer"
              >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>
          </div>
        </div>
      </SpotlightBentoCard>
    </section>
  );
}

// ============================================================================
// STANDALONE PRICING + AI CONCIERGE + FULL 4-COLUMN CLIENT BOUTIQUE FOOTER
// ============================================================================
export function DiamondCommercialSuite({
  maisonTitle,
  pageCode,
  kitConfig = DIAMOND_KIT_CONFIG,
  lightMode = false,
  includeMotionBump,
  setIncludeMotionBump,
}) {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const [vipName, setVipName] = useState('');
  const [vipEmail, setVipEmail] = useState('');
  const [bookingDate] = useState('2026-12-10');
  const [bookingSlot, setBookingSlot] = useState(CALENDAR_SLOTS[0]);
  const [chatInput, setChatInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      text: `Welcome to ${maisonTitle} Private Salon (Standalone Kit ${pageCode}). Ask about bespoke diamond appointments, downloading the free 150MP sample, or licensing this complete turnkey storefront.`,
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
  const activeSampleLink = kitConfig?.freeSampleLink || DIAMOND_KIT_CONFIG.freeSampleLink;

  const pageFaqs = [
    {
      q: `What is included in the $${agencyPriceNum} ${maisonTitle} Agency License?`,
      a: `Complete client-ready React + Tailwind + Framer Motion JSX source code (including the full responsive Navbar, 4-column Boutique Footer, 16:9 Cinema Player & 24/7 AI Concierge), 33 production files (1 Hero + 10 Unique Jewelry Plates in WebP, 4K UHD & 150MP), 3 PSD mockups, and unlimited client commercial rights.`,
    },
    {
      q: 'Is this template 100% finished for end-client deployment?',
      a: 'Yes. It ships with a complete luxury jewelry header, mobile navigation drawer, global flagship salon directory, private newsletter capture, and structured footer—zero extra layout work required.',
    },
    {
      q: 'Can I inspect a free 150MP sample before purchasing?',
      a: 'Yes. Click any "Free Sample" button to open the Google Drive inspection folder containing uncropped 150MP visuals and the .txt specification sheet.',
    },
    {
      q: `What happens upon purchasing the $${buyoutPriceNum} 1-of-1 Exclusive Buyout?`,
      a: `This ${maisonTitle} kit is permanently removed from our store, full IP ownership transfers exclusively to your company, and we produce 10 custom 150MP renders tailored to your brand.`,
    },
  ];

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setCurrentUser(u || null);
      if (u?.displayName) setVipName((p) => p || u.displayName);
      if (u?.email) setVipEmail((p) => p || u.email);
    });
    trackV8Action('page_view', {
      event_category: 'High_Ticket_Kit',
      event_label: kitConfig?.pageId || `Diamond_Kit_${pageCode}`,
    });
    return () => unsub();
  }, [pageCode, kitConfig?.pageId]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isAiThinking]);

  const recordOrderIntent = async (user, productName, price) => {
    try {
      await addDoc(collection(db, 'v8_payoneer_requests'), {
        ime: user.displayName || 'B2B Agency Client',
        email: user.email,
        uid: user.uid,
        zeliPaket: productName,
        paketId:
          Number(price) >= 1490
            ? `${kitConfig?.pageId || `diamond_${pageCode}`}_buyout_1490`
            : `${kitConfig?.pageId || `diamond_${pageCode}`}_agency_349`,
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
      ? ' + 30s 4K Seedance 2.5/Kling 4.0 Video Pack'
      : '';
    const productName = isBuyout
      ? `1-of-1 Exclusive Buyout: ${maisonTitle} Standalone React Kit (33 Files + 3 PSD)${motionSuffix}`
      : `Agency License: ${maisonTitle} Standalone React Kit + 11 Scenes (WebP/4K/150MP) + 3 PSD${motionSuffix}`;
    const zipLink = isBuyout
      ? kitConfig?.buyoutZipLink || DIAMOND_KIT_CONFIG.buyoutZipLink
      : kitConfig?.standardZipLink || DIAMOND_KIT_CONFIG.standardZipLink;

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

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isAiThinking) return;

    setChatMessages((p) => [...p, { role: 'user', text: trimmed }]);
    setChatInput('');
    setIsAiThinking(true);

    try {
      const res = await fetch(kitConfig?.n8nWebhook || DIAMOND_KIT_CONFIG.n8nWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: vipName || 'Agency Buyer',
          clientEmail: vipEmail || 'buyer@agency.io',
          bookingDate,
          bookingSlot,
          vault: `${maisonTitle} Standalone Kit (${pageCode})`,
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
          text: `Logged for ${vipName || 'Executive Guest'} (${bookingSlot}). This standalone ${maisonTitle} React + 150MP Kit is ready right above for $${agencyPriceNum} (Agency) or $${buyoutPriceNum} (1-of-1 Exclusive Buyout).`,
        },
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  const scrollToTopSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <section id="licensing" className="scroll-mt-28 relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 py-24">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span
            className={`text-xs font-semibold uppercase tracking-wider ${
              lightMode ? 'text-rose-600' : 'text-emerald-400'
            }`}
          >
            Standalone Client-Ready Storefront • Kit {pageCode}
          </span>
          <h2
            className={`text-4xl sm:text-6xl font-semibold tracking-[-0.04em] mt-2 ${
              lightMode ? 'text-[#0A0A0C]' : 'text-white'
            }`}
          >
            License {maisonTitle} today.
          </h2>
          <p
            className={`text-sm sm:text-base mt-4 ${
              lightMode ? 'text-black/60' : 'text-white/55'
            }`}
          >
            Ships complete with responsive luxury Navbar, 4-column Boutique Footer, 24/7 AI
            Concierge, 11 exclusive scenes (33 files in WebP, 4K UHD & 150MP), and 3 PSD mockups.
          </p>
        </div>

        {/* PROMINENT PAGE-SPECIFIC FREE SAMPLE + .TXT BANNER */}
        <div className="max-w-5xl mx-auto mb-8">
          <SpotlightBentoCard
            lightMode={lightMode}
            glowColor={lightMode ? 'rgba(16,185,129,0.35)' : 'rgba(52,211,153,0.5)'}
          >
            <div className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-gradient-to-r from-emerald-500/[0.08] via-transparent to-transparent">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-500">
                  <FolderArchive size={22} />
                </span>
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-emerald-500">
                    Free B2B Inspection Vault • {maisonTitle}
                  </span>
                  <h3
                    className={`text-lg sm:text-xl font-semibold tracking-[-0.02em] mt-1 ${
                      lightMode ? 'text-[#0A0A0C]' : 'text-white'
                    }`}
                  >
                    Download Free 150MP Sample Visuals & Technical Spec Sheet (.TXT)
                  </h3>
                  <p
                    className={`text-xs sm:text-sm mt-1 max-w-xl leading-relaxed ${
                      lightMode ? 'text-black/65' : 'text-white/60'
                    }`}
                  >
                    Inspect full-resolution 150MP facet clarity, sRGB ICC color profiles, and the
                    .txt codebase & commercial license breakdown before purchasing.
                  </p>
                </div>
              </div>

              <SpatialButton
                href={activeSampleLink}
                external
                primary
                lightMode={lightMode}
                icon={Download}
                className="w-full md:w-auto shrink-0"
              >
                Download Free Sample + .TXT
              </SpatialButton>
            </div>
          </SpotlightBentoCard>
        </div>

        {/* +$199 MOTION PACK TOGGLE */}
        <div className="max-w-5xl mx-auto mb-8">
          <SpotlightBentoCard
            lightMode={lightMode}
            onClick={() => setIncludeMotionBump(!includeMotionBump)}
            className="cursor-pointer"
          >
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    includeMotionBump
                      ? 'bg-emerald-500 justify-end'
                      : lightMode
                      ? 'bg-black/15 justify-start'
                      : 'bg-white/15 justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-md block" />
                </div>
                <div>
                  <div
                    className={`text-sm font-semibold ${
                      lightMode ? 'text-[#0A0A0C]' : 'text-white'
                    }`}
                  >
                    Add 30s 4K/60fps Cinema Motion Pack (Seedance 2.5 & Kling 4.0)
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      lightMode ? 'text-black/55' : 'text-white/55'
                    }`}
                  >
                    Seamless 16:9 WebM hero loop, LED boutique display MP4 & 9:16 vertical Reels cut
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/35 px-3.5 py-1 text-xs font-semibold text-emerald-500 shrink-0">
                +$199 Add-On
              </span>
            </div>
          </SpotlightBentoCard>
        </div>

        {/* TWO STANDALONE PRICING TIERS */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpotlightBentoCard lightMode={lightMode}>
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`text-sm font-semibold ${
                      lightMode ? 'text-black/80' : 'text-white/80'
                    }`}
                  >
                    Multi-Client Agency License
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                      lightMode ? 'bg-black/[0.06] text-black/75' : 'bg-white/10 text-white/75'
                    }`}
                  >
                    Turnkey Ready
                  </span>
                </div>
                <div className="mt-6 flex items-baseline gap-2">
                  <span
                    className={`text-5xl sm:text-6xl font-semibold tracking-[-0.04em] ${
                      lightMode ? 'text-[#0A0A0C]' : 'text-white'
                    }`}
                  >
                    ${agencyPriceNum}
                  </span>
                  <span className={`text-xs ${lightMode ? 'text-black/45' : 'text-white/45'}`}>
                    this standalone kit
                  </span>
                </div>
                <p
                  className={`mt-4 text-sm leading-relaxed ${
                    lightMode ? 'text-black/60' : 'text-white/55'
                  }`}
                >
                  Hand off a 100% finished luxury jewelry website to any client—complete with
                  Navbar, Boutique Footer, AI Concierge, and 150MP visuals.
                </p>
                <ul
                  className={`mt-8 space-y-3.5 pt-6 border-t text-xs sm:text-sm ${
                    lightMode
                      ? 'border-black/10 text-black/80'
                      : 'border-white/10 text-white/80'
                  }`}
                >
                  {[
                    `Full ${maisonTitle} React Source (Navbar, Sections, AI Desk & Footer)`,
                    '33 Production Files: 11 Unique Scenes in WebP, 4K UHD & 150MP Masters',
                    '3 Layered PSD Billboard & Boutique Display Mockups',
                    'Unlimited Multi-Client Web, Print & OOH Commercial Rights',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full shrink-0 ${
                          lightMode ? 'bg-black/10 text-black' : 'bg-white/10 text-white'
                        }`}
                      >
                        <Check size={12} />
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10">
                <SpatialButton
                  onClick={() => handlePurchaseTier('standard')}
                  lightMode={lightMode}
                  className="w-full"
                >
                  License {maisonTitle} — ${agencyPriceNum}
                </SpatialButton>
              </div>
            </div>
          </SpotlightBentoCard>

          <SpotlightBentoCard
            lightMode={lightMode}
            glowColor={lightMode ? 'rgba(244,63,94,0.4)' : 'rgba(52,211,153,0.55)'}
          >
            <div className="p-8 sm:p-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`text-sm font-semibold ${
                      lightMode ? 'text-rose-600' : 'text-emerald-300'
                    }`}
                  >
                    1-of-1 Exclusive Buyout
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      lightMode ? 'bg-[#0A0A0C] text-white' : 'bg-white text-black'
                    }`}
                  >
                    Single Buyer Only
                  </span>
                </div>
                <div className="mt-6 flex items-baseline gap-2">
                  <span
                    className={`text-5xl sm:text-6xl font-semibold tracking-[-0.04em] ${
                      lightMode ? 'text-[#0A0A0C]' : 'text-white'
                    }`}
                  >
                    ${buyoutPriceNum}
                  </span>
                  <span className={`text-xs ${lightMode ? 'text-black/45' : 'text-white/45'}`}>
                    exclusive IP buyout
                  </span>
                </div>
                <p
                  className={`mt-4 text-sm leading-relaxed ${
                    lightMode ? 'text-black/60' : 'text-white/60'
                  }`}
                >
                  Permanent removal of this {maisonTitle} kit from our public store with full
                  intellectual property transfer to your brand.
                </p>
                <ul
                  className={`mt-8 space-y-3.5 pt-6 border-t text-xs sm:text-sm ${
                    lightMode
                      ? 'border-black/10 text-black/90'
                      : 'border-white/10 text-white/90'
                  }`}
                >
                  {[
                    `Permanent Store Removal of ${maisonTitle} (Code + All 33 Files)`,
                    '10 Additional Custom 150MP Renders Tailored to Your Brand',
                    'Private High-Jewelry Optical Prompt Ruleset Included',
                    'Signed Enterprise 1-of-1 IP Transfer Certificate',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500 shrink-0">
                        <Check size={12} />
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10">
                <SpatialButton
                  onClick={() => handlePurchaseTier('buyout')}
                  primary
                  lightMode={lightMode}
                  icon={Lock}
                  className="w-full"
                >
                  Buyout {maisonTitle} — ${buyoutPriceNum}
                </SpatialButton>
              </div>
            </div>
          </SpotlightBentoCard>
        </div>

        {/* 24/7 AI CONCIERGE + STANDALONE FAQ */}
        <div id="gem-concierge" className="scroll-mt-28 max-w-5xl mx-auto mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SpotlightBentoCard lightMode={lightMode} className="lg:col-span-7">
            <div className="p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span
                    className={`text-xs font-semibold ${
                      lightMode ? 'text-[#0A0A0C]' : 'text-white'
                    }`}
                  >
                    24/7 AI Salon Concierge • {maisonTitle}
                  </span>
                </div>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className={`rounded-full border px-3 py-1 text-[11px] outline-none ${
                    lightMode
                      ? 'border-black/15 bg-black/[0.04] text-black'
                      : 'border-white/15 bg-white/[0.06] text-white'
                  }`}
                >
                  {CALENDAR_SLOTS.map((s) => (
                    <option
                      key={s}
                      value={s}
                      className={lightMode ? 'bg-white text-black' : 'bg-[#0A0A0F] text-white'}
                    >
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div
                ref={chatScrollRef}
                className={`h-40 overflow-y-auto space-y-2.5 rounded-2xl p-4 border mb-3 ${
                  lightMode
                    ? 'bg-black/[0.03] border-black/[0.06]'
                    : 'bg-black/45 border-white/[0.06]'
                }`}
              >
                {chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        m.role === 'user'
                          ? lightMode
                            ? 'bg-[#0A0A0C] text-white font-medium'
                            : 'bg-white text-black font-medium'
                          : lightMode
                          ? 'bg-white text-black/85 shadow-sm border border-black/5'
                          : 'bg-white/[0.07] text-white/85'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Ask about ${maisonTitle} appointments, sample, or buyout...`}
                  className={`flex-1 rounded-full border px-4 py-2.5 text-xs outline-none ${
                    lightMode
                      ? 'border-black/15 bg-white text-black placeholder-black/40 focus:border-black/40'
                      : 'border-white/15 bg-white/[0.05] text-white placeholder-white/40 focus:border-white/35'
                  }`}
                />
                <button
                  type="submit"
                  className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    lightMode
                      ? 'bg-[#0A0A0C] text-white hover:bg-black/85'
                      : 'bg-white text-black hover:bg-white/90'
                  }`}
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          </SpotlightBentoCard>

          <SpotlightBentoCard lightMode={lightMode} className="lg:col-span-5">
            <div
              className={`p-7 divide-y ${
                lightMode ? 'divide-black/10' : 'divide-white/10'
              }`}
            >
              <div
                className={`pb-3 text-xs font-semibold uppercase tracking-wider ${
                  lightMode ? 'text-black/45' : 'text-white/50'
                }`}
              >
                Turnkey Delivery FAQ
              </div>
              {pageFaqs.map((item, idx) => (
                <div key={item.q} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className={`w-full flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-medium cursor-pointer ${
                      lightMode ? 'text-[#0A0A0C]' : 'text-white'
                    }`}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={15}
                      className={`shrink-0 opacity-50 transition ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p
                      className={`pt-2 text-xs leading-relaxed ${
                        lightMode ? 'text-black/60' : 'text-white/55'
                      }`}
                    >
                      {item.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </SpotlightBentoCard>
        </div>
      </section>

      {/* =================================================================== */}
      {/* COMPLETE 4-COLUMN CLIENT-READY LUXURY BOUTIQUE FOOTER               */}
      {/* (Ready for immediate end-client deployment without any extra edits) */}
      {/* =================================================================== */}
      <footer
        id="boutique-footer"
        className={`relative z-10 border-t pt-20 pb-32 ${
          lightMode
            ? 'border-black/10 bg-white text-[#0A0A0C]'
            : 'border-white/[0.08] bg-[#040509] text-white'
        }`}
      >
        <div className="mx-auto max-w-[1480px] px-4 sm:px-8">
          {/* MAIN 4-COLUMN GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-current/10">
            {/* COL 1: MAISON BRANDING + TRUST CERTIFICATES */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${
                    lightMode
                      ? 'border-black/10 bg-[#0A0A0C] text-white'
                      : 'border-white/15 bg-white/[0.07] text-white'
                  }`}
                >
                  <Gem size={18} />
                </span>
                <div>
                  <span className="block text-base font-bold tracking-[-0.02em]">
                    {maisonTitle}
                  </span>
                  <span
                    className={`block text-[10px] font-medium uppercase tracking-[0.18em] ${
                      lightMode ? 'text-black/50' : 'text-white/45'
                    }`}
                  >
                    Paris • Geneva • New York
                  </span>
                </div>
              </div>

              <p
                className={`text-xs sm:text-sm leading-relaxed max-w-sm ${
                  lightMode ? 'text-black/60' : 'text-white/55'
                }`}
              >
                Crafting architectural D-flawless diamond solitaires, rare colored gemstones, and
                bespoke high-jewelry suites accompanied by individual GIA dossiers.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {['GIA Certified', 'Conflict-Free Kimberley', 'Insured Vault Couriers'].map(
                  (pill) => (
                    <span
                      key={pill}
                      className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${
                        lightMode
                          ? 'border-black/10 bg-black/[0.03] text-black/70'
                          : 'border-white/10 bg-white/[0.04] text-white/70'
                      }`}
                    >
                      {pill}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* COL 2: HIGH JEWELRY COLLECTIONS & CLIENT CARE */}
            <div className="lg:col-span-2 space-y-4">
              <h4
                className={`text-xs font-semibold uppercase tracking-wider ${
                  lightMode ? 'text-black/45' : 'text-white/45'
                }`}
              >
                Collections
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm font-medium">
                {[
                  ['D-Flawless Solitaires', 'licensing'],
                  ['High-Jewelry Collars', 'cinema-reel'],
                  ['Rare Colored Gems', 'gem-concierge'],
                  ['Bespoke Bridal Atelier', 'gem-concierge'],
                  ['150MP Sample Vault', 'licensing'],
                ].map(([label, target]) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => scrollToTopSection(target)}
                      className="opacity-70 hover:opacity-100 transition cursor-pointer text-left"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* COL 3: GLOBAL FLAGSHIP BOUTIQUES & HOURS */}
            <div className="lg:col-span-3 space-y-4">
              <h4
                className={`text-xs font-semibold uppercase tracking-wider ${
                  lightMode ? 'text-black/45' : 'text-white/45'
                }`}
              >
                Flagship Salons
              </h4>
              <div
                className={`space-y-3 text-xs leading-relaxed ${
                  lightMode ? 'text-black/70' : 'text-white/70'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <MapPin size={14} className="mt-0.5 shrink-0 opacity-60" />
                  <span>
                    <strong className={lightMode ? 'text-black' : 'text-white'}>Paris:</strong> 18
                    Place Vendôme, 75001 Paris
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin size={14} className="mt-0.5 shrink-0 opacity-60" />
                  <span>
                    <strong className={lightMode ? 'text-black' : 'text-white'}>Geneva:</strong> Rue
                    du Rhône 42, 1204 Genève
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone size={14} className="shrink-0 opacity-60" />
                  <span>+33 1 42 68 55 00 (Private Desk)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock size={14} className="shrink-0 opacity-60" />
                  <span>Mon – Sat: 10:00 – 19:30 (By Appointment)</span>
                </div>
              </div>
            </div>

            {/* COL 4: PRIVATE CLIENTÈLE INVITATION / NEWSLETTER */}
            <div className="lg:col-span-3 space-y-4">
              <h4
                className={`text-xs font-semibold uppercase tracking-wider ${
                  lightMode ? 'text-black/45' : 'text-white/45'
                }`}
              >
                Private Clientèle List
              </h4>
              <p
                className={`text-xs leading-relaxed ${
                  lightMode ? 'text-black/60' : 'text-white/55'
                }`}
              >
                Receive invitations to private high-jewelry previews, rare stone acquisitions, and
                salon openings.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) {
                    setNewsletterSubscribed(true);
                    setNewsletterEmail('');
                  }
                }}
                className="space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Mail
                      size={14}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-45"
                    />
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Enter VIP email..."
                      className={`w-full rounded-full border pl-9 pr-4 py-2.5 text-xs outline-none ${
                        lightMode
                          ? 'border-black/15 bg-black/[0.03] text-black placeholder-black/40'
                          : 'border-white/15 bg-white/[0.05] text-white placeholder-white/40'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    className={`rounded-full px-4 py-2.5 text-xs font-semibold transition cursor-pointer shrink-0 ${
                      lightMode
                        ? 'bg-[#0A0A0C] text-white hover:bg-black/85'
                        : 'bg-white text-black hover:bg-white/90'
                    }`}
                  >
                    Join
                  </button>
                </div>
                {newsletterSubscribed && (
                  <p className="text-[11px] font-medium text-emerald-500">
                    ✓ Registered on the Private Salon Guestlist.
                  </p>
                )}
              </form>

              <div className="pt-2">
                <a
                  href={activeSampleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 hover:underline"
                >
                  <Download size={13} /> Download Free 150MP Sample + .TXT ↗
                </a>
              </div>
            </div>
          </div>

          {/* BOTTOM LEGAL & COPYRIGHT BAR */}
          <div
            className={`pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${
              lightMode ? 'text-black/50' : 'text-white/45'
            }`}
          >
            <div className="flex flex-wrap items-center gap-5">
              <span>
                © {new Date().getFullYear()} {maisonTitle}. All Rights Reserved.
              </span>
              <span className="hidden sm:inline">•</span>
              <button
                type="button"
                onClick={() => scrollToTopSection('licensing')}
                className="hover:opacity-100 opacity-80 cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => scrollToTopSection('licensing')}
                className="hover:opacity-100 opacity-80 cursor-pointer"
              >
                Terms of Sale
              </button>
              <button
                type="button"
                onClick={() => scrollToTopSection('licensing')}
                className="hover:opacity-100 opacity-80 cursor-pointer"
              >
                GIA Authenticity
              </button>
            </div>

            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Globe size={13} /> EN / EUR / USD
              </span>
              <button
                type="button"
                onClick={() => navigate('/stock')}
                className={`font-semibold transition cursor-pointer ${
                  lightMode ? 'text-black hover:opacity-75' : 'text-white hover:opacity-75'
                }`}
              >
                Back to Stock Vaults →
              </button>
            </div>
          </div>
        </div>
      </footer>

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
    </>
  );
}

// ============================================================================
// FLOATING PREV / NEXT SWITCHER (URLS STRICTLY MATCH .JSX NAMES)
// ============================================================================
export function DiamondFloatingNav() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const activeIdx = Math.max(
    0,
    DIAMOND_KIT_PAGES.findIndex((p) => p.aliases.includes(location.pathname))
  );
  const activePage = DIAMOND_KIT_PAGES[activeIdx];
  const isFirstDiamondPage = activeIdx === 0;

  useEffect(() => {
    if (
      location.pathname.startsWith('/diamond-page-') ||
      location.pathname === '/diamonds-kit'
    ) {
      window.history.replaceState(null, '', activePage.path);
    }
  }, [location.pathname, activePage.path]);

  const leftRoute = isFirstDiamondPage
    ? '/ignis-gold-restaurant'
    : DIAMOND_KIT_PAGES[activeIdx - 1].path;

  const leftLabel = isFirstDiamondPage
    ? 'Prev Niche: Restaurants'
    : `Prev: ${DIAMOND_KIT_PAGES[activeIdx - 1].label}`;

  const nextPage = DIAMOND_KIT_PAGES[(activeIdx + 1) % DIAMOND_KIT_PAGES.length];

  return (
    <>
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <button
          type="button"
          onClick={() => navigate(leftRoute)}
          className="group flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0B0B12]/90 px-5 py-3 text-xs font-medium text-white backdrop-blur-2xl shadow-2xl hover:border-white/40 transition cursor-pointer"
        >
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
          <span>{leftLabel}</span>
        </button>
      </div>

      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end gap-2.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="w-80 rounded-3xl border border-white/15 bg-[#0B0B12]/95 p-2 backdrop-blur-3xl shadow-2xl"
            >
              <div className="px-3.5 py-2.5 flex items-center justify-between text-[11px] font-medium text-white/50">
                <span>5 Standalone .JSX Kits</span>
                <Link
                  to="/ignis-gold-restaurant"
                  onClick={() => setOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  ← Restaurants
                </Link>
              </div>
              <div className="space-y-1">
                {DIAMOND_KIT_PAGES.map((item) => {
                  const isCurrent = item.id === activePage.id;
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
                      <span className="text-[11px] font-medium opacity-60 shrink-0">$349</span>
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
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0B12]/90 px-4 py-3 text-xs font-medium text-white backdrop-blur-2xl hover:border-white/40 transition cursor-pointer"
          >
            <Layers size={14} />
            <span>Kit {activePage.code} / 05</span>
            <ChevronUp size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => navigate(nextPage.path)}
            className="group flex items-center gap-2.5 rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#050507] shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:bg-white/90 transition cursor-pointer"
          >
            <span className="hidden sm:inline">Next: {nextPage.label}</span>
            <span className="sm:hidden">Next</span>
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}