// ============================================================================
// FILE: src/components/V10AgencyCloud5in1Section.jsx
// PURPOSE: V10 5-in-1 Agency Cloud OS Suite — White-Label SaaS Catalog Section
//          Flagship $549 Master Bundle + 5 Individual Cloud OS Platforms (#01-#05)
//          Wired directly into existing V8SecureCheckout + Live Vercel Demos
// ============================================================================
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Cloud,
  Crown,
  Database,
  ExternalLink,
  FileCode2,
  KeyRound,
  Layers,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import {
  V10_AGENCY_CLOUD_5IN1_CATALOG,
  formatArchiveSizeKb,
} from '../data/v10AgencyCloud5in1Catalog';
import { trackQuickLaunchClick } from '../utils/v10Analytics';

const ACCENT_THEMES = {
  emerald: {
    border: 'border-emerald-400/45 hover:border-emerald-300',
    glow: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    badge: 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300',
    pillActive: 'bg-emerald-400 text-slate-950 border-emerald-200',
    cta: 'from-emerald-400 via-teal-300 to-emerald-400 text-slate-950',
    text: 'text-emerald-300',
  },
  amber: {
    border: 'border-amber-400/45 hover:border-amber-300',
    glow: 'from-amber-500/20 via-orange-500/10 to-transparent',
    badge: 'bg-amber-500/15 border-amber-400/50 text-amber-200',
    pillActive: 'bg-amber-400 text-slate-950 border-amber-200',
    cta: 'from-amber-300 via-yellow-300 to-orange-400 text-slate-950',
    text: 'text-amber-300',
  },
  cyan: {
    border: 'border-cyan-400/45 hover:border-cyan-300',
    glow: 'from-cyan-500/20 via-sky-500/10 to-transparent',
    badge: 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200',
    pillActive: 'bg-cyan-400 text-slate-950 border-cyan-200',
    cta: 'from-cyan-400 via-sky-300 to-blue-400 text-slate-950',
    text: 'text-cyan-300',
  },
  violet: {
    border: 'border-indigo-400/45 hover:border-indigo-300',
    glow: 'from-indigo-500/20 via-violet-500/10 to-transparent',
    badge: 'bg-indigo-500/15 border-indigo-400/50 text-indigo-200',
    pillActive: 'bg-indigo-400 text-slate-950 border-indigo-200',
    cta: 'from-indigo-400 via-violet-300 to-fuchsia-300 text-slate-950',
    text: 'text-indigo-300',
  },
  orange: {
    border: 'border-orange-400/45 hover:border-orange-300',
    glow: 'from-orange-500/20 via-rose-500/10 to-transparent',
    badge: 'bg-orange-500/15 border-orange-400/50 text-orange-200',
    pillActive: 'bg-orange-400 text-slate-950 border-orange-200',
    cta: 'from-orange-400 via-amber-300 to-rose-400 text-slate-950',
    text: 'text-orange-300',
  },
};

