/* eslint-disable react-refresh/only-export-components */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import {
  Activity, ArrowRight, BellRing, Check, Copy, Crown, ExternalLink, Film, Grid3X3,
  Layers, Link2, MessageSquare, Send, Sparkles, X
} from 'lucide-react';
import {
  DEFAULT_N8N_WHATSAPP_WEBHOOK,
  fireVipOpenAlertOnce,
  getActiveWhatsappWebhookUrl,
  readRecentWhatsappActivity,
  sendV10WhatsappAlert,
  subscribeWhatsappActivity,
} from './v10WhatsappAlert';

import { APPS_REGISTRY } from '../appsRegistry';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length;

export const VIP_SESSION_KEY = 'v10_vip_session';
const VIP_EVENT_NAME = 'v10-vip-session-updated';
const LIVE_ORIGIN = 'https://aitoolsprosmart.com';
const B2B_CONTACT_EMAIL = 'info@aitoolsprosmart.com';

export const VIP_INDUSTRIES = {
  watches: {
    id: 'watches',
    label: 'Luxury Watches & Horology',
    shortLabel: 'Watches',
    valueCopy:
      '150MP macro tourbillon & dial masters, 4K horology cinema reels, and instant 20-format ad & OOH billboard proofing — 100% IP-safe and zero-install.',
    stockTab: 'watches_horology',
    stockPillLabel: '150MP Horology Vault',
    appsStudioIds: ['product-3d-studio', 'ad-campaign-engine', 'mockup-composer', 'brand-book-studio'],
    appsPrimaryStudio: 'product-3d-studio',
    appsPillLabel: 'Horology B2B Studios',
    videoQuery: 'watch',
    videoPillLabel: '4K Watch Motion Reels',
    dmHook: '150MP macro horology vaults, 3D PBR watch renders, and instant 20-format ad & OOH billboard proofing',
  },
  automotive: {
    id: 'automotive',
    label: 'Exotic Automotive & Motorsport',
    shortLabel: 'Automotive',
    valueCopy:
      'Badge-free 150MP carbon & panning supercar archives, 4K commercial reels, and instant OOH 21:9/16:16 billboard & 20-format paid-media packs.',
    stockTab: 'exotic_auto',
    stockPillLabel: '150MP Auto & Carbon Vault',
    appsStudioIds: ['ad-campaign-engine', 'mockup-composer', 'prepress-preflight', 'scroll-engine-studio'],
    appsPrimaryStudio: 'ad-campaign-engine',
    appsPillLabel: 'Automotive Ad & OOH Studios',
    videoQuery: 'car',
    videoPillLabel: '4K Automotive Motion',
    dmHook: 'badge-free 150MP supercar & carbon archives, 60FPS scroll launch pages, and 1-click 20-format paid-media packs',
  },
  yachts: {
    id: 'yachts',
    label: 'Superyachts & Private Aviation',
    shortLabel: 'Yachts & Jets',
    valueCopy:
      'Sovereign 150MP charter & aviation photography, 60FPS scroll portals, and boardroom client pitch decks built directly in the browser.',
    stockTab: 'aviation_yachts',
    stockPillLabel: '150MP Jets & Yachts Vault',
    appsStudioIds: ['scroll-engine-studio', 'agency-pitch-deck', 'brand-book-studio', 'client-vault'],
    appsPrimaryStudio: 'scroll-engine-studio',
    appsPillLabel: 'Charter & Pitch Studios',
    videoQuery: 'yacht',
    videoPillLabel: '4K Marine & Charter Reels',
    dmHook: 'sovereign 150MP superyacht & private aviation photography, 60FPS scroll portals, and client proofing vaults',
  },
  culinary: {
    id: 'culinary',
    label: 'Michelin Gastronomy & Hospitality',
    shortLabel: 'Culinary',
    valueCopy:
      '150MP fine-dining plating archives, 5-language (EN/FR/IT/DE/ES) Michelin tasting menu & QR studio, and instant 4K culinary cinema reels.',
    stockTab: 'gastronomy',
    stockPillLabel: '150MP Michelin Food Vault',
    appsStudioIds: ['culinary-studio', 'ad-campaign-engine', 'mockup-composer', 'before-after-studio'],
    appsPrimaryStudio: 'culinary-studio',
    appsPillLabel: 'Michelin Menu & Ad Studios',
    videoQuery: 'dining',
    videoPillLabel: '4K Culinary Cinema',
    dmHook: '150MP fine-dining photography, our 5-language (EN/FR/IT/DE/ES) Michelin Menu & QR Vector PDF Studio, and 4K culinary motion reels',
  },
  architecture: {
    id: 'architecture',
    label: 'Luxury Real Estate & Architecture',
    shortLabel: 'Architecture',
    valueCopy:
      'Tilt-shift 150MP cliffside villas & sky penthouses, 300 DPI hoarding preflight, and interactive client proofing rooms.',
    stockTab: 'real_estate',
    stockPillLabel: '150MP Villas & Estates Vault',
    appsStudioIds: ['prepress-preflight', 'mockup-composer', 'brand-book-studio', 'client-vault'],
    appsPrimaryStudio: 'prepress-preflight',
    appsPillLabel: '300 DPI & OOH Studios',
    videoQuery: 'villa',
    videoPillLabel: '4K Architectural Motion',
    dmHook: 'tilt-shift 150MP villa & sky penthouse vaults, 300 DPI hoarding preflight, and white-label client proofing rooms',
  },
  agency: {
    id: 'agency',
    label: 'Creative & Performance Agencies',
    shortLabel: 'Agency Suite',
    valueCopy:
      `Complete ${LIVE_STUDIO_COUNT}-studio zero-server white-label production suite + 150MP commercial stock vaults & 4K motion ads — save 40+ billable hours/month.`,
    stockTab: 'all',
    stockPillLabel: '150MP Commercial Vaults',
    appsStudioIds: [
      'packaging-dieline-studio',
      'storyboard-animatic-studio',
      'client-proofing-room',
      'ip-provenance-vault',
      'ad-preflight-lab',
      'brand-book-engine',
      'ad-campaign-engine',
      'mockup-composer',
      'scope-gatekeeper',
      'retainer-roi-studio',
      'sow-profit-architect',
      'agency-pitch-deck',
    ],
    appsPrimaryStudio: 'agency-pitch-deck',
    appsPillLabel: `${LIVE_STUDIO_COUNT} White-Label Studios`,
    videoQuery: '',
    videoPillLabel: '4K Commercial Motion Vault',
    dmHook: `${LIVE_STUDIO_COUNT} zero-server white-label B2B production & agency-ops studios plus 150MP commercial vaults ($0 cloud API cost)`,
  },
};