// ============================================================================
// UNIQUE INLINE B2B SVG EMBLEMS (ZERO EXTERNAL ASSETS, ZERO WATERMARKS)
// ============================================================================
function CloudOsSvgBadge({ productId, size = 56 }) {
  if (productId === 'v10-agency-cloud-5in1-bundle') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_16px_rgba(245,158,11,0.45)]"
      >
        <rect x="3" y="3" width="58" height="58" rx="16" fill="#0E131F" stroke="#F59E0B" strokeWidth="2" />
        <circle cx="32" cy="32" r="19" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="3 3" />
        <polygon points="32,12 48,22 44,44 20,44 16,22" fill="#F59E0B" fillOpacity="0.14" stroke="#FBBF24" strokeWidth="2" />
        <circle cx="32" cy="12" r="3.5" fill="#10B981" />
        <circle cx="48" cy="22" r="3.5" fill="#FBBF24" />
        <circle cx="44" cy="44" r="3.5" fill="#38BDF8" />
        <circle cx="20" cy="44" r="3.5" fill="#A78BFA" />
        <circle cx="16" cy="22" r="3.5" fill="#FB923C" />
        <circle cx="32" cy="31" r="6" fill="#FBBF24" />
        <path d="M29.5 31L31.2 32.8L34.8 29" stroke="#090D16" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (productId === 'v10-client-portal-cloud') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(16,185,129,0.4)]"
      >
        <rect x="4" y="4" width="56" height="56" rx="15" fill="#091614" stroke="#10B981" strokeWidth="2" />
        <rect x="13" y="15" width="38" height="27" rx="6" fill="#10B981" fillOpacity="0.14" stroke="#34D399" strokeWidth="1.8" />
        <line x1="13" y1="22" x2="51" y2="22" stroke="#34D399" strokeOpacity="0.55" strokeWidth="1.5" />
        <circle cx="18" cy="18.5" r="1.4" fill="#34D399" />
        <circle cx="23" cy="18.5" r="1.4" fill="#FBBF24" />
        <circle cx="36" cy="32" r="6" stroke="#6EE7B7" strokeWidth="2" />
        <circle cx="36" cy="32" r="2.2" fill="#10B981" />
        <line x1="36" y1="23" x2="36" y2="26" stroke="#6EE7B7" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="36" y1="38" x2="36" y2="41" stroke="#6EE7B7" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="18" y="46" width="28" height="4.5" rx="2.25" fill="#10B981" fillOpacity="0.35" />
        <rect x="18" y="46" width="18" height="4.5" rx="2.25" fill="#34D399" />
      </svg>
    );
  }

  if (productId === 'v10-dealdesk-cloud') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(245,158,11,0.4)]"
      >
        <rect x="4" y="4" width="56" height="56" rx="15" fill="#171208" stroke="#F59E0B" strokeWidth="2" />
        <path d="M18 14H39L47 22V50H18V14Z" fill="#F59E0B" fillOpacity="0.14" stroke="#FBBF24" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M39 14V22H47" stroke="#FBBF24" strokeWidth="1.8" strokeLinejoin="round" />
        <line x1="23" y1="27" x2="41" y2="27" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="23" y1="33" x2="36" y2="33" stroke="#FDE68A" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M22 43C25 38 28 45 31 41C33 38 35 44 41 40" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="46" cy="46" r="7" fill="#0D121D" stroke="#F59E0B" strokeWidth="1.8" />
        <path d="M43.2 46L45.1 47.9L49 44" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (productId === 'v10-conciergebot-cloud') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(6,182,212,0.4)]"
      >
        <rect x="4" y="4" width="56" height="56" rx="15" fill="#07151D" stroke="#06B6D4" strokeWidth="2" />
        <path d="M15 21C15 17.686 17.686 15 21 15H43C46.314 15 49 17.686 49 21V36C49 39.314 46.314 42 43 42H29L20 49V42H21C17.686 42 15 39.314 15 36V21Z" fill="#06B6D4" fillOpacity="0.16" stroke="#22D3EE" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="25" cy="28.5" r="2.8" fill="#67E8F9" />
        <circle cx="32" cy="28.5" r="2.8" fill="#38BDF8" />
        <circle cx="39" cy="28.5" r="2.8" fill="#34D399" />
        <path d="M44 13L46 17L50 19L46 21L44 25L42 21L38 19L42 17L44 13Z" fill="#67E8F9" />
      </svg>
    );
  }

  if (productId === 'v10-auditmagnet-cloud') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(129,140,248,0.45)]"
      >
        <rect x="4" y="4" width="56" height="56" rx="15" fill="#0E1022" stroke="#818CF8" strokeWidth="2" />
        <circle cx="32" cy="32" r="18" stroke="#818CF8" strokeOpacity="0.32" strokeWidth="2" />
        <circle cx="32" cy="32" r="11" stroke="#A78BFA" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="3 3" />
        <path d="M32 14A18 18 0 0 1 50 32" stroke="#34D399" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M32 32L43 22" stroke="#C4B5FD" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="32" cy="32" r="4" fill="#818CF8" stroke="#EEF2FF" strokeWidth="1.5" />
        <rect x="17" y="45" width="7" height="5" rx="1.5" fill="#818CF8" />
        <rect x="28.5" y="42" width="7" height="8" rx="1.5" fill="#A78BFA" />
        <rect x="40" y="39" width="7" height="11" rx="1.5" fill="#34D399" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_0_12px_rgba(249,115,22,0.45)]"
    >
      <rect x="4" y="4" width="56" height="56" rx="15" fill="#1A0E0A" stroke="#F97316" strokeWidth="2" />
      <path d="M32 12L48 18V31C48 41.5 41.2 48.8 32 52C22.8 48.8 16 41.5 16 31V18L32 12Z" fill="#F97316" fillOpacity="0.16" stroke="#FB923C" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="32" cy="31" r="8.5" stroke="#FDBA74" strokeWidth="1.8" />
      <path d="M32 26V31.5L36 33.5" stroke="#FB923C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="18" r="2" fill="#FDBA74" />
    </svg>
  );
}