export const VIP_INDUSTRY_LIST = Object.values(VIP_INDUSTRIES);

export const VIP_LANDING_PAGES = [
  { path: '/', label: 'Executive Home (/)' },
  { path: '/stock', label: '150MP Commercial Stock Vault (/stock)' },
  { path: '/apps', label: `${LIVE_STUDIO_COUNT} B2B Browser Studios Hub (/apps)` },
  { path: '/video-ads', label: '4K Motion Ads & Hero Bridge (/video-ads)' },
];

export function normalizeVipIndustry(raw = '') {
  const key = String(raw || '').trim().toLowerCase();
  if (VIP_INDUSTRIES[key]) return key;
  if (key.includes('watch') || key.includes('horolog')) return 'watches';
  if (key.includes('auto') || key.includes('car') || key.includes('motor')) return 'automotive';
  if (key.includes('yacht') || key.includes('jet') || key.includes('aviat') || key.includes('marin')) return 'yachts';
  if (key.includes('culin') || key.includes('food') || key.includes('din') || key.includes('restaur')) return 'culinary';
  if (key.includes('arch') || key.includes('estate') || key.includes('villa') || key.includes('interior')) return 'architecture';
  return 'agency';
}

export function sanitizeVipClientName(raw = '') {
  return String(raw || '')
    .replace(/\+/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

export function readVipSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(VIP_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.clientName) return null;
    return {
      clientName: sanitizeVipClientName(parsed.clientName),
      industry: normalizeVipIndustry(parsed.industry),
      createdAt: parsed.createdAt || Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveVipSession(clientName, industry = 'agency') {
  const cleanName = sanitizeVipClientName(clientName);
  if (!cleanName || typeof window === 'undefined') return null;
  const payload = {
    clientName: cleanName,
    industry: normalizeVipIndustry(industry),
    createdAt: Date.now(),
  };
  try {
    window.sessionStorage.setItem(VIP_SESSION_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(VIP_EVENT_NAME, { detail: payload }));
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
  return payload;
}

export function clearVipSession() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(VIP_SESSION_KEY);
    window.dispatchEvent(new CustomEvent(VIP_EVENT_NAME, { detail: null }));
  } catch {
    // ignore
  }
}

export function buildVipPitchUrl({
  clientName = '',
  industry = 'agency',
  landingPath = '/',
  origin = LIVE_ORIGIN,
}) {
  const cleanName = sanitizeVipClientName(clientName) || 'Executive Partner';
  const cleanIndustry = normalizeVipIndustry(industry);
  const safePath = landingPath.startsWith('/') ? landingPath : `/${landingPath}`;
  const params = new URLSearchParams();
  params.set('vip', cleanName);
  params.set('industry', cleanIndustry);
  return `${origin.replace(/\/+$/, '')}${safePath}?${params.toString()}`;
}

export function buildVipLinkedInDm({ clientName = '', industry = 'agency', landingPath = '/' }) {
  const cleanName = sanitizeVipClientName(clientName) || 'your team';
  const vertical = VIP_INDUSTRIES[normalizeVipIndustry(industry)] || VIP_INDUSTRIES.agency;
  const url = buildVipPitchUrl({ clientName: cleanName, industry: vertical.id, landingPath });

  return [
    `Hi ${cleanName} team,`,
    '',
    `I put together a private Visionary Factory V10 production brief tailored specifically for ${cleanName} (${vertical.label}) — featuring ${vertical.dmHook}.`,
    '',
    `Everything runs 100% client-side in the browser with zero install, zero recurring API fees, and instant commercial licensing:`,
    url,
    '',
    `Happy to walk you through a custom white-label deployment or send an official corporate proforma quote directly from ${B2B_CONTACT_EMAIL}.`,
    '',
    'Best regards,',
    'Goran · Visionary Factory V10 | AI Tools Pro Smart',
  ].join('\n');
}

export function useVipSession() {
  const location = useLocation();
  const [session, setSession] = useState(() => readVipSession());

  useEffect(() => {
    const params = new URLSearchParams(location.search || '');
    const vipParam = params.get('vip');
    if (vipParam) {
      const industryParam = params.get('industry') || 'agency';
      const saved = saveVipSession(vipParam, industryParam);
      if (saved) {
        queueMicrotask(() => setSession(saved));
        void fireVipOpenAlertOnce({
          vipCompany: saved.clientName,
          industry: saved.industry,
          page: `${location.pathname}${location.search || ''}`,
        });
      }
    } else {
      queueMicrotask(() => setSession(readVipSession()));
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleEvent = (e) => {
      setSession(e?.detail ?? readVipSession());
    };
    window.addEventListener(VIP_EVENT_NAME, handleEvent);
    window.addEventListener('storage', handleEvent);
    return () => {
      window.removeEventListener(VIP_EVENT_NAME, handleEvent);
      window.removeEventListener('storage', handleEvent);
    };
  }, []);

  const dismiss = useCallback(() => {
    clearVipSession();
    setSession(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('vip') || url.searchParams.has('industry')) {
        url.searchParams.delete('vip');
        url.searchParams.delete('industry');
        const nextUrl = `${url.pathname}${url.search ? url.search : ''}${url.hash || ''}`;
        window.history.replaceState(null, '', nextUrl);
      }
    }
  }, []);

  const industryMeta = useMemo(
    () => (session ? VIP_INDUSTRIES[session.industry] || VIP_INDUSTRIES.agency : null),
    [session]
  );

  return { session, industryMeta, dismiss };
}

/**
 * Executive Obsidian & 18K-Gold VIP Concierge Bar.
 * Renders cleanly below V8Navbar (variant="platform") or V10StudioShell header (variant="studio")
 * with zero navbar overlap or clipping.
 */
export function V10VipPitchBar({ variant = 'platform' }) {
  const location = useLocation();
  const { session, industryMeta, dismiss } = useVipSession();
  const [extraTopMargin, setExtraTopMargin] = useState(variant === 'platform' ? 20 : 0);

  useLayoutEffect(() => {
    if (variant !== 'platform' || !session) return undefined;
    const measure = () => {
      const navEl = document.querySelector('nav');
      if (!navEl) return;
      const navRect = navEl.getBoundingClientRect();
      // App.jsx content container has pt-20 (80px); add delta so bar never clips under fixed navbar
      const needed = Math.max(8, Math.ceil(navRect.bottom - 80) + 8);
      setExtraTopMargin(needed);
    };
    measure();
    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [variant, session, location.pathname]);

  if (!session || !industryMeta) return null;

  const stockHref = `/stock?tab=${encodeURIComponent(industryMeta.stockTab)}&vipFocus=1`;
  const appsHref = `/apps?vipIndustry=${encodeURIComponent(industryMeta.id)}&vipFocus=1`;
  const videoHref = industryMeta.videoQuery
    ? `/video-ads?industry=${encodeURIComponent(industryMeta.id)}&q=${encodeURIComponent(industryMeta.videoQuery)}`
    : `/video-ads?industry=${encodeURIComponent(industryMeta.id)}`;

  const isOnStock = location.pathname.startsWith('/stock');
  const isOnApps = location.pathname === '/apps' || location.pathname.startsWith('/apps/');
  const isOnVideo = location.pathname === '/video-ads' || location.pathname === '/motion-ads';

  return (
    <div
      role="region"
      aria-label="VIP Client Production Brief"
      data-testid="v10-vip-pitch-bar"
      data-vip-client={session.clientName}
      data-vip-industry={industryMeta.id}
      style={variant === 'platform' ? { marginTop: `${extraTopMargin}px` } : undefined}
      className="relative z-40 w-full border-y border-[#D4AF37]/45 bg-gradient-to-r from-[#07090F] via-[#12100B] to-[#07090F] shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
    >
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-80" />
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3">
        {/* Left: VIP Title & Industry Copy */}
        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0 flex-1 pr-7 lg:pr-0">
          <span className="mt-0.5 sm:mt-0 w-8 h-8 rounded-xl bg-gradient-to-br from-[#D4AF37]/25 to-[#8C6A1F]/20 border border-[#D4AF37]/60 text-[#F3E5AB] flex items-center justify-center shrink-0 shadow-[0_0_18px_rgba(212,175,55,0.22)]">
            <Crown className="w-4 h-4 text-[#D4AF37]" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[10.5px] sm:text-xs font-black uppercase tracking-[0.14em] text-[#F3E5AB] leading-snug">
                VIP PRODUCTION BRIEF PREPARED FOR{' '}
                <span className="text-white underline decoration-[#D4AF37]/70 underline-offset-2">
                  {session.clientName.toUpperCase()}
                </span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#F3E5AB] text-[9px] font-black uppercase tracking-widest shrink-0">
                {industryMeta.shortLabel}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-zinc-300 leading-snug mt-0.5 line-clamp-2">
              {industryMeta.valueCopy}
            </p>
          </div>
        </div>

        {/* Right: 3 Instant Deep-Link Action Pills + Dismiss */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            to={stockHref}
            data-testid="v10-vip-pill-stock"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all ${
              isOnStock
                ? 'bg-[#D4AF37] text-[#080A0F] border-[#F3E5AB] shadow-[0_0_16px_rgba(212,175,55,0.45)]'
                : 'bg-white/[0.05] hover:bg-[#D4AF37] text-[#F3E5AB] hover:text-[#080A0F] border-[#D4AF37]/45'
            }`}
          >
            <Layers className="w-3 h-3 shrink-0" />
            <span>{industryMeta.stockPillLabel}</span>
            <ArrowRight className="w-3 h-3 shrink-0" />
          </Link>

          <Link
            to={appsHref}
            data-testid="v10-vip-pill-apps"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all ${
              isOnApps
                ? 'bg-emerald-400 text-[#080A0F] border-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
                : 'bg-emerald-500/15 hover:bg-emerald-400 text-emerald-200 hover:text-[#080A0F] border-emerald-400/45'
            }`}
          >
            <Grid3X3 className="w-3 h-3 shrink-0" />
            <span>{industryMeta.appsPillLabel}</span>
            <ArrowRight className="w-3 h-3 shrink-0" />
          </Link>

          <Link
            to={videoHref}
            data-testid="v10-vip-pill-video"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all ${
              isOnVideo
                ? 'bg-sky-400 text-[#080A0F] border-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                : 'bg-sky-500/15 hover:bg-sky-400 text-sky-200 hover:text-[#080A0F] border-sky-400/45'
            }`}
          >
            <Film className="w-3 h-3 shrink-0" />
            <span>{industryMeta.videoPillLabel}</span>
            <ArrowRight className="w-3 h-3 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={dismiss}
            data-testid="v10-vip-dismiss"
            aria-label="Dismiss VIP Brief banner"
            title="Dismiss VIP Brief banner"
            className="absolute top-2.5 right-2.5 lg:static p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Admin-Only 1-Click VIP Pitch Link & LinkedIn Outreach DM Generator Modal.
 * Strictly gated by `isAdmin`.
 */
export function V10VipPitchGeneratorModal({ isOpen, onClose, isAdmin = false }) {
  const navigate = useNavigate();
  const [clientName, setClientName] = useState('Atelier Geneva');
  const [industry, setIndustry] = useState('watches');
  const [landingPath, setLandingPath] = useState('/');
  const [copiedKey, setCopiedKey] = useState('');
  const [isPingingWhatsapp, setIsPingingWhatsapp] = useState(false);
  const [pingResult, setPingResult] = useState(null);
  const [recentActivity, setRecentActivity] = useState(() => readRecentWhatsappActivity());

  useEffect(() => {
    if (!isOpen) return undefined;
    queueMicrotask(() => setRecentActivity(readRecentWhatsappActivity()));
    const unsub = subscribeWhatsappActivity((list) => setRecentActivity(list));
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unsub();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSendTestWhatsappPing = async () => {
    if (isPingingWhatsapp) return;
    setIsPingingWhatsapp(true);
    setPingResult(null);
    const cleanName = sanitizeVipClientName(clientName) || 'Admin Diagnostic';
    const res = await sendV10WhatsappAlert({
      event: 'hermes_chat',
      vipCompany: cleanName,
      industry,
      page: landingPath || '/',
      userMessage: `[ADMIN TEST WHATSAPP PING] Live Railway n8n verification for ${cleanName} (${industry}) on ${landingPath}.`,
      hermesReply: 'V10 Admin diagnostic ping dispatched successfully.',
      tier: 'Admin Test Ping',
      email: B2B_CONTACT_EMAIL,
    });
    setPingResult({
      ok: res.ok,
      status: res.status,
      endpoint: res.endpoint,
      timestamp: res.timestamp,
    });
    setRecentActivity(readRecentWhatsappActivity());
    setIsPingingWhatsapp(false);
  };

  const generatedUrl = useMemo(
    () => buildVipPitchUrl({ clientName, industry, landingPath }),
    [clientName, industry, landingPath]
  );

  const generatedDm = useMemo(
    () => buildVipLinkedInDm({ clientName, industry, landingPath }),
    [clientName, industry, landingPath]
  );

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((cur) => (cur === key ? '' : cur)), 2400);
  };

  if (!isOpen || !isAdmin) return null;

  const handleLivePreview = () => {
    const cleanName = sanitizeVipClientName(clientName) || 'Executive Partner';
    saveVipSession(cleanName, industry);
    onClose?.();
    const params = new URLSearchParams({ vip: cleanName, industry });
    navigate(`${landingPath}?${params.toString()}`);
  };

  const modalNode = (
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="VIP Client Pitch Link Generator"
        data-testid="v10-vip-admin-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl border border-[#D4AF37]/50 bg-[#0b0e16] text-white shadow-[0_30px_100px_rgba(0,0,0,0.92)] overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#8C6A1F] via-[#F3E5AB] to-[#D4AF37]" />

        <div className="px-6 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#F3E5AB] text-[10px] font-black uppercase tracking-[0.18em]">
              <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Admin Only · VIP Outreach Engine</span>
            </div>
            <h2 className="text-xl font-black text-white mt-2">
              1-Click VIP Pitch Link &amp; LinkedIn DM Builder
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Generate personalized executive entry URLs that activate the obsidian &amp; 18K-gold VIP concierge brief across the entire V10 ecosystem.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close VIP generator"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block sm:col-span-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F3E5AB]">
                Client / Agency Name
              </span>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Atelier Geneva, LVMH Digital, Porsche Studio..."
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-[#D4AF37] text-sm font-semibold text-white outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">
                Industry Vertical
              </span>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-[#07090f] border border-white/15 focus:border-[#D4AF37] text-xs font-bold text-white outline-none"
              >
                {VIP_INDUSTRY_LIST.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">
                Landing Page Route
              </span>
              <select
                value={landingPath}
                onChange={(e) => setLandingPath(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-[#07090f] border border-white/15 focus:border-[#D4AF37] text-xs font-bold text-white outline-none"
              >
                {VIP_LANDING_PAGES.map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Generated Personalized VIP URL Preview */}
          <div className="rounded-2xl border border-[#D4AF37]/35 bg-black/50 p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5" /> Personalized VIP Link
              </span>
              <button
                type="button"
                onClick={handleLivePreview}
                className="text-[10px] font-bold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Test Live</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
            <div className="font-mono text-xs text-amber-100 break-all bg-black/60 rounded-xl px-3 py-2 border border-white/10">
              {generatedUrl}
            </div>
          </div>

          {/* Ready-to-Send LinkedIn DM Preview */}
          <div className="rounded-2xl border border-white/10 bg-black/50 p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-sky-300 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> Ready-to-Send LinkedIn Outreach DM
              </span>
              <span className="text-[10px] text-zinc-400">Includes {B2B_CONTACT_EMAIL}</span>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs text-zinc-200 leading-relaxed bg-black/60 rounded-xl p-3 border border-white/10 max-h-44 overflow-y-auto">
              {generatedDm}
            </pre>
          </div>

          {/* Admin 1-Click Test WhatsApp Ping + Compact Recent Activity Log */}
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/15 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5" /> Live Railway n8n WhatsApp Webhook
                </span>
                <p className="text-[10px] font-mono text-zinc-400 truncate mt-0.5">
                  {getActiveWhatsappWebhookUrl() || DEFAULT_N8N_WHATSAPP_WEBHOOK}
                </p>
              </div>
              <button
                type="button"
                data-testid="v10-admin-test-whatsapp-btn"
                disabled={isPingingWhatsapp}
                onClick={handleSendTestWhatsappPing}
                className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isPingingWhatsapp ? 'Pinging n8n...' : 'Send Test WhatsApp Ping'}</span>
              </button>
            </div>

            {pingResult && (
              <div
                data-testid="v10-admin-test-whatsapp-status"
                className={`rounded-xl px-3 py-2 text-[11px] font-bold flex items-center justify-between gap-2 border ${
                  pingResult.ok
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                    : 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                }`}
              >
                <span>
                  {pingResult.ok
                    ? `✓ WhatsApp Ping Delivered (HTTP ${pingResult.status})`
                    : `Webhook responded HTTP ${pingResult.status || 'Network/CORS'} — logged to activity & Firestore fallback`}
                </span>
                <span className="font-mono text-[10px] opacity-80">
                  {new Date(pingResult.timestamp).toLocaleTimeString()}
                </span>
              </div>
            )}

            <div data-testid="v10-admin-recent-activity" className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-400">
                <span className="flex items-center gap-1">
                  <Activity className="w-3 h-3 text-emerald-400" />
                  Recent WhatsApp Alert Activity ({recentActivity.length})
                </span>
                <span className="font-mono text-[9.5px] text-zinc-500">vip_open · hermes_chat · quote_pdf</span>
              </div>
              {recentActivity.length === 0 ? (
                <div className="rounded-xl bg-black/50 border border-white/10 px-3 py-2 text-[11px] text-zinc-500">
                  No WhatsApp alerts logged yet in this browser. Click &ldquo;Send Test WhatsApp Ping&rdquo; to verify live delivery.
                </div>
              ) : (
                <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
                  {recentActivity.slice(0, 6).map((item) => (
                    <div
                      key={item.id || item.timestamp}
                      className="rounded-lg bg-black/55 border border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10.5px]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-black uppercase shrink-0 ${
                            item.event === 'vip_open'
                              ? 'bg-[#D4AF37]/20 text-[#F3E5AB]'
                              : item.event === 'quote_pdf'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {item.event}
                        </span>
                        <span className="font-bold text-white truncate">
                          {item.vipCompany || item.tier || 'Visitor'}
                        </span>
                        <span className="text-zinc-400 truncate hidden sm:inline">
                          {item.tier || item.userMessage}
                        </span>
                      </div>
                      <span className="font-mono text-[9.5px] text-zinc-400 shrink-0">
                        {item.ok ? `✓ ${item.status}` : `• ${item.status || 'log'}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-white/10 bg-[#07090f] flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => copyText(generatedUrl, 'link')}
            data-testid="v10-copy-vip-link-btn"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] hover:brightness-110 text-[#080A0F] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            {copiedKey === 'link' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedKey === 'link' ? 'VIP Link Copied!' : 'Copy Personalized VIP Link'}</span>
          </button>

          <button
            type="button"
            onClick={() => copyText(generatedDm, 'dm')}
            data-testid="v10-copy-vip-dm-btn"
            className="px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            {copiedKey === 'dm' ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            <span>{copiedKey === 'dm' ? 'LinkedIn DM Copied!' : 'Copy Ready-to-Send LinkedIn Outreach DM'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}

export default V10VipPitchBar;