// ============================================================================
// PRODUCT DETAILS MODAL (STUDIO / COMMAND / OPS + CLIENT DEMO + FULL SPECS)
// ============================================================================
function CloudProductDetailModal({ product, selectedTier, onSelectTier, onBuy, onBuyBundle, onClose }) {
  useEffect(() => {
    if (!product) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  if (!product) return null;
  const theme = ACCENT_THEMES[product.accent] || ACCENT_THEMES.emerald;
  const bundle = V10_AGENCY_CLOUD_5IN1_CATALOG.master_bundle;
  const activePrice =
    selectedTier === 'enterprise'
      ? product.pricing_usd.enterprise_reseller
      : product.pricing_usd.pro_whitelabel;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${product.title} technical specifications and live demos`}
      onClick={onClose}
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0B101B] border-2 border-white/15 shadow-[0_32px_100px_rgba(0,0,0,0.95)] p-5 sm:p-8 text-left"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close specifications modal"
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-4 pr-12 pb-5 border-b border-white/10">
          <CloudOsSvgBadge productId={product.id} size={62} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${theme.badge}`}>
                #{product.code} · {product.sku}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-slate-300 text-[10px] font-bold uppercase tracking-wider">
                {product.vertical}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight leading-tight">
              {product.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              {product.subtitle}
            </p>
          </div>
        </div>

        {/* Live Demo Launchers (Landing + Operator Console + Client Demo) */}
        <div className="mt-5 p-4 rounded-2xl bg-gradient-to-r from-[#11192B] via-[#0F1726] to-[#111A24] border border-emerald-400/35 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Vercel Cloud Demos (2 Free Trials Included)
            </span>
            <span className="text-[11px] text-slate-400 font-semibold">
              Opens in new tab · Zero signup required
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <a
              href={product.demo_urls.landing}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 border border-emerald-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-between gap-2 transition-all"
            >
              <span className="flex items-center gap-2 truncate">
                <Play className="w-4 h-4 shrink-0" />
                <span className="truncate">Live Landing Demo</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>

            <a
              href={product.demo_urls.operator_console}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-between gap-2 transition-all"
            >
              <span className="flex items-center gap-2 truncate">
                <Terminal className="w-4 h-4 shrink-0" />
                <span className="truncate">{product.consoleLabel}</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>

            <a
              href={product.demo_urls.client_demo}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/50 font-black text-xs uppercase tracking-wider flex items-center justify-between gap-2 transition-all"
            >
              <span className="flex items-center gap-2 truncate">
                <Cloud className="w-4 h-4 shrink-0" />
                <span className="truncate">{product.clientDemoLabel}</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Overview & Replaces */}
        <div className="mt-5 space-y-3">
          <p className="text-sm text-slate-200 leading-relaxed">{product.long_description}</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Replaces Monthly SaaS:
            </span>
            {product.replaces.map((tool) => (
              <span
                key={tool}
                className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-[11px] font-bold text-slate-200"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>

        {/* Complete Feature Breakdown */}
        <div className="mt-5">
          <h4 className="text-xs font-black uppercase tracking-widest text-amber-300 mb-3">
            Complete Production Architecture ({product.features.length} Verified Modules)
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {product.features.map((feat) => (
              <li
                key={feat}
                className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-slate-200 flex items-start gap-2.5 leading-relaxed"
              >
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" strokeWidth={3} />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Supabase Schema & Verified Source Archive Telemetry */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#080C15] border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-cyan-300">
              <Database className="w-4 h-4" />
              Supabase Schema ({product.supabase.prefix}*)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {product.supabase.tables.map((t) => (
                <code
                  key={t}
                  className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-400/25 text-[10.5px] font-mono text-cyan-200"
                >
                  {t}
                </code>
              ))}
            </div>
            <div className="text-[11px] text-slate-400 pt-1">
              Migrations: <span className="font-mono text-slate-300">{product.supabase.migrations.join(', ')}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#080C15] border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-amber-300">
              <FileCode2 className="w-4 h-4" />
              Verified White-Label Source Package (.ZIP)
            </div>
            <div className="text-xs font-mono text-white break-all">{product.archive.filename}</div>
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
              <span>{product.archive.file_count} files</span>
              <span>·</span>
              <span>{formatArchiveSizeKb(product.archive.size_bytes)}</span>
              <span>·</span>
              <span className="text-emerald-300 font-bold">0 secret leaks</span>
            </div>
            <div className="text-[10px] font-mono text-slate-400 break-all">
              SHA-256: {product.archive.sha256}
            </div>
          </div>
        </div>

        {/* Tier Selector & Checkout Footer */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="grid grid-cols-2 gap-2.5 flex-1">
            <button
              type="button"
              onClick={() => onSelectTier('pro')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedTier === 'pro'
                  ? 'bg-emerald-500/15 border-emerald-400 text-white'
                  : 'bg-white/[0.03] border-white/15 text-slate-300 hover:border-white/30'
              }`}
            >
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                Agency Pro White-Label
              </div>
              <div className="text-xl font-black text-white mt-0.5">${product.pricing_usd.pro_whitelabel}</div>
              <div className="text-[10.5px] text-slate-400">One-Time · Self-Hosted ZIP</div>
            </button>

            <button
              type="button"
              onClick={() => onSelectTier('enterprise')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedTier === 'enterprise'
                  ? 'bg-amber-500/15 border-amber-400 text-white'
                  : 'bg-white/[0.03] border-white/15 text-slate-300 hover:border-white/30'
              }`}
            >
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                Enterprise + Reseller
              </div>
              <div className="text-xl font-black text-white mt-0.5">${product.pricing_usd.enterprise_reseller}</div>
              <div className="text-[10.5px] text-slate-400">Unlimited Clients + Sub-Keys</div>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onBuy(product, selectedTier)}
              className={`px-6 py-3.5 rounded-xl bg-gradient-to-r ${theme.cta} font-black text-xs uppercase tracking-wider shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer`}
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span>
                Buy {selectedTier === 'enterprise' ? 'Enterprise' : 'Agency Pro'} (${activePrice})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onBuyBundle();
              }}
              className="px-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-400 hover:to-orange-400 border border-amber-400/60 text-amber-200 hover:text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-4 h-4 shrink-0" />
              <span>All 5 Bundle (${bundle.pricing.price_usd})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN EXPORTED STOREFRONT SECTION COMPONENT
// ============================================================================
export default function V10AgencyCloud5in1Section({
  openCheckout,
  handleOpenCheckout,
  onOpenCheckout,
  isHomePreview = false,
}) {
  const checkoutFn = openCheckout || handleOpenCheckout || onOpenCheckout;
  const { master_bundle: bundle, products } = V10_AGENCY_CLOUD_5IN1_CATALOG;

  // Per-card tier selection: 'pro' ($149) or 'enterprise' ($249)
  const [selectedTiers, setSelectedTiers] = useState(() =>
    Object.fromEntries(products.map((p) => [p.id, 'enterprise']))
  );
  const [activeDetailProduct, setActiveDetailProduct] = useState(null);

  const setProductTier = (productId, tier) => {
    setSelectedTiers((prev) => ({ ...prev, [productId]: tier }));
  };

  const handleBuyMasterBundle = () => {
    trackQuickLaunchClick({
      source: isHomePreview ? 'home_agency_cloud_5in1' : 'page_agency_cloud_5in1',
      label: 'Buy 5-in-1 Agency Cloud OS Master Bundle ($549)',
      destination: `checkout:${bundle.id}`,
      category: 'agency_cloud_5in1_checkout',
    });

    if (typeof checkoutFn === 'function') {
      checkoutFn({
        paketId: bundle.id,
        name: `${bundle.title} — All 5 White-Label Apps + Unified SQL + Reseller Rights`,
        price: bundle.pricing.price_usd.toFixed(2),
        licenseTier: 'whitelabel',
        disableExclusiveBuyout: true,
        productCategory: 'software_studio',
        projectImage: '/og/og-apps-suite.jpg',
        availableTiers: [
          {
            id: bundle.id,
            name: '5-in-1 Agency Cloud OS Master Bundle (All 5 Apps + Reseller)',
            desc: 'All 5 White-Label Source Code ZIPs + Unified Supabase SQL + V10-MASTER-WHITELABEL Key · Save $696 (56%)',
            price: bundle.pricing.price_usd,
          },
        ],
      });
    }
  };

  const handleBuyIndividualProduct = (product, tierKey) => {
    const isEnterprise = tierKey === 'enterprise';
    const tierPrice = isEnterprise
      ? product.pricing_usd.enterprise_reseller
      : product.pricing_usd.pro_whitelabel;
    const tierPaketId = `${product.id}-${isEnterprise ? 'enterprise' : 'pro'}`;
    const tierLabel = isEnterprise
      ? 'Enterprise Unlimited + Reseller White-Label'
      : 'Agency Pro White-Label';

    trackQuickLaunchClick({
      source: isHomePreview ? 'home_agency_cloud_5in1' : 'page_agency_cloud_5in1',
      label: `Buy ${product.shortName} ${tierLabel} ($${tierPrice})`,
      destination: `checkout:${tierPaketId}`,
      category: 'agency_cloud_5in1_checkout',
    });

    if (typeof checkoutFn === 'function') {
      const proOption = {
        id: `${product.id}-pro`,
        name: `${product.title} — Agency Pro White-Label`,
        desc: `Full React 19 + Vite + Supabase Source Code ZIP (${product.archive.filename}) · Perpetual Self-Hosted`,
        price: product.pricing_usd.pro_whitelabel,
      };
      const entOption = {
        id: `${product.id}-enterprise`,
        name: `${product.title} — Enterprise Unlimited + Reseller`,
        desc: `100% Unbranded V10-MASTER-WHITELABEL Mode + Reseller Sub-License Generator + Unlimited Client Deployments`,
        price: product.pricing_usd.enterprise_reseller,
      };
      const bundleUpgradeOption = {
        id: bundle.id,
        name: 'Upgrade: All 5-in-1 Agency Cloud OS Master Suite (Save $696)',
        desc: 'Get ALL 5 Cloud OS Apps + Unified Supabase SQL + Enterprise Reseller Rights for $549 One-Time',
        price: bundle.pricing.price_usd,
      };

      checkoutFn({
        paketId: tierPaketId,
        name: `${product.title} — ${tierLabel}`,
        price: tierPrice.toFixed(2),
        licenseTier: 'whitelabel',
        disableExclusiveBuyout: true,
        productCategory: 'software_studio',
        projectImage: '/og/og-apps-suite.jpg',
        availableTiers: isEnterprise
          ? [entOption, proOption, bundleUpgradeOption]
          : [proOption, entOption, bundleUpgradeOption],
      });
    }
  };

  return (
    <section
      id="v10-agency-cloud-saas"
      data-testid="v10-agency-cloud-saas-section"
      className="scroll-mt-28 w-full max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 relative z-20 text-left"
    >
      <div className="relative rounded-3xl sm:rounded-[2.4rem] bg-gradient-to-b from-[#0E1526] via-[#0A101C] to-[#070B14] border-2 border-amber-400/50 shadow-[0_32px_100px_rgba(0,0,0,0.9)] p-4 sm:p-8 lg:p-10 overflow-hidden">
        {/* Top Luminous Gold Accent Bar */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
        <div className="pointer-events-none absolute -top-28 -right-24 w-[460px] h-[460px] bg-amber-500/12 rounded-full blur-[140px]" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 w-[440px] h-[440px] bg-emerald-500/12 rounded-full blur-[140px]" />

        {/* ================================================================ */}
        {/* SECTION HEADER                                                   */}
        {/* ================================================================ */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 sm:pb-8 border-b border-white/10">
          <div className="max-w-4xl">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 text-[11px] font-black uppercase tracking-[0.18em] mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>NEW · AGENCY CLOUD OS (WHITE-LABEL SAAS SUITE)</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                $0/MO RECURRING
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-[44px] font-black uppercase tracking-tight text-white leading-[1.08]">
              V10 5-in-1{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300">
                Agency Cloud OS Suite
              </span>
            </h2>

            <p className="mt-3 text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-3xl">
              Own and deploy all <strong className="text-white">5 full-stack React 19 + Vite + Supabase White-Label SaaS platforms</strong> on your own domain with <strong className="text-emerald-300">100% source code ownership, hardened RLS + RPC security, SHA-256 cryptographic seals, and zero monthly SaaS fees</strong>. Try any live Vercel app right now with 2 Free Trials before buying.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/55 border border-white/15 text-[11px] font-black uppercase tracking-wider text-amber-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              Card · PayPal · B2B Link · Crypto
            </span>
            {isHomePreview && (
              <Link
                to="/cloud-saas"
                onClick={() => window.scrollTo(0, 0)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400 border border-amber-400/60 text-amber-200 hover:text-slate-950 text-[11px] font-black uppercase tracking-wider transition-all"
              >
                <span>Open Full Cloud SaaS Page</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>

        {/* ================================================================ */}
        {/* FLAGSHIP MASTER BUNDLE CARD ($549 ONE-TIME — SAVE $696 / 56%)    */}
        {/* ================================================================ */}
        <div
          data-testid="v10-cloud-saas-master-bundle-card"
          className="relative z-10 mt-6 sm:mt-8 rounded-3xl bg-gradient-to-br from-[#19150A] via-[#101829] to-[#0A1718] border-2 border-amber-400/80 shadow-[0_24px_80px_rgba(245,158,11,0.18)] p-5 sm:p-7 lg:p-8 overflow-hidden"
        >
          <div className="pointer-events-none absolute top-0 right-0 w-72 h-72 bg-amber-400/12 rounded-full blur-[90px]" />

          <div className="relative z-10 flex flex-col xl:flex-row gap-6 xl:gap-8 items-start justify-between">
            {/* Left Content */}
            <div className="flex-1 min-w-0 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-400 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow">
                  <Crown className="w-3.5 h-3.5" />
                  FLAGSHIP 5-IN-1 MASTER BUNDLE
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
                  SAVE ${bundle.pricing.savings_usd} ({bundle.pricing.savings_percent}% OFF vs ${bundle.pricing.individual_enterprise_total_usd.toLocaleString('en-US')})
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/15 text-slate-300 text-[10.5px] font-mono font-bold">
                  SKU: {bundle.sku}
                </span>
              </div>

              <div className="flex items-start gap-4">
                <CloudOsSvgBadge productId={bundle.id} size={64} />
                <div className="min-w-0">
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-white uppercase tracking-tight leading-tight">
                    {bundle.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-200 leading-relaxed max-w-3xl">
                    {bundle.short_description}
                  </p>
                </div>
              </div>

              {/* Key Technical Guarantees */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-black/45 border border-amber-400/30 flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-amber-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-white uppercase truncate">Unified SQL Schema</div>
                    <div className="text-[10px] text-slate-400 truncate">00_UNIFIED_5IN1_SUPABASE</div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-black/45 border border-emerald-400/30 flex items-center gap-2.5">
                  <KeyRound className="w-4 h-4 text-emerald-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-white uppercase truncate">100% Unbranded Mode</div>
                    <div className="text-[10px] font-mono text-emerald-300 truncate">V10-MASTER-WHITELABEL</div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-black/45 border border-cyan-400/30 flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-cyan-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-white uppercase truncate">Enterprise Reseller</div>
                    <div className="text-[10px] text-slate-400 truncate">Unlimited Client Resale</div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-black/45 border border-indigo-400/30 flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-indigo-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-white uppercase truncate">$0/Month Forever</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {bundle.archive.file_count} files · {formatArchiveSizeKb(bundle.archive.size_bytes)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bundle Highlights */}
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                {bundle.highlights.slice(0, 6).map((hl) => (
                  <li key={hl} className="text-xs text-slate-200 flex items-start gap-2 leading-snug">
                    <Check className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" strokeWidth={3} />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>

              {/* Quick Launch Links to All 5 Live Vercel Apps */}
              <div className="pt-2">
                <div className="text-[10.5px] font-black uppercase tracking-widest text-emerald-300 mb-2 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Quick-Launch All 5 Live Vercel Cloud Apps (2 Free Trials Each):
                </div>
                <div className="flex flex-wrap gap-2">
                  {products.map((p) => (
                    <a
                      key={p.id}
                      href={p.demo_urls.landing}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-emerald-400 text-slate-100 hover:text-slate-950 border border-white/15 hover:border-emerald-200 text-[11px] font-extrabold uppercase tracking-wide transition-all"
                    >
                      <span className="text-amber-300 group-hover:text-slate-950 font-mono">#{p.code}</span>
                      <span>{p.shortName}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Pricing & Checkout Box */}
            <div className="w-full xl:w-[340px] shrink-0 rounded-2xl bg-[#070B13]/95 border border-amber-400/50 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-2xl">
              <div>
                <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-400">
                  <span>One-Time Perpetual</span>
                  <span className="line-through text-rose-400/90">
                    ${bundle.pricing.individual_enterprise_total_usd.toLocaleString('en-US')} ({bundle.pricing.individual_enterprise_breakdown})
                  </span>
                </div>

                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                    ${bundle.pricing.price_usd}
                  </span>
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-300">
                    USD · $0/mo
                  </span>
                </div>

                <p className="mt-2 text-xs text-amber-200/90 font-semibold leading-relaxed">
                  Includes all 5 Enterprise Reseller platforms, unified Supabase SQL, deployment guide &amp; commercial reseller license.
                </p>

                <div className="mt-3 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-[10.5px] font-mono text-slate-300 space-y-1">
                  <div className="text-emerald-300 font-bold truncate">
                    ZIP: {bundle.archive.filename}
                  </div>
                  <div className="text-slate-400 truncate" title={bundle.archive.sha256}>
                    SHA-256: {bundle.archive.sha256.slice(0, 24)}…
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  data-testid="v10-buy-5in1-master-bundle-btn"
                  onClick={handleBuyMasterBundle}
                  className="w-full min-h-[52px] px-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 hover:brightness-110 active:scale-[0.98] text-slate-950 font-black text-xs sm:text-[13px] uppercase tracking-wider shadow-[0_0_28px_rgba(245,158,11,0.45)] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>Buy 5-in-1 Master Suite — ${bundle.pricing.price_usd}</span>
                </button>

                <div className="text-center text-[10.5px] font-bold text-slate-400">
                  Instant Firebase Ledger Verification · Commercial IP Certificate Included
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* 5 INDIVIDUAL WHITE-LABEL CLOUD OS PLATFORMS (#01 TO #05)         */}
        {/* ================================================================ */}
        <div className="relative z-10 mt-8 sm:mt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300">
                INDIVIDUAL WHITE-LABEL SAAS PLATFORMS (#01 – #05)
              </span>
              <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white mt-1">
                Or License Any Individual Cloud OS Platform
              </h3>
            </div>
            <span className="text-xs font-bold text-slate-300">
              Choose <strong className="text-emerald-300">$149 Agency Pro</strong> or{' '}
              <strong className="text-amber-300">$249 Enterprise Unlimited + Reseller</strong> on each card
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {products.map((product) => {
              const theme = ACCENT_THEMES[product.accent] || ACCENT_THEMES.emerald;
              const currentTier = selectedTiers[product.id] || 'enterprise';
              const activePrice =
                currentTier === 'enterprise'
                  ? product.pricing_usd.enterprise_reseller
                  : product.pricing_usd.pro_whitelabel;

              return (
                <article
                  key={product.id}
                  data-testid={`v10-cloud-saas-card-${product.code}`}
                  className={`group relative rounded-2xl bg-[#0B111E] border-2 ${theme.border} transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.65)]`}
                >
                  <div className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${theme.glow}`} />

                  <div className="relative z-10 p-5 space-y-4 flex-1 flex flex-col">
                    {/* Top Row: Unique SVG Badge + SKU + Position */}
                    <div className="flex items-start gap-3.5">
                      <CloudOsSvgBadge productId={product.id} size={56} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black uppercase tracking-wider ${theme.badge}`}>
                            #{product.code} CLOUD OS
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-[9.5px] font-mono text-slate-300">
                            {product.supabase.prefix}* RLS
                          </span>
                        </div>
                        <h4 className="text-base sm:text-[17px] font-black uppercase tracking-tight text-white leading-snug">
                          {product.title}
                        </h4>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {product.short_description}
                    </p>

                    {/* Replaces Monthly SaaS */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[9.5px] font-black uppercase tracking-wider text-slate-400">
                        Replaces:
                      </span>
                      {product.replaces.map((rep) => (
                        <span
                          key={rep}
                          className="px-2 py-0.5 rounded bg-black/50 border border-white/10 text-[10px] font-bold text-slate-300"
                        >
                          {rep}
                        </span>
                      ))}
                    </div>

                    {/* 4 Core Capability Badges */}
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {product.capability_pills.map((pill) => (
                        <div
                          key={pill}
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.035] border border-white/10 text-[10px] font-bold text-slate-200 flex items-center gap-1.5"
                        >
                          <Check className={`w-3.5 h-3.5 shrink-0 ${theme.text}`} strokeWidth={3} />
                          <span className="truncate" title={pill}>
                            {pill}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Interactive Package Tier Selector ($149 vs $249) */}
                    <div className="mt-auto pt-3 border-t border-white/10 space-y-2">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Select Commercial License Tier:
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setProductTier(product.id, 'pro')}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            currentTier === 'pro'
                              ? 'bg-emerald-500/15 border-emerald-400 ring-1 ring-emerald-400/50'
                              : 'bg-black/40 border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="text-[9.5px] font-black uppercase tracking-wider text-emerald-300">
                            Agency Pro WL
                          </div>
                          <div className="text-lg font-black text-white leading-tight mt-0.5">
                            ${product.pricing_usd.pro_whitelabel}
                          </div>
                          <div className="text-[9.5px] text-slate-400">1-Time Source ZIP</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setProductTier(product.id, 'enterprise')}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            currentTier === 'enterprise'
                              ? 'bg-amber-500/15 border-amber-400 ring-1 ring-amber-400/50'
                              : 'bg-black/40 border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="text-[9.5px] font-black uppercase tracking-wider text-amber-300">
                            Enterprise Reseller
                          </div>
                          <div className="text-lg font-black text-white leading-tight mt-0.5">
                            ${product.pricing_usd.enterprise_reseller}
                          </div>
                          <div className="text-[9.5px] text-slate-400">Unlimited + Sub-Keys</div>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card CTAs: Buy Checkout + Launch Live Demo (2 Free Trials) + Specs Modal */}
                  <div className="relative z-10 px-5 pb-5 pt-1 space-y-2">
                    <button
                      type="button"
                      onClick={() => handleBuyIndividualProduct(product, currentTier)}
                      className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r ${theme.cta} hover:brightness-110 active:scale-[0.98] font-black text-[11px] uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer`}
                    >
                      <Zap className="w-4 h-4 shrink-0" />
                      <span>
                        Buy {currentTier === 'enterprise' ? 'Enterprise Reseller' : 'Agency Pro'} — ${activePrice}
                      </span>
                    </button>

                    <a
                      href={product.demo_urls.landing}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackQuickLaunchClick({
                          source: 'agency_cloud_5in1_card',
                          label: `Launch Live Demo ${product.shortName}`,
                          destination: product.demo_urls.landing,
                          category: 'agency_cloud_5in1_demo',
                        })
                      }
                      className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 border border-emerald-400/55 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" />
                      <span>Launch Live Demo (2 Free Trials)</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setActiveDetailProduct(product)}
                      className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.12] border border-white/12 text-slate-200 hover:text-white font-bold text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Terminal className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span>Specs, {product.consoleLabel.split(' ')[0]} &amp; Client Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </article>
              );
            })}

            {/* 6th Grid Card: Complete Stack Comparison & Instant Upgrade */}
            <div className="rounded-2xl bg-gradient-to-br from-[#161209] via-[#0F1625] to-[#0B1518] border-2 border-dashed border-amber-400/60 p-5 flex flex-col justify-between gap-4 shadow-[0_14px_40px_rgba(0,0,0,0.55)]">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/45 text-amber-200 text-[10px] font-black uppercase tracking-widest">
                  <Crown className="w-3.5 h-3.5" />
                  Best Agency Value · Save 56%
                </div>

                <h4 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white leading-snug">
                  Own All 5 White-Label Cloud OS Apps Together for ${bundle.pricing.price_usd}
                </h4>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Instead of paying <strong className="text-white">$1,245</strong> individually across 5 Enterprise Reseller licenses (or $500+/mo to SaaS vendors), unlock the entire 5-in-1 Master Suite + Unified Collision-Free Supabase SQL in a single one-time checkout.
                </p>

                <div className="space-y-2 pt-1">
                  {[
                    '00_MASTER_BUNDLE_5in1_Agency_Cloud_OS_WhiteLabel.zip',
                    'Unified SQL: v10_*, dd_*, cb_*, am_*, sg_* (1 or 5 DBs)',
                    'Universal White-Label Key: V10-MASTER-WHITELABEL',
                    '163 Verified Files · 0 Secret Leaks · Full Reseller Rights',
                  ].map((item) => (
                    <div key={item} className="text-[11px] text-slate-200 flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" strokeWidth={3} />
                      <span className="break-all">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleBuyMasterBundle}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Crown className="w-4 h-4 shrink-0" />
                <span>Unlock All 5 Apps — ${bundle.pricing.price_usd}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rich Details Modal (Studio / Command / Ops + Client Demo + Full Specs) */}
      <CloudProductDetailModal
        product={activeDetailProduct}
        selectedTier={activeDetailProduct ? selectedTiers[activeDetailProduct.id] || 'enterprise' : 'enterprise'}
        onSelectTier={(tier) => {
          if (activeDetailProduct) setProductTier(activeDetailProduct.id, tier);
        }}
        onBuy={(product, tier) => {
          setActiveDetailProduct(null);
          handleBuyIndividualProduct(product, tier);
        }}
        onBuyBundle={handleBuyMasterBundle}
        onClose={() => setActiveDetailProduct(null)}
      />
    </section>
  );
}
